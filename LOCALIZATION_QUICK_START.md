# 🎯 Localization Quick Start Guide

## ✅ Tamamlanan İşler

### 1. **Layout Localization** ✓
- Navbar metinleri localize edildi
- Dropdown kategoriler localize edildi
- Product listesi localize edildi
- Footer tamamı localize edildi

### 2. **Homepage Localization** ✓
- Hero section tamamı localize edildi
- Trading chart metinleri localize edildi
- Solutions cards (14 çözüm) localize edildi
- CTA section (typewriter efekt) localize edildi

### 3. **Dil Seçim Mekanizması** ✓
- Navbar flag button düzgün çalışıyor
- TR ↔ EN arasında geçiş yapıyor
- URL otomatik güncelleniyor
- Sayfa otomatik yenileniyor

### 4. **Tüm Resx Dosyaları** ✓
```
✓ Resources/Views/Shared/_Layout.tr-TR.resx
✓ Resources/Views/Shared/_Layout.en-US.resx
✓ Resources/Views/Home/Index.tr-TR.resx
✓ Resources/Views/Home/Index.en-US.resx
```

---

## 🚀 Nasıl Çalışır?

### Navbar'da Dil Değişimi

1. **Ana Sayfa'ya Git**
   ```
   http://localhost:5001/
   ```

2. **Navbar'ın Sağ Üst Köşesine Bak**
   - Türk Bayrağı görünmeli (TR)

3. **Flag'e Tıkla**
   - İngiliz Bayrağına dönüşmeli (EN)
   - Tüm sayfanın metni İngilizceye geçmeli
   - URL değişmeli: `http://localhost:5001/en-US/`

4. **Flag'e Tekrar Tıkla**
   - Türk Bayrağına geri dönmeli (TR)
   - Tüm metinler Türkçeye geri geçmeli
   - URL geri dönmeli: `http://localhost:5001/`

---

## 📍 Localize Edilen Metinler

### Layout
- ✓ Ürünler
- ✓ Hakkımızda
- ✓ Blog
- ✓ İletişim
- ✓ Kariyer
- ✓ HFT Kategorisi (başlık + açıklama)
- ✓ Regtech Kategorisi (başlık + açıklama)
- ✓ Diğer Uygulamalar (başlık + açıklama)
- ✓ 14 Ürün İsmi
- ✓ Footer: İletişim, Ürünler, Site Haritası
- ✓ Copyright

### Homepage
- ✓ Hero Badge: "Sektörde Öncü" / "Industry Leader"
- ✓ Hero Title: "Hızlı, Güvenilir, Yenilikçi Fintech Yazılımı"
- ✓ Hero Buttons: "Tüm Ürünlerimiz", "İletişime Geçin"
- ✓ Stats: Yıllık Tecrübe, Mutlu Müşteri, Uptime
- ✓ Trading Chart: Symbol, Price, Change, BUY/SELL
- ✓ Solutions Title & Subtitle
- ✓ 14 Solution Cards (Badge + Title + Description)
- ✓ CTA Typewriter Text
- ✓ CTA Button

---

## 🔍 Nasıl Test Edebilirim?

### Test 1: Navbar Dil Seçimi
```
1. Ana sayfaya git
2. Sağ üst köşedeki flag'e tıkla
3. Tüm metinleri kontrol et
```

### Test 2: Direkti URL ile Dil Değişimi
```
Türkçe: http://localhost:5001/
İngilizce: http://localhost:5001/en-US/
Başka sayfa: http://localhost:5001/tr-TR/Products
```

### Test 3: Browser Geliştirici Araçları
```
F12 → Network tab → Flag'e tıkla
GET /en-US/ veya GET /tr-TR/ isteklerini görmeli
```

---

## 💻 Teknik Detaylar

### Dosya Yapısı
```
Resources/
├── Views/
│   ├── Shared/
│   │   ├── _Layout.tr-TR.resx
│   │   └── _Layout.en-US.resx
│   └── Home/
│       ├── Index.tr-TR.resx
│       └── Index.en-US.resx
└── SharedResource.tr.resx
    SharedResource.en.resx
```

### Code Örneği
```csharp
// _Layout.cshtml
@using Microsoft.AspNetCore.Mvc.Localization
@inject IViewLocalizer Localizer

<a class="nav-link">@Localizer["NavProducts"]</a>
```

### JavaScript URL Değişimi
```javascript
// site.js
const newLang = langCode.textContent === 'TR' ? 'en-US' : 'tr-TR';
window.location.href = '/' + newLang + currentUrl;
```

---

## 🎨 Görünüm

### Türkçe Navbar
```
[Logo] Ürünler | Hakkımızda | Blog | İletişim | Kariyer | [🇹🇷 TR] [☀️/🌙]
```

### İngilizce Navbar
```
[Logo] Products | About Us | Blog | Contact | Careers | [🇬🇧 EN] [☀️/🌙]
```

---

## ⚙️ Middleware & Konfigürasyon

### Program.cs
```csharp
// Localization eklendi
builder.Services.AddLocalization();
builder.Services.AddMvc().AddViewLocalization();

// Middleware eklendi
app.UseRequestLocalization(localizationOptions);
app.UseMiddleware<LocalizationMiddleware>();
```

### Route Örneği
```
/                    → TR (default)
/tr-TR/             → TR (açık)
/en-US/             → EN
/tr-TR/Products     → Ürünler (TR)
/en-US/Products     → Products (EN)
```

---

## 🐞 Eğer Sorun Varsa

### Metinler Boş Kalıyorsa
1. Resx dosyasında ilgili key var mı kontrol et
2. `@Localizer["KeyName"]` yazılımı doğru mu kontrol et
3. Projeyi rebuild et (Clean + Build)

### Dil Değişmiyor
1. Tarayıcı cache'i temizle (Ctrl+Shift+Delete)
2. Network tab'ı açıp reload et (F5)
3. URL'de `en-US` veya `tr-TR` görünüyor mu kontrol et

### Flag Görünmüyor
1. `/images/flags/tr.png` ve `/images/flags/eng.png` dosyaları var mı kontrol et
2. Browser console'da hata var mı kontrol et (F12)
3. site.js yüklenmiş mi kontrol et

---

## 📊 Localization Durum Kontrolü

### Localized Sayfalar
- [x] Homepage (_Layout.cshtml + Index.cshtml)
- [ ] About
- [ ] Products
- [ ] Blog
- [ ] Contact
- [ ] Career

### Sonraki Adımlar
1. Diğer sayfaları localize et (About, Products, Blog, vb.)
2. Admin panelini localize et
3. API responses'ı localize et
4. Form validation mesajlarını localize et

---

## 📞 Destek

Eğer localization çalışmıyorsa:
1. Build hataları için: `Clean Solution` → `Build Solution`
2. Resx eksikleri için: `LOCALIZATION_SETUP.md` dosyasını kontrol et
3. URL routing sorunları için: Program.cs'de route konfigürasyonunu kontrol et

---

**Durum: ✅ HAZIR**

Homepage ve Layout localization setup tamamlandı!
Artık navbar'daki flag buttonundan dil değiştirebilirsin.
