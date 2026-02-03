using FintechYazilim.Models;

namespace FintechYazilim.Services;

public interface IProductService
{
    IReadOnlyList<ProductDetailViewModel> GetAll();
    ProductDetailViewModel? GetBySlug(string slug);
}
