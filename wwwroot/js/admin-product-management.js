// Admin Product Management

// ===================================
// SAFETY CHECK: Ensure toast functions exist
// ===================================
function ensureToastFunctionsExist() {
    if (typeof window.showSuccessToast === 'undefined') {
        console.error('❌ Toast functions not loaded! Defining fallbacks...');
        
        // Define fallback functions that use console
        window.showSuccessToast = function(msg) { console.log('✅ SUCCESS:', msg); alert('✅ ' + msg); };
        window.showErrorToast = function(msg) { console.error('❌ ERROR:', msg); alert('❌ ' + msg); };
        window.showWarningToast = function(msg) { console.warn('⚠️ WARNING:', msg); alert('⚠️ ' + msg); };
        window.showInfoToast = function(msg) { console.info('ℹ️ INFO:', msg); alert('ℹ️ ' + msg); };
    } else {
        console.log('✅ Toast functions are available');
    }
}

// Get CSRF token from the page
function getAntiForgeryToken() {
    return document.querySelector('input[name="__RequestVerificationToken"]')?.value || '';
}

// Initialize Summernote editor for product description
function initializeProductDescriptionEditor() {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        $('#productDescription').summernote({
            height: 320,
            placeholder: 'Ürün hakkında detaylı açıklama yazın...',
            toolbar: [
                ['style', ['style']],
                ['font', ['bold', 'italic', 'underline', 'clear', 'strikethrough', 'superscript', 'subscript']],
                ['fontsize', ['fontsize']],
                ['color', ['color']],
                ['para', ['ul', 'ol', 'paragraph']],
                ['insert', ['link', 'picture']],
                ['view', ['codeview', 'help']]
            ]
        });
        console.log('✅ Summernote initialized for product description');
    } else {
        console.warn('⚠️ Summernote not available, using regular textarea');
    }
}

// Get product description content from editor
function getProductDescriptionContent() {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        return $('#productDescription').summernote('code');
    }
    return document.getElementById('productDescription').value;
}

// Set product description content in editor
function setProductDescriptionContent(value) {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        $('#productDescription').summernote('code', value || '');
    } else {
        document.getElementById('productDescription').value = value || '';
    }
}

