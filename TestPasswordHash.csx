using System;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Cryptography.KeyDerivation;

// Test: Şifre ve hash'i doğrula
string password = "99Salman99*";
string hashFromJson = "IG/ycnEsobQ3Z/1bl3T+C9U2l1lRPKinhnXyp70JML9mAQSUhVkSDwJHgAEhSQR2";

Console.WriteLine("=== ŞİFRE HASH TEST ARACI ===\n");
Console.WriteLine($"Test edilecek şifre: {password}");
Console.WriteLine($"JSON'daki hash: {hashFromJson}");
Console.WriteLine($"Hash uzunluğu: {hashFromJson.Length} karakter\n");

// Hash'i decode et
try
{
    byte[] hashBytes = Convert.FromBase64String(hashFromJson);
    Console.WriteLine($"✓ Hash Base64 formatında geçerli");
    Console.WriteLine($"✓ Decoded byte sayısı: {hashBytes.Length} byte");
    
    if (hashBytes.Length != 48) // 16 byte salt + 32 byte hash
    {
        Console.WriteLine($"⚠ UYARI: Hash boyutu {hashBytes.Length} byte, olması gereken 48 byte!");
    }
    
    // Salt'ı ayır
    byte[] salt = new byte[16];
    Array.Copy(hashBytes, 0, salt, 0, 16);
    Console.WriteLine($"✓ Salt çıkarıldı: {Convert.ToBase64String(salt)}\n");
    
    // Şifreyi aynı salt ile hash'le
    byte[] testHash = KeyDerivation.Pbkdf2(
        password: password,
        salt: salt,
        prf: KeyDerivationPrf.HMACSHA256,
        iterationCount: 10000,
        numBytesRequested: 32);
    
    Console.WriteLine("=== DOĞRULAMA ===");
    
    // Hash'leri karşılaştır
    bool isValid = true;
    for (int i = 0; i < testHash.Length; i++)
    {
        if (hashBytes[i + 16] != testHash[i])
        {
            isValid = false;
            break;
        }
    }
    
    if (isValid)
    {
        Console.WriteLine("✅ ŞİFRE DOĞRU! Hash eşleşiyor.");
        Console.WriteLine("\nGiriş bilgileri:");
        Console.WriteLine($"  Kullanıcı adı: admin");
        Console.WriteLine($"  Şifre: {password}");
    }
    else
    {
        Console.WriteLine("❌ ŞİFRE YANLIŞ! Hash eşleşmiyor.");
        Console.WriteLine("\nOlası sebepler:");
        Console.WriteLine("  1. Hash generator'da farklı bir şifre kullandınız");
        Console.WriteLine("  2. Hash kopyalanırken bozuldu");
        Console.WriteLine("  3. JSON dosyası doğru kaydedilmedi");
        
        Console.WriteLine("\n=== YENİ HASH OLUŞTUR ===");
        
        // Yeni hash oluştur
        byte[] newSalt = RandomNumberGenerator.GetBytes(16);
        byte[] newHash = KeyDerivation.Pbkdf2(
            password: password,
            salt: newSalt,
            prf: KeyDerivationPrf.HMACSHA256,
            iterationCount: 10000,
            numBytesRequested: 32);
        
        byte[] newHashBytes = new byte[48];
        Array.Copy(newSalt, 0, newHashBytes, 0, 16);
        Array.Copy(newHash, 0, newHashBytes, 16, 32);
        
        string newPasswordHash = Convert.ToBase64String(newHashBytes);
        
        Console.WriteLine($"\nŞifre '{password}' için DOĞRU hash:");
        Console.WriteLine(newPasswordHash);
        Console.WriteLine("\nBu değeri admin-users.json dosyasına kopyalayın:");
        Console.WriteLine($"\"passwordHash\": \"{newPasswordHash}\"");
    }
}
catch (Exception ex)
{
    Console.WriteLine($"❌ HATA: {ex.Message}");
    Console.WriteLine("\nHash formatı geçersiz olabilir.");
}

Console.WriteLine("\n=== BİTTİ ===");
Console.WriteLine("Devam etmek için bir tuşa basın...");
Console.ReadKey();
