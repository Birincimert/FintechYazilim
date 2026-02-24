namespace FintechYazilim.Models;

/// <summary>
/// Product Category View Model
/// Represents a product category with its details and associated products
/// </summary>
public class ProductCategoryViewModel
{
    public int Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string ShortDescription { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public string NavbarIconName { get; set; } = string.Empty;
    public string HeaderImage { get; set; } = string.Empty;
    public List<Feature> Features { get; set; } = new();
    public List<int> ProductIds { get; set; } = new();
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
    public string CreatedDate { get; set; } = string.Empty;
    public string UpdatedDate { get; set; } = string.Empty;
    
    // Navigation property (will be populated in service)
    public List<ProductDetailViewModel> Products { get; set; } = new();
}

/// <summary>
/// Container for product categories data (JSON structure)
/// </summary>
public class ProductCategoriesData
{
    public List<ProductCategoryViewModel> Categories { get; set; } = new();
}

/// <summary>
/// Represents a feature of a product category
/// </summary>
public class Feature
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}
