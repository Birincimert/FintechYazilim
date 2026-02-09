using FintechYazilim.Services;
using Microsoft.AspNetCore.Mvc;

namespace FintechYazilim.ViewComponents
{
    public class NavbarCategoriesViewComponent : ViewComponent
    {
        private readonly IProductCategoryService _categoryService;

        public NavbarCategoriesViewComponent(IProductCategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        public async Task<IViewComponentResult> InvokeAsync()
        {
            try
            {
                var categories = await _categoryService.GetActiveCategoriesAsync();
                return View(categories.ToList()); // ← Burada ToList() ekle!
            }
            catch (Exception ex)
            {
                // Log error and return empty view
                return View(new List<Models.ProductCategoryViewModel>());
            }
        }
    }
}
