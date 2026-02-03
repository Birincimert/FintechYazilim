// Blog Page JavaScript

// Sample blog data (will be replaced with localStorage later)
const blogPosts = [
    {
        id: 1,
        title: "ERC721 Nedir? NFT Token Standartlarını Anlamak",
        excerpt: "ERC721, Ethereum blockchain üzerinde benzersiz dijital varlıkları temsil eden token standardıdır. NFT'lerin temelini oluşturan bu standart hakkında bilmeniz gereken her şey.",
        content: `
            <p>ERC721, Ethereum blockchain üzerinde çalışan ve her bir tokenin benzersiz olduğunu garanti eden bir token standardıdır. ERC20 tokenlarının aksine, ERC721 tokenleri birbirinin yerine geçemez (non-fungible), bu da onları dijital koleksiyonlar, sanat eserleri ve diğer benzersiz dijital varlıklar için mükemmel kılar.</p>
            
            <h2>ERC721'in Temel Özellikleri</h2>
            
            <p>ERC721 standardı, her bir tokenin benzersiz bir kimliğe (ID) sahip olmasını sağlar. Bu sayede:</p>
            
            <ul>
                <li><strong>Benzersizlik:</strong> Her token benzersiz bir varlığı temsil eder</li>
                <li><strong>Sahiplik:</strong> Token sahipliği blockchain üzerinde net bir şekilde belirlenebilir</li>
                <li><strong>Transfer Edilebilirlik:</strong> Tokenlar kullanıcılar arasında güvenli bir şekilde transfer edilebilir</li>
                <li><strong>Metadata:</strong> Her token hakkında detaylı bilgi saklanabilir</li>
            </ul>
            
            <h2>ERC721 Nasıl Çalışır?</h2>
            
            <p>ERC721 tokenleri, Ethereum blockchain üzerinde akıllı kontratlar aracılığıyla yönetilir. Her token için bir unique ID (genellikle uint256 formatında) atanır ve bu ID, tokenin tüm yaşam döngüsü boyunca değişmez kalır.</p>
            
            <pre><code>contract MyNFT is ERC721 {
    constructor() ERC721("MyNFT", "MNFT") {}
    
    function mint(address to, uint256 tokenId) public {
        _safeMint(to, tokenId);
    }
}</code></pre>
            
            <h2>ERC721 Kullanım Alanları</h2>
            
            <p>ERC721 standardı birçok farklı alanda kullanılmaktadır:</p>
            
            <ol>
                <li><strong>Dijital Sanat ve NFT'ler:</strong> Sanatçılar eserlerini tokenize edip satabilir</li>
                <li><strong>Oyun İçi Varlıklar:</strong> Oyun karakterleri, silahlar ve diğer öğeler</li>
                <li><strong>Dijital Koleksiyonlar:</strong> Kripto koleksiyonlar ve trading kartlar</li>
                <li><strong>Gayrimenkul:</strong> Dijital ve fiziksel gayrimenkul sahipliği</li>
                <li><strong>Etkinlik Biletleri:</strong> Sahte bilet probleminıe çözüm</li>
            </ol>
            
            <h2>ERC721 vs ERC1155</h2>
            
            <p>ERC721'in yanı sıra, ERC1155 gibi daha gelişmiş standartlar da mevcuttur. ERC1155, hem fungible hem de non-fungible tokenleri aynı kontrat içinde yönetme imkanı sunar ve gas maliyetlerini önemli ölçüde azaltır.</p>
            
            <h2>Sonuç</h2>
            
            <p>ERC721 standardı, NFT ekosisteminin temelini oluşturur ve dijital sahipliğin geleceğini şekillendirmektedir. Blockchain teknolojisinin bu önemli uygulaması, sanatçılardan oyunculara, koleksiyonculardan yatırımcılara kadar geniş bir kitleye yeni fırsatlar sunmaktadır.</p>
        `,
        category: "Blockchain",
        tags: ["ERC721", "NFT", "Ethereum", "Smart Contract"],
        author: {
            name: "Ahmet Yılmaz",
            role: "Blockchain Developer",
            avatar: "https://i.pravatar.cc/150?img=12"
        },
        date: "2024-01-15",
        readTime: "8 dk",
        views: 1250,
        image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&q=80"
    },
    {
        id: 2,
        title: "Dijital Cüzdan Nedir? Kripto Para Saklama Yöntemleri",
        excerpt: "Kripto paralarınızı güvenli bir şekilde saklamak için dijital cüzdanlar hakkında bilmeniz gereken her şey. Hot wallet, cold wallet ve güvenlik ipuçları.",
        content: `
            <p>Dijital cüzdanlar, kripto paraları saklamak, göndermek ve almak için kullanılan yazılım veya donanım araçlarıdır. Geleneksel bankacılık sistemindeki banka hesaplarına benzer şekilde çalışırlar, ancak daha fazla kontrol ve sorumluluk gerektirir.</p>
            
            <h2>Cüzdan Türleri</h2>
            
            <h3>1. Hot Wallets (Sıcak Cüzdanlar)</h3>
            <p>İnternete bağlı cüzdanlardır ve günlük kullanım için uygundur:</p>
            <ul>
                <li><strong>Web Cüzdanlar:</strong> Tarayıcı üzerinden erişilebilir</li>
                <li><strong>Mobil Cüzdanlar:</strong> Smartphone uygulamaları</li>
                <li><strong>Desktop Cüzdanlar:</strong> Bilgisayar yazılımları</li>
            </ul>
            
            <h3>2. Cold Wallets (Soğuk Cüzdanlar)</h3>
            <p>İnternetten izole cüzdanlardır ve uzun vadeli saklama için idealdir:</p>
            <ul>
                <li><strong>Hardware Wallets:</strong> Fiziksel cihazlar (Ledger, Trezor)</li>
                <li><strong>Paper Wallets:</strong> Kağıt üzerine basılı private key'ler</li>
            </ul>
            
            <h2>Güvenlik İpuçları</h2>
            
            <ol>
                <li><strong>Private Key'inizi Asla Paylaşmayın:</strong> Private key'iniz varsa, kripto paralarınız sizindir</li>
                <li><strong>İki Faktörlü Doğrulama:</strong> Mümkün olduğunda 2FA kullanın</li>
                <li><strong>Yedekleme:</strong> Seed phrase'inizi güvenli bir yerde saklayın</li>
                <li><strong>Phishing'e Karşı Dikkatli Olun:</strong> Sadece resmi kaynaklardan indirin</li>
                <li><strong>Çeşitlendirme:</strong> Büyük miktarları farklı cüzdanlara bölün</li>
            </ol>
            
            <h2>En Popüler Cüzdan Çözümleri</h2>
            
            <h3>MetaMask</h3>
            <p>Ethereum ve EVM uyumlu ağlar için en popüler tarayıcı uzantısı. DeFi uygulamaları ile kolay entegrasyon.</p>
            
            <h3>Ledger</h3>
            <p>Hardware wallet kategorisinin lideri. Yüksek güvenlik ve geniş coin desteği.</p>
            
            <h3>Trust Wallet</h3>
            <p>Binance'in mobil cüzdanı. Kullanıcı dostu arayüz ve NFT desteği.</p>
            
            <h2>Sonuç</h2>
            
            <p>Doğru cüzdan seçimi, kripto para yolculuğunuzun en önemli adımlarından biridir. Kullanım amacınıza, teknik bilgi düzeyinize ve güvenlik ihtiyaçlarınıza göre en uygun çözümü seçmelisiniz.</p>
        `,
        category: "Güvenlik",
        tags: ["Wallet", "Güvenlik", "Hot Wallet", "Cold Wallet"],
        author: {
            name: "Mehmet Demir",
            role: "Security Expert",
            avatar: "https://i.pravatar.cc/150?img=33"
        },
        date: "2024-01-12",
        readTime: "6 dk",
        views: 980,
        image: "https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=800&q=80"
    },
    {
        id: 3,
        title: "DeFi Nedir? Merkeziyetsiz Finansın Temelleri",
        excerpt: "DeFi (Decentralized Finance) geleneksel finans sistemine alternatif olarak ortaya çıkan yeni nesil finansal hizmetler platformudur. İşte bilmeniz gerekenler.",
        content: `
            <p>DeFi (Decentralized Finance - Merkeziyetsiz Finans), blockchain teknolojisi üzerine inşa edilmiş, aracısız ve otomatik çalışan finansal hizmetler ekosistemidir.</p>
            
            <h2>DeFi'nin Temel Özellikleri</h2>
            
            <ul>
                <li><strong>Permissionless:</strong> Herkes erişebilir, izin gerekmez</li>
                <li><strong>Şeffaflık:</strong> Tüm işlemler blockchain üzerinde görünür</li>
                <li><strong>Composability:</strong> Farklı protokoller birbirleriyle entegre çalışabilir</li>
                <li><strong>Non-Custodial:</strong> Kullanıcılar varlıklarının kontrolünü elinde tutar</li>
            </ul>
            
            <h2>Popüler DeFi Uygulamaları</h2>
            
            <h3>1. Lending & Borrowing (Ödünç Verme ve Alma)</h3>
            <p>Aave, Compound gibi platformlar üzerinden kripto varlıklarınızı ödünç verebilir veya faiz karşılığında borç alabilirsiniz.</p>
            
            <h3>2. DEX (Decentralized Exchanges)</h3>
            <p>Uniswap, PancakeSwap gibi merkeziyetsiz borsalar, aracı olmadan token takası yapmanızı sağlar.</p>
            
            <h3>3. Yield Farming</h3>
            <p>Likidite sağlayarak ödül kazanma yöntemi. Yüksek getiri potansiyeli ancak yüksek risk içerir.</p>
            
            <h3>4. Staking</h3>
            <p>Tokenlarınızı kilitleleyerek ağın güvenliğine katkıda bulunun ve ödül kazanın.</p>
            
            <h2>DeFi Riskleri</h2>
            
            <ol>
                <li><strong>Smart Contract Riskleri:</strong> Kod hataları kayıplara yol açabilir</li>
                <li><strong>Impermanent Loss:</strong> Likidite sağlarken fiyat değişimlerinden kayıp</li>
                <li><strong>Gas Ücretleri:</strong> Ethereum ağında yüksek işlem maliyetleri</li>
                <li><strong>Rug Pull:</strong> Proje sahiplerinin likiditeyi çekmesi</li>
            </ol>
            
            <h2>DeFi'de Başarılı Olmanın Yolları</h2>
            
            <p><strong>Araştırma Yapın:</strong> Yatırım yapmadan önce projeyi detaylı inceleyin</p>
            <p><strong>Risk Yönetimi:</strong> Tüm sermayenizi tek bir protokole yatırmayın</p>
            <p><strong>Güvenlik:</strong> Sadece denetlenmiş (audited) protokolleri kullanın</p>
            <p><strong>Sürekli Öğrenin:</strong> DeFi hızla gelişen bir alan</p>
            
            <h2>Sonuç</h2>
            
            <p>DeFi, finansal hizmetleri demokratikleştirme potansiyeline sahip devrim niteliğinde bir yeniliktir. Ancak yüksek getiri fırsatlarının yanında önemli riskler de taşır. Eğitimli ve dikkatli olmak başarının anahtarıdır.</p>
        `,
        category: "DeFi",
        tags: ["DeFi", "Yield Farming", "DEX", "Lending"],
        author: {
            name: "Ayşe Kaya",
            role: "DeFi Analyst",
            avatar: "https://i.pravatar.cc/150?img=45"
        },
        date: "2024-01-10",
        readTime: "10 dk",
        views: 1520,
        image: "https://images.unsplash.com/photo-1639322537228-f710d846310a?w=800&q=80"
    },
    {
        id: 4,
        title: "Smart Contract Güvenliği: En İyi Uygulamalar",
        excerpt: "Akıllı kontratlar blockchain ekosisteminin temelini oluşturur. Güvenli smart contract geliştirmek için bilmeniz gereken en iyi uygulamalar ve yaygın hatalar.",
        content: `
            <p>Smart contract güvenliği, blockchain projelerinin başarısı için kritik öneme sahiptir. Bir güvenlik açığı milyonlarca dolarlık kayıplara yol açabilir.</p>
            
            <h2>Yaygın Güvenlik Açıkları</h2>
            
            <h3>1. Reentrancy Attacks</h3>
            <p>Bir kontratın fonksiyon çağrısı tamamlanmadan tekrar çağrılması. The DAO hack'i bu açıktan kaynaklandı.</p>
            
            <pre><code>// Güvensiz
function withdraw() public {
    uint amount = balances[msg.sender];
    (bool success,) = msg.sender.call{value: amount}("");
    require(success);
    balances[msg.sender] = 0;
}

// Güvenli (Checks-Effects-Interactions pattern)
function withdraw() public {
    uint amount = balances[msg.sender];
    balances[msg.sender] = 0;
    (bool success,) = msg.sender.call{value: amount}("");
    require(success);
}</code></pre>
            
            <h3>2. Integer Overflow/Underflow</h3>
            <p>Solidity 0.8.0 öncesinde yaygın bir sorundu. SafeMath kütüphanesi kullanılmalıydı.</p>
            
            <h3>3. Access Control Issues</h3>
            <p>Fonksiyonların yanlış kişiler tarafından çağrılmasını önleyin.</p>
            
            <pre><code>modifier onlyOwner() {
    require(msg.sender == owner, "Not authorized");
    _;
}</code></pre>
            
            <h2>Güvenlik En İyi Uygulamaları</h2>
            
            <ol>
                <li><strong>Kod Denetimi (Audit):</strong> Projeyi yayınlamadan önce profesyonel denetim yaptırın</li>
                <li><strong>Test Coverage:</strong> %100 test coverage hedefleyin</li>
                <li><strong>Bug Bounty Programı:</strong> Topluluktan yardım alın</li>
                <li><strong>Gradual Deployment:</strong> Önce testnet, sonra mainnet'te küçük miktarlarla başlayın</li>
                <li><strong>Emergency Stop:</strong> Acil durum durdurma mekanizması ekleyin</li>
            </ol>
            
            <h2>Geliştirme Araçları</h2>
            
            <h3>Hardhat</h3>
            <p>Ethereum geliştirme ortamı. Test, deploy ve debug için mükemmel.</p>
            
            <h3>OpenZeppelin</h3>
            <p>Güvenli ve denetlenmiş smart contract kütüphaneleri.</p>
            
            <h3>Slither</h3>
            <p>Statik analiz aracı. Otomatik güvenlik açığı tespiti.</p>
            
            <h2>Test Stratejileri</h2>
            
            <ul>
                <li><strong>Unit Tests:</strong> Her fonksiyonu ayrı ayrı test edin</li>
                <li><strong>Integration Tests:</strong> Kontratlar arası etkileşimleri test edin</li>
                <li><strong>Fuzz Testing:</strong> Rastgele inputlarla test edin</li>
                <li><strong>Fork Testing:</strong> Mainnet'i fork ederek gerçek koşullarda test edin</li>
            </ul>
            
            <h2>Sonuç</h2>
            
            <p>Smart contract güvenliği bir maratondur, sprint değil. Sürekli öğrenme, test etme ve iyileştirme gerektirir. Güvenlik her zaman öncelik olmalıdır.</p>
        `,
        category: "Geliştirme",
        tags: ["Smart Contract", "Security", "Solidity", "Best Practices"],
        author: {
            name: "Can Öztürk",
            role: "Smart Contract Auditor",
            avatar: "https://i.pravatar.cc/150?img=68"
        },
        date: "2024-01-08",
        readTime: "12 dk",
        views: 890,
        image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80"
    }
];

