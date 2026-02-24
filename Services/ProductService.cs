using FintechYazilim.Models;
using FintechYazilim.Repositories;

namespace FintechYazilim.Services;

/// <summary>
/// Product Service Implementation
/// Single Responsibility: Product business logic only
/// Open/Closed: Extends functionality without modifying existing code
/// Dependency Inversion: Depends on IDataRepository abstraction
/// </summary>
public class ProductService : IProductService
{
    private readonly IDataRepository<ProductsData> _repository;
    private readonly ILogger<ProductService> _logger;

    public ProductService(
        IDataRepository<ProductsData> repository,
        ILogger<ProductService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<IReadOnlyList<ProductDetailViewModel>> GetActiveProductsAsync()
    {
        try
        {
            var data = await _repository.GetDataAsync("Products");

            if (data?.Products == null)
            {
                _logger.LogWarning("No products found or products data is null");
                return Array.Empty<ProductDetailViewModel>();
            }

            var activeProducts = data.Products
                .Where(p => p.IsActive)
                .OrderBy(p => p.SortOrder)
                .ToList()
                .AsReadOnly();

            _logger.LogInformation("Loaded {Count} active products", activeProducts.Count);
            return activeProducts;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading active products");
            return Array.Empty<ProductDetailViewModel>();
        }
    }

    public async Task<ProductDetailViewModel?> GetProductBySlugAsync(string slug)
    {
        if (string.IsNullOrWhiteSpace(slug))
        {
            _logger.LogWarning("GetProductBySlugAsync called with empty slug");
            return null;
        }

        try
        {
            var products = await GetActiveProductsAsync();
            var product = products.FirstOrDefault(p =>
                string.Equals(p.Slug, slug, StringComparison.OrdinalIgnoreCase));

            if (product == null)
            {
                _logger.LogWarning("Product not found with slug: {Slug}", slug);
            }

            return product;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting product by slug: {Slug}", slug);
            return null;
        }
    }

    public async Task<IReadOnlyList<ProductDetailViewModel>> GetAllProductsAsync()
    {
        try
        {
            var data = await _repository.GetDataAsync("Products");

            if (data?.Products == null)
            {
                _logger.LogWarning("No products found or products data is null");
                return Array.Empty<ProductDetailViewModel>();
            }

            var allProducts = data.Products
                .OrderBy(p => p.SortOrder)
                .ToList()
                .AsReadOnly();

            _logger.LogInformation("Loaded {Count} products for admin", allProducts.Count);
            return allProducts;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading all products");
            return Array.Empty<ProductDetailViewModel>();
        }
    }

    public async Task<(bool Success, string Message)> SaveProductAsync(ProductDetailViewModel product)
    {
        try
        {
            var data = await _repository.GetDataAsync("Products");
            
            if (data == null)
            {
                data = new ProductsData { Products = new List<ProductDetailViewModel>() };
            }

            if (data.Products == null)
            {
                data.Products = new List<ProductDetailViewModel>();
            }

            if (product.Id == 0)
            {
                // Add new product
                product.Id = data.Products.Any() ? data.Products.Max(p => p.Id) + 1 : 1;
                product.SortOrder = data.Products.Any() ? data.Products.Max(p => p.SortOrder) + 1 : 0;
                product.CreatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                product.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                data.Products.Add(product);
                
                await _repository.SaveDataAsync(data, "Products");
                _logger.LogInformation("New product added: {Title} (ID: {Id})", product.Title, product.Id);
                return (true, "Ürün başarıyla eklendi");
            }
            else
            {
                // Update existing product
                var existingProduct = data.Products.FirstOrDefault(p => p.Id == product.Id);
                if (existingProduct == null)
                {
                    _logger.LogWarning("Product not found for update: {Id}", product.Id);
                    return (false, "Ürün bulunamadı");
                }

                // Update fields
                existingProduct.Title = product.Title;
                existingProduct.Slug = product.Slug;
                existingProduct.ShortDescription = product.ShortDescription;
                existingProduct.Description = product.Description;
                existingProduct.Images = product.Images;
                existingProduct.KeyFeatures = product.KeyFeatures;
                // Ensure navbar icon selection is persisted when updating
                existingProduct.NavbarIconName = product.NavbarIconName;
                existingProduct.IsActive = product.IsActive;
                existingProduct.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");

                await _repository.SaveDataAsync(data, "Products");
                _logger.LogInformation("Product updated: {Title} (ID: {Id})", product.Title, product.Id);
                return (true, "Ürün başarıyla güncellendi");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving product: {Title}", product.Title);
            return (false, "Ürün kaydedilirken bir hata oluştu");
        }
    }

    public async Task<(bool Success, string Message)> DeleteProductAsync(int id)
    {
        try
        {
            var data = await _repository.GetDataAsync("Products");
            
            if (data?.Products == null)
            {
                return (false, "Ürün verisi bulunamadı");
            }

            var product = data.Products.FirstOrDefault(p => p.Id == id);
            if (product == null)
            {
                _logger.LogWarning("Product not found for deletion: {Id}", id);
                return (false, "Ürün bulunamadı");
            }

            data.Products.Remove(product);
            await _repository.SaveDataAsync(data, "Products");
            
            _logger.LogInformation("Product deleted: {Title} (ID: {Id})", product.Title, id);
            return (true, "Ürün başarıyla silindi");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting product: {Id}", id);
            return (false, "Ürün silinirken bir hata oluştu");
        }
    }

    public async Task<(bool Success, string Message)> ReorderProductsAsync(List<int> productIds)
    {
        try
        {
            var data = await _repository.GetDataAsync("Products");
            
            if (data?.Products == null)
            {
                return (false, "Ürün verisi bulunamadı");
            }

            // Update sort order based on the new order
            for (int i = 0; i < productIds.Count; i++)
            {
                var product = data.Products.FirstOrDefault(p => p.Id == productIds[i]);
                if (product != null)
                {
                    product.SortOrder = i;
                    product.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
            }

            await _repository.SaveDataAsync(data, "Products");
            _logger.LogInformation("Product order updated for {Count} products", productIds.Count);
            return (true, "Ürün sıralaması güncellendi");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reordering products");
            return (false, "Sıralama güncellenirken bir hata oluştu");
        }
    }
}
