using FintechYazilim.Models;
using FintechYazilim.Repositories;

namespace FintechYazilim.Services;

/// <summary>
/// Product Category Service Implementation
/// Single Responsibility: Product Category business logic only
/// </summary>
public class ProductCategoryService : IProductCategoryService
{
    private readonly IDataRepository<ProductCategoriesData> _categoryRepository;
    private readonly IDataRepository<ProductsData> _productRepository;
    private readonly ILogger<ProductCategoryService> _logger;

    public ProductCategoryService(
        IDataRepository<ProductCategoriesData> categoryRepository,
        IDataRepository<ProductsData> productRepository,
        ILogger<ProductCategoryService> logger)
    {
        _categoryRepository = categoryRepository;
        _productRepository = productRepository;
        _logger = logger;
    }

    public async Task<IReadOnlyList<ProductCategoryViewModel>> GetActiveCategoriesAsync()
    {
        try
        {
            var data = await _categoryRepository.GetDataAsync("Categories");

            if (data?.Categories == null)
            {
                _logger.LogWarning("No categories found or categories data is null");
                return Array.Empty<ProductCategoryViewModel>();
            }

            var activeCategories = data.Categories
                .Where(c => c.IsActive)
                .OrderBy(c => c.SortOrder)
                .ToList();

            // Load products for each category
            await LoadCategoryProductsAsync(activeCategories);

            _logger.LogInformation("Loaded {Count} active categories", activeCategories.Count);
            return activeCategories.AsReadOnly();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading active categories");
            return Array.Empty<ProductCategoryViewModel>();
        }
    }

    public async Task<ProductCategoryViewModel?> GetCategoryBySlugAsync(string slug)
    {
        if (string.IsNullOrWhiteSpace(slug))
        {
            _logger.LogWarning("GetCategoryBySlugAsync called with empty slug");
            return null;
        }

        try
        {
            _logger.LogInformation("🔍 Fetching category by slug: '{Slug}'", slug);
            
            var data = await _categoryRepository.GetDataAsync("Categories");
            
            if (data?.Categories == null)
            {
                _logger.LogWarning("❌ No categories data loaded!");
                return null;
            }

            _logger.LogInformation("📊 Total categories in data: {Count}", data.Categories.Count);
            _logger.LogInformation("📋 Available slugs: {Slugs}", 
                string.Join(", ", data.Categories.Select(c => $"'{c.Slug}'")));

            var category = data.Categories.FirstOrDefault(c =>
                string.Equals(c.Slug, slug, StringComparison.OrdinalIgnoreCase));

            if (category == null)
            {
                _logger.LogWarning("❌ Category not found with slug: '{Slug}'", slug);
                return null;
            }

            _logger.LogInformation("✅ Category found: '{Title}' (ID: {Id})", category.Title, category.Id);

            // Load products for the category
            await LoadCategoryProductsAsync(new List<ProductCategoryViewModel> { category });

            return category;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting category by slug: {Slug}", slug);
            return null;
        }
    }

    public async Task<IReadOnlyList<ProductCategoryViewModel>> GetAllCategoriesAsync()
    {
        try
        {
            var data = await _categoryRepository.GetDataAsync("Categories");

            if (data?.Categories == null)
            {
                _logger.LogWarning("No categories found or categories data is null");
                return Array.Empty<ProductCategoryViewModel>();
            }

            var allCategories = data.Categories
                .OrderBy(c => c.SortOrder)
                .ToList();

            // Load products for each category
            await LoadCategoryProductsAsync(allCategories);

            _logger.LogInformation("Loaded {Count} categories for admin", allCategories.Count);
            return allCategories.AsReadOnly();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading all categories");
            return Array.Empty<ProductCategoryViewModel>();
        }
    }