// State management
let currentPage = 1;
let postsPerPage = 6;
let filteredPosts = [...blogPosts];
let activeCategory = 'all';
let activeTags = [];
let searchQuery = '';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeBlog();
    
    // Initialize AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }
});

// Initialize blog
function initializeBlog() {
    // Load blog posts from localStorage or use sample data
    loadBlogPosts();
    
    // Render initial content
    renderCategories();
    renderTags();
    renderRecentPosts();
    filterAndRenderPosts();
    
    // Setup event listeners
    setupEventListeners();
}

// Load blog posts (from localStorage in future)
function loadBlogPosts() {
    // For now, use sample data
    // In future: load from localStorage
    // const stored = localStorage.getItem('blogPosts');
    // if (stored) blogPosts = JSON.parse(stored);
}

// Setup event listeners
function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('blogSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function(e) {
            searchQuery = e.target.value.toLowerCase();
            currentPage = 1;
            filterAndRenderPosts();
        }, 300));
    }
    
    // Sort
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', function(e) {
            sortPosts(e.target.value);
            filterAndRenderPosts();
        });
    }
    
    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleNewsletterSubmit(this);
        });
    }
}

// Render categories
function renderCategories() {
    const categoryList = document.getElementById('categoryList');
    if (!categoryList) return;
    
    // Get unique categories
    const categories = [...new Set(blogPosts.map(post => post.category))];
    
    // Clear existing (except "All")
    const allItem = categoryList.querySelector('[data-category="all"]');
    categoryList.innerHTML = '';
    if (allItem) {
        allItem.addEventListener('click', function() {
            filterByCategory('all');
        });
        categoryList.appendChild(allItem);
    }
    
    // Add categories
    categories.forEach(category => {
        const count = blogPosts.filter(post => post.category === category).length;
        const li = document.createElement('li');
        li.className = 'category-item';
        li.setAttribute('data-category', category);
        li.innerHTML = `
            <span class="category-name">${category}</span>
            <span class="category-count">${count}</span>
        `;
        li.addEventListener('click', function() {
            filterByCategory(category);
        });
        categoryList.appendChild(li);
    });
    
    // Update "All" count
    const countAll = document.getElementById('countAll');
    if (countAll) countAll.textContent = blogPosts.length;
}

