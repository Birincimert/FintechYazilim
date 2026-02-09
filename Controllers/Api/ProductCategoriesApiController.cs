using FintechYazilim.Models;
using FintechYazilim.Services;
using Microsoft.AspNetCore.Mvc;

namespace FintechYazilim.Controllers.Api;

/// <summary>
/// Product Categories API Controller
/// RESTful API for product category operations
/// </summary>
[Route("api/[controller]")]
[ApiController]
public class ProductCategoriesApiController : ControllerBase
{
    private readonly IProductCategoryService _categoryService;
    private readonly ILogger<ProductCategoriesApiController> _logger;

    public ProductCategoriesApiController(
        IProductCategoryService categoryService,
        ILogger<ProductCategoriesApiController> logger)
    {
        _categoryService = categoryService;
        _logger = logger;
    }

    /// <summary>
    /// GET: api/ProductCategoriesApi
    /// Get all categories (for admin)
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        try
        {
            var categories = await _categoryService.GetAllCategoriesAsync();
            return Ok(new { categories });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting categories");
            return StatusCode(500, new { message = "Kategoriler yüklenirken bir hata oluştu" });
        }
    }

    /// <summary>
    /// GET: api/ProductCategoriesApi/{slug}
    /// Get category by slug
    /// </summary>
    [HttpGet("{slug}")]
    public async Task<IActionResult> GetCategoryBySlug(string slug)
    {
        try
        {
            var category = await _categoryService.GetCategoryBySlugAsync(slug);
            if (category == null)
            {
                return NotFound(new { message = "Kategori bulunamadı" });
            }
            return Ok(category);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting category: {Slug}", slug);
            return StatusCode(500, new { message = "Kategori yüklenirken bir hata oluştu" });
        }
    }

    /// <summary>
    /// POST: api/ProductCategoriesApi
    /// Create or update category
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> SaveCategory([FromBody] ProductCategoryViewModel category)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var (success, message) = await _categoryService.SaveCategoryAsync(category);
            
            if (success)
            {
                return Ok(new { message });
            }
            else
            {
                return BadRequest(new { message });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving category");
            return StatusCode(500, new { message = "Kategori kaydedilirken bir hata oluştu" });
        }
    }

    /// <summary>
    /// DELETE: api/ProductCategoriesApi/{id}
    /// Delete category
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        try
        {
            var (success, message) = await _categoryService.DeleteCategoryAsync(id);
            
            if (success)
            {
                return Ok(new { message });
            }
            else
            {
                return NotFound(new { message });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting category: {Id}", id);
            return StatusCode(500, new { message = "Kategori silinirken bir hata oluştu" });
        }
    }

    /// <summary>
    /// PUT: api/ProductCategoriesApi/reorder
    /// Reorder categories
    /// </summary>
    [HttpPut("reorder")]
    public async Task<IActionResult> ReorderCategories([FromBody] List<int> categoryIds)
    {
        try
        {
            var (success, message) = await _categoryService.ReorderCategoriesAsync(categoryIds);
            
            if (success)
            {
                return Ok(new { message });
            }
            else
            {
                return BadRequest(new { message });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reordering categories");
            return StatusCode(500, new { message = "Sıralama güncellenirken bir hata oluştu" });
        }
    }
}
