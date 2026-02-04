using FintechYazilim.Models;
using FintechYazilim.Validators;

namespace FintechYazilim.Services;

/// <summary>
/// Password change service interface
/// </summary>
public interface IPasswordChangeService
{
    Task<PasswordChangeResult> ChangePasswordAsync(PasswordChangeRequest request);
}

/// <summary>
/// Password change service implementation
/// Single Responsibility: Handles password change business logic
/// </summary>
public class PasswordChangeService : IPasswordChangeService
{
    private readonly IAdminAuthService _authService;
    private readonly IPasswordValidator _passwordValidator;
    private readonly ILogger<PasswordChangeService> _logger;

    public PasswordChangeService(
        IAdminAuthService authService,
        IPasswordValidator passwordValidator,
        ILogger<PasswordChangeService> logger)
    {
        _authService = authService;
        _passwordValidator = passwordValidator;
        _logger = logger;
    }

    public async Task<PasswordChangeResult> ChangePasswordAsync(PasswordChangeRequest request)
    {
        // Input validation
        if (string.IsNullOrWhiteSpace(request.CurrentPassword) ||
            string.IsNullOrWhiteSpace(request.NewPassword) ||
            string.IsNullOrWhiteSpace(request.ConfirmPassword))
        {
            return PasswordChangeResult.CreateFailure("Tüm alanları doldurunuz.");
        }

        // Check password confirmation
        if (request.NewPassword != request.ConfirmPassword)
        {
            return PasswordChangeResult.CreateFailure("Yeni şifreler eşleşmiyor.");
        }

        // Validate new password
        var validationResult = _passwordValidator.Validate(request.NewPassword);
        if (!validationResult.IsValid)
        {
            return PasswordChangeResult.CreateFailure(validationResult.ErrorMessage!);
        }

        // Check if user is authenticated
        if (string.IsNullOrEmpty(request.UserId))
        {
            return PasswordChangeResult.CreateFailure("Kullanıcı kimliği bulunamadı.");
        }

        // Attempt password change
        var success = await _authService.ChangePasswordAsync(
            request.UserId,
            request.CurrentPassword,
            request.NewPassword);

        if (!success)
        {
            _logger.LogWarning("Şifre değiştirme başarısız: {UserId}", request.UserId);
            return PasswordChangeResult.CreateFailure("Mevcut şifre hatalı.");
        }

        _logger.LogInformation("Şifre başarıyla değiştirildi: {UserId}", request.UserId);
        return PasswordChangeResult.CreateSuccess();
    }
}