// Render tags
function renderTags() {
    const tagsList = document.getElementById('tagsList');
    if (!tagsList) return;
    
    // Get all unique tags
    const allTags = new Set();
    blogPosts.forEach(post => {
        post.tags.forEach(tag => allTags.add(tag));
    });
    
    // Render tags
    tagsList.innerHTML = '';
    allTags.forEach(tag => {
        const badge = document.createElement('a');
        badge.href = '#';
        badge.className = 'tag-badge';
        badge.innerHTML = `<i class="fas fa-hashtag"></i>${tag}`;
        badge.addEventListener('click', function(e) {
            e.preventDefault();
            filterByTag(tag);
        });
        tagsList.appendChild(badge);
    });
}

// Render recent posts
function renderRecentPosts() {
    const recentPostsList = document.getElementById('recentPostsList');
    if (!recentPostsList) return;
    
    // Get 5 most recent posts
    const recentPosts = [...blogPosts]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    recentPostsList.innerHTML = recentPosts.map(post => `
        <a href="/Home/BlogDetail/${post.id}" class="recent-post-item">
            <div class="recent-post-image">
                <img src="${post.image}" alt="${post.title}">
            </div>
            <div class="recent-post-content">
                <h5 class="recent-post-title">${post.title}</h5>
                <div class="recent-post-date">
                    <i class="fas fa-calendar"></i>
                    ${formatDate(post.date)}
                </div>
            </div>
        </a>
    `).join('');
}

