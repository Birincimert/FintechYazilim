// Career Apply Page JavaScript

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

    // File Upload Handler
    const fileInput = document.getElementById('cv');
    const fileUploadLabel = document.querySelector('.file-upload-label');
    const fileUploadName = document.querySelector('.file-upload-name');

    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const fileName = e.target.files[0]?.name;
            if (fileName) {
                fileUploadName.textContent = fileName;
                fileUploadName.classList.add('active');
                fileUploadLabel.style.borderColor = 'var(--primary-color)';
            } else {
                fileUploadName.textContent = '';
                fileUploadName.classList.remove('active');
                fileUploadLabel.style.borderColor = 'var(--border-color)';
            }
        });

        // Drag and drop functionality
        fileUploadLabel.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--primary-color)';
            this.style.background = 'var(--card-bg)';
        });

        fileUploadLabel.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--border-color)';
            this.style.background = 'var(--hover-bg)';
        });

        fileUploadLabel.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--border-color)';
            this.style.background = 'var(--hover-bg)';
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                fileInput.files = files;
                const fileName = files[0].name;
                fileUploadName.textContent = fileName;
                fileUploadName.classList.add('active');
            }
        });
    }

    // Form Validation and Submit
    const applicationForm = document.getElementById('applicationForm');
    const submitBtn = applicationForm.querySelector('.btn-submit');

    applicationForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Validate form
        if (!applicationForm.checkValidity()) {
            applicationForm.reportValidity();
            return;
        }

        // Show loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        // Simulate form submission (replace with actual AJAX call)
        setTimeout(() => {
            // Hide loading state
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;

            // Show success modal
            showSuccessModal();

            // Reset form
            applicationForm.reset();
            fileUploadName.textContent = '';
            fileUploadName.classList.remove('active');

        }, 2000);
    });

    // Real-time input validation
    const inputs = applicationForm.querySelectorAll('.form-control');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateInput(this);
        });

        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateInput(this);
            }
        });
    });

    function validateInput(input) {
        if (input.hasAttribute('required') && !input.value.trim()) {
            input.classList.add('error');
            input.style.borderColor = '#ef4444';
        } else if (input.type === 'email' && input.value && !isValidEmail(input.value)) {
            input.classList.add('error');
            input.style.borderColor = '#ef4444';
        } else {
            input.classList.remove('error');
            input.style.borderColor = 'var(--border-color)';
        }
    }

    function isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    // Phone number formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length > 0) {
                if (value.startsWith('90')) {
                    value = value.substring(2);
                }
                if (value.length > 10) {
                    value = value.substring(0, 10);
                }
                
                let formatted = '+90 ';
                if (value.length > 0) formatted += value.substring(0, 3);
                if (value.length > 3) formatted += ' ' + value.substring(3, 6);
                if (value.length > 6) formatted += ' ' + value.substring(6, 8);
                if (value.length > 8) formatted += ' ' + value.substring(8, 10);
                
                e.target.value = formatted;
            }
        });
    }

    // Smooth scroll for back link
    const backLink = document.querySelector('.back-link');
    if (backLink) {
        backLink.addEventListener('click', function(e) {
            // Allow default navigation
        });
    }

    // Add animation to form groups on focus
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'translateX(5px)';
            this.parentElement.style.transition = 'transform 0.3s ease';
        });

        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'translateX(0)';
        });
    });

    // Character counter for textarea
    const coverLetter = document.getElementById('coverLetter');
    if (coverLetter) {
        const maxLength = 1000;
        const counterDiv = document.createElement('div');
        counterDiv.className = 'char-counter';
        counterDiv.style.cssText = 'text-align: right; margin-top: 0.5rem; font-size: 0.875rem; color: var(--text-color); opacity: 0.6;';
        coverLetter.parentElement.appendChild(counterDiv);

        function updateCounter() {
            const remaining = maxLength - coverLetter.value.length;
            counterDiv.textContent = `${coverLetter.value.length} / ${maxLength} karakter`;
            
            if (remaining < 100) {
                counterDiv.style.color = '#ef4444';
            } else {
                counterDiv.style.color = 'var(--text-color)';
            }
        }

        coverLetter.addEventListener('input', function() {
            if (this.value.length > maxLength) {
                this.value = this.value.substring(0, maxLength);
            }
            updateCounter();
        });

        updateCounter();
    }

    // Parallax effect on scroll
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const heroContent = document.querySelector('.application-hero-content');
        
        if (heroContent && scrolled < 500) {
            heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
            heroContent.style.opacity = 1 - (scrolled / 500);
        }
    });
});

// Success Modal Functions
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Auto close after 5 seconds
        setTimeout(() => {
            closeSuccessModal();
        }, 5000);
    }
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';

        // Redirect to career page
        setTimeout(() => {
            window.location.href = '/Home/Career';
        }, 500);
    }
}

// Click outside modal to close
document.addEventListener('click', function(e) {
    const modal = document.getElementById('successModal');
    if (e.target === modal) {
        closeSuccessModal();
    }
});

// Escape key to close modal
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeSuccessModal();
    }
});

// Add smooth reveal animation to form sections
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

document.querySelectorAll('.form-section').forEach(section => {
    observer.observe(section);
});

// Add CSS animation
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

    .form-control.error {
        animation: shake 0.4s ease;
    }

    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);
