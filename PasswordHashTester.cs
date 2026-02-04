using System;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Cryptography.KeyDerivation;

class PasswordHashTester
{
    static void Main()
    {
        Console.WriteLine("╔══════════════════════════════════════════════════╗");
        Console.WriteLine("║     FİNTECH ŞİFRE HASH TEST ARACI               ║");
        Console.WriteLine("╚══════════════════════════════════════════════════╝\n");

        // JSON'daki mevcut hash
        string currentHash = "IG/ycnEsobQ3Z/1bl3T+C9U2l1lRPKinhnXyp70JML9mAQSUhVkSDwJHgAEhSQR2";
        string password = "99Salman99*";

        Console.WriteLine($"Test edilen şifre: {password}");
        Console.WriteLine($"JSON'daki hash:    {currentHash}\n");

        // Test et
        bool isValid = VerifyPassword(password, currentHash);

        Console.WriteLine("\n╔══════════════════════════════════════════════════╗");
        if (isValid)
        {
            Console.ForegroundColor = ConsoleColor.Green;
            Console.WriteLine("║  ✅ ŞİFRE DOĞRU! GİRİŞ YAPABİLİRSİNİZ          ║");
            Console.ResetColor();
        }
        else
        {
            Console.ForegroundColor = ConsoleColor.Red;
            Console.WriteLine("║  ❌ ŞİFRE YANLIŞ! HASH EŞLEŞMİYOR              ║");
            Console.ResetColor();
        }
        Console.WriteLine("╚══════════════════════════════════════════════════╝\n");

        if (!isValid)
        {
            Console.WriteLine("🔧 Çözüm: Yeni hash oluşturuluyor...\n");
            string newHash = HashPassword(password);
            
            Console.WriteLine("═══════════════════════════════════════════════════");
            Console.ForegroundColor = ConsoleColor.Yellow;
            Console.WriteLine("DOĞRU HASH DEĞERI:");
            Console.ResetColor();
            Console.WriteLine(newHash);
            Console.WriteLine("═══════════════════════════════════════════════════\n");

            Console.WriteLine("📋 YAPILACAKLAR:");
            Console.WriteLine("1. Yukarıdaki hash değerini kopyalayın");
            Console.WriteLine("2. App_Data/admin-users.json dosyasını açın");
            Console.WriteLine("3. \"passwordHash\" değerini yukarıdaki ile değiştirin");
            Console.WriteLine("4. Dosyayı kaydedin (Ctrl+S)");
            Console.WriteLine("5. Uygulamayı yeniden başlatın\n");

            // Doğrulama
            bool verifyNew = VerifyPassword(password, newHash);
            Console.WriteLine($"✓ Yeni hash doğrulaması: {(verifyNew ? "BAŞARILI" : "BAŞARISIZ")}\n");
        }
        else
        {
            Console.WriteLine("✓ Kullanıcı adı: admin");
            Console.WriteLine($"✓ Şifre: {password}");
            Console.WriteLine("✓ Login sayfası: http://localhost:5231/admin/login\n");
        }

        Console.WriteLine("Devam etmek için bir tuşa basın...");
        Console.ReadKey();
    }

    static string HashPassword(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(128 / 8);
        
        byte[] hash = KeyDerivation.Pbkdf2(
            password: password,
            salt: salt,
            prf: KeyDerivationPrf.HMACSHA256,
            iterationCount: 10000,
            numBytesRequested: 256 / 8);

        byte[] hashBytes = new byte[salt.Length + hash.Length];
        Array.Copy(salt, 0, hashBytes, 0, salt.Length);
        Array.Copy(hash, 0, hashBytes, salt.Length, hash.Length);

        return Convert.ToBase64String(hashBytes);
    }

    static bool VerifyPassword(string password, string passwordHash)
    {
        try
        {
            byte[] hashBytes = Convert.FromBase64String(passwordHash);
            
            if (hashBytes.Length != 48)
            {
                Console.WriteLine($"⚠ Uyarı: Hash boyutu {hashBytes.Length} byte (olması gereken 48)");
                return false;
            }

            byte[] salt = new byte[128 / 8];
            Array.Copy(hashBytes, 0, salt, 0, salt.Length);

            byte[] hash = KeyDerivation.Pbkdf2(
                password: password,
                salt: salt,
                prf: KeyDerivationPrf.HMACSHA256,
                iterationCount: 10000,
                numBytesRequested: 256 / 8);

            for (int i = 0; i < hash.Length; i++)
            {
                if (hashBytes[i + salt.Length] != hash[i])
                    return false;
            }

            return true;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Hata: {ex.Message}");
            return false;
        }
    }
}