// Filter by category
function filterByCategory(category) {
    activeCategory = category;
    currentPage = 1;
    
    // Update UI
    document.querySelectorAll('.category-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-category="${category}"]`)?.classList.add('active');
    
    filterAndRenderPosts();
}

// Filter by tag
function filterByTag(tag) {
    const index = activeTags.indexOf(tag);
    if (index > -1) {
        activeTags.splice(index, 1);
    } else {
        activeTags.push(tag);
    }
    
    currentPage = 1;
    
    // Update UI
    document.querySelectorAll('.tag-badge').forEach(badge => {
        const badgeTag = badge.textContent.replace('#', '').trim();
        if (activeTags.includes(badgeTag)) {
            badge.classList.add('active');
        } else {
            badge.classList.remove('active');
        }
    });
    
    filterAndRenderPosts();
}

// Filter and render posts
function filterAndRenderPosts() {
    // Apply filters
    filteredPosts = blogPosts.filter(post => {
        // Category filter
        if (activeCategory !== 'all' && post.category !== activeCategory) {
            return false;
        }
        
        // Tag filter
        if (activeTags.length > 0) {
            const hasTag = activeTags.some(tag => post.tags.includes(tag));
            if (!hasTag) return false;
        }
        
        // Search filter
        if (searchQuery) {
            const searchIn = `${post.title} ${post.excerpt} ${post.tags.join(' ')}`.toLowerCase();
            if (!searchIn.includes(searchQuery)) return false;
        }
        
        return true;
    });
    
    // Update results count
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        resultsCount.textContent = filteredPosts.length;
    }
    
    // Render posts
    renderBlogPosts();
    renderPagination();
    
    // Show/hide no results
    const noResults = document.getElementById('noResults');
    const blogGrid = document.getElementById('blogGrid');
    if (filteredPosts.length === 0) {
        if (noResults) noResults.style.display = 'block';
        if (blogGrid) blogGrid.style.display = 'none';
    } else {
        if (noResults) noResults.style.display = 'none';
        if (blogGrid) blogGrid.style.display = 'grid';
    }
}

