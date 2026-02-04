using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using FintechYazilim.Models;
using Microsoft.AspNetCore.Cryptography.KeyDerivation;

namespace FintechYazilim.Services;

public class AdminAuthService : IAdminAuthService
{
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<AdminAuthService> _logger;
    private readonly IConfiguration _configuration;
    private readonly string _filePath;

    public AdminAuthService(
        IWebHostEnvironment environment, 
        ILogger<AdminAuthService> logger,
        IConfiguration configuration)
    {
        _environment = environment;
        _logger = logger;
        _configuration = configuration;
        
        // Get path from configuration, fallback to default
        var relativePath = _configuration["DataPaths:AdminUsers"] ?? "App_Data/admin-users.json";
        _filePath = Path.Combine(_environment.ContentRootPath, relativePath);
        
        // Ensure directory exists
        var directory = Path.GetDirectoryName(_filePath);
        if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
        {
            Directory.CreateDirectory(directory);
            _logger.LogInformation("Created data directory: {Directory}", directory);
        }
    }

    private async Task<AdminUsersData> LoadUsersDataAsync()
    {
        try
        {
            if (File.Exists(_filePath))
            {
                var json = await File.ReadAllTextAsync(_filePath);
                return JsonSerializer.Deserialize<AdminUsersData>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }) ?? new AdminUsersData();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin kullanıcıları yüklenirken hata oluştu");
        }
        return new AdminUsersData();
    }

    private async Task SaveUsersDataAsync(AdminUsersData data)
    {
        try
        {
            var json = JsonSerializer.Serialize(data, new JsonSerializerOptions
            {
                WriteIndented = true
            });
            await File.WriteAllTextAsync(_filePath, json);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin kullanıcıları kaydedilirken hata oluştu");
        }
    }

    public async Task<(bool Success, string? ErrorMessage, AdminUser? User)> LoginAsync(string username, string password)
    {
        var data = await LoadUsersDataAsync();
        
        // Allow login with both username and email
        var user = data.Users.FirstOrDefault(u => 
            u.Username.Equals(username, StringComparison.OrdinalIgnoreCase) ||
            u.Email.Equals(username, StringComparison.OrdinalIgnoreCase));

        if (user == null)
        {
            return (false, "Kullanıcı adı veya şifre hatalı.", null);
        }

        if (!user.IsActive)
        {
            return (false, "Hesabınız devre dışı bırakılmış.", null);
        }

        // Check lockout
        if (user.LockoutEnd.HasValue && user.LockoutEnd.Value > DateTime.UtcNow)
        {
            var remainingMinutes = (int)(user.LockoutEnd.Value - DateTime.UtcNow).TotalMinutes;
            return (false, $"Hesabınız kilitli. {remainingMinutes} dakika sonra tekrar deneyin.", null);
        }

        // Verify password
        if (!VerifyPassword(password, user.PasswordHash))
        {
            await IncrementFailedLoginAttemptAsync(username);
            
            var attemptsLeft = data.Settings.MaxLoginAttempts - (user.LoginAttempts + 1);
            if (attemptsLeft <= 0)
            {
                return (false, "Çok fazla hatalı giriş denemesi. Hesabınız kilitlendi.", null);
            }
            
            return (false, $"Kullanıcı adı veya şifre hatalı. Kalan deneme: {attemptsLeft}", null);
        }

        // Successful login
        await ResetFailedLoginAttemptsAsync(username);
        await UpdateLastLoginAsync(user.Id);

        return (true, null, user);
    }

    public async Task<bool> IsUserLockedOutAsync(string username)
    {
        var data = await LoadUsersDataAsync();
        
        // Check by both username and email
        var user = data.Users.FirstOrDefault(u => 
            u.Username.Equals(username, StringComparison.OrdinalIgnoreCase) ||
            u.Email.Equals(username, StringComparison.OrdinalIgnoreCase));

        if (user == null) return false;

        return user.LockoutEnd.HasValue && user.LockoutEnd.Value > DateTime.UtcNow;
    }

    public async Task IncrementFailedLoginAttemptAsync(string username)
    {
        var data = await LoadUsersDataAsync();
        
        // Find by both username and email
        var user = data.Users.FirstOrDefault(u => 
            u.Username.Equals(username, StringComparison.OrdinalIgnoreCase) ||
            u.Email.Equals(username, StringComparison.OrdinalIgnoreCase));

        if (user != null)
        {
            user.LoginAttempts++;
            
            if (user.LoginAttempts >= data.Settings.MaxLoginAttempts)
            {
                user.LockoutEnd = DateTime.UtcNow.AddMinutes(data.Settings.LockoutDurationMinutes);
                _logger.LogWarning("Kullanıcı kilitlendi: {Username}", username);
            }

            await SaveUsersDataAsync(data);
        }
    }

    public async Task ResetFailedLoginAttemptsAsync(string username)
    {
        var data = await LoadUsersDataAsync();
        
        // Find by both username and email
        var user = data.Users.FirstOrDefault(u => 
            u.Username.Equals(username, StringComparison.OrdinalIgnoreCase) ||
            u.Email.Equals(username, StringComparison.OrdinalIgnoreCase));

        if (user != null)
        {
            user.LoginAttempts = 0;
            user.LockoutEnd = null;
            await SaveUsersDataAsync(data);
        }
    }

    public async Task UpdateLastLoginAsync(string userId)
    {
        var data = await LoadUsersDataAsync();
        var user = data.Users.FirstOrDefault(u => u.Id == userId);

        if (user != null)
        {
            user.LastLogin = DateTime.UtcNow;
            await SaveUsersDataAsync(data);
        }
    }

    public async Task<bool> ChangePasswordAsync(string userId, string currentPassword, string newPassword)
    {
        var data = await LoadUsersDataAsync();
        var user = data.Users.FirstOrDefault(u => u.Id == userId);

        if (user == null || !VerifyPassword(currentPassword, user.PasswordHash))
        {
            return false;
        }

        user.PasswordHash = HashPassword(newPassword);
        await SaveUsersDataAsync(data);
        
        _logger.LogInformation("Şifre değiştirildi: {UserId}", userId);
        return true;
    }

    public string HashPassword(string password)
    {
        // PBKDF2 with HMAC-SHA256
        byte[] salt = RandomNumberGenerator.GetBytes(128 / 8);
        
        byte[] hash = KeyDerivation.Pbkdf2(
            password: password,
            salt: salt,
            prf: KeyDerivationPrf.HMACSHA256,
            iterationCount: 10000,
            numBytesRequested: 256 / 8);

        // Combine salt and hash
        byte[] hashBytes = new byte[salt.Length + hash.Length];
        Array.Copy(salt, 0, hashBytes, 0, salt.Length);
        Array.Copy(hash, 0, hashBytes, salt.Length, hash.Length);

        return Convert.ToBase64String(hashBytes);
    }

    public bool VerifyPassword(string password, string passwordHash)
    {
        try
        {
            byte[] hashBytes = Convert.FromBase64String(passwordHash);
            
            // Extract salt (first 16 bytes)
            byte[] salt = new byte[128 / 8];
            Array.Copy(hashBytes, 0, salt, 0, salt.Length);

            // Hash the password with the extracted salt
            byte[] hash = KeyDerivation.Pbkdf2(
                password: password,
                salt: salt,
                prf: KeyDerivationPrf.HMACSHA256,
                iterationCount: 10000,
                numBytesRequested: 256 / 8);

            // Compare hashes
            for (int i = 0; i < hash.Length; i++)
            {
                if (hashBytes[i + salt.Length] != hash[i])
                    return false;
            }

            return true;
        }
        catch
        {
            return false;
        }
    }
}