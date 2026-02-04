using FintechYazilim.Validators;

namespace FintechYazilim.Services;

/// <summary>
/// Password hash generation result
/// </summary>
public class PasswordHashResult
{
    public bool Success { get; set; }
    public string? Hash { get; set; }
    public string? ErrorMessage { get; set; }
    public bool IsValid { get; set; }

    public static PasswordHashResult CreateSuccess(string hash, bool isValid) =>
        new() { Success = true, Hash = hash, IsValid = isValid };

    public static PasswordHashResult CreateFailure(string errorMessage) =>
        new() { Success = false, ErrorMessage = errorMessage };
}

/// <summary>
/// Password hash generator service interface
/// </summary>
public interface IPasswordHashGeneratorService
{
    PasswordHashResult GenerateHash(string password);
}

/// <summary>
/// Password hash generator service
/// Single Responsibility: Only generates and validates password hashes
/// Development-only functionality
/// </summary>
public class PasswordHashGeneratorService : IPasswordHashGeneratorService
{
    private readonly IAdminAuthService _authService;
    private readonly IPasswordValidator _passwordValidator;
    private readonly ILogger<PasswordHashGeneratorService> _logger;
    private readonly IWebHostEnvironment _environment;

    public PasswordHashGeneratorService(
        IAdminAuthService authService,
        IPasswordValidator passwordValidator,
        ILogger<PasswordHashGeneratorService> logger,
        IWebHostEnvironment environment)
    {
        _authService = authService;
        _passwordValidator = passwordValidator;
        _logger = logger;
        _environment = environment;
    }

    public PasswordHashResult GenerateHash(string password)
    {
        // Only allow in Development
        if (!_environment.IsDevelopment())
        {
            _logger.LogWarning("Production ortamında şifre hash oluşturma denemesi!");
            return PasswordHashResult.CreateFailure("Bu işlem sadece development ortamında yapılabilir.");
        }

        // Validate password
        var validationResult = _passwordValidator.Validate(password);
        if (!validationResult.IsValid)
        {
            return PasswordHashResult.CreateFailure(validationResult.ErrorMessage!);
        }

        try
        {
            // Generate hash
            var hash = _authService.HashPassword(password);
            var isValid = _authService.VerifyPassword(password, hash);

            _logger.LogInformation("Şifre hash'i oluşturuldu (Development)");

            return PasswordHashResult.CreateSuccess(hash, isValid);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Şifre hash'i oluşturulurken hata");
            return PasswordHashResult.CreateFailure("Hash oluşturulurken hata oluştu!");
        }
    }
}