// Render blog posts
function renderBlogPosts() {
    const blogGrid = document.getElementById('blogGrid');
    if (!blogGrid) return;
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const postsToShow = filteredPosts.slice(startIndex, endIndex);
    
    // Render posts
    blogGrid.innerHTML = postsToShow.map(post => `
        <article class="blog-card" data-aos="fade-up" onclick="window.location.href='/Home/BlogDetail/${post.id}'">
            <div class="blog-card-image">
                <img src="${post.image}" alt="${post.title}">
                <span class="blog-card-category">${post.category}</span>
            </div>
            <div class="blog-card-content">
                <div class="blog-card-meta">
                    <span>
                        <i class="fas fa-calendar"></i>
                        ${formatDate(post.date)}
                    </span>
                    <span>
                        <i class="fas fa-clock"></i>
                        ${post.readTime}
                    </span>
                </div>
                <h3 class="blog-card-title">${post.title}</h3>
                <p class="blog-card-excerpt">${post.excerpt}</p>
                <div class="blog-card-footer">
                    <div class="blog-card-tags">
                        ${post.tags.slice(0, 2).map(tag => `<span class="blog-tag">${tag}</span>`).join('')}
                    </div>
                    <a href="/Home/BlogDetail/${post.id}" class="blog-read-more">
                        Devamı <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        </article>
    `).join('');
    
    // Re-initialize AOS for new elements
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

// Render pagination
function renderPagination() {
    const paginationContainer = document.getElementById('blogPagination');
    if (!paginationContainer) return;
    
    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
            <i class="fas fa-chevron-left"></i>
        </button>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            paginationHTML += `
                <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">
                    ${i}
                </button>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            paginationHTML += '<span class="pagination-dots">...</span>';
        }
    }
    
    // Next button
    paginationHTML += `
        <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    paginationContainer.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
    currentPage = page;
    filterAndRenderPosts();
    
    // Scroll to top of blog grid
    const blogGrid = document.getElementById('blogGrid');
    if (blogGrid) {
        blogGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Sort posts
function sortPosts(sortBy) {
    switch(sortBy) {
        case 'newest':
            filteredPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'oldest':
            filteredPosts.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        case 'popular':
            filteredPosts.sort((a, b) => b.views - a.views);
            break;
    }
}

// Handle newsletter submit
function handleNewsletterSubmit(form) {
    const email = form.querySelector('input[type="email"]').value;
    
    // Show success message (you would normally send this to your backend)
    alert('Teşekkürler! E-bültenimize başarıyla abone oldunuz: ' + email);
    form.reset();
}

// Utility: Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('tr-TR', options);
}

// Utility: Debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
