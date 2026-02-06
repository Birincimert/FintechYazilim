using System.Diagnostics;
using FintechYazilim.Models;
using FintechYazilim.Services;
using Microsoft.AspNetCore.Mvc;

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
        private readonly IConfiguration _configuration;

        public HomeController(
            ILogger<HomeController> logger,
            IProductService productService,
            IConfiguration configuration)
        {
            _logger = logger;
            _productService = productService;
            _configuration = configuration;
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByHeader = "User-Agent")]
        public IActionResult Index()
        {
            return View();
        }

        [ResponseCache(Duration = 600, Location = ResponseCacheLocation.Any, VaryByHeader = "User-Agent")]
        public async Task<IActionResult> Products()
        {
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

        [ResponseCache(Duration = 600, Location = ResponseCacheLocation.Any, VaryByQueryKeys = new[] { "slug" })]
        public async Task<IActionResult> ProductDetail(string slug)
        {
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
        public IActionResult Contact()
        {
            return View();
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
        public IActionResult About()
        {
            return View();
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
        public IActionResult Career()
        {
            return View();
        }

        public async Task<IActionResult> CareerApply(string position, int? jobId)
        {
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
        public IActionResult Blog()
        {
            return View();
        }

        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByQueryKeys = new[] { "id" })]
        public IActionResult BlogDetail(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
            {
                _logger.LogWarning("BlogDetail called with empty id");
                return NotFound();
            }

            ViewBag.BlogId = id;
            return View();
        }

        [ResponseCache(Duration = 86400, Location = ResponseCacheLocation.Any)]
        public IActionResult Privacy()
        {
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
    }
}
