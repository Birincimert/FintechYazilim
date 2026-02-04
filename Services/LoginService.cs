using FintechYazilim.Models;

namespace FintechYazilim.Services;

/// <summary>
/// Login service interface
/// </summary>
public interface ILoginService
{
    Task<LoginResult> LoginAsync(LoginRequest request, string ipAddress);
    Task LogoutAsync(string userId, string userName);
}

/// <summary>
/// Login service implementation
/// Single Responsibility: Handles login/logout business logic
/// </summary>
public class LoginService : ILoginService
{
    private readonly IAdminAuthService _authService;
    private readonly ISessionService _sessionService;
    private readonly ILogger<LoginService> _logger;

    public LoginService(
        IAdminAuthService authService,
        ISessionService sessionService,
        ILogger<LoginService> logger)
    {
        _authService = authService;
        _sessionService = sessionService;
        _logger = logger;
    }

    public async Task<LoginResult> LoginAsync(LoginRequest request, string ipAddress)
    {
        // Input validation
        if (string.IsNullOrWhiteSpace(request.Username) || 
            string.IsNullOrWhiteSpace(request.Password))
        {
            return LoginResult.CreateFailure("Kullanıcı adı ve şifre gereklidir.");
        }

        // Check if user is locked out
        if (await _authService.IsUserLockedOutAsync(request.Username))
        {
            _logger.LogWarning(
                "Kilitli hesap giriş denemesi: {Username} - IP: {IpAddress}", 
                request.Username, ipAddress);
            
            return LoginResult.CreateFailure(
                "Hesabınız çok fazla hatalı giriş denemesi nedeniyle kilitlenmiştir. " +
                "Lütfen daha sonra tekrar deneyin.");
        }

        // Attempt login
        var (success, errorMessage, user) = await _authService.LoginAsync(
            request.Username, 
            request.Password);

        if (!success)
        {
            _logger.LogWarning(
                "Başarısız giriş denemesi: {Username} - IP: {IpAddress}", 
                request.Username, ipAddress);
            
            return LoginResult.CreateFailure(errorMessage ?? "Giriş başarısız.");
        }

        // Null check for user
        if (user is null)
        {
            _logger.LogError(
                "Login başarılı ancak user null: {Username}", 
                request.Username);
            
            return LoginResult.CreateFailure("Kullanıcı bilgileri alınamadı.");
        }

        // Set session
        _sessionService.SetAdminSession(user, request.RememberMe);

        _logger.LogInformation(
            "Başarılı giriş: {Username} ({UserId}) - IP: {IpAddress}", 
            request.Username, user.Id, ipAddress);

        return LoginResult.CreateSuccess(user);
    }

    public async Task LogoutAsync(string userId, string userName)
    {
        _logger.LogInformation(
            "Kullanıcı çıkış yaptı: {UserName} ({UserId})", 
            userName, userId);
        
        _sessionService.ClearSession();
        
        await Task.CompletedTask;
    }
}
