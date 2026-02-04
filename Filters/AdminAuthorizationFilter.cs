using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using FintechYazilim.Services;

namespace FintechYazilim.Filters;

/// <summary>
/// Admin authorization attribute
/// Single Responsibility: Only handles admin authorization
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = false)]
public class AdminAuthorizeAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        // Get session service from DI
        var sessionService = context.HttpContext.RequestServices
            .GetService<ISessionService>();

        if (sessionService == null)
        {
            context.Result = new StatusCodeResult(StatusCodes.Status500InternalServerError);
            return;
        }

        // Check authentication
        if (!sessionService.IsAuthenticated())
        {
            context.Result = new RedirectToActionResult("Login", "Admin", null);
            return;
        }

        // Set ViewData for layout (instead of ViewBag)
        var sessionInfo = sessionService.GetAdminSession();
        context.HttpContext.Items["AdminName"] = sessionInfo.UserName;
        context.HttpContext.Items["AdminRole"] = sessionInfo.Role;
    }
}

/// <summary>
/// Allows anonymous access to admin actions
/// </summary>
[AttributeUsage(AttributeTargets.Method, AllowMultiple = false)]
public class AllowAnonymousAdminAttribute : Attribute
{
}

/// <summary>
/// Global admin authorization filter
/// Applies to all admin controller actions except those with AllowAnonymousAdmin attribute
/// </summary>
public class AdminAuthorizationFilter : IAsyncAuthorizationFilter
{
    private readonly ISessionService _sessionService;
    private readonly ILogger<AdminAuthorizationFilter> _logger;

    public AdminAuthorizationFilter(
        ISessionService sessionService,
        ILogger<AdminAuthorizationFilter> logger)
    {
        _sessionService = sessionService;
        _logger = logger;
    }

    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        // Check if action has AllowAnonymousAdmin attribute
        var hasAllowAnonymous = context.ActionDescriptor.EndpointMetadata
            .Any(m => m is AllowAnonymousAdminAttribute);

        if (hasAllowAnonymous)
        {
            return; // Skip authorization
        }

        // Check if it's admin controller
        var controllerName = context.RouteData.Values["controller"]?.ToString();
        if (!string.Equals(controllerName, "Admin", StringComparison.OrdinalIgnoreCase))
        {
            return; // Not admin controller, skip
        }

        // Check authentication
        if (!_sessionService.IsAuthenticated())
        {
            _logger.LogWarning("Unauthorized access attempt to admin area from IP: {IpAddress}",
                context.HttpContext.Connection.RemoteIpAddress);
            
            context.Result = new RedirectToActionResult("Login", "Admin", null);
            return;
        }

        // Set HttpContext Items for layout (can be accessed in views via ViewContext)
        var sessionInfo = _sessionService.GetAdminSession();
        context.HttpContext.Items["AdminName"] = sessionInfo.UserName;
        context.HttpContext.Items["AdminRole"] = sessionInfo.Role;

        await Task.CompletedTask;
    }
}
