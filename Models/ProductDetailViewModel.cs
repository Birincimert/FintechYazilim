using System.ComponentModel.DataAnnotations;

namespace FintechYazilim.Models;

public class ProductDetailViewModel
{
    public int Id { get; set; }
    
    [Required(ErrorMessage = "Slug gereklidir")]
    [StringLength(200, ErrorMessage = "Slug en fazla 200 karakter olabilir")]
    [RegularExpression(@"^[a-z0-9-]+$", ErrorMessage = "Slug sadece küçük harf, rakam ve tire içerebilir")]
    public string Slug { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Başlık gereklidir")]
    [StringLength(200, MinimumLength = 3, ErrorMessage = "Başlık 3-200 karakter arasında olmalıdır")]
    public string Title { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Kısa açıklama gereklidir")]
    [StringLength(500, MinimumLength = 10, ErrorMessage = "Kısa açıklama 10-500 karakter arasında olmalıdır")]
    public string ShortDescription { get; set; } = string.Empty;
    
     [Required(ErrorMessage = "Açıklama gereklidir")]
    public string Description { get; set; } = string.Empty;
    
    [MinLength(1, ErrorMessage = "En az bir görsel gereklidir")]
    [MaxLength(10, ErrorMessage = "En fazla 10 görsel eklenebilir")]
    public List<string> Images { get; set; } = new();

    [MinLength(1, ErrorMessage = "En az bir özellik gereklidir")]
    [MaxLength(20, ErrorMessage = "En fazla 20 özellik eklenebilir")]
    public List<string> KeyFeatures { get; set; } = new();

    [StringLength(100, ErrorMessage = "Navbar icon adı en fazla 100 karakter olabilir")]
    public string NavbarIconName { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
    
    [Range(0, int.MaxValue, ErrorMessage = "Sıralama değeri 0 veya daha büyük olmalıdır")]
    public int SortOrder { get; set; }
    
    public string CreatedDate { get; set; } = string.Empty;
    public string UpdatedDate { get; set; } = string.Empty;
}
