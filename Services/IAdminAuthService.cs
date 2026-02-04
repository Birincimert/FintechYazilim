using FintechYazilim.Models;

namespace FintechYazilim.Services;

public interface IAdminAuthService
{
    Task<(bool Success, string? ErrorMessage, AdminUser? User)> LoginAsync(string username, string password);
    Task<bool> ChangePasswordAsync(string userId, string currentPassword, string newPassword);
    Task UpdateLastLoginAsync(string userId);
    Task<bool> IsUserLockedOutAsync(string username);
    Task IncrementFailedLoginAttemptAsync(string username);
    Task ResetFailedLoginAttemptsAsync(string username);
    string HashPassword(string password);
    bool VerifyPassword(string password, string passwordHash);
}