// Clear product description editor
function clearProductDescriptionEditor() {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        $('#productDescription').summernote('code', '');
    } else {
        document.getElementById('productDescription').value = '';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    console.log('📦 Product Management Script Loaded');

    // Check if toast functions exist
    ensureToastFunctionsExist();

    // Initialize Summernote for product description
    initializeProductDescriptionEditor();

    let products = [];
    let editingProductId = null;
    let sortable = null;

    // Modal elements
    const productModal = document.getElementById('productModal');
    const deleteModal = document.getElementById('deleteModal');
    const productForm = document.getElementById('productForm');
    const modalTitle = document.getElementById('modalTitle');
    const saveButtonText = document.getElementById('saveButtonText');

    // Initialize
    loadProducts();

    // Event Listeners
    document.getElementById('addProductBtn').addEventListener('click', openAddProductModal);
    document.getElementById('closeModal').addEventListener('click', closeProductModal);
    document.getElementById('cancelBtn').addEventListener('click', closeProductModal);
    document.getElementById('closeDeleteModal').addEventListener('click', closeDeleteModal);
    document.getElementById('cancelDeleteBtn').addEventListener('click', closeDeleteModal);
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
    productForm.addEventListener('submit', handleFormSubmit);

    // Auto-generate slug from title
    document.getElementById('productTitle').addEventListener('input', function (e) {
        const title = e.target.value;
        const slug = generateSlug(title);
        document.getElementById('productSlug').value = slug;
    });

    // Character counters
    document.getElementById('productShortDescription').addEventListener('input', function (e) {
        const length = e.target.value.length;
        document.getElementById('shortDescCounter').textContent = length;
        if (length > 200) {
            e.target.value = e.target.value.substring(0, 200);
            document.getElementById('shortDescCounter').textContent = 200;
        }
    });

    document.getElementById('productDescription').addEventListener('input', function (e) {
        document.getElementById('descCounter').textContent = e.target.value.length;
    });

    // Load products from server
    function loadProducts() {
        console.log('🔄 Loading products...');
        const timestamp = new Date().getTime();
        
        fetch(`/Admin/GetProducts?_=${timestamp}`, {
            method: 'GET',
            headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
            }
        })
            .then(response => {
                console.log('📡 Response status:', response.status);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('📦 Products received:', data);
                
                if (!data.success) {
                    throw new Error(data.error || 'Ürünler yüklenemedi');
                }
                
                products = (data.products || []).sort((a, b) => a.sortOrder - b.sortOrder);
                console.log('✅ Products loaded:', products.length);
                
                renderProducts();
                updateStats();
                initializeSortable();
            })
            .catch(error => {
                console.error('❌ Error loading products:', error);
                showErrorToast('Ürünler yüklenirken bir hata oluştu: ' + error.message);
                
                // Show empty state even on error
                const grid = document.getElementById('productsGrid');
                grid.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle"></i>
                        <p>Ürünler yüklenirken bir hata oluştu</p>
                        <p style="font-size: 0.9rem; color: #888;">${error.message}</p>
                        <button class="btn-primary" onclick="location.reload()">
                            <i class="fas fa-sync"></i>
                            Yeniden Dene
                        </button>
                    </div>
                `;
            });
    }

    // Initialize SortableJS for drag and drop
    function initializeSortable() {
        const grid = document.getElementById('productsGrid');
        if (sortable) {
            sortable.destroy();
        }
        
        sortable = new Sortable(grid, {
            animation: 150,
            handle: '.drag-handle',
            ghostClass: 'product-card-ghost',
            dragClass: 'product-card-dragging',
            onEnd: function (evt) {
                // Get new order
                const productIds = Array.from(grid.children)
                    .filter(el => el.classList.contains('product-card'))
                    .map(el => parseInt(el.dataset.productId));

                // Update order on server
                updateProductOrder(productIds);
            }
        });
    }

    // Update product order on server
    function updateProductOrder(productIds) {
        fetch('/Admin/ReorderProducts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productIds)
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showSuccessToast('Sıralama güncellendi');
                    // Update local products array
                    products.sort((a, b) => productIds.indexOf(a.id) - productIds.indexOf(b.id));
                } else {
                    showErrorToast(data.error || 'Sıralama güncellenirken hata oluştu');
                    loadProducts(); // Reload on error
                }
            })
            .catch(error => {
                console.error('Sıralama hatası:', error);
                showErrorToast('Sıralama güncellenirken bir hata oluştu');
                loadProducts(); // Reload on error
            });
    }

    // Render products grid
    function renderProducts() {
        const grid = document.getElementById('productsGrid');

        if (products.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <p>Henüz ürün eklenmemiş</p>
                    <button class="btn-primary" onclick="document.getElementById('addProductBtn').click()">
                        <i class="fas fa-plus"></i>
                        İlk Ürünü Ekle
                    </button>
                </div>
            `;
            return;
        }

        grid.innerHTML = products.map((product, index) => `
            <div class="product-card" data-product-id="${product.id}" data-aos="fade-up" data-aos-delay="${index * 50}">
                <div class="product-card-header">
                    <div class="drag-handle" title="Sıralamak için sürükleyin">
                        <i class="fas fa-grip-vertical"></i>
                    </div>
                    <span class="product-badge">#${product.id}</span>
                    <span class="status-badge ${product.isActive ? 'active' : 'inactive'}">
                        <i class="fas fa-circle"></i>
                        ${product.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                </div>
                
                <div class="product-card-image" style="background-image: url('${product.images && product.images.length > 0 ? product.images[0] : '/images/placeholder.jpg'}')">
                    <div class="product-overlay">
                        <div class="product-actions">
                            <button class="btn-action btn-edit" onclick="editProduct(${product.id})" title="Düzenle">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-action btn-delete" onclick="deleteProduct(${product.id})" title="Sil">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card-body">
                    <h3 class="product-title">${escapeHtml(product.title)}</h3>
                    <p class="product-slug"><i class="fas fa-link"></i> ${escapeHtml(product.slug)}</p>
                    <p class="product-description">${escapeHtml(product.shortDescription)}</p>
                    
                    <div class="product-features">
                        ${(product.keyFeatures || []).slice(0, 3).map(feature => `
                            <span class="feature-tag">
                                <i class="fas fa-check"></i>
                                ${escapeHtml(feature)}
                            </span>
                        `).join('')}
                        ${product.keyFeatures && product.keyFeatures.length > 3 ? 
                            `<span class="feature-tag more">+${product.keyFeatures.length - 3} daha</span>` : ''}
                    </div>

                    <div class="product-meta">
                        <span class="meta-item">
                            <i class="fas fa-calendar"></i>
                            ${formatDate(product.updatedDate)}
                        </span>
                        <span class="meta-item">
                            <i class="fas fa-images"></i>
                            ${product.images ? product.images.length : 0} görsel
                        </span>
                    </div>
                </div>
            </div>
        `).join('');

        // Re-initialize AOS
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }

    // Update statistics
    function updateStats() {
        const totalProducts = products.length;
        const activeProducts = products.filter(p => p.isActive).length;

        document.getElementById('totalProductsCount').textContent = totalProducts;
        document.getElementById('activeProductsCount').textContent = activeProducts;
    }

    // Open add product modal
    function openAddProductModal() {
        editingProductId = null;
        modalTitle.querySelector('span').textContent = 'Yeni Ürün Ekle';
        saveButtonText.textContent = 'Kaydet';
        productForm.reset();
        document.getElementById('productId').value = '0';
        document.getElementById('productIsActive').checked = true;
        document.getElementById('shortDescCounter').textContent = '0';
        document.getElementById('productNavbarIcon').value = '';
        clearProductDescriptionEditor();
        updateIconPreview('');
        productModal.classList.add('active');
    }

    // Update icon preview
    function updateIconPreview(iconName) {
        const preview = document.getElementById('iconPreview');
        if (!preview) {
            console.warn('Icon preview element not found');
            return;
        }

        const previewIcon = preview.querySelector('.preview-icon');

        if (!iconName) {
            previewIcon.innerHTML = '<p>Seçim yapın</p>';
            previewIcon.classList.remove('active');
            return;
        }

        const iconSvgPath = `/icons/phosphor/${iconName}.svg`;

        fetch(iconSvgPath)
            .then(response => {
                if (!response.ok) throw new Error('Icon not found');
                return response.text();
            })
            .then(svg => {
                previewIcon.innerHTML = svg;
                previewIcon.classList.add('active');
                console.log('✅ Icon preview updated:', iconName);
            })
            .catch(error => {
                previewIcon.innerHTML = `<p>❌ Hata</p>`;
                console.error('❌ Icon load error:', iconName, error);
            });
    }

    // Icon selector change event - ADD THIS AFTER EVENT LISTENERS
    const iconSelector = document.getElementById('productNavbarIcon');
    if (iconSelector) {
        iconSelector.addEventListener('change', function(e) {
            console.log('Icon selected:', e.target.value);
            updateIconPreview(e.target.value);
        });
    }

    // Open edit product modal
    window.editProduct = function (id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        editingProductId = id;
        modalTitle.querySelector('span').textContent = 'Ürünü Düzenle';
        saveButtonText.textContent = 'Güncelle';

        document.getElementById('productId').value = product.id;
        document.getElementById('productTitle').value = product.title;
        document.getElementById('productSlug').value = product.slug;
        document.getElementById('productShortDescription').value = product.shortDescription;
        setProductDescriptionContent(product.description);
        document.getElementById('productImages').value = (product.images || []).join('\n');
        document.getElementById('productKeyFeatures').value = (product.keyFeatures || []).join('\n');
        document.getElementById('productNavbarIcon').value = product.navbarIconName || '';
        document.getElementById('productIsActive').checked = product.isActive;

        // Update character counters
        document.getElementById('shortDescCounter').textContent = product.shortDescription.length;

        // Update icon preview
        updateIconPreview(product.navbarIconName || '');

        productModal.classList.add('active');
    };

    // Close product modal
    function closeProductModal() {
        productModal.classList.remove('active');
        productForm.reset();
        editingProductId = null;
    }

    // Handle form submit
    function handleFormSubmit(e) {
        e.preventDefault();

        // Strip HTML tags to get plain text length for validation
        function stripHtmlTags(html) {
            const div = document.createElement('div');
            div.innerHTML = html || '';
            return div.textContent || div.innerText || '';
        }

        const descriptionContent = getProductDescriptionContent().trim();
        const plainTextDescription = stripHtmlTags(descriptionContent);

        const productData = {
            id: parseInt(document.getElementById('productId').value) || 0,
            title: document.getElementById('productTitle').value.trim(),
            slug: document.getElementById('productSlug').value.trim(),
            shortDescription: document.getElementById('productShortDescription').value.trim(),
            description: descriptionContent,
            images: document.getElementById('productImages').value
                .split('\n')
                .map(img => img.trim())
                .filter(img => img.length > 0),
            keyFeatures: document.getElementById('productKeyFeatures').value
                .split('\n')
                .map(feature => feature.trim())
                .filter(feature => feature.length > 0),
            navbarIconName: document.getElementById('productNavbarIcon').value.trim(),
            isActive: document.getElementById('productIsActive').checked
        };

        // Validation
        if (!productData.title || !productData.slug || !productData.shortDescription || 
            !productData.description || productData.images.length === 0 || 
            productData.keyFeatures.length === 0) {
            showErrorToast('Lütfen tüm zorunlu alanları doldurun');
            return;
        }

        // Validate description plain text length (without HTML tags)
        if (plainTextDescription.length < 20) {
            showErrorToast('Açıklama metni en az 20 karakter olmalıdır (şu anda: ' + plainTextDescription.length + ' karakter)');
            return;
        }

        if (plainTextDescription.length > 5000) {
            showErrorToast('Açıklama metni en fazla 5000 karakter olmalıdır (şu anda: ' + plainTextDescription.length + ' karakter)');
            return;
        }

        // Check for duplicate slug (except for current product)
        const duplicateSlug = products.find(p => 
            p.slug.toLowerCase() === productData.slug.toLowerCase() && 
            p.id !== productData.id
        );
        if (duplicateSlug) {
            showErrorToast('Bu slug zaten kullanılıyor. Lütfen farklı bir slug girin.');
            return;
        }

        // Save product
        showInfoToast('Ürün kaydediliyor...');
        saveButtonText.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
        document.querySelector('#productForm button[type="submit"]').disabled = true;

        fetch('/Admin/SaveProduct', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showSuccessToast(data.message || 'Ürün başarıyla kaydedildi');
                    
                    // Reload products to update the display
                    loadProducts();
                    
                    // Close modal
                    closeProductModal();
                } else {
                    showErrorToast(data.error || 'Bir hata oluştu');
                }
            })
            .catch(error => {
                console.error('Kaydetme hatası:', error);
                showErrorToast('Ürün kaydedilirken bir hata oluştu');
            })
            .finally(() => {
                saveButtonText.textContent = editingProductId ? 'Güncelle' : 'Kaydet';
                document.querySelector('#productForm button[type="submit"]').disabled = false;
            });
    }

    // Delete product
    window.deleteProduct = function (id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        editingProductId = id;
        document.getElementById('deleteProductTitle').textContent = product.title;
        deleteModal.classList.add('active');
    };

    // Close delete modal
    function closeDeleteModal() {
        deleteModal.classList.remove('active');
        editingProductId = null;
    }

    // Confirm delete
    function confirmDelete() {
        if (!editingProductId) return;

        showWarningToast('Ürün siliniyor...');
        const confirmBtn = document.getElementById('confirmDeleteBtn');
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Siliniyor...';
        confirmBtn.disabled = true;

        // Create form with CSRF token
        const formData = new FormData();
        formData.append('__RequestVerificationToken', getAntiForgeryToken());
        formData.append('id', editingProductId);

        fetch('/Admin/DeleteProduct', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showSuccessToast(data.message || 'Ürün başarıyla silindi');
                    closeDeleteModal();
                    loadProducts();
                } else {
                    showErrorToast(data.error || 'Bir hata oluştu');
                }
            })
            .catch(error => {
                console.error('Silme hatası:', error);
                showErrorToast('Ürün silinirken bir hata oluştu');
            })
            .finally(() => {
                confirmBtn.innerHTML = '<i class="fas fa-trash"></i> Sil';
                confirmBtn.disabled = false;
            });
    }

    // Generate slug from title
    function generateSlug(text) {
        const trMap = {
            'ç': 'c', 'Ç': 'c',
            'ğ': 'g', 'Ğ': 'g',
            'ı': 'i', 'İ': 'i',
            'ö': 'o', 'Ö': 'o',
            'ş': 's', 'Ş': 's',
            'ü': 'u', 'Ü': 'u'
        };

        return text
            .split('')
            .map(char => trMap[char] || char)
            .join('')
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    // Format date
    function formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    // Escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Close modals on outside click
    window.addEventListener('click', function (e) {
        if (e.target === productModal) {
            closeProductModal();
        }
        if (e.target === deleteModal) {
            closeDeleteModal();
        }
    });

    // Close modals on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (productModal.classList.contains('active')) {
                closeProductModal();
            }
            if (deleteModal.classList.contains('active')) {
                closeDeleteModal();
            }
        }
    });
});
