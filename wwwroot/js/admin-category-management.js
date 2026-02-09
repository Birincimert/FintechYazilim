// Admin Category Management JavaScript

let categories = [];
let currentCategoryId = null;
let deleteTargetId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeCategoryManagement();
});

// Initialize category management
function initializeCategoryManagement() {
    loadCategories();
    setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });

    // New category button
    document.getElementById('newCategoryBtn')?.addEventListener('click', function() {
        resetForm();
        switchTab('editor');
    });

    // Form submit
    document.getElementById('categoryForm')?.addEventListener('submit', handleCategorySubmit);

    // Cancel button
    document.getElementById('cancelCategoryBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        resetForm();
        switchTab('list');
    });

    // Search
    document.getElementById('categorySearch')?.addEventListener('input', function(e) {
        filterCategories(e.target.value);
    });

    // Delete modal confirm
    document.getElementById('confirmDeleteCategoryBtn')?.addEventListener('click', confirmDeleteCategory);

    // Auto-generate slug from title
    document.getElementById('categoryTitle')?.addEventListener('input', function(e) {
        if (!currentCategoryId) {
            const slug = generateSlug(e.target.value);
            document.getElementById('categorySlug').value = slug;
        }
    });

    // Add feature button
    document.getElementById('addFeatureBtn')?.addEventListener('click', addFeatureField);
}

// Add feature field dynamically
function addFeatureField() {
    const container = document.getElementById('featuresContainer');
    if (!container) return;

    const featureCount = container.querySelectorAll('.feature-field').length;
    const featureDiv = document.createElement('div');
    featureDiv.className = 'feature-field border p-3 mb-3 rounded';
    featureDiv.innerHTML = `
        <div class="form-group">
            <label>Özellik Başlığı *</label>
            <input type="text" class="form-control feature-title" placeholder="Özellik başlığını giriniz" required>
        </div>
        <div class="form-group">
            <label>Özellik Açıklaması *</label>
            <textarea class="form-control feature-description" rows="2" placeholder="Bu özelliğin açıklamasını yazınız" required></textarea>
        </div>
        <button type="button" class="btn btn-sm btn-danger" onclick="removeFeatureField(this)">
            <i class="fas fa-trash"></i>
            Sil
        </button>
    `;
    
    container.appendChild(featureDiv);
}

// Remove feature field
function removeFeatureField(button) {
    button.closest('.feature-field').remove();
}

// Switch tabs
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update tab panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === tabName);
    });
}

// Load categories from API
async function loadCategories() {
    try {
        console.log('🔄 Loading categories from API...');
        const response = await fetch('/api/ProductCategoriesApi');
        
        if (!response.ok) {
            throw new Error(`Failed to load categories: ${response.status}`);
        }

        const data = await response.json();
        categories = data.categories || [];
        
        renderCategories();
        updateCategoryCount();
        
        console.log('✅ Categories loaded successfully:', categories.length);
    } catch (error) {
        console.error('❌ Error loading categories:', error);
        showAlert(`Kategoriler yüklenirken bir hata oluştu: ${error.message}`, 'danger');
    }
}

