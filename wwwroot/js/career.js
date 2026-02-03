// Career Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }

    // Job Filter Functionality
    const filterBtns = document.querySelectorAll('.filter-btn');
    const jobCards = document.querySelectorAll('.job-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');

            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            let visibleIndex = 0;

            // Filter job cards with smoother appearance
            jobCards.forEach(card => {
                const category = card.getAttribute('data-category');

                if (filter === 'all' || category === filter) {
                    card.classList.remove('hidden');
                    card.style.animation = `fadeInUp 0.5s ease forwards`;
                    card.style.animationDelay = `${visibleIndex * 100}ms`;
                    visibleIndex += 1;
                } else {
                    card.classList.add('hidden');
                    card.style.animation = '';
                    card.style.animationDelay = '';
                }
            });
        });
    });

    // Apply Button Click Handler
    const applyButtons = document.querySelectorAll('.btn-apply');
    
    applyButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const jobCard = this.closest('.job-card');
            const jobTitle = jobCard.querySelector('.job-title').textContent;
            
            // Create ripple effect
            createRipple(this, event);
            
            // Redirect to application page with job title
            setTimeout(() => {
                window.location.href = '/Home/CareerApply?position=' + encodeURIComponent(jobTitle);
            }, 300);
        });
    });

    // Create ripple effect
    function createRipple(button, event) {
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    // Smooth scroll for CTA button
    const ctaBtn = document.querySelector('.cta-btn');
    if (ctaBtn && ctaBtn.getAttribute('href').startsWith('#')) {
        ctaBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 100;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    }

    // Animate numbers in overlay stats
    const statBoxes = document.querySelectorAll('.stat-box h3');
    let hasAnimated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                statBoxes.forEach(stat => {
                    const target = stat.textContent;
                    const isPercentage = target.includes('%');
                    const isPlus = target.includes('+');
                    const numericTarget = parseFloat(target.replace(/[^0-9.]/g, ''));
                    
                    let current = 0;
                    const increment = numericTarget / 40;
                    const duration = 1500;
                    const stepTime = duration / 40;
                    
                    const counter = setInterval(() => {
                        current += increment;
                        if (current >= numericTarget) {
                            current = numericTarget;
                            clearInterval(counter);
                        }
                        
                        if (isPercentage) {
                            stat.textContent = Math.floor(current) + '%';
                        } else if (isPlus) {
                            stat.textContent = Math.floor(current) + '+';
                        } else {
                            stat.textContent = Math.floor(current);
                        }
                    }, stepTime);
                });
            }
        });
    }, { threshold: 0.5 });

    const whyFintechImage = document.querySelector('.why-fintech-image');
    if (whyFintechImage) {
        observer.observe(whyFintechImage);
    }

    // Add hover effect to job cards
    jobCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        });
    });

    // Add parallax effect to career hero
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const careerHero = document.querySelector('.career-hero');
        
        if (careerHero && scrolled < careerHero.offsetHeight) {
            const heroContent = document.querySelector('.career-hero-content');
            if (heroContent) {
                heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
                heroContent.style.opacity = 1 - (scrolled / careerHero.offsetHeight);
            }
        }
    });
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(0.95);
        }
    }

    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        transform: scale(0);
        animation: rippleAnimation 0.6s ease-out;
        pointer-events: none;
    }

    @keyframes rippleAnimation {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
