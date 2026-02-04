# FinTech Yazılım - Production-Ready ASP.NET Core 8 Web Application

## 🚀 Özellikler

### Güvenlik
- ✅ **Rate Limiting** - DDoS ve brute-force koruması
- ✅ **CSRF Protection** - Antiforgery tokens
- ✅ **Password Hashing** - PBKDF2 + HMAC-SHA256
- ✅ **Session Management** - Güvenli session yönetimi
- ✅ **Security Headers** - CSP, X-Frame-Options, X-XSS-Protection
- ✅ **Input Validation** - Data Annotations ile validation
- ✅ **Account Lockout** - Başarısız giriş denemeleri sonrası kilitleme

### Performance
- ✅ **Response Caching** - Sayfa ve API yanıtlarını cache'leme
- ✅ **Response Compression** - Brotli ve Gzip sıkıştırma
- ✅ **Memory Caching** - In-memory cache desteği

### Monitoring & Logging
- ✅ **Serilog** - Yapılandırılabilir loglama
- ✅ **Health Checks** - Uygulama sağlık kontrolleri
- ✅ **Structured Logging** - JSON formatında loglar

### Architecture
- ✅ **SOLID Principles** - Temiz mimari
- ✅ **Dependency Injection** - IoC Container
- ✅ **Repository Pattern** - Veri erişim katmanı
- ✅ **Service Layer** - İş mantığı ayrımı

## 📋 Gereksinimler

- .NET 8 SDK
- Visual Studio 2022 veya VS Code
- Windows, Linux, macOS

## 🛠️ Kurulum

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/Birincimert/FintechYazilim.git
cd FintechYazilim
```

### 2. NuGet Paketlerini Yükleyin
```bash
dotnet restore
```

### 3. Veritabanı Dosyalarını Hazırlayın
`App_Data` klasöründe JSON dosyalarının bulunduğundan emin olun:
- `admin-users.json`
- `products.json`
- `blogs.json`
- `jobs.json`

### 4. Uygulamayı Çalıştırın

**Development:**
```bash
dotnet run --environment Development
```

**Production:**
```bash
dotnet run --environment Production
```

## ⚙️ Yapılandırma

### appsettings.json

```json
{
  "Security": {
    "MaxLoginAttempts": 5,
    "LockoutDurationMinutes": 15,
    "SessionTimeoutMinutes": 120
  },
  "RateLimiting": {
    "GlobalPermitLimit": 100,
    "GlobalWindowMinutes": 1,
    "AdminLoginPermitLimit": 5,
    "AdminLoginWindowMinutes": 5
  },
  "Cors": {
    "AllowedOrigins": [
      "https://fintechyazilim.com"
    ]
  }
}
```

## 🔒 Güvenlik Özellikleri

### Rate Limiting Politikaları

| Politika | Limit | Süre | Açıklama |
|----------|-------|------|----------|
| Global | 100 istek | 1 dakika | Tüm endpoint'ler için |
| Admin Login | 5 istek | 5 dakika | Admin giriş sayfası |
| API | 50 istek | 1 dakika | API endpoint'leri |

### Security Headers

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; ...
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

## 📊 Health Checks

Uygulama sağlık durumunu kontrol etmek için:

```bash
# Genel sağlık kontrolü
GET /health

# Hazır olma kontrolü
GET /health/ready

# Canlılık kontrolü
GET /health/live
```

## 📝 Logging

Loglar `logs/` klasöründe tutulur:

```
logs/
  log-20240101.txt
  log-20240102.txt
  ...
```

Log formatı:
```
2024-01-01 12:00:00.000 +03:00 [INF] [MACHINE-NAME] Application started
```

## 🚀 Production Deployment

### 1. Publish
```bash
dotnet publish -c Release -o ./publish
```

### 2. Environment Variables

Production'da hassas bilgileri environment variable'lar ile yönetin:

```bash
# Linux/macOS
export Security__RequireHttps=true
export RateLimiting__GlobalPermitLimit=100

# Windows
set Security__RequireHttps=true
set RateLimiting__GlobalPermitLimit=100
```

### 3. HTTPS Sertifikası

Production'da mutlaka HTTPS kullanın:
- Let's Encrypt ile ücretsiz SSL sertifikası
- Azure/AWS load balancer ile SSL termination

## 📖 API Endpoints

### Public Endpoints
- `GET /` - Ana sayfa
- `GET /urunler` - Ürünler listesi
- `GET /urunler/{slug}` - Ürün detayı
- `GET /blog` - Blog listesi
- `GET /kariyer` - Kariyer sayfası

### Admin Endpoints (Requires Authentication)
- `GET /admin` - Admin dashboard
- `POST /admin/login` - Admin girişi
- `GET /admin/products` - Ürün yönetimi
- `GET /admin/blogs` - Blog yönetimi
- `GET /admin/careers` - Kariyer yönetimi

## 🧪 Testing

```bash
# Unit testleri çalıştır
dotnet test

# Coverage raporu
dotnet test /p:CollectCoverage=true
```

## 📚 Dokümantasyon

- [SOLID Principles Guide](docs/SOLID.md)
- [Security Best Practices](docs/SECURITY.md)
- [Performance Optimization](docs/PERFORMANCE.md)

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE.txt) dosyasına bakın.

## 👥 İletişim

- **Website:** https://fintechyazilim.com
- **Email:** info@fintechyazilim.com
- **GitHub:** https://github.com/Birincimert/FintechYazilim

## 🎯 Roadmap

- [ ] Unit Tests (xUnit)
- [ ] Integration Tests
- [ ] Swagger/OpenAPI Documentation
- [ ] Docker Support
- [ ] CI/CD Pipeline (GitHub Actions)
- [ ] Database Migration (SQL Server)
- [ ] API Versioning
- [ ] Multi-language Support

---

**Made with ❤️ by FinTech Yazılım Team**