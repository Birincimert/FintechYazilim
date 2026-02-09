using FintechYazilim.Services;
using FintechYazilim.Validators;
using FintechYazilim.Filters;
using FintechYazilim.Repositories;
using FintechYazilim.Models;
using FintechYazilim.Middleware;
using FintechYazilim.HealthChecks;
using System.Threading.RateLimiting;
using Serilog;
using Microsoft.AspNetCore.Localization;

var builder = WebApplication.CreateBuilder(args);

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithThreadId()
    .WriteTo.Console()
    .WriteTo.File(
        path: "logs/log-.txt",
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: builder.Environment.IsProduction() ? 90 : 30,
        outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz} [{Level:u3}] [{MachineName}] {Message:lj}{NewLine}{Exception}")
    .CreateLogger();

builder.Host.UseSerilog();

// Add services
builder.Services.AddControllersWithViews();

// Configure routing options - CASE INSENSITIVE
builder.Services.Configure<RouteOptions>(options =>
{
    options.LowercaseUrls = true;
    options.LowercaseQueryStrings = false;
    options.AppendTrailingSlash = false;
});

// Add Localization
builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");
builder.Services.AddMvc()
    .AddViewLocalization()
    .AddDataAnnotationsLocalization();

// Add HttpContextAccessor for session service
builder.Services.AddHttpContextAccessor();

// Session configuration
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromMinutes(
        builder.Configuration.GetValue<int>("Security:SessionTimeoutMinutes", 120));
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() 
        ? CookieSecurePolicy.SameAsRequest 
        : CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Strict;
});

// Register validators (Singleton - no state)
builder.Services.AddSingleton<IPasswordValidator, PasswordValidator>();

// Register repositories (Scoped - per request)
builder.Services.AddScoped<IDataRepository<ProductsData>, JsonDataRepository<ProductsData>>();
builder.Services.AddScoped<IDataRepository<BlogsData>, JsonDataRepository<BlogsData>>();
builder.Services.AddScoped<IDataRepository<JobsData>, JsonDataRepository<JobsData>>();
builder.Services.AddScoped<IDataRepository<ProductCategoriesData>, JsonDataRepository<ProductCategoriesData>>();

// Register business services (Scoped - per request)
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IBlogService, BlogService>();
builder.Services.AddScoped<IJobService, JobService>();
builder.Services.AddScoped<IProductCategoryService, ProductCategoryService>();

// Register admin services (Scoped - per request)
builder.Services.AddScoped<IAdminAuthService, AdminAuthService>();
builder.Services.AddScoped<ISessionService, SessionService>();
builder.Services.AddScoped<ILoginService, LoginService>();
builder.Services.AddScoped<IPasswordChangeService, PasswordChangeService>();
builder.Services.AddScoped<IPasswordHashGeneratorService, PasswordHashGeneratorService>();

// Add antiforgery
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() 
        ? CookieSecurePolicy.SameAsRequest 
        : CookieSecurePolicy.Always;
});