// Render categories list
function renderCategories(filteredCategories = null) {
    const container = document.getElementById('categoryList');
    const emptyState = document.getElementById('emptyCategoryState');
    
    if (!container) return;

    const categoriesToRender = filteredCategories || categories;

    if (categoriesToRender.length === 0) {
        container.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = categoriesToRender.map(category => `
        <div class="category-item" data-id="${category.id}">
            <div class="category-icon-badge">
                <i class="${category.icon}"></i>
            </div>
            <div class="category-info">
                <h3 class="category-title">${category.title}</h3>
                <p class="category-description">${category.shortDescription}</p>
                <div class="category-meta">
                    <span class="meta-item">
                        <i class="fas fa-box"></i>
                        ${category.productIds?.length || 0} Ürün
                    </span>
                    <span class="meta-item">
                        <i class="fas fa-list"></i>
                        ${category.features?.length || 0} Özellik
                    </span>
                    <span class="meta-item status-badge ${category.isActive ? 'active' : 'inactive'}">
                        <i class="fas fa-circle"></i>
                        ${category.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                </div>
            </div>
            <div class="category-actions">
                <button class="btn-icon btn-edit" onclick="editCategory(${category.id})" title="Düzenle">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon btn-view" onclick="viewCategory('${category.slug}')" title="Görüntüle">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-icon btn-delete" onclick="deleteCategory(${category.id})" title="Sil">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Filter categories
function filterCategories(searchTerm) {
    const filtered = categories.filter(category => {
        const search = searchTerm.toLowerCase();
        return (
            category.title.toLowerCase().includes(search) ||
            category.shortDescription.toLowerCase().includes(search) ||
            category.description.toLowerCase().includes(search)
        );
    });

    renderCategories(filtered);
    updateCategoryCount(filtered.length);
}

// Update category count
function updateCategoryCount(count = null) {
    const countElement = document.getElementById('categoryCount');
    if (countElement) {
        countElement.textContent = count !== null ? count : categories.length;
    }
}

// Handle category form submit
async function handleCategorySubmit(e) {
    e.preventDefault();

    // Collect features from form fields
    const features = [];
    document.querySelectorAll('.feature-field').forEach(field => {
        const title = field.querySelector('.feature-title').value.trim();
        const description = field.querySelector('.feature-description').value.trim();
        
        if (title && description) {
            features.push({ title, description });
        }
    });

    const formData = {
        id: currentCategoryId || 0,
        title: document.getElementById('categoryTitle').value.trim(),
        slug: document.getElementById('categorySlug').value.trim(),
        shortDescription: document.getElementById('categoryShortDescription').value.trim(),
        description: document.getElementById('categoryDescription').value.trim(),
        icon: document.getElementById('categoryIcon').value.trim(),
        headerImage: document.getElementById('categoryHeaderImage').value.trim() || '',
        features: features,
        productIds: document.getElementById('categoryProductIds').value
            .split(',')
            .map(id => parseInt(id.trim()))
            .filter(id => !isNaN(id)),
        isActive: document.getElementById('categoryActive').checked,
        sortOrder: currentCategoryId ? 
            categories.find(c => c.id === currentCategoryId)?.sortOrder || 0 : 
            categories.length
    };

    // Validate
    if (!formData.title || !formData.slug || !formData.shortDescription || !formData.description) {
        showAlert('Lütfen tüm zorunlu alanları doldurun', 'warning');
        return;
    }

    if (features.length === 0) {
        showAlert('Lütfen en az bir özellik ekleyin', 'warning');
        return;
    }

    try {
        const response = await fetch('/api/ProductCategoriesApi', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (!response.ok) {
            throw new Error('Failed to save category');
        }

        const result = await response.json();
        showAlert(result.message || 'Kategori başarıyla kaydedildi', 'success');

        // Reload categories
        await loadCategories();

        // Switch to list tab
        resetForm();
        switchTab('list');

    } catch (error) {
        console.error('❌ Error saving category:', error);
        showAlert('Kategori kaydedilirken bir hata oluştu', 'danger');
    }
}

// Edit category
function editCategory(id) {
    const category = categories.find(c => c.id === id);
    if (!category) {
        showAlert('Kategori bulunamadı', 'danger');
        return;
    }

    // Fill form
    currentCategoryId = id;
    document.getElementById('categoryId').value = id;
    document.getElementById('categoryTitle').value = category.title;
    document.getElementById('categorySlug').value = category.slug;
    document.getElementById('categoryShortDescription').value = category.shortDescription;
    document.getElementById('categoryDescription').value = category.description;
    document.getElementById('categoryIcon').value = category.icon;
    document.getElementById('categoryHeaderImage').value = category.headerImage || '';
    document.getElementById('categoryProductIds').value = category.productIds?.join(', ') || '';
    document.getElementById('categoryActive').checked = category.isActive;

    // Populate features
    const featuresContainer = document.getElementById('featuresContainer');
    featuresContainer.innerHTML = '';
    
    if (category.features && category.features.length > 0) {
        category.features.forEach(feature => {
            const featureDiv = document.createElement('div');
            featureDiv.className = 'feature-field border p-3 mb-3 rounded';
            featureDiv.innerHTML = `
                <div class="form-group">
                    <label>Özellik Başlığı *</label>
                    <input type="text" class="form-control feature-title" value="${feature.title}" required>
                </div>
                <div class="form-group">
                    <label>Özellik Açıklaması *</label>
                    <textarea class="form-control feature-description" rows="2" required>${feature.description}</textarea>
                </div>
                <button type="button" class="btn btn-sm btn-danger" onclick="removeFeatureField(this)">
                    <i class="fas fa-trash"></i>
                    Sil
                </button>
            `;
            featuresContainer.appendChild(featureDiv);
        });
    } else {
        // Add one empty feature field if none exist
        addFeatureField();
    }

    // Switch to editor tab
    switchTab('editor');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// View category
function viewCategory(slug) {
    const path = window.location.pathname || '';
    const culturePrefix = path.startsWith('/en') ? '/en' : (path.startsWith('/tr') ? '/tr' : '');
    window.open(`${culturePrefix}/kategori/${slug}`, '_blank');
}

// Delete category
function deleteCategory(id) {
    deleteTargetId = id;
    const modal = new bootstrap.Modal(document.getElementById('deleteCategoryModal'));
    modal.show();
}

// Confirm delete category
async function confirmDeleteCategory() {
    if (!deleteTargetId) return;

    try {
        const response = await fetch(`/api/ProductCategoriesApi/${deleteTargetId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete category');
        }

        const result = await response.json();
        showAlert(result.message || 'Kategori başarıyla silindi', 'success');

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('deleteCategoryModal'));
        modal.hide();

        // Reload categories
        await loadCategories();

    } catch (error) {
        console.error('❌ Error deleting category:', error);
        showAlert('Kategori silinirken bir hata oluştu', 'danger');
    }
}

// Reset form
function resetForm() {
    currentCategoryId = null;
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    
    // Clear features and add one empty field
    const featuresContainer = document.getElementById('featuresContainer');
    featuresContainer.innerHTML = '';
    addFeatureField();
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

// Show alert
function showAlert(message, type = 'info') {
    // Remove existing alerts
    document.querySelectorAll('.alert').forEach(alert => alert.remove());

    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="close" data-dismiss="alert">&times;</button>
    `;

    // Insert at top of content
    const content = document.querySelector('.admin-category-content');
    if (content) {
        content.insertBefore(alert, content.firstChild);
        
        // Auto dismiss after 5 seconds
        setTimeout(() => {
            alert.remove();
        }, 5000);
    }
}
