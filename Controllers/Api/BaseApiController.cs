using Microsoft.AspNetCore.Mvc;
using FintechYazilim.Services;

namespace FintechYazilim.Controllers.Api;

/// <summary>
/// Base API controller with common functionality
/// Single Responsibility: Provides common API operations
/// </summary>
[Route("api/[controller]")]
[ApiController]
public abstract class BaseApiController : ControllerBase
{
    protected readonly ISessionService SessionService;
    protected readonly ILogger Logger;

    protected BaseApiController(
        ISessionService sessionService,
        ILogger logger)
    {
        SessionService = sessionService;
        Logger = logger;
    }

    /// <summary>
    /// Check if user is authenticated
    /// </summary>
    protected bool IsAuthenticated()
    {
        return SessionService.IsAuthenticated();
    }

    /// <summary>
    /// Get current user session info
    /// </summary>
    protected AdminSessionInfo GetCurrentSession()
    {
        return SessionService.GetAdminSession();
    }

    /// <summary>
    /// Return unauthorized response
    /// </summary>
    protected IActionResult UnauthorizedResponse()
    {
        Logger.LogWarning("Unauthorized API access from IP: {IpAddress}",
            HttpContext.Connection.RemoteIpAddress);
        return Unauthorized(new { error = "Yetkilendirme gereklidir." });
    }

    /// <summary>
    /// Return error response
    /// </summary>
    protected IActionResult ErrorResponse(string message, int statusCode = 500)
    {
        return StatusCode(statusCode, new { error = message });
    }

    /// <summary>
    /// Return success response
    /// </summary>
    protected IActionResult SuccessResponse(object data)
    {
        return Ok(data);
    }

    /// <summary>
    /// Return not found response
    /// </summary>
    protected IActionResult NotFoundResponse(string message = "İstenen kayıt bulunamadı.")
    {
        return NotFound(new { error = message });
    }
}
