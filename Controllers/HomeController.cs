using System.Diagnostics;
using FintechYazilim.Models;
using Microsoft.AspNetCore.Mvc;

namespace FintechYazilim.Controllers
{
    public class HomeController : Controller
    {
        private static readonly IReadOnlyList<ProductDetailViewModel> ProductsData = new List<ProductDetailViewModel>
        {
            new ProductDetailViewModel
            {
                Slug = "trading-platform",
                Title = "Trading Platform",
                ShortDescription = "Gelişmiş trading platformu çözümleri ile profesyonel işlem deneyimi.",
                Description = "Kurumsal düzeyde işlem altyapısı, çoklu varlık takibi ve hızlı emir iletimi ile yatırım operasyonlarınızı güçlendirir. Esnek entegrasyon seçenekleri ve yüksek erişilebilirlik mimarisiyle büyüyen ekiplere güvenli bir temel sunar.",
                Images = new[] { "/images/bg-special.jpg", "/images/bg-about.jpg" },
                KeyFeatures = new[] { "Gerçek zamanlı fiyat akışı", "Düşük gecikmeli emir iletimi", "Çoklu piyasa entegrasyonu" }
            },
            new ProductDetailViewModel
            {
                Slug = "back-office-solutions",
                Title = "Back Office Solutions",
                ShortDescription = "Kapsamlı yönetim sistemi ile operasyonlarınızı kolaylaştırın.",
                Description = "Muhasebe, raporlama, müşteri yönetimi ve uyumluluk süreçlerini tek panelde birleştirir. Otomatik iş akışları sayesinde operasyonel verimliliği artırırken denetlenebilir bir yapı sağlar.",
                Images = new[] { "/images/bg-about.jpg" },
                KeyFeatures = new[] { "Otomatik raporlama", "Yetkilendirme ve denetim", "Süreç otomasyonu" }
            },
            new ProductDetailViewModel
            {
                Slug = "mobile-trading",
                Title = "Mobile Trading",
                ShortDescription = "Her yerden erişim sağlayan mobil trading uygulaması.",
                Description = "Güvenli kimlik doğrulama ve sezgisel arayüz ile yatırımcılarınız her zaman kontrol sahibi olur. Bildirim altyapısı ve hızlı işlem akışıyla kullanıcı deneyimini modern bir seviyeye taşır.",
                Images = new[] { "/images/bg-special.jpg" },
                KeyFeatures = new[] { "Biyometrik güvenlik", "Anlık bildirimler", "Hızlı işlem akışları" }
            },
            new ProductDetailViewModel
            {
                Slug = "algorithmic-trading",
                Title = "Algorithmic Trading",
                ShortDescription = "Otomatik trading stratejileri ile kazancınızı maksimize edin.",
                Description = "Veri odaklı strateji tasarımı ve backtesting altyapısı ile algoritmik işlemleri yönetilebilir hale getirir. Yüksek frekanslı senaryolarda stabil performans sunar.",
                Images = new[] { "/images/bg-about.jpg", "/images/bg-special.jpg" },
                KeyFeatures = new[] { "Strateji test ortamı", "Yüksek performanslı yürütme", "Risk parametreleri" }
            },
            new ProductDetailViewModel
            {
                Slug = "market-maker",
                Title = "Market Maker",
                ShortDescription = "Piyasa yapıcılığı çözümleri ile likidite sağlayın.",
                Description = "Gelişmiş fiyatlama motoru ve risk limitleri ile piyasada sürekli likidite oluşturur. Esnek konfigürasyon seçenekleri ve raporlama ile uyumluluğu destekler.",
                Images = new[] { "/images/bg-special.jpg" },
                KeyFeatures = new[] { "Dinamik fiyatlama", "Likidite kontrolü", "Gerçek zamanlı risk izlemesi" }
            },
            new ProductDetailViewModel
            {
                Slug = "risk-management",
                Title = "Risk Management",
                ShortDescription = "Gelişmiş risk yönetimi araçları ile güvende kalın.",
                Description = "Portföy ve işlem risklerini tek panelde izleyerek proaktif aksiyon almanızı sağlar. Kullanıcı başına limit yönetimi ve uyarı mekanizmalarıyla operasyonel güvenliği artırır.",
                Images = new[] { "/images/bg-about.jpg" },
                KeyFeatures = new[] { "Limit yönetimi", "Çok katmanlı uyarılar", "Merkezi kontrol paneli" }
            }
        };

        private readonly ILogger<HomeController> _logger;

        public HomeController(ILogger<HomeController> logger)
        {
            _logger = logger;
        }

        public IActionResult Index()
        {
            return View();
        }

        public IActionResult Products()
        {
            return View(ProductsData);
        }

        public IActionResult ProductDetail(string slug)
        {
            var product = ProductsData.FirstOrDefault(item =>
                string.Equals(item.Slug, slug, StringComparison.OrdinalIgnoreCase));

            if (product == null)
            {
                return NotFound();
            }

            return View(product);
        }

        public IActionResult Contact()
        {
            return View();
        }

        public IActionResult About()
        {
            return View();
        }

        public IActionResult Career()
        {
            return View();
        }

        public IActionResult CareerApply(string position)
        {
            ViewBag.Position = position;
            return View();
        }

        public IActionResult Blog()
        {
            return View();
        }

        public IActionResult BlogDetail(string id)
        {
            ViewBag.BlogId = id;
            return View();
        }

        public IActionResult Privacy()
        {
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }
    }
}
