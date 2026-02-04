// Admin Product Management
document.addEventListener('DOMContentLoaded', function () {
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
        fetch('/Admin/GetProducts')
            .then(response => response.json())
            .then(data => {
                products = (data.products || []).sort((a, b) => a.sortOrder - b.sortOrder);
                renderProducts();
                updateStats();
                initializeSortable();
            })
            .catch(error => {
                console.error('Ürünler yüklenirken hata:', error);
                showNotification('Ürünler yüklenirken bir hata oluştu', 'error');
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
                    showNotification('Sıralama güncellendi', 'success');
                    // Update local products array
                    products.sort((a, b) => productIds.indexOf(a.id) - productIds.indexOf(b.id));
                } else {
                    showNotification(data.error || 'Sıralama güncellenirken hata oluştu', 'error');
                    loadProducts(); // Reload on error
                }
            })
            .catch(error => {
                console.error('Sıralama hatası:', error);
                showNotification('Sıralama güncellenirken bir hata oluştu', 'error');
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
        document.getElementById('descCounter').textContent = '0';
        productModal.classList.add('active');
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
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productImages').value = (product.images || []).join('\n');
        document.getElementById('productKeyFeatures').value = (product.keyFeatures || []).join('\n');
        document.getElementById('productIsActive').checked = product.isActive;

        // Update character counters
        document.getElementById('shortDescCounter').textContent = product.shortDescription.length;
        document.getElementById('descCounter').textContent = product.description.length;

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

        const productData = {
            id: parseInt(document.getElementById('productId').value) || 0,
            title: document.getElementById('productTitle').value.trim(),
            slug: document.getElementById('productSlug').value.trim(),
            shortDescription: document.getElementById('productShortDescription').value.trim(),
            description: document.getElementById('productDescription').value.trim(),
            images: document.getElementById('productImages').value
                .split('\n')
                .map(img => img.trim())
                .filter(img => img.length > 0),
            keyFeatures: document.getElementById('productKeyFeatures').value
                .split('\n')
                .map(feature => feature.trim())
                .filter(feature => feature.length > 0),
            isActive: document.getElementById('productIsActive').checked
        };

        // Validation
        if (!productData.title || !productData.slug || !productData.shortDescription || 
            !productData.description || productData.images.length === 0 || 
            productData.keyFeatures.length === 0) {
            showNotification('Lütfen tüm zorunlu alanları doldurun', 'error');
            return;
        }

        // Check for duplicate slug (except for current product)
        const duplicateSlug = products.find(p => 
            p.slug.toLowerCase() === productData.slug.toLowerCase() && 
            p.id !== productData.id
        );
        if (duplicateSlug) {
            showNotification('Bu slug zaten kullanılıyor. Lütfen farklı bir slug girin.', 'error');
            return;
        }

        // Save product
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
                    showNotification(data.message || 'Ürün başarıyla kaydedildi', 'success');
                    closeProductModal();
                    loadProducts();
                } else {
                    showNotification(data.error || 'Bir hata oluştu', 'error');
                }
            })
            .catch(error => {
                console.error('Kaydetme hatası:', error);
                showNotification('Ürün kaydedilirken bir hata oluştu', 'error');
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

        const confirmBtn = document.getElementById('confirmDeleteBtn');
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Siliniyor...';
        confirmBtn.disabled = true;

        fetch(`/Admin/DeleteProduct?id=${editingProductId}`, {
            method: 'DELETE'
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showNotification(data.message || 'Ürün başarıyla silindi', 'success');
                    closeDeleteModal();
                    loadProducts();
                } else {
                    showNotification(data.error || 'Bir hata oluştu', 'error');
                }
            })
            .catch(error => {
                console.error('Silme hatası:', error);
                showNotification('Ürün silinirken bir hata oluştu', 'error');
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

    // Show notification
    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Hide and remove notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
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
