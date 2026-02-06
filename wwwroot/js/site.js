// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

// Navbar scroll behavior
let lastScrollTop = 0;
const navbar = document.getElementById('mainNavbar');
const scrollThreshold = 100;

window.addEventListener('scroll', function() {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > scrollThreshold) {
        if (scrollTop > lastScrollTop) {
            // Scrolling down
            navbar.classList.add('navbar-hidden');
            navbar.classList.remove('navbar-visible');
        } else {
            // Scrolling up
            navbar.classList.add('navbar-visible');
            navbar.classList.remove('navbar-hidden');
        }
    } else {
        navbar.classList.remove('navbar-hidden');
        navbar.classList.add('navbar-visible');
    }
    
    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
});

// Theme toggle functionality
const themeSwitch = document.getElementById('themeSwitch');
const htmlElement = document.documentElement;

// Load saved theme from localStorage
const currentTheme = localStorage.getItem('theme') || 'light';
htmlElement.setAttribute('data-theme', currentTheme);
if (currentTheme === 'dark') {
    themeSwitch.checked = true;
}

// Theme toggle event listener
themeSwitch.addEventListener('change', function() {
    if (this.checked) {
        htmlElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    } else {
        htmlElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    }
});

// Language toggle functionality (TR <-> EN)
const languageToggle = document.getElementById('languageToggle');
if (languageToggle) {
    const flagIcon = languageToggle.querySelector('.flag-icon-img');
    const langCode = languageToggle.querySelector('.lang-code');
    
    // Load saved language or default to TR
    const currentLang = localStorage.getItem('selectedLanguage') || 'TR';
    updateLanguageDisplay(currentLang);
    
    languageToggle.addEventListener('click', function() {
        const newLang = langCode.textContent === 'TR' ? 'EN' : 'TR';
        updateLanguageDisplay(newLang);
        localStorage.setItem('selectedLanguage', newLang);
        
        // Here you can add actual language change logic
        console.log('Language changed to: ' + newLang);
    });
    
    function updateLanguageDisplay(lang) {
        if (flagIcon && langCode) {
            if (lang === 'TR') {
                flagIcon.src = '/images/flags/tr.png';
                flagIcon.alt = 'TR';
                langCode.textContent = 'TR';
            } else {
                flagIcon.src = '/images/flags/eng.png';
                flagIcon.alt = 'EN';
                langCode.textContent = 'EN';
            }
        }
    }
}

// Products dropdown - NEW Category-based functionality
const productsDropdown = document.querySelector('.products-dropdown');
let hoverTimeout;

if (productsDropdown) {
    const dropdownToggle = productsDropdown.querySelector('.dropdown-toggle');
    const dropdownMenu = productsDropdown.querySelector('.products-mega-menu');
    const categoryItems = dropdownMenu.querySelectorAll('.category-item');
    const productsLists = dropdownMenu.querySelectorAll('.products-list');

    function showCategory(categoryEl) {
        const key = categoryEl.getAttribute('data-category');

        // set active on categories
        categoryItems.forEach(item => item.classList.toggle('active', item === categoryEl));

        // show matching product list, hide others
        productsLists.forEach(list => {
            if (list.getAttribute('data-products') === key) {
                list.style.display = 'flex';
                list.style.flexDirection = 'column';
                list.classList.add('visible');
            } else {
                list.style.display = 'none';
                list.classList.remove('visible');
            }
        });
    }

    // Show dropdown on hover
    productsDropdown.addEventListener('mouseenter', function() {
        clearTimeout(hoverTimeout);
        productsDropdown.classList.add('show');
        if (dropdownMenu) dropdownMenu.classList.add('show');

        // activate first category if none
        if (categoryItems.length > 0 && !dropdownMenu.querySelector('.category-item.active')) {
            showCategory(categoryItems[0]);
        }
    });

    // Hide dropdown on mouse leave with delay
    productsDropdown.addEventListener('mouseleave', function() {
        hoverTimeout = setTimeout(() => {
            productsDropdown.classList.remove('show');
            if (dropdownMenu) dropdownMenu.classList.remove('show');
        }, 250);
    });

    // Keep dropdown open when hovering over menu
    if (dropdownMenu) {
        dropdownMenu.addEventListener('mouseenter', function() {
            clearTimeout(hoverTimeout);
        });

        dropdownMenu.addEventListener('mouseleave', function() {
            hoverTimeout = setTimeout(() => {
                productsDropdown.classList.remove('show');
                dropdownMenu.classList.remove('show');
            }, 250);
        });
    }

    // Category hover/click functionality
    categoryItems.forEach(category => {
        category.addEventListener('mouseenter', function() {
            showCategory(this);
        });

        // also allow click to activate
        category.addEventListener('click', function(e) {
            e.preventDefault();
            showCategory(this);
        });
    });

    // Prevent default click behavior on toggle (keep hover behavior)
    if (dropdownToggle) {
        dropdownToggle.addEventListener('click', function(e) {
            e.preventDefault();
            // toggle open on click for touch devices
            if (productsDropdown.classList.contains('show')) {
                productsDropdown.classList.remove('show');
                dropdownMenu.classList.remove('show');
            } else {
                productsDropdown.classList.add('show');
                dropdownMenu.classList.add('show');
                if (categoryItems.length > 0) showCategory(categoryItems[0]);
            }
        });
    }
}

