using FintechYazilim.Models;

namespace FintechYazilim.Services;

/// <summary>
/// Product Category Service Interface
/// Single Responsibility: Product Category business logic operations
/// </summary>
public interface IProductCategoryService
{
    /// <summary>
    /// Get all active categories
    /// </summary>
    Task<IReadOnlyList<ProductCategoryViewModel>> GetActiveCategoriesAsync();

    /// <summary>
    /// Get a category by slug with its products
    /// </summary>
    Task<ProductCategoryViewModel?> GetCategoryBySlugAsync(string slug);

    /// <summary>
    /// Get all categories for admin
    /// </summary>
    Task<IReadOnlyList<ProductCategoryViewModel>> GetAllCategoriesAsync();

    /// <summary>
    /// Save (create or update) a category
    /// </summary>
    Task<(bool Success, string Message)> SaveCategoryAsync(ProductCategoryViewModel category);

    /// <summary>
    /// Delete a category
    /// </summary>
    Task<(bool Success, string Message)> DeleteCategoryAsync(int id);

    /// <summary>
    /// Reorder categories
    /// </summary>
    Task<(bool Success, string Message)> ReorderCategoriesAsync(List<int> categoryIds);
}
