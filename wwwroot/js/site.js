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

// Products dropdown hover functionality
const productsDropdown = document.querySelector('.products-dropdown');
let hoverTimeout;

if (productsDropdown) {
    const dropdownToggle = productsDropdown.querySelector('.dropdown-toggle');
    const dropdownMenu = productsDropdown.querySelector('.products-mega-menu');
    
    // Show dropdown on hover
    productsDropdown.addEventListener('mouseenter', function() {
        clearTimeout(hoverTimeout);
        productsDropdown.classList.add('show');
        if (dropdownMenu) {
            dropdownMenu.classList.add('show');
        }
    });
    
    // Hide dropdown on mouse leave with delay
    productsDropdown.addEventListener('mouseleave', function() {
        hoverTimeout = setTimeout(() => {
            productsDropdown.classList.remove('show');
            if (dropdownMenu) {
                dropdownMenu.classList.remove('show');
            }
        }, 300);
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
            }, 300);
        });
    }
    
    // Prevent default click behavior but allow navigation to products page
    dropdownToggle.addEventListener('click', function(e) {
        // If mega menu is already shown, allow navigation
        if (productsDropdown.classList.contains('show')) {
            window.location.href = this.getAttribute('href');
        } else {
            e.preventDefault();
            productsDropdown.classList.add('show');
            if (dropdownMenu) {
                dropdownMenu.classList.add('show');
            }
        }
    });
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

// Trading Chart Initialization
function initTradingChart() {
    const chartCanvas = document.getElementById('tradingChart');
    if (!chartCanvas || typeof Chart === 'undefined') return;
    
    const ctx = chartCanvas.getContext('2d');
    
    // Generate sample data
    const labels = [];
    const data = [];
    const now = new Date();
    
    for (let i = 30; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 60 * 60 * 1000);
        labels.push(date.getHours() + ':00');
        data.push(45000 + Math.random() * 1000 - 500);
    }
    
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.3)');
    gradient.addColorStop(1, 'rgba(37, 99, 235, 0)');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'BTC/USD',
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
                            return '$' + context.parsed.y.toFixed(2);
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
                            return '$' + value.toFixed(0);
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
    
    // Update chart colors on theme change
    themeSwitch.addEventListener('change', function() {
        setTimeout(() => {
            const chart = Chart.getChart(chartCanvas);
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