// Smooth dropdown animation
const allDropdowns = document.querySelectorAll('.dropdown');
allDropdowns.forEach(dropdown => {
    if (!dropdown.classList.contains('products-dropdown')) {
        dropdown.addEventListener('show.bs.dropdown', function() {
            const menu = this.querySelector('.dropdown-menu');
            if (menu) {
                menu.style.opacity = '0';
                menu.style.transform = 'translateY(-10px)';
                
                setTimeout(() => {
                    menu.style.transition = 'all 0.3s ease';
                    menu.style.opacity = '1';
                    menu.style.transform = 'translateY(0)';
                }, 10);
            }
        });
    }
});

// Initialize AOS (Animate On Scroll)
document.addEventListener('DOMContentLoaded', function() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }
    
    // Initialize Solutions Swiper
    if (typeof Swiper !== 'undefined') {
        new Swiper('.solutionsSwiper', {
            slidesPerView: 1,
            spaceBetween: 30,
            loop: true,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
            },
            breakpoints: {
                640: {
                    slidesPerView: 1,
                    spaceBetween: 20,
                },
                768: {
                    slidesPerView: 2,
                    spaceBetween: 30,
                },
                1024: {
                    slidesPerView: 3,
                    spaceBetween: 30,
                },
            },
        });
    }
    
    // Initialize Trading Chart
    initTradingChart();
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.length > 1) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offsetTop = target.offsetTop - 100;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Initialize Scroll to Top with Progress
    initScrollToTop();
});

