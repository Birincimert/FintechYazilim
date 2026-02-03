// Contact Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS for contact page
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }
    
    // Contact Form Handling
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                subject: document.getElementById('subject').value,
                message: document.getElementById('message').value
            };
            
            // Check terms checkbox
            const termsCheckbox = document.getElementById('terms');
            if (!termsCheckbox.checked) {
                showNotification('Lütfen þartlar ve koþullarý kabul edin.', 'error');
                return;
            }
            
            // Validate form
            if (!validateForm(formData)) {
                return;
            }
            
            // Show loading state
            const submitBtn = contactForm.querySelector('.btn-contact');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gönderiliyor...';
            submitBtn.disabled = true;
            
            // Simulate form submission (replace with actual API call)
            setTimeout(() => {
                // Success message
                showNotification('Mesajýnýz baþarýyla gönderildi! En kýsa sürede size geri dönüþ yapacaðýz.', 'success');
                
                // Reset form
                contactForm.reset();
                
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Remove all focused classes
                document.querySelectorAll('.form-group.focused').forEach(group => {
                    group.classList.remove('focused');
                });
                
                // Log form data (for demo purposes)
                console.log('Form Data:', formData);
            }, 2000);
        });
    }
    
    // Form validation
    function validateForm(data) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (data.name.trim().length < 2) {
            showNotification('Lütfen geçerli bir isim girin.', 'error');
            document.getElementById('name').focus();
            return false;
        }
        
        if (!emailRegex.test(data.email)) {
            showNotification('Lütfen geçerli bir email adresi girin.', 'error');
            document.getElementById('email').focus();
            return false;
        }
        
        if (data.subject.trim().length < 3) {
            showNotification('Lütfen geçerli bir konu girin.', 'error');
            document.getElementById('subject').focus();
            return false;
        }
        
        if (data.message.trim().length < 10) {
            showNotification('Mesajýnýz en az 10 karakter olmalýdýr.', 'error');
            document.getElementById('message').focus();
            return false;
        }
        
        return true;
    }
    
    // Notification system
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.contact-notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `contact-notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
            <button class="close-notification"><i class="fas fa-times"></i></button>
        `;
        
        document.body.appendChild(notification);
        
        // Trigger animation
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Close button
        notification.querySelector('.close-notification').addEventListener('click', function() {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);
    }
    
    // Form field animations
    const formInputs = document.querySelectorAll('.contact-form .form-control');
    
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
        
        // Real-time validation feedback
        input.addEventListener('input', function() {
            if (this.value.trim()) {
                this.classList.remove('error');
                this.classList.add('valid');
            } else {
                this.classList.remove('valid');
            }
        });
    });
    
    // Contact info card click to copy
    const contactLinks = document.querySelectorAll('.contact-details a');
    
    contactLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            if (this.getAttribute('href').startsWith('mailto:') || 
                this.getAttribute('href').startsWith('tel:')) {
                return; // Allow default behavior for email and phone
            }
            
            e.preventDefault();
            const text = this.textContent;
            
            navigator.clipboard.writeText(text).then(() => {
                showNotification('Kopyalandý: ' + text, 'success');
            }).catch(() => {
                showNotification('Kopyalama baþarýsýz oldu.', 'error');
            });
        });
    });
    
    // FAQ accordion smooth scroll
    const accordionButtons = document.querySelectorAll('.faq-accordion .accordion-button');
    
    accordionButtons.forEach(button => {
        button.addEventListener('click', function() {
            setTimeout(() => {
                if (!this.classList.contains('collapsed')) {
                    const accordionItem = this.closest('.accordion-item');
                    const offsetTop = accordionItem.offsetTop - 120;
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }, 350);
        });
    });
    
    // Map interaction enhancement
    const mapContainer = document.querySelector('.map-container');
    
    if (mapContainer) {
        const mapIframe = mapContainer.querySelector('iframe');
        
        mapContainer.addEventListener('click', function() {
            mapIframe.style.pointerEvents = 'auto';
        });
        
        document.addEventListener('click', function(e) {
            if (!mapContainer.contains(e.target)) {
                mapIframe.style.pointerEvents = 'none';
            }
        });
    }
    
    // Contact info cards entrance animation
    const infoCards = document.querySelectorAll('.contact-info-card');
    
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateX(0)';
                }, index * 150);
                cardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    
    infoCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateX(-30px)';
        card.style.transition = 'all 0.6s ease';
        cardObserver.observe(card);
    });
});

// Add notification styles dynamically
const style = document.createElement('style');
style.textContent = `
    .contact-notification {
        position: fixed;
        top: 100px;
        right: 30px;
        background: white;
        color: #1f2937;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        display: flex;
        align-items: center;
        gap: 1rem;
        z-index: 10000;
        min-width: 300px;
        max-width: 400px;
        transform: translateX(450px);
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    [data-theme="dark"] .contact-notification {
        background: #1e293b;
        color: #f1f5f9;
    }
    
    .contact-notification.show {
        transform: translateX(0);
    }
    
    .contact-notification.success {
        border-left: 4px solid #10b981;
    }
    
    .contact-notification.error {
        border-left: 4px solid #ef4444;
    }
    
    .contact-notification i:first-child {
        font-size: 1.5rem;
    }
    
    .contact-notification.success i:first-child {
        color: #10b981;
    }
    
    .contact-notification.error i:first-child {
        color: #ef4444;
    }
    
    .contact-notification span {
        flex: 1;
        font-weight: 500;
    }
    
    .close-notification {
        background: transparent;
        border: none;
        color: currentColor;
        opacity: 0.5;
        cursor: pointer;
        padding: 0.25rem;
        transition: opacity 0.2s ease;
    }
    
    .close-notification:hover {
        opacity: 1;
    }
    
    .contact-form .form-control.valid {
        border-color: #10b981;
    }
    
    .contact-form .form-control.error {
        border-color: #ef4444;
    }
    
    .map-container iframe {
        pointer-events: none;
    }
    
    @media (max-width: 768px) {
        .contact-notification {
            right: 15px;
            left: 15px;
            min-width: auto;
            max-width: none;
        }
    }
`;
document.head.appendChild(style);
