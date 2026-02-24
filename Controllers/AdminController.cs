using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.RateLimiting;
using FintechYazilim.Services;
using FintechYazilim.Filters;
using FintechYazilim.Models;
using AuthModels = FintechYazilim.Models;

namespace FintechYazilim.Controllers;

/// <summary>
/// Admin Controller - SOLID Compliant
/// Single Responsibility: Only handles HTTP requests/responses
/// Business logic delegated to services
/// </summary>
public class AdminController : Controller
{
    private readonly ILogger<AdminController> _logger;
    private readonly ILoginService _loginService;
    private readonly IPasswordChangeService _passwordChangeService;
    private readonly IPasswordHashGeneratorService _passwordHashGeneratorService;
    private readonly ISessionService _sessionService;
    private readonly IWebHostEnvironment _environment;
    private readonly IProductService _productService;

    public AdminController(
        ILogger<AdminController> logger,
        ILoginService loginService,
        IPasswordChangeService passwordChangeService,
        IPasswordHashGeneratorService passwordHashGeneratorService,
        ISessionService sessionService,
        IWebHostEnvironment environment,
        IProductService productService)
    {
        _logger = logger;
        _loginService = loginService;
        _passwordChangeService = passwordChangeService;
        _passwordHashGeneratorService = passwordHashGeneratorService;
        _sessionService = sessionService;
        _environment = environment;
        _productService = productService;
    }

    /// <summary>
    /// Set ViewBag data from HttpContext.Items (set by authorization filter)
    /// </summary>
    public override void OnActionExecuting(ActionExecutingContext context)
    {
        if (HttpContext.Items.ContainsKey("AdminName"))
        {
            ViewBag.AdminName = HttpContext.Items["AdminName"];
        }
        if (HttpContext.Items.ContainsKey("AdminRole"))
        {
            ViewBag.AdminRole = HttpContext.Items["AdminRole"];
        }
        base.OnActionExecuting(context);
    }

    #region Password Hash Generator (Development Only)

