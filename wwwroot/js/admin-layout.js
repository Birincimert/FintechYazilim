// Admin Layout - Dropdown and Toast Notification System
// IMPORTANT: This script must load BEFORE other admin scripts

console.log('🚀 Admin Layout Script Loaded');

// ===================================
// Modern Toast Notification System (Define FIRST)
// ===================================
window.showToast = function(type, title, message, duration = 3000) {
    console.log('📢 showToast called:', { type, title, message, duration });
    
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        console.error('❌ Toast container not found! Creating it...');
        // Create container if it doesn't exist
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.style.cssText = 'position: fixed; inset: 0; z-index: 10000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; pointer-events: none; padding: 1rem; width: 100%;';
        document.body.appendChild(toastContainer);
    }

    // Icon mapping
    const icons = {
        success: { icon: 'fa-check-circle', color: '#10b981', bgColor: 'rgba(16, 185, 129, 0.1)' },
        error: { icon: 'fa-exclamation-circle', color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.1)' },
        warning: { icon: 'fa-exclamation-triangle', color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.1)' },
        info: { icon: 'fa-info-circle', color: '#06b6d4', bgColor: 'rgba(6, 182, 212, 0.1)' }
    };

    const toastConfig = icons[type] || icons.info;

    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // INLINE STYLES - No CSS cache issues!
    toast.style.cssText = `
        background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
        border: 1px solid #334155;
        border-left: 4px solid ${toastConfig.color};
        border-radius: 12px;
        padding: 1.5rem 1.75rem;
        min-width: 360px;
        max-width: 520px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 100px rgba(37, 99, 235, 0.3);
        display: flex;
        align-items: center;
        gap: 1rem;
        opacity: 0;
        transform: translateY(20px);
        pointer-events: auto;
        position: relative;
        overflow: hidden;
        transition: all 0.3s ease;
        margin: 0 auto;
    `;

    // Build toast HTML
    toast.innerHTML = `
        <div style="
            width: 48px;
            height: 48px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            flex-shrink: 0;
            background: ${toastConfig.bgColor};
            color: ${toastConfig.color};
        ">
            <i class="fas ${toastConfig.icon}"></i>
        </div>
        <div style="
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
        ">
            <h4 style="
                font-weight: 700;
                font-size: 1rem;
                color: #f1f5f9;
                margin: 0;
            ">${title}</h4>
            <p style="
                font-size: 0.9375rem;
                color: #cbd5e1;
                margin: 0;
                line-height: 1.4;
            ">${message}</p>
        </div>
        <button class="toast-close" style="
            width: 32px;
            height: 32px;
            border: none;
            background: rgba(148, 163, 184, 0.1);
            border-radius: 6px;
            color: #cbd5e1;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            flex-shrink: 0;
        " aria-label="Kapat">
            <i class="fas fa-times"></i>
        </button>
        <div class="toast-progress" style="
            position: absolute;
            bottom: 0;
            left: 0;
            height: 3px;
            background: ${toastConfig.color};
            width: 100%;
            transform-origin: left;
            animation: toastProgress ${duration}ms linear forwards;
        "></div>
    `;

    // Add to container
    toastContainer.appendChild(toast);
    console.log('✅ Toast added to container');

    // Trigger animation
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 10);

    // Close button handler
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', function() {
        removeToast(toast);
    });
    
    closeBtn.addEventListener('mouseenter', function() {
        this.style.background = 'rgba(239, 68, 68, 0.2)';
        this.style.color = '#ef4444';
        this.style.transform = 'scale(1.1)';
    });
    
    closeBtn.addEventListener('mouseleave', function() {
        this.style.background = 'rgba(148, 163, 184, 0.1)';
        this.style.color = '#cbd5e1';
        this.style.transform = 'scale(1)';
    });

    // Auto remove after duration
    const removeTimeout = setTimeout(function() {
        removeToast(toast);
    }, duration);

    // Store timeout ID for manual removal
    toast.dataset.removeTimeout = removeTimeout;
};

// Remove toast with animation
function removeToast(toast) {
    // Clear auto-remove timeout
    if (toast.dataset.removeTimeout) {
        clearTimeout(parseInt(toast.dataset.removeTimeout));
    }

    // Add exit animation
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';

    // Remove from DOM after animation
    setTimeout(function() {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 400);
}

// ===================================
// Shorthand Toast Functions (Define IMMEDIATELY)
// ===================================
window.showSuccessToast = function(message) {
    console.log('✅ showSuccessToast called:', message);
    window.showToast('success', 'Başarılı', message, 3000);
};

window.showErrorToast = function(message) {
    console.log('❌ showErrorToast called:', message);
    window.showToast('error', 'Hata', message, 4000);
};

window.showWarningToast = function(message) {
    console.log('⚠️ showWarningToast called:', message);
    window.showToast('warning', 'Uyarı', message, 3500);
};

window.showInfoToast = function(message) {
    console.log('ℹ️ showInfoToast called:', message);
    window.showToast('info', 'Bilgi', message, 3000);
};

// ===================================
// Global Toast Helper for AJAX
// ===================================
window.handleAjaxResponse = function(response, successMessage) {
    console.log('🔄 handleAjaxResponse called:', response);
    if (response.success) {
        window.showSuccessToast(successMessage || response.message || 'İşlem başarılı');
    } else {
        window.showErrorToast(response.error || response.message || 'Bir hata oluştu');
    }
};

// ===================================
// Override native alert (optional)
// ===================================
const originalAlert = window.alert;
window.alert = function(message) {
    console.log('🔔 Alert overridden:', message);
    if (typeof message === 'string') {
        window.showToast('info', 'Bildirim', message, 3000);
    } else {
        originalAlert(message);
    }
};

// Add keyframe animation to document
const style = document.createElement('style');
style.textContent = `
    @keyframes toastProgress {
        from { transform: scaleX(1); }
        to { transform: scaleX(0); }
    }
`;
document.head.appendChild(style);

console.log('✅ Toast Functions Available:', {
    showToast: typeof window.showToast,
    showSuccessToast: typeof window.showSuccessToast,
    showErrorToast: typeof window.showErrorToast,
    showWarningToast: typeof window.showWarningToast,
    showInfoToast: typeof window.showInfoToast
});

// ===================================
// Wait for DOM to be ready for UI interactions
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 DOM Content Loaded - Initializing UI');

    // ===================================
    // Admin Dropdown Toggle
    // ===================================
    const adminUserToggle = document.getElementById('adminUserToggle');
    const adminDropdownMenu = document.getElementById('adminDropdownMenu');
    const logoutBtn = document.getElementById('logoutBtn');
    const logoutForm = document.getElementById('logoutForm');

    if (adminUserToggle && adminDropdownMenu) {
        // Toggle dropdown
        adminUserToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            adminUserToggle.classList.toggle('active');
            adminDropdownMenu.classList.toggle('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!adminUserToggle.contains(e.target) && !adminDropdownMenu.contains(e.target)) {
                adminUserToggle.classList.remove('active');
                adminDropdownMenu.classList.remove('show');
            }
        });
    }

    // ===================================
    // Logout Handler
    // ===================================
    if (logoutBtn && logoutForm) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Show confirmation toast
            window.showToast('warning', 'Çıkış Yapılıyor', 'Oturumunuz sonlandırılıyor...', 1500);
            
            // Submit form after short delay
            setTimeout(function() {
                logoutForm.submit();
            }, 1000);
        });
    }

    console.log('✅ Admin Layout UI Initialized');
});
