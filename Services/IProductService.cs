using FintechYazilim.Models;

namespace FintechYazilim.Services;

/// <summary>
/// Product Service Interface
/// Single Responsibility: Product business logic operations
/// </summary>
public interface IProductService
{
    /// <summary>
    /// Get all active products ordered by sort order
    /// </summary>
    Task<IReadOnlyList<ProductDetailViewModel>> GetActiveProductsAsync();

    /// <summary>
    /// Get a product by slug
    /// </summary>
    Task<ProductDetailViewModel?> GetProductBySlugAsync(string slug);

    /// <summary>
    /// Get all products (for admin)
    /// </summary>
    Task<IReadOnlyList<ProductDetailViewModel>> GetAllProductsAsync();

    /// <summary>
    /// Save a product (add or update)
    /// </summary>
    Task<(bool Success, string Message)> SaveProductAsync(ProductDetailViewModel product);

    /// <summary>
    /// Delete a product
    /// </summary>
    Task<(bool Success, string Message)> DeleteProductAsync(int id);

    /// <summary>
    /// Reorder products
    /// </summary>
    Task<(bool Success, string Message)> ReorderProductsAsync(List<int> productIds);
}