// Trading Chart Initialization with REAL-TIME BTC/USD Data from Binance
function initTradingChart() {
    const chartCanvas = document.getElementById('tradingChart');
    if (!chartCanvas || typeof Chart === 'undefined') return;
    
    const ctx = chartCanvas.getContext('2d');
    
    // Configuration
    const MAX_DATA_POINTS = 30;
    const UPDATE_INTERVAL = 10000; // 10 seconds - Real-time updates
    const BINANCE_API = 'https://api.binance.com/api/v3';
    
    let chart;
    let priceHistory = []; // Store price history for chart
    let currentPrice = 0;
    let previousPrice = 0;
    let priceChangePercent24h = 0;
    let updateInterval = null;
    let isInitialized = false;
    
    // Show loading state
    function showLoadingState() {
        const priceElement = document.querySelector('.price');
        const changeElement = document.querySelector('.change');
        const symbolElement = document.querySelector('.symbol');
        
        if (priceElement) {
            priceElement.innerHTML = '<span class="loading-dots">Yükleniyor</span>';
        }
        if (changeElement) {
            changeElement.textContent = '...';
            changeElement.className = 'change';
        }
        if (symbolElement) {
            // Updated to show BTC/USDT - Binance
            symbolElement.innerHTML = 'BTC/USDT - Binance <span class="loading-indicator">●</span>';
        }
    }
    
    // Initialize chart
    function createChart(labels, data) {
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(37, 99, 235, 0.3)');
        gradient.addColorStop(1, 'rgba(37, 99, 235, 0)');
        
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'BTC/USDT - Binance',
                    data: data,
                    borderColor: '#2563eb',
                    backgroundColor: gradient,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#2563eb',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 750,
                    easing: 'easeInOutQuart'
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        cornerRadius: 8,
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        callbacks: {
                            label: function(context) {
                                return '$' + context.parsed.y.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                });
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        grid: {
                            display: false
                        },
                        ticks: {
                            maxTicksLimit: 6,
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--text-color').trim()
                        }
                    },
                    y: {
                        display: true,
                        grid: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--border-color').trim(),
                            drawBorder: false
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString('en-US', {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                });
                            },
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--text-color').trim()
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }
    
    // Fetch recent 24h data with 1-minute intervals
    async function fetchRecentData() {
        try {
            // Get last 24 hours with 1-minute intervals (more granular)
            // We'll fetch 30 data points spread across 24h for smooth chart
            const response = await fetch(
                `${BINANCE_API}/klines?symbol=BTCUSDT&interval=30m&limit=48`
            );
            
            if (!response.ok) {
                throw new Error('Binance API request failed');
            }
            
            const data = await response.json();
            
            // Take last 30 data points for chart
            const recentData = data.slice(-MAX_DATA_POINTS);
            
            // Process kline data and store in priceHistory
            priceHistory = recentData.map(kline => ({
                timestamp: kline[0],
                price: parseFloat(kline[4]) // close price
            }));
            
            return priceHistory;
            
        } catch (error) {
            console.error('❌ Error fetching recent data:', error);
            throw error;
        }
    }
    
    // Fetch current real-time price and 24h stats
    async function fetchCurrentPrice() {
        try {
            const response = await fetch(
                `${BINANCE_API}/ticker/24hr?symbol=BTCUSDT`
            );
            
            if (!response.ok) {
                throw new Error('Price fetch failed');
            }
            
            const data = await response.json();
            
            previousPrice = currentPrice;
            currentPrice = parseFloat(data.lastPrice);
            priceChangePercent24h = parseFloat(data.priceChangePercent);
            
            return {
                price: currentPrice,
                change: priceChangePercent24h,
                timestamp: Date.now()
            };
            
        } catch (error) {
            console.error('❌ Error fetching current price:', error);
            throw error;
        }
    }
    
    // Initialize data - FAST parallel loading
    async function initializeData() {
        showLoadingState();
        
        try {
            // Fetch both recent history and current price in parallel
            const [recentHistory, currentData] = await Promise.all([
                fetchRecentData(),
                fetchCurrentPrice()
            ]);
            
            // Create labels and data arrays
            const labels = recentHistory.map(item => {
                const date = new Date(item.timestamp);
                const hours = date.getHours();
                const minutes = date.getMinutes();
                return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
            });
            
            const chartData = recentHistory.map(item => item.price);
            
            // Create chart with real data
            createChart(labels, chartData);
            
            // Update price display
            updatePriceDisplay();
            
            isInitialized = true;
            console.log('✅ Real-time BTC/USD data loaded from Binance');
            console.log(`📊 Current Price: $${currentPrice.toFixed(2)}`);
            console.log(`📈 24h Change: ${priceChangePercent24h.toFixed(2)}%`);
            
            // Start real-time updates
            startRealtimeUpdates();
            
        } catch (error) {
            console.error('❌ Error initializing data:', error);
            showErrorState();
        }
    }
    
    // Start real-time price updates (every 10 seconds)
    function startRealtimeUpdates() {
        if (updateInterval) {
            clearInterval(updateInterval);
        }
        
        updateInterval = setInterval(async () => {
            if (!document.hidden) {
                try {
                    const currentData = await fetchCurrentPrice();
                    
                    // Update price display
                    updatePriceDisplay();
                    
                    // Add new real-time data point to chart
                    if (chart && priceHistory.length > 0) {
                        const now = new Date();
                        const newLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                        
                        // Add new data point
                        chart.data.labels.push(newLabel);
                        chart.data.datasets[0].data.push(currentPrice);
                        
                        // Add to history
                        priceHistory.push({
                            timestamp: currentData.timestamp,
                            price: currentPrice
                        });
                        
                        // Remove oldest data point to maintain window size
                        if (chart.data.labels.length > MAX_DATA_POINTS) {
                            chart.data.labels.shift();
                            chart.data.datasets[0].data.shift();
                            priceHistory.shift();
                        }
                        
                        // Smooth update without animation for real-time feel
                        chart.update('none');
                        addChartPulse();
                        
                        console.log(`🔄 Updated: $${currentPrice.toFixed(2)} (${priceChangePercent24h >= 0 ? '+' : ''}${priceChangePercent24h.toFixed(2)}%)`);
                    }
                    
                } catch (error) {
                    console.error('❌ Error updating price:', error);
                }
            }
        }, UPDATE_INTERVAL);
    }
    
    // Update price display with real data
    function updatePriceDisplay() {
        const priceElement = document.querySelector('.price');
        const changeElement = document.querySelector('.change');
        const symbolElement = document.querySelector('.symbol');
        
        if (priceElement) {
            priceElement.textContent = '$' + currentPrice.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            
            // Flash animation
            priceElement.style.animation = 'none';
            setTimeout(() => {
                priceElement.style.animation = 'priceFlash 0.5s ease';
            }, 10);
        }
        
        if (changeElement) {
            const isPositive = priceChangePercent24h >= 0;
            changeElement.textContent = (isPositive ? '+' : '') + 
                priceChangePercent24h.toFixed(2) + '%';
            changeElement.className = 'change ' + (isPositive ? 'positive' : 'negative');
            
            // Flash animation
            changeElement.style.animation = 'none';
            setTimeout(() => {
                changeElement.style.animation = 'priceFlash 0.5s ease';
            }, 10);
        }
        
        if (symbolElement) {
            // Updated to show BTC/USDT - Binance
            symbolElement.innerHTML = 'BTC/USDT - Binance <span class="live-indicator">●</span>';
        }
    }
    
    // Show error state
    function showErrorState() {
        const priceElement = document.querySelector('.price');
        const changeElement = document.querySelector('.change');
        
        if (priceElement) {
            priceElement.innerHTML = '<span style="color: var(--text-color); opacity: 0.6;">Veriler yüklenemedi</span>';
        }
        if (changeElement) {
            changeElement.textContent = '---';
            changeElement.className = 'change';
        }
        
        // Create empty chart
        const labels = Array(MAX_DATA_POINTS).fill('').map((_, i) => {
            const hours = Math.floor(i / 2);
            const minutes = (i % 2) * 30;
            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        });
        const data = Array(MAX_DATA_POINTS).fill(null);
        createChart(labels, data);
        
        console.log('⚠️ Binance API unavailable - showing error state');
    }
    
    // Add pulse effect to chart container
    function addChartPulse() {
        const mockupContainer = document.querySelector('.mockup-container');
        if (mockupContainer) {
            mockupContainer.style.animation = 'none';
            setTimeout(() => {
                mockupContainer.style.animation = 'chartPulse 0.5s ease';
            }, 10);
        }
    }
    
    // Initialize immediately
    initializeData();
    
    // Pause/resume updates when tab visibility changes
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && isInitialized) {
            // Refresh data when tab becomes visible
            fetchCurrentPrice().then(() => {
                updatePriceDisplay();
                if (!updateInterval) {
                    startRealtimeUpdates();
                }
            });
        } else if (document.hidden && updateInterval) {
            clearInterval(updateInterval);
            updateInterval = null;
        }
    });
    
    // Update chart colors on theme change
    if (typeof themeSwitch !== 'undefined' && themeSwitch) {
        themeSwitch.addEventListener('change', function() {
            setTimeout(() => {
                if (chart) {
                    const textColor = getComputedStyle(document.documentElement)
                        .getPropertyValue('--text-color').trim();
                    const borderColor = getComputedStyle(document.documentElement)
                        .getPropertyValue('--border-color').trim();
                    
                    chart.options.scales.x.ticks.color = textColor;
                    chart.options.scales.y.ticks.color = textColor;
                    chart.options.scales.y.grid.color = borderColor;
                    chart.update();
                }
            }, 300);
        });
    }
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (updateInterval) {
            clearInterval(updateInterval);
        }
    });
}

