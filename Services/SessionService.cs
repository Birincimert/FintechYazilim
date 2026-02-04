using FintechYazilim.Models;

namespace FintechYazilim.Services;

/// <summary>
/// Admin session information
/// </summary>
public class AdminSessionInfo
{
    public string UserId { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public bool IsAuthenticated => !string.IsNullOrEmpty(UserId);
}

/// <summary>
/// Session management service interface
/// </summary>
public interface ISessionService
{
    void SetAdminSession(AdminUser user, bool rememberMe = false);
    AdminSessionInfo GetAdminSession();
    void ClearSession();
    bool IsAuthenticated();
}

/// <summary>
/// Session management service implementation
/// Single Responsibility: Only manages session operations
/// </summary>
public class SessionService : ISessionService
{
    private const string AdminSessionKey = "AdminUserId";
    private const string AdminRoleKey = "AdminRole";
    private const string AdminNameKey = "AdminName";
    private const string SessionTimeoutKey = "SessionTimeout";

    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly ILogger<SessionService> _logger;

    public SessionService(
        IHttpContextAccessor httpContextAccessor,
        ILogger<SessionService> logger)
    {
        _httpContextAccessor = httpContextAccessor;
        _logger = logger;
    }

    private ISession Session => 
        _httpContextAccessor.HttpContext?.Session 
        ?? throw new InvalidOperationException("Session is not available");

    public void SetAdminSession(AdminUser user, bool rememberMe = false)
    {
        try
        {
            Session.SetString(AdminSessionKey, user.Id);
            Session.SetString(AdminRoleKey, user.Role);
            Session.SetString(AdminNameKey, user.FullName);

            if (rememberMe)
            {
                Session.SetInt32(SessionTimeoutKey, 720); // 12 hours
            }

            _logger.LogInformation("Session created for user: {UserId}", user.Id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error setting admin session for user: {UserId}", user.Id);
            throw;
        }
    }

    public AdminSessionInfo GetAdminSession()
    {
        try
        {
            return new AdminSessionInfo
            {
                UserId = Session.GetString(AdminSessionKey) ?? string.Empty,
                UserName = Session.GetString(AdminNameKey) ?? string.Empty,
                Role = Session.GetString(AdminRoleKey) ?? string.Empty
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting admin session");
            return new AdminSessionInfo();
        }
    }

    public void ClearSession()
    {
        try
        {
            var sessionInfo = GetAdminSession();
            Session.Clear();
            _logger.LogInformation("Session cleared for user: {UserId}", sessionInfo.UserId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error clearing session");
            throw;
        }
    }

    public bool IsAuthenticated()
    {
        try
        {
            var userId = Session.GetString(AdminSessionKey);
            return !string.IsNullOrEmpty(userId);
        }
        catch
        {
            return false;
        }
    }
}
