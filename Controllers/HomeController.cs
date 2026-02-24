using System.Diagnostics;
using System.Globalization;
using FintechYazilim.Models;
using FintechYazilim.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;

namespace FintechYazilim.Controllers
{
    /// <summary>
    /// Home Controller - SOLID Compliant
    /// Single Responsibility: Only handles HTTP requests/responses
    /// Business logic delegated to services
    /// Dependency Inversion: Depends on abstractions (interfaces)
    /// </summary>
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly IProductService _productService;
        private readonly IProductCategoryService _productCategoryService;
        private readonly IConfiguration _configuration;
        private readonly IStringLocalizer<HomeController> _localizer;

        public HomeController(
            ILogger<HomeController> logger,
            IProductService productService,
            IProductCategoryService productCategoryService,
            IConfiguration configuration,
            IStringLocalizer<HomeController> localizer)
        {
            _logger = logger;
            _productService = productService;
            _productCategoryService = productCategoryService;
            _configuration = configuration;
            _localizer = localizer;
        }

        private void SetCulture(string culture)
        {
            if (!string.IsNullOrEmpty(culture) && (culture == "en-US" || culture == "tr-TR"))
            {
                var cultureInfo = new CultureInfo(culture);
                CultureInfo.CurrentCulture = cultureInfo;
                CultureInfo.CurrentUICulture = cultureInfo;
                Thread.CurrentThread.CurrentCulture = cultureInfo;
                Thread.CurrentThread.CurrentUICulture = cultureInfo;
            }
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByHeader = "User-Agent")]
        public IActionResult Index(string culture = "tr-TR")
        {
            SetCulture(culture);
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public async Task<IActionResult> Products(string culture = "tr-TR")
        {
            SetCulture(culture);
            try
            {
                var products = await _productService.GetActiveProductsAsync();
                return View(products);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading products page");
                return View("Error");
            }
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public async Task<IActionResult> ProductDetail(string slug, string culture = "tr-TR")
        {
            SetCulture(culture);
            if (string.IsNullOrWhiteSpace(slug))
            {
                _logger.LogWarning("ProductDetail called with empty slug");
                return NotFound();
            }

            try
            {
                var product = await _productService.GetProductBySlugAsync(slug);

                if (product == null)
                {
                    _logger.LogWarning("Product not found: {Slug}", slug);
                    return NotFound();
                }

                return View(product);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading product detail: {Slug}", slug);
                return View("Error");
            }
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
        public IActionResult Contact(string culture = "tr-TR")
        {
            SetCulture(culture);
            return View();
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
        public IActionResult About(string culture = "tr-TR")
        {
            SetCulture(culture);
            return View();
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
        public IActionResult Career(string culture = "tr-TR")
        {
            SetCulture(culture);
            return View();
        }

        public async Task<IActionResult> CareerApply(string position, int? jobId, string culture = "tr-TR")
        {
            SetCulture(culture);
            ViewBag.Position = position;
            ViewBag.JobId = jobId;
            
            // If jobId is provided, try to fetch job details
            if (jobId.HasValue)
            {
                try
                {
                    var jobFilePath = Path.Combine(Directory.GetCurrentDirectory(), "App_Data", "jobs.json");
                    if (System.IO.File.Exists(jobFilePath))
                    {
                        var jobJson = await System.IO.File.ReadAllTextAsync(jobFilePath);
                        var jobsData = System.Text.Json.JsonSerializer.Deserialize<JobsData>(jobJson);
                        var job = jobsData?.Jobs?.FirstOrDefault(j => j.Id == jobId.Value);
                        
                        if (job != null)
                        {
                            ViewBag.Job = job;
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error loading job details for id: {JobId}", jobId);
                }
            }
            
            return View();
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
        public IActionResult Blog(string culture = "tr-TR")
        {
            SetCulture(culture);
            return View();
        }

        [Route("BlogDetail/{slug}")]
        [Route("en/BlogDetail/{slug}")]
        [Route("tr/BlogDetail/{slug}")]
        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByQueryKeys = new[] { "slug" })]
        public IActionResult BlogDetail(string slug, string culture = "tr-TR")
        {
            // Override culture based on route
            var path = HttpContext.Request.Path.Value ?? "";
            if (path.StartsWith("/en/", StringComparison.OrdinalIgnoreCase))
            {
                culture = "en-US";
            }
            else if (path.StartsWith("/tr/", StringComparison.OrdinalIgnoreCase))
            {
                culture = "tr-TR";
            }

            SetCulture(culture);
            if (string.IsNullOrWhiteSpace(slug))
            {
                _logger.LogWarning("BlogDetail called with empty slug");
                return NotFound();
            }

            ViewBag.BlogSlug = slug;
            return View();
        }

        [ResponseCache(Duration = 86400, Location = ResponseCacheLocation.Any)]
        public IActionResult Privacy(string culture = "tr-TR")
        {
            SetCulture(culture);
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            var requestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier;
            _logger.LogError("Error page displayed. RequestId: {RequestId}", requestId);
            
            return View(new ErrorViewModel
            {
                RequestId = requestId
            });
        }

        [Route("Error/{statusCode}")]
        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult ErrorWithStatusCode(int statusCode)
        {
            if (statusCode == 404)
            {
                _logger.LogWarning("404 Not Found - Path: {Path}, IP: {IpAddress}", 
                    HttpContext.Request.Path, 
                    HttpContext.Connection.RemoteIpAddress);
                return View("NotFound");
            }

            _logger.LogError("Error {StatusCode} - Path: {Path}, IP: {IpAddress}", 
                statusCode, 
                HttpContext.Request.Path,
                HttpContext.Connection.RemoteIpAddress);
            
            return View("Error", new ErrorViewModel
            {
                RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier
            });
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public async Task<IActionResult> ProductCategory(string slug, string culture = "tr-TR")
        {
            SetCulture(culture);
            
            _logger.LogInformation("🌐 ProductCategory Action Called - Slug: '{Slug}', Culture: '{Culture}'", slug, culture);
            
            if (string.IsNullOrWhiteSpace(slug))
            {
                _logger.LogWarning("⚠️ ProductCategory called with empty slug");
                return NotFound();
            }

            try
            {
                _logger.LogInformation("🔎 Looking for category with slug: '{Slug}'", slug);
                var category = await _productCategoryService.GetCategoryBySlugAsync(slug);

                if (category == null)
                {
                    _logger.LogWarning("❌ Category not found in database: '{Slug}'", slug);
                    _logger.LogInformation("📚 Dumping all available categories for debugging...");
                    var allCategories = await _productCategoryService.GetActiveCategoriesAsync();
                    foreach (var cat in allCategories)
                    {
                        _logger.LogInformation("   - Category: Slug='{Slug}', Title='{Title}', IsActive={IsActive}", 
                            cat.Slug, cat.Title, cat.IsActive);
                    }
                    return NotFound();
                }

                _logger.LogInformation("✅ Category found and returning view: '{Title}' (ID: {Id}, Slug: '{Slug}')", 
                    category.Title, category.Id, category.Slug);
                return View(category);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "💥 Error loading product category: {Slug}", slug);
                return View("Error");
            }
        }

        // Debug endpoint - Remove in production!
        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        [Route("debug/categories")]
        public async Task<IActionResult> DebugCategories()
        {
            try
            {
                var categories = await _productCategoryService.GetActiveCategoriesAsync();
                
                var debugInfo = new
                {
                    TotalCategories = categories.Count,
                    Categories = categories.Select(c => new
                    {
                        c.Id,
                        c.Slug,
                        c.Title,
                        c.IsActive,
                        ProductCount = c.Products?.Count ?? 0,
                        c.SortOrder
                    }).ToList()
                };

                _logger.LogInformation("🔍 Debug Categories: {DebugInfo}", System.Text.Json.JsonSerializer.Serialize(debugInfo));
                return Json(debugInfo);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in DebugCategories");
                return Json(new { error = ex.Message });
            }
        }
    }
}
