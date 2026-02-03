using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace FintechYazilim.Controllers
{
    public class AdminController : Controller
    {
        private const string AdminSessionKey = "AdminLoggedIn";
        private const string AdminUsername = "admin@fintechyazilim.com";
        private const string AdminPassword = "99Salman99*";
        private readonly ILogger<AdminController> _logger;

        public AdminController(ILogger<AdminController> logger)
        {
            _logger = logger;
        }

        public override void OnActionExecuting(ActionExecutingContext context)
        {
            var action = context.ActionDescriptor.RouteValues["action"];
            if (!string.Equals(action, "Login", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(HttpContext.Session.GetString(AdminSessionKey), "true", StringComparison.OrdinalIgnoreCase))
            {
                context.Result = RedirectToAction("Login");
                return;
            }

            base.OnActionExecuting(context);
        }

        public IActionResult Login()
        {
            if (string.Equals(HttpContext.Session.GetString(AdminSessionKey), "true", StringComparison.OrdinalIgnoreCase))
            {
                return RedirectToAction("Dashboard");
            }

            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Login(string username, string password)
        {
            if (string.Equals(username?.Trim(), AdminUsername, StringComparison.OrdinalIgnoreCase) &&
                string.Equals(password, AdminPassword, StringComparison.Ordinal))
            {
                HttpContext.Session.SetString(AdminSessionKey, "true");
                return RedirectToAction("Dashboard");
            }

            ViewBag.Error = "Kullanıcı adı veya şifre hatalı.";
            return View();
        }

        public IActionResult Dashboard()
        {
            return View();
        }

        public IActionResult BlogManagement()
        {
            return View();
        }

        public IActionResult CareerManagement()
        {
            return View();
        }
    }
}
