namespace FintechYazilim.Validators;

/// <summary>
/// Password validation result
/// </summary>
public class PasswordValidationResult
{
    public bool IsValid { get; set; }
    public string? ErrorMessage { get; set; }

    public static PasswordValidationResult Success() => new() { IsValid = true };
    public static PasswordValidationResult Failure(string errorMessage) => 
        new() { IsValid = false, ErrorMessage = errorMessage };
}

/// <summary>
/// Password validation service interface
/// </summary>
public interface IPasswordValidator
{
    PasswordValidationResult Validate(string password);
    bool HasUpperCase(string password);
    bool HasLowerCase(string password);
    bool HasDigit(string password);
    bool HasSpecialCharacter(string password);
}

/// <summary>
/// Password validation service implementation
/// Single Responsibility: Only validates passwords
/// </summary>
public class PasswordValidator : IPasswordValidator
{
    private const int MinLength = 8;
    private const int MaxLength = 128;

    public PasswordValidationResult Validate(string password)
    {
        if (string.IsNullOrWhiteSpace(password))
        {
            return PasswordValidationResult.Failure("Şifre boş olamaz!");
        }

        if (password.Length < MinLength)
        {
            return PasswordValidationResult.Failure($"Şifre en az {MinLength} karakter olmalıdır!");
        }

        if (password.Length > MaxLength)
        {
            return PasswordValidationResult.Failure($"Şifre en fazla {MaxLength} karakter olabilir!");
        }

        if (!HasUpperCase(password))
        {
            return PasswordValidationResult.Failure("Şifre en az 1 büyük harf içermelidir!");
        }

        if (!HasLowerCase(password))
        {
            return PasswordValidationResult.Failure("Şifre en az 1 küçük harf içermelidir!");
        }

        if (!HasDigit(password))
        {
            return PasswordValidationResult.Failure("Şifre en az 1 rakam içermelidir!");
        }

        return PasswordValidationResult.Success();
    }

    public bool HasUpperCase(string password) => password.Any(char.IsUpper);
    
    public bool HasLowerCase(string password) => password.Any(char.IsLower);
    
    public bool HasDigit(string password) => password.Any(char.IsDigit);
    
    public bool HasSpecialCharacter(string password) => 
        password.Any(c => !char.IsLetterOrDigit(c));
}