    /// <summary>
    /// Development-only endpoint for generating password hashes.
    /// Returns 404 in Production environment.
    /// </summary>
    [AllowAnonymousAdmin]
    public IActionResult GeneratePasswordHash()
    {
        if (!_environment.IsDevelopment())
        {
            _logger.LogWarning("Production ortamında şifre hash endpoint'ine erişim denemesi!");
            return View("NotFound");
        }

        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [AllowAnonymousAdmin]
    public IActionResult GeneratePasswordHashPost(string password)
    {
        if (!_environment.IsDevelopment())
        {
            _logger.LogWarning("Production ortamında şifre hash POST denemesi!");
            return View("NotFound");
        }

        var result = _passwordHashGeneratorService.GenerateHash(password);

        if (!result.Success)
        {
            ViewBag.Error = result.ErrorMessage;
            return View("GeneratePasswordHash");
        }

        ViewBag.Success = true;
        ViewBag.Password = password;
        ViewBag.Hash = result.Hash;
        ViewBag.IsValid = result.IsValid;

        return View("GeneratePasswordHash");
    }

    #endregion

    #region Authentication

    [AllowAnonymousAdmin]
    public IActionResult Login()
    {
        if (_sessionService.IsAuthenticated())
        {
            return RedirectToAction("Dashboard");
        }

        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [AllowAnonymousAdmin]
    [EnableRateLimiting("admin-login")]
    public async Task<IActionResult> LoginPost([FromForm] AuthModels.LoginRequest request)
    {
        if (!ModelState.IsValid)
        {
            _logger.LogWarning("Invalid login model state");
            ViewBag.Error = "Geçersiz giriş bilgileri";
            return View("Login");
        }

        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown";
        
        var result = await _loginService.LoginAsync(request, ipAddress);

        if (!result.Success)
        {
            ViewBag.Error = result.ErrorMessage;
            return View("Login");
        }

        _logger.LogInformation("User {Username} logged in successfully from IP: {IpAddress}", 
            request.Username, ipAddress);

        return RedirectToAction("Dashboard");
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [AdminAuthorize]
    public async Task<IActionResult> Logout()
    {
        var sessionInfo = _sessionService.GetAdminSession();
        await _loginService.LogoutAsync(sessionInfo.UserId, sessionInfo.UserName);
        
        _logger.LogInformation("User {Username} logged out", sessionInfo.UserName);
        
        return RedirectToAction("Login");
    }

    #endregion

    #region Admin Pages

    [AdminAuthorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Dashboard()
    {
        return View();
    }

    [AdminAuthorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult BlogManagement()
    {
        return View();
    }

    [AdminAuthorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult CategoryManagement()
    {
        return View();
    }

    [AdminAuthorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult ProductManagement()
    {
        return View();
    }

    [AdminAuthorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult CareerManagement()
    {
        return View();
    }

    #endregion

    #region Password Management

    [AdminAuthorize]
    public IActionResult ChangePassword()
    {
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [AdminAuthorize]
    public async Task<IActionResult> ChangePasswordPost([FromForm] AuthModels.PasswordChangeRequest request)
    {
        var sessionInfo = _sessionService.GetAdminSession();

        if (!sessionInfo.IsAuthenticated)
        {
            return RedirectToAction("Login");
        }

        if (!ModelState.IsValid)
        {
            ViewBag.Error = "Geçersiz şifre bilgileri";
            return View("ChangePassword");
        }

        request.UserId = sessionInfo.UserId;

        var result = await _passwordChangeService.ChangePasswordAsync(request);

        if (!result.Success)
        {
            ViewBag.Error = result.ErrorMessage;
            return View("ChangePassword");
        }

        _logger.LogInformation("User {Username} changed password successfully", sessionInfo.UserName);
        ViewBag.Success = "Şifreniz başarıyla değiştirildi.";
        return View("ChangePassword");
    }

    #endregion

    #region Product Management API

    [AdminAuthorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public async Task<IActionResult> GetProducts()
    {
        try
        {
            _logger.LogInformation("🔍 GetProducts API called");
            var products = await _productService.GetAllProductsAsync();
            
            _logger.LogInformation("✅ Products loaded: {Count}", products.Count);
            
            // Add cache-busting headers
            Response.Headers.Append("Cache-Control", "no-cache, no-store, must-revalidate");
            Response.Headers.Append("Pragma", "no-cache");
            Response.Headers.Append("Expires", "0");
            
            return Json(new { success = true, products });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Error getting products");
            return Json(new { success = false, error = "Ürünler yüklenirken bir hata oluştu" });
        }
    }

    [HttpPost]
    [AdminAuthorize]
    [IgnoreAntiforgeryToken]
    public async Task<IActionResult> SaveProduct([FromBody] ProductDetailViewModel product)
    {
        try
        {
            // Validate plain text length of description (before ModelState validation)
            if (!string.IsNullOrEmpty(product.Description))
            {
                var plainText = System.Text.RegularExpressions.Regex.Replace(
                    product.Description, 
                    "<[^>]+>", 
                    string.Empty
                ).Trim();

                // Validate plain text length instead of HTML content length
                if (plainText.Length < 20)
                {
                    return Json(new { 
                        success = false, 
                        error = $"Açıklama metni en az 20 karakter olmalıdır (şu anda: {plainText.Length} karakter)" 
                    });
                }

                if (plainText.Length > 5000)
                {
                    return Json(new { 
                        success = false, 
                        error = $"Açıklama metni en fazla 5000 karakter olmalıdır (şu anda: {plainText.Length} karakter)" 
                    });
                }
            }
            else
            {
                return Json(new { success = false, error = "Açıklama gereklidir" });
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();

                _logger.LogWarning("Invalid product model: {Errors}", string.Join(", ", errors));
                return Json(new { success = false, error = "Geçersiz ürün verisi: " + string.Join(", ", errors) });
            }

            var result = await _productService.SaveProductAsync(product);

            if (result.Success)
            {
                _logger.LogInformation("Product saved: {Title}", product.Title);
            }

            return Json(new { success = result.Success, message = result.Message, error = result.Success ? null : result.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error saving product: {Title}", product.Title);
                return Json(new { success = false, error = "Ürün kaydedilirken bir hata oluştu" });
            }
        }

        [HttpPost]
        [AdminAuthorize]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteProduct(int id)
    {
        try
        {
            var result = await _productService.DeleteProductAsync(id);
            
            if (result.Success)
            {
                _logger.LogInformation("Product deleted: {Id}", id);
            }
            
            return Json(new { success = result.Success, message = result.Message, error = result.Success ? null : result.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting product: {Id}", id);
            return Json(new { success = false, error = "Ürün silinirken bir hata oluştu" });
        }
    }

    [HttpPost]
    [AdminAuthorize]
    [IgnoreAntiforgeryToken]
    public async Task<IActionResult> ReorderProducts([FromBody] List<int> productIds)
    {
        try
        {
            if (productIds == null || productIds.Count == 0)
            {
                return Json(new { success = false, error = "Geçersiz sıralama verisi" });
            }

            var result = await _productService.ReorderProductsAsync(productIds);
            
            if (result.Success)
            {
                _logger.LogInformation("Products reordered: {Count} items", productIds.Count);
            }
            
            return Json(new { success = result.Success, message = result.Message, error = result.Success ? null : result.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reordering products");
            return Json(new { success = false, error = "Sıralama güncellenirken bir hata oluştu" });
        }
    }

    #endregion
}