// Animate numbers in hero stats
function animateNumbers() {
    const stats = document.querySelectorAll('.stat-item h3');
    
    stats.forEach(stat => {
        const target = stat.textContent;
        const isPercentage = target.includes('%');
        const numericTarget = parseFloat(target.replace(/[^0-9.]/g, ''));
        
        let current = 0;
        const increment = numericTarget / 50;
        const duration = 2000;
        const stepTime = duration / 50;
        
        const counter = setInterval(() => {
            current += increment;
            if (current >= numericTarget) {
                current = numericTarget;
                clearInterval(counter);
            }
            
            if (isPercentage) {
                stat.textContent = current.toFixed(1) + '%';
            } else if (target.includes('+')) {
                stat.textContent = Math.floor(current) + '+';
            } else {
                stat.textContent = Math.floor(current);
            }
        }, stepTime);
    });
}

// Trigger number animation when hero section is in view
const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateNumbers();
            heroObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    heroObserver.observe(heroStats);
}

// Parallax effect for hero background orbs
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const orbs = document.querySelectorAll('.gradient-orb');
    
    orbs.forEach((orb, index) => {
        const speed = (index + 1) * 0.05;
        orb.style.transform = `translateY(${scrolled * speed}px)`;
    });
});

// Scroll to Top with Progress functionality
function initScrollToTop() {
    const scrollToTopBtn = document.getElementById('scrollToTop');
    if (!scrollToTopBtn) return;
    
    const progressPath = scrollToTopBtn.querySelector('path');
    if (!progressPath) return;
    
    const pathLength = progressPath.getTotalLength();
    progressPath.style.transition = progressPath.style.WebkitTransition = 'none';
    progressPath.style.strokeDasharray = pathLength + ' ' + pathLength;
    progressPath.style.strokeDashoffset = pathLength;
    progressPath.getBoundingClientRect();
    progressPath.style.transition = progressPath.style.WebkitTransition = 'stroke-dashoffset 10ms linear';
    
    const updateProgress = function() {
        const scroll = window.pageYOffset || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = pathLength - (scroll * pathLength / height);
        progressPath.style.strokeDashoffset = progress;
        
        // Show/hide button
        if (scroll > 50) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    };
    
    updateProgress();
    window.addEventListener('scroll', updateProgress);
    
    scrollToTopBtn.addEventListener('click', function(e) {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Typewriter Effect for CTA Section
let typewriterHasRun = false;

function initTypewriterEffect() {
    if (typewriterHasRun) return;
    typewriterHasRun = true;
    
    const typewriterElement = document.getElementById('typewriterText');
    const cursorElement = document.getElementById('cursor');
    const subtitleElement = document.getElementById('subtitle');
    const ctaButton = document.getElementById('ctaButton');
    
    if (!typewriterElement) return;
    
    const mainText = 'Siz hayal edin, biz gerçekleştirelim';
    const subtitleText = 'Fikirlerinizi artık hayata geçirmek çok kolay!';
    
    let charIndex = 0;
    const typingSpeed = 140;
    let cursorBlinkInterval = null;
    
    function startCursorBlink() {
        if (cursorElement) {
            cursorElement.style.display = 'inline-block';
            cursorElement.style.opacity = '1';
            
            cursorBlinkInterval = setInterval(() => {
                cursorElement.style.opacity = cursorElement.style.opacity === '1' ? '0' : '1';
            }, 530);
        }
    }
    
    function stopCursorBlink() {
        if (cursorBlinkInterval) {
            clearInterval(cursorBlinkInterval);
            cursorBlinkInterval = null;
        }
        
        if (cursorElement) {
            cursorElement.style.opacity = '0';
            cursorElement.style.display = 'none';
        }
    }
    
    function typeWriter() {
        if (charIndex < mainText.length) {
            const currentChar = mainText.charAt(charIndex);
            typewriterElement.textContent += currentChar;
            charIndex++;
            
            if (charIndex % 4 === 0) {
                createSparkle(typewriterElement);
            }
            
            let delay = typingSpeed;
            if (currentChar === ' ') {
                delay = typingSpeed * 0.5;
            } else if (currentChar === ',' || currentChar === '.') {
                delay = typingSpeed * 2.5;
            }
            
            setTimeout(typeWriter, delay);
        } else {
            // Typing tamamlandı
            setTimeout(() => {
                stopCursorBlink();
                
                setTimeout(() => {
                    if (subtitleElement) {
                        subtitleElement.textContent = subtitleText;
                        subtitleElement.style.opacity = '1';
                        subtitleElement.style.transform = 'translateY(0)';
                    }
                    
                    if (ctaButton) {
                        ctaButton.style.opacity = '1';
                    }
                }, 300);
            }, 800);
        }
    }
    
    setTimeout(() => {
        startCursorBlink();
        setTimeout(typeWriter, 500);
    }, 1000);
}

function createSparkle(element) {
    if (!element.parentElement) return;
    
    const sparkle = document.createElement('span');
    sparkle.className = 'sparkle';
    
    const rect = element.getBoundingClientRect();
    const parentRect = element.parentElement.getBoundingClientRect();
    
    sparkle.style.left = (rect.right - parentRect.left) + 'px';
    sparkle.style.top = (rect.top - parentRect.top + Math.random() * rect.height) + 'px';
    
    element.parentElement.appendChild(sparkle);
    
    setTimeout(() => sparkle.remove(), 1500);
}

const ctaObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !typewriterHasRun) {
            initTypewriterEffect();
            ctaObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });

const ctaSection = document.querySelector('.solutions-cta-section');
if (ctaSection) {
    ctaObserver.observe(ctaSection);
}

document.addEventListener('DOMContentLoaded', function() {
    const ctaBtn = document.querySelector('.btn-solutions-cta');
    
    if (ctaBtn) {
        ctaBtn.addEventListener('mouseenter', function() {
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    const sparkle = document.createElement('span');
                    sparkle.className = 'sparkle';
                    sparkle.style.left = (Math.random() * this.offsetWidth) + 'px';
                    sparkle.style.top = (Math.random() * this.offsetHeight) + 'px';
                    sparkle.style.position = 'absolute';
                    
                    this.style.position = 'relative';
                    this.appendChild(sparkle);
                    
                    setTimeout(() => sparkle.remove(), 1500);
                }, i * 100);
            }
        });
    }
});