// Add Rate Limiting
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    
    // Policy: fixed - Global rate limiter - SADECE HTML SAYFALARI İÇİN
    options.AddPolicy("fixed", context => 
    {
        // Static files'ı bypass et (CSS, JS, images, fonts)
        var path = context.Request.Path.ToString().ToLower();
        if (path.Contains("/css/") || 
            path.Contains("/js/") || 
            path.Contains("/images/") || 
            path.Contains("/lib/") ||
            path.Contains("/favicon") ||
            path.EndsWith(".css") ||
            path.EndsWith(".js") ||
            path.EndsWith(".png") ||
            path.EndsWith(".jpg") ||
            path.EndsWith(".jpeg") ||
            path.EndsWith(".gif") ||
            path.EndsWith(".svg") ||
            path.EndsWith(".ico") ||
            path.EndsWith(".woff") ||
            path.EndsWith(".woff2") ||
            path.EndsWith(".ttf") ||
            path.EndsWith(".eot"))
        {
            return RateLimitPartition.GetNoLimiter<string>("static");
        }

        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "anonymous",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = builder.Configuration.GetValue<int>("RateLimiting:GlobalPermitLimit", 10),
                Window = TimeSpan.FromSeconds(builder.Configuration.GetValue<int>("RateLimiting:GlobalWindowSeconds", 10)),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            });
    });
    
    // Policy: admin-login - Stricter limits
    options.AddPolicy("admin-login", context => 
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "anonymous",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = builder.Configuration.GetValue<int>("RateLimiting:AdminLoginPermitLimit", 5),
                Window = TimeSpan.FromMinutes(builder.Configuration.GetValue<int>("RateLimiting:AdminLoginWindowMinutes", 5)),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            }));
    
    // Policy: api
    options.AddPolicy("api", context => 
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "anonymous",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = builder.Configuration.GetValue<int>("RateLimiting:ApiPermitLimit", 50),
                Window = TimeSpan.FromMinutes(builder.Configuration.GetValue<int>("RateLimiting:ApiWindowMinutes", 1)),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            }));
    
    options.OnRejected = async (context, token) =>
    {
        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        context.HttpContext.Response.Headers.Append("Retry-After", "60");
        
        var logger = context.HttpContext.RequestServices.GetRequiredService<ILogger<Program>>();
        logger.LogWarning(
            "🚫 RATE LIMIT AŞILDI! IP: {IpAddress}, Path: {Path}",
            context.HttpContext.Connection.RemoteIpAddress,
            context.HttpContext.Request.Path);
        
        // HTML sayfası için özel hata mesajı
        if (context.HttpContext.Request.Headers["Accept"].ToString().Contains("text/html"))
        {
            context.HttpContext.Response.ContentType = "text/html; charset=utf-8";
            await context.HttpContext.Response.WriteAsync(@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <title>429 - Çok Fazla İstek</title>
    <style>
        body { font-family: Arial; text-align: center; padding: 50px; background: #f5f5f5; }
        .error-box { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); max-width: 500px; margin: 0 auto; }
        h1 { color: #e74c3c; margin: 0; font-size: 72px; }
        h2 { color: #333; margin: 20px 0; }
        p { color: #666; line-height: 1.6; }
        .countdown { font-size: 24px; color: #3498db; font-weight: bold; }
    </style>
</head>
<body>
    <div class='error-box'>
        <h1>429</h1>
        <h2>🚫 Çok Fazla İstek!</h2>
        <p>Çok hızlı istek gönderiyorsunuz. Lütfen biraz bekleyin.</p>
        <p class='countdown' id='countdown'>10 saniye sonra tekrar deneyebilirsiniz...</p>
    </div>
    <script>
        let seconds = 10;
        const countdown = setInterval(() => {
            seconds--;
            document.getElementById('countdown').textContent = seconds + ' saniye sonra tekrar deneyebilirsiniz...';
            if (seconds <= 0) {
                clearInterval(countdown);
                location.reload();
            }
        }, 1000);
    </script>
</body>
</html>", token);
        }
        else
        {
            await context.HttpContext.Response.WriteAsJsonAsync(new 
            { 
                error = "Çok fazla istek gönderdiniz!",
                message = "Lütfen 10 saniye bekleyip tekrar deneyin.",
                retryAfter = 10,
                statusCode = 429
            }, cancellationToken: token);
        }
    };
});

// Add Response Caching
builder.Services.AddResponseCaching();

// Add Memory Cache
builder.Services.AddMemoryCache();

// Add Response Compression
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<Microsoft.AspNetCore.ResponseCompression.BrotliCompressionProvider>();
    options.Providers.Add<Microsoft.AspNetCore.ResponseCompression.GzipCompressionProvider>();
});

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowedOrigins", policy =>
    {
        var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() 
            ?? new[] { "https://fintechyazilim.com" };
        
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Add Health Checks
builder.Services.AddHealthChecks()
    .AddCheck("self", () => Microsoft.Extensions.Diagnostics.HealthChecks.HealthCheckResult.Healthy())
    .AddCheck<JsonFileHealthCheck>("json-files");

var app = builder.Build();

// Configure the HTTP request pipeline
if (!app.Environment.IsDevelopment())
{
    app.UseMiddleware<GlobalExceptionHandlerMiddleware>();
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}
else
{
    app.UseDeveloperExceptionPage();
}

// Custom 404 handler
app.UseStatusCodePagesWithReExecute("/Error/{0}");

// Add request logging middleware
app.Use(async (context, next) =>
{
    var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
    var path = context.Request.Path.ToString();
    var method = context.Request.Method;
    
    logger.LogInformation("📨 Request: {Method} {Path}", method, path);
    
    await next();
    
    logger.LogInformation("📤 Response: {StatusCode} {Path}", context.Response.StatusCode, path);
});

app.UseHttpsRedirection();

// Response Compression
app.UseResponseCompression();

// Static files - ÖNCELİKLE BUNLAR
app.UseStaticFiles();

// Response Caching
app.UseResponseCaching();

app.UseRouting();

// CORS
app.UseCors("AllowedOrigins");

// ⚠️ RATE LIMITER - ROUTING'DEN SONRA AMA ENDPOINTS'TEN ÖNCE!
app.UseRateLimiter();

// Localization Middleware
// app.UseMiddleware<LocalizationMiddleware>();

app.UseSession();
app.UseAuthorization();

// Security headers
app.Use(async (context, next) =>
{
    context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Append("X-Frame-Options", "DENY");
    context.Response.Headers.Append("X-XSS-Protection", "1; mode=block");
    context.Response.Headers.Append("Referrer-Policy", "strict-origin-when-cross-origin");
    
    if (builder.Configuration.GetValue<bool>("Security:EnableCSP", true))
    {
        var csp = "default-src 'self'; " +
                  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://unpkg.com https://cdn.jsdelivr.net; " +
                  "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://unpkg.com https://cdn.jsdelivr.net; " +
                  "img-src 'self' data: https:; " +
                  "font-src 'self' https://cdnjs.cloudflare.com; " +
                  "connect-src 'self'; " +
                  "frame-ancestors 'none'; " +
                  "base-uri 'self'; " +
                  "form-action 'self';";
        
        context.Response.Headers.Append("Content-Security-Policy", csp);
    }
    
    context.Response.Headers.Append("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

    if (!app.Environment.IsDevelopment() &&
        context.Request.Path.StartsWithSegments("/admin/generate-password-hash"))
    {
        var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
        logger.LogWarning(
            "Production ortamında /admin/generate-password-hash endpoint'ine erişim denemesi! IP: {IpAddress}",
            context.Connection.RemoteIpAddress);
    }

    await next();
});

// Health Checks
app.MapHealthChecks("/health");
app.MapHealthChecks("/health/ready");
app.MapHealthChecks("/health/live");

// Configure Localization
var supportedCultures = new[] { "tr-TR", "en-US" };
var localizationOptions = new RequestLocalizationOptions()
    .SetDefaultCulture("tr-TR")
    .AddSupportedCultures(supportedCultures)
    .AddSupportedUICultures(supportedCultures);

app.UseRequestLocalization(localizationOptions);

// API Routes WITH Rate Limiting (API)
app.MapControllers().RequireRateLimiting("api");

// ===== ÖNCE SPESİFİK ROUTE'LAR (ÖNEM SIRASI!) =====

// 1. Error route
app.MapControllerRoute(
    name: "error",
    pattern: "Error/{statusCode}",
    defaults: new { controller = "Home", action = "ErrorWithStatusCode" });

// 2. CATEGORY ROUTE - EN ÖNEMLİ! (Default'tan önce gelmeli)
app.MapControllerRoute(
    name: "product-category",
    pattern: "kategori/{slug}",
    defaults: new { controller = "Home", action = "ProductCategory" })
    .RequireRateLimiting("fixed");

// NEW: Culture prefix'li category route'lar (navbar language toggle /en ya da /tr prefix'i basıyor)
app.MapControllerRoute(
    name: "product-category-en",
    pattern: "en/kategori/{slug}",
    defaults: new { controller = "Home", action = "ProductCategory" })
    .RequireRateLimiting("fixed");

app.MapControllerRoute(
    name: "product-category-tr",
    pattern: "tr/kategori/{slug}",
    defaults: new { controller = "Home", action = "ProductCategory" })
    .RequireRateLimiting("fixed");

// 3. Product detail route
app.MapControllerRoute(
    name: "product-detail",
    pattern: "urunler/{slug}",
    defaults: new { controller = "Home", action = "ProductDetail", culture = "tr-TR" })
    .RequireRateLimiting("fixed");

// 4. Blog detail route
app.MapControllerRoute(
    name: "blog-detail",
    pattern: "BlogDetail/{slug}",
    defaults: new { controller = "Home", action = "BlogDetail", culture = "tr-TR" })
    .RequireRateLimiting("fixed");

// 5. Admin routes
app.MapControllerRoute(
    name: "admin-area",
    pattern: "admin/{action=Dashboard}",
    defaults: new { controller = "Admin", culture = "tr-TR" })
    .RequireRateLimiting("admin-login");

// 6. Culture-based routes - EN route
app.MapControllerRoute(
    name: "default-en",
    pattern: "en/{controller=Home}/{action=Index}/{id?}",
    defaults: new { culture = "en-US" })
    .RequireRateLimiting("fixed");

// 7. Culture-based routes - TR route
app.MapControllerRoute(
    name: "default-tr",
    pattern: "tr/{controller=Home}/{action=Index}/{id?}",
    defaults: new { culture = "tr-TR" })
    .RequireRateLimiting("fixed");

// 8. DEFAULT ROUTE - EN SONDA! (Yoksa diğerlerini yakalıyor)
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}",
    defaults: new { culture = "tr-TR" })
    .RequireRateLimiting("fixed");

// app.MapControllerRoute(
//     name: "default",
//     pattern: "{controller=Home}/{action=Index}/{id?}",
//     defaults: new { culture = "tr-TR" })
//     .RequireRateLimiting("fixed");

try
{
    Log.Information("🚀 Starting FinTech Yazılım web application");
    Log.Information("📊 Environment: {Environment}", app.Environment.EnvironmentName);
    Log.Information("⏱️ Rate Limiting: {Limit} requests per {Window} seconds (HTML pages only)", 
        builder.Configuration.GetValue<int>("RateLimiting:GlobalPermitLimit", 10),
        builder.Configuration.GetValue<int>("RateLimiting:GlobalWindowSeconds", 10));
    Log.Information("📁 Static files are NOT rate limited");
    
    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "💥 Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
