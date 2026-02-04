using System.Text.Json.Serialization;

namespace FintechYazilim.Models;

public class AdminUser
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("username")]
    public string Username { get; set; } = string.Empty;

    [JsonPropertyName("passwordHash")]
    public string PasswordHash { get; set; } = string.Empty;

    [JsonPropertyName("email")]
    public string Email { get; set; } = string.Empty;

    [JsonPropertyName("fullName")]
    public string FullName { get; set; } = string.Empty;

    [JsonPropertyName("role")]
    public string Role { get; set; } = string.Empty;

    [JsonPropertyName("isActive")]
    public bool IsActive { get; set; }

    [JsonPropertyName("lastLogin")]
    public DateTime? LastLogin { get; set; }

    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; }

    [JsonPropertyName("loginAttempts")]
    public int LoginAttempts { get; set; }

    [JsonPropertyName("lockoutEnd")]
    public DateTime? LockoutEnd { get; set; }
}

public class AdminUsersData
{
    [JsonPropertyName("users")]
    public List<AdminUser> Users { get; set; } = new();

    [JsonPropertyName("settings")]
    public AdminSettings Settings { get; set; } = new();
}

public class AdminSettings
{
    [JsonPropertyName("maxLoginAttempts")]
    public int MaxLoginAttempts { get; set; } = 5;

    [JsonPropertyName("lockoutDurationMinutes")]
    public int LockoutDurationMinutes { get; set; } = 30;

    [JsonPropertyName("sessionTimeoutMinutes")]
    public int SessionTimeoutMinutes { get; set; } = 120;
}