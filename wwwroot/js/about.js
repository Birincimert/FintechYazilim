// About Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS for about page
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }
    
    // Animate stat numbers
    function animateStatNumbers() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const text = target.textContent;
                    const hasPlus = text.includes('+');
                    const hasPercent = text.includes('%');
                    const numericValue = parseFloat(text.replace(/[^0-9.]/g, ''));
                    
                    let current = 0;
                    const increment = numericValue / 50;
                    const duration = 2000;
                    const stepTime = duration / 50;
                    
                    const counter = setInterval(() => {
                        current += increment;
                        if (current >= numericValue) {
                            current = numericValue;
                            clearInterval(counter);
                        }
                        
                        let displayValue = '';
                        if (hasPercent) {
                            displayValue = current.toFixed(1) + '%';
                        } else if (hasPlus) {
                            displayValue = Math.floor(current) + '+';
                        } else {
                            displayValue = Math.floor(current).toString();
                        }
                        
                        target.textContent = displayValue;
                    }, stepTime);
                    
                    observer.unobserve(target);
                }
            });
        }, { threshold: 0.5 });
        
        statNumbers.forEach(number => {
            observer.observe(number);
        });
    }
    
    animateStatNumbers();
    
    // Stat cards hover effect
    const statCards = document.querySelectorAll('.stat-card');
    
    statCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
    
    // Value cards entrance animation
    const valueCards = document.querySelectorAll('.value-card');
    
    const valueObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                valueObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    
    valueCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease';
        valueObserver.observe(card);
    });
    
    // Parallax effect for hero background
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const bgImage = document.querySelector('.bg-special-img');
        
        if (bgImage && scrolled < 800) {
            bgImage.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
    });
    
    // Mission and Vision cards hover effect
    const missionCard = document.querySelector('.mission-card');
    const visionCard = document.querySelector('.vision-card');
    
    [missionCard, visionCard].forEach(card => {
        if (card) {
            card.addEventListener('mouseenter', function() {
                const icon = this.querySelector('.mission-icon, .vision-icon');
                if (icon) {
                    icon.style.transform = 'scale(1.1) rotate(5deg)';
                }
            });
            
            card.addEventListener('mouseleave', function() {
                const icon = this.querySelector('.mission-icon, .vision-icon');
                if (icon) {
                    icon.style.transform = '';
                }
            });
        }
    });
    
    // About image wrapper tilt effect
    const aboutImageWrapper = document.querySelector('.about-image-wrapper');
    
    if (aboutImageWrapper) {
        aboutImageWrapper.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        
        aboutImageWrapper.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    }
});

// Add smooth transitions
const style = document.createElement('style');
style.textContent = `
    .about-image-wrapper {
        transition: transform 0.3s ease;
    }
    
    .mission-icon,
    .vision-icon {
        transition: transform 0.3s ease;
    }
`;
document.head.appendChild(style);
