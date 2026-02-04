using System.ComponentModel.DataAnnotations;

namespace FintechYazilim.Models;

/// <summary>
/// Login request model with validation
/// </summary>
public class LoginRequest
{
    [Required(ErrorMessage = "Kullanıcı adı veya e-posta gereklidir")]
    [StringLength(100, MinimumLength = 3, ErrorMessage = "Kullanıcı adı 3-100 karakter arasında olmalıdır")]
    [RegularExpression(@"^[a-zA-Z0-9._@-]+$", ErrorMessage = "Geçersiz kullanıcı adı formatı")]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre gereklidir")]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "Şifre en az 8 karakter olmalıdır")]
    [DataType(DataType.Password)]
    public string Password { get; set; } = string.Empty;

    public bool RememberMe { get; set; }
}

/// <summary>
/// Password change request model with validation
/// </summary>
public class PasswordChangeRequest
{
    [Required(ErrorMessage = "Kullanıcı ID gereklidir")]
    public string UserId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mevcut şifre gereklidir")]
    [DataType(DataType.Password)]
    public string CurrentPassword { get; set; } = string.Empty;

    [Required(ErrorMessage = "Yeni şifre gereklidir")]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "Şifre en az 8 karakter olmalıdır")]
    [DataType(DataType.Password)]
    [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$",
        ErrorMessage = "Şifre en az bir büyük harf, bir küçük harf, bir rakam ve bir özel karakter içermelidir")]
    public string NewPassword { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre onayı gereklidir")]
    [Compare("NewPassword", ErrorMessage = "Şifreler eşleşmiyor")]
    [DataType(DataType.Password)]
    public string ConfirmPassword { get; set; } = string.Empty;
}

/// <summary>
/// Login result
/// </summary>
public class LoginResult
{
    public bool Success { get; set; }
    public string? ErrorMessage { get; set; }
    public AdminUser? User { get; set; }

    public static LoginResult CreateSuccess(AdminUser user) =>
        new() { Success = true, User = user };

    public static LoginResult CreateFailure(string errorMessage) =>
        new() { Success = false, ErrorMessage = errorMessage };
}

/// <summary>
/// Password change result
/// </summary>
public class PasswordChangeResult
{
    public bool Success { get; set; }
    public string? ErrorMessage { get; set; }

    public static PasswordChangeResult CreateSuccess() =>
        new() { Success = true };

    public static PasswordChangeResult CreateFailure(string errorMessage) =>
        new() { Success = false, ErrorMessage = errorMessage };
}
