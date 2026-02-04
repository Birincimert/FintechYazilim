using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using FintechYazilim.Models;

namespace FintechYazilim.Controllers.Api;

[Route("api/[controller]")]
[ApiController]
public class ProductsApiController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;
    private readonly ILogger<ProductsApiController> _logger;
    private readonly string _filePath;

    public ProductsApiController(
        IWebHostEnvironment environment,
        IConfiguration configuration,
        ILogger<ProductsApiController> logger)
    {
        _environment = environment;
        _configuration = configuration;
        _logger = logger;

        var relativePath = _configuration["DataPaths:Products"] ?? "App_Data/products.json";
        _filePath = Path.Combine(_environment.ContentRootPath, relativePath);
    }

    private const string AdminSessionKey = "AdminUserId";

    private bool IsAuthenticated()
    {
        return !string.IsNullOrEmpty(HttpContext.Session.GetString(AdminSessionKey));
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            if (!System.IO.File.Exists(_filePath))
            {
                return Ok(new { products = new List<ProductDetailViewModel>() });
            }

            var json = await System.IO.File.ReadAllTextAsync(_filePath);
            var data = JsonSerializer.Deserialize<ProductsData>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            return Ok(data);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ürünler yüklenirken hata oluştu");
            return StatusCode(500, new { error = "Ürünler yüklenirken hata oluştu" });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            if (!System.IO.File.Exists(_filePath))
            {
                return NotFound();
            }

            var json = await System.IO.File.ReadAllTextAsync(_filePath);
            var data = JsonSerializer.Deserialize<ProductsData>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            var product = data?.Products.FirstOrDefault(p => p.Id == id);
            if (product == null)
            {
                return NotFound();
            }

            return Ok(product);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ürün yüklenirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "Ürün yüklenirken hata oluştu" });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProductDetailViewModel product)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            
            // Generate new ID
            product.Id = data.Products.Any() ? data.Products.Max(p => p.Id) + 1 : 1;
            product.CreatedDate = DateTime.Now.ToString("yyyy-MM-dd");
            product.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd");

            data.Products.Add(product);
            await SaveDataAsync(data);

            _logger.LogInformation("Yeni ürün oluşturuldu: {ProductId} - {ProductTitle}", product.Id, product.Title);
            return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ürün oluşturulurken hata oluştu");
            return StatusCode(500, new { error = "Ürün oluşturulurken hata oluştu" });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] ProductDetailViewModel product)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            var existingProduct = data.Products.FirstOrDefault(p => p.Id == id);

            if (existingProduct == null)
            {
                return NotFound();
            }

            // Update properties
            existingProduct.Slug = product.Slug;
            existingProduct.Title = product.Title;
            existingProduct.ShortDescription = product.ShortDescription;
            existingProduct.Description = product.Description;
            existingProduct.Images = product.Images;
            existingProduct.KeyFeatures = product.KeyFeatures;
            existingProduct.IsActive = product.IsActive;
            existingProduct.SortOrder = product.SortOrder;
            existingProduct.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd");

            await SaveDataAsync(data);

            _logger.LogInformation("Ürün güncellendi: {ProductId} - {ProductTitle}", id, product.Title);
            return Ok(existingProduct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ürün güncellenirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "Ürün güncellenirken hata oluştu" });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            var product = data.Products.FirstOrDefault(p => p.Id == id);

            if (product == null)
            {
                return NotFound();
            }

            data.Products.Remove(product);
            await SaveDataAsync(data);

            _logger.LogInformation("Ürün silindi: {ProductId} - {ProductTitle}", id, product.Title);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ürün silinirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "Ürün silinirken hata oluştu" });
        }
    }

    private async Task<ProductsData> LoadDataAsync()
    {
        try
        {
            if (System.IO.File.Exists(_filePath))
            {
                var json = await System.IO.File.ReadAllTextAsync(_filePath);
                return JsonSerializer.Deserialize<ProductsData>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }) ?? new ProductsData();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ürün verisi yüklenirken hata oluştu");
        }

        return new ProductsData();
    }

    private async Task SaveDataAsync(ProductsData data)
    {
        try
        {
            // Ensure directory exists
            var directory = Path.GetDirectoryName(_filePath);
            if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
            {
                Directory.CreateDirectory(directory);
            }

            var json = JsonSerializer.Serialize(data, new JsonSerializerOptions
            {
                WriteIndented = true,
                Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
            });

            await System.IO.File.WriteAllTextAsync(_filePath, json);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ürün verisi kaydedilirken hata oluştu");
            throw;
        }
    }
}