    public async Task<(bool Success, string Message)> SaveCategoryAsync(ProductCategoryViewModel category)
    {
        try
        {
            var data = await _categoryRepository.GetDataAsync("Categories");
            
            if (data == null)
            {
                data = new ProductCategoriesData { Categories = new List<ProductCategoryViewModel>() };
            }

            if (data.Categories == null)
            {
                data.Categories = new List<ProductCategoryViewModel>();
            }

            if (category.Id == 0)
            {
                // Add new category
                category.Id = data.Categories.Any() ? data.Categories.Max(c => c.Id) + 1 : 1;
                category.SortOrder = data.Categories.Any() ? data.Categories.Max(c => c.SortOrder) + 1 : 0;
                category.CreatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                category.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                data.Categories.Add(category);
                
                await _categoryRepository.SaveDataAsync(data, "Categories");
                _logger.LogInformation("New category added: {Title} (ID: {Id})", category.Title, category.Id);
                return (true, "Kategori başarıyla eklendi");
            }
            else
            {
                // Update existing category
                var existingCategory = data.Categories.FirstOrDefault(c => c.Id == category.Id);
                if (existingCategory == null)
                {
                    _logger.LogWarning("Category not found for update: {Id}", category.Id);
                    return (false, "Kategori bulunamadı");
                }

                // Update fields
                existingCategory.Title = category.Title;
                existingCategory.Slug = category.Slug;
                existingCategory.ShortDescription = category.ShortDescription;
                existingCategory.Description = category.Description;
                existingCategory.Icon = category.Icon;
                existingCategory.HeaderImage = category.HeaderImage;
                existingCategory.Features = category.Features;
                existingCategory.ProductIds = category.ProductIds;
                existingCategory.IsActive = category.IsActive;
                existingCategory.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");

                await _categoryRepository.SaveDataAsync(data, "Categories");
                _logger.LogInformation("Category updated: {Title} (ID: {Id})", category.Title, category.Id);
                return (true, "Kategori başarıyla güncellendi");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving category: {Title}", category.Title);
            return (false, "Kategori kaydedilirken bir hata oluştu");
        }
    }

    public async Task<(bool Success, string Message)> DeleteCategoryAsync(int id)
    {
        try
        {
            var data = await _categoryRepository.GetDataAsync("Categories");
            
            if (data?.Categories == null)
            {
                return (false, "Kategori verisi bulunamadı");
            }

            var category = data.Categories.FirstOrDefault(c => c.Id == id);
            if (category == null)
            {
                _logger.LogWarning("Category not found for deletion: {Id}", id);
                return (false, "Kategori bulunamadı");
            }

            data.Categories.Remove(category);
            await _categoryRepository.SaveDataAsync(data, "Categories");
            
            _logger.LogInformation("Category deleted: {Title} (ID: {Id})", category.Title, id);
            return (true, "Kategori başarıyla silindi");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting category: {Id}", id);
            return (false, "Kategori silinirken bir hata oluştu");
        }
    }

    public async Task<(bool Success, string Message)> ReorderCategoriesAsync(List<int> categoryIds)
    {
        try
        {
            var data = await _categoryRepository.GetDataAsync("Categories");
            
            if (data?.Categories == null)
            {
                return (false, "Kategori verisi bulunamadı");
            }

            // Update sort order based on the new order
            for (int i = 0; i < categoryIds.Count; i++)
            {
                var category = data.Categories.FirstOrDefault(c => c.Id == categoryIds[i]);
                if (category != null)
                {
                    category.SortOrder = i;
                    category.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
            }

            await _categoryRepository.SaveDataAsync(data, "Categories");
            _logger.LogInformation("Category order updated for {Count} categories", categoryIds.Count);
            return (true, "Kategori sıralaması güncellendi");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reordering categories");
            return (false, "Sıralama güncellenirken bir hata oluştu");
        }
    }

    // Private helper method to load products for categories
    private async Task LoadCategoryProductsAsync(List<ProductCategoryViewModel> categories)
    {
        try
        {
            var productsData = await _productRepository.GetDataAsync("Products");
            if (productsData?.Products == null) return;

            var allProducts = productsData.Products.Where(p => p.IsActive).ToList();

            foreach (var category in categories)
            {
                // Order products by the sequence of ProductIds so admin-defined order is reflected in UI
                category.Products = allProducts
                    .Where(p => category.ProductIds.Contains(p.Id))
                    .OrderBy(p => category.ProductIds.IndexOf(p.Id))
                    .ThenBy(p => p.SortOrder)
                    .ToList();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading products for categories");
        }
    }
}
