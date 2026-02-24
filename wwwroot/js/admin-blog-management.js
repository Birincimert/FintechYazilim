// Blog Management JavaScript

let allBlogs = [];
let currentEditBlogId = null;
let isSlugManual = false;
let defaultBlogCategories = [];
let customBlogCategories = [];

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

document.addEventListener('DOMContentLoaded', function() {
    console.log('📋 Blog Management Script Loaded');
    
    // Check if toast functions exist
    ensureToastFunctionsExist();

    initializeEditor();
    initializeBlogCategoryDefaults();
    loadBlogs();
    setupEventListeners();
});

function initializeEditor() {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        $('#blogContent').summernote({
            height: 320,
            placeholder: 'Blog içeriğini yazınız',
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
    }
}

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });

    // New blog button
    document.getElementById('newBlogBtn').addEventListener('click', function() {
        resetBlogForm();
        switchTab('editor');
    });

    // Form submission
    document.getElementById('blogForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveBlog();
    });

    // Cancel button
    document.getElementById('cancelBtn').addEventListener('click', function() {
        resetBlogForm();
        switchTab('list');
    });

    // Search
    document.getElementById('blogSearch').addEventListener('input', function(e) {
        filterBlogs(e.target.value.toLowerCase());
    });

    // Image preview
    document.getElementById('blogImage').addEventListener('change', function() {
        previewImage(this.value);
    });

    const blogTitle = document.getElementById('blogTitle');
    const blogSlug = document.getElementById('blogSlug');

    if (blogSlug) {
        blogSlug.addEventListener('input', function() {
            isSlugManual = true;
        });
    }

    if (blogTitle) {
        blogTitle.addEventListener('input', function() {
            if (!isSlugManual && blogSlug) {
                blogSlug.value = slugify(blogTitle.value);
            }
        });
    }

    // Add category button
    const addCategoryBtn = document.getElementById('addCategoryBtn');
    if (addCategoryBtn) {
        addCategoryBtn.addEventListener('click', function() {
            openAddCategoryModal();
        });
    }

    // Save category button in modal
    const saveCategoryBtn = document.getElementById('saveCategoryBtn');
    if (saveCategoryBtn) {
        saveCategoryBtn.addEventListener('click', function() {
            saveNewBlogCategory();
        });
    }

    // Delete confirmation
    document.getElementById('confirmDeleteBtn').addEventListener('click', function() {
        const blogId = parseInt(this.dataset.blogId);
        deleteBlog(blogId);
    });
}

function loadBlogs() {
    const stored = localStorage.getItem('fintech_blogs');
    if (stored) {
        try {
            const data = JSON.parse(stored);
            const storedBlogs = Array.isArray(data) ? data : data.blogs;
            if (Array.isArray(storedBlogs) && storedBlogs.length > 0) {
                allBlogs = storedBlogs;
            } else {
                loadBlogsFromJson();
            }
        } catch (e) {
            console.log('Loading from JSON file');
            loadBlogsFromJson();
        }
    } else {
        loadBlogsFromJson();
    }
    renderBlogsList();
}

function loadBlogsFromJson() {
    fetch('/api/blogsapi')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            allBlogs = data.blogs || [];
            renderBlogsList();
        })
        .catch(error => {
            console.error('Error loading blogs:', error);
            if (typeof window.showErrorToast !== 'undefined') {
                window.showErrorToast('Blog yazıları yüklenirken hata oluştu');
            }
        });
}

// Capture the categories that are already defined in the select element
function initializeBlogCategoryDefaults() {
    const select = document.getElementById('blogCategory');
    if (!select) return;

    // Read existing non-empty option values once so we can merge with dynamic values
    defaultBlogCategories = Array.from(select.options)
        .map(option => option.value)
        .filter(value => value && typeof value === 'string');

    // Load custom categories from localStorage (if any)
    try {
        const stored = localStorage.getItem('fintech_blog_custom_categories');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                customBlogCategories = parsed
                    .map(value => (value || '').toString().trim())
                    .filter(value => value.length > 0);
            }
        }
    } catch (error) {
        console.error('Error loading custom blog categories from localStorage:', error);
    }
}

function renderBlogsList() {
    const blogList = document.getElementById('blogList');
    const emptyState = document.getElementById('emptyBlogState');
    document.getElementById('blogCount').textContent = allBlogs.length;

    if (allBlogs.length === 0) {
        blogList.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    blogList.style.display = 'flex';
    emptyState.style.display = 'none';

    blogList.innerHTML = allBlogs.map(blog => `
        <div class="blog-item">
            <img src="${blog.image}" alt="${blog.title}" class="blog-thumbnail" onerror="this.src='/images/placeholder.jpg'">
            <div class="blog-meta">
                <h3 class="blog-title">${blog.title}</h3>
                <p class="blog-excerpt">${blog.excerpt}</p>
                <div class="meta-tags">
                    <span class="meta-tag">
                        <i class="fas fa-folder"></i>
                        ${blog.category}
                    </span>
                    <span class="meta-tag">
                        <i class="fas fa-calendar"></i>
                        ${formatDate(blog.date)}
                    </span>
                </div>
            </div>
            <div class="item-actions">
                <button class="btn-edit" onclick="editBlog(${blog.id})">
                    <i class="fas fa-edit"></i>
                    Düzenle
                </button>
                <button class="btn-delete" onclick="showDeleteBlogModal(${blog.id}, '${blog.title.replace(/'/g, "\\'")}')">
                    <i class="fas fa-trash"></i>
                    Sil
                </button>
            </div>
        </div>
    `).join('');

    // Keep blog category list in sync with existing categories
    populateBlogCategorySelect();
}

// Build a unique, sorted category list from both defaults and current blogs
function getAllBlogCategories() {
    const fromBlogs = Array.from(new Set(
        (allBlogs || [])
            .map(blog => (blog.category || '').toString().trim())
            .filter(category => category.length > 0)
    ));

    // Start with defaults and custom categories
    const merged = [...defaultBlogCategories];

    customBlogCategories.forEach(category => {
        if (!merged.includes(category)) {
            merged.push(category);
        }
    });

    fromBlogs.forEach(category => {
        if (!merged.includes(category)) {
            merged.push(category);
        }
    });

    // Keep ordering consistent and user-friendly
    return merged.sort((a, b) => a.localeCompare(b, 'tr-TR'));
}

// Refresh the category dropdown options based on current data
function populateBlogCategorySelect() {
    const select = document.getElementById('blogCategory');
    if (!select) return;

    const currentValue = select.value;

    // Preserve placeholder option if it exists
    const placeholderOption = Array.from(select.options).find(o => !o.value);

    // Reset options
    select.innerHTML = '';

    if (placeholderOption) {
        select.appendChild(placeholderOption);
    } else {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Kategori seçiniz';
        select.appendChild(opt);
    }

    const categories = getAllBlogCategories();

    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });

    // When editing a blog, make sure its category stays selected,
    // even if it is a new category that was not in the defaults.
    if (currentValue) {
        if (!categories.includes(currentValue)) {
            const extra = document.createElement('option');
            extra.value = currentValue;
            extra.textContent = currentValue;
            select.appendChild(extra);
        }
        select.value = currentValue;
    }
}

// Persist custom categories in localStorage
function saveCustomBlogCategories() {
    try {
        localStorage.setItem('fintech_blog_custom_categories', JSON.stringify(customBlogCategories));
    } catch (error) {
        console.error('Error saving custom blog categories to localStorage:', error);
    }
}

// Open the "Add Category" modal and prepare the input
function openAddCategoryModal() {
    const input = document.getElementById('newCategoryName');
    if (input) {
        input.value = '';
    }

    $('#addCategoryModal').modal('show');

    // Focus after modal is shown
    setTimeout(function() {
        if (input) {
            input.focus();
        }
    }, 200);
}

// Save a new category from the modal, select it in the dropdown and persist it
function saveNewBlogCategory() {
    const input = document.getElementById('newCategoryName');
    const select = document.getElementById('blogCategory');

    if (!input || !select) return;

    const rawName = (input.value || '').trim();
    if (!rawName) {
        if (typeof window.showWarningToast !== 'undefined') {
            window.showWarningToast('Lütfen kategori adını girin');
        }
        return;
    }

    const normalized = rawName;

    // Check if category already exists (case-insensitive)
    const existingCategories = getAllBlogCategories();
    const alreadyExists = existingCategories.some(c => c.toLowerCase() === normalized.toLowerCase());

    if (!alreadyExists) {
        customBlogCategories.push(normalized);
        saveCustomBlogCategories();
        populateBlogCategorySelect();
    }

    // Ensure the new (or existing) category is selected
    select.value = normalized;

    $('#addCategoryModal').modal('hide');

    if (typeof window.showSuccessToast !== 'undefined') {
        window.showSuccessToast('Kategori eklendi');
    }
}

function filterBlogs(query) {
    const filtered = allBlogs.filter(blog =>
        blog.title.toLowerCase().includes(query) ||
        blog.excerpt.toLowerCase().includes(query) ||
        blog.category.toLowerCase().includes(query)
    );

    const blogList = document.getElementById('blogList');
    const emptyState = document.getElementById('emptyBlogState');

    if (filtered.length === 0) {
        blogList.style.display = 'none';
        emptyState.style.display = 'block';
        emptyState.querySelector('p').textContent = 'Blog bulunamadı';
        return;
    }

    blogList.style.display = 'flex';
    emptyState.style.display = 'none';

    blogList.innerHTML = filtered.map(blog => `
        <div class="blog-item">
            <img src="${blog.image}" alt="${blog.title}" class="blog-thumbnail" onerror="this.src='/images/placeholder.jpg'">
            <div class="blog-meta">
                <h3 class="blog-title">${blog.title}</h3>
                <p class="blog-excerpt">${blog.excerpt}</p>
                <div class="meta-tags">
                    <span class="meta-tag">
                        <i class="fas fa-folder"></i>
                        ${blog.category}
                    </span>
                    <span class="meta-tag">
                        <i class="fas fa-calendar"></i>
                        ${formatDate(blog.date)}
                    </span>
                </div>
            </div>
            <div class="item-actions">
                <button class="btn-edit" onclick="editBlog(${blog.id})">
                    <i class="fas fa-edit"></i>
                    Düzenle
                </button>
                <button class="btn-delete" onclick="showDeleteBlogModal(${blog.id}, '${blog.title.replace(/'/g, "\\'")}')">
                    <i class="fas fa-trash"></i>
                    Sil
                </button>
            </div>
        </div>
    `).join('');
}

function editBlog(blogId) {
    const blog = allBlogs.find(b => b.id === blogId);
    if (!blog) return;

    currentEditBlogId = blogId;

    document.getElementById('blogId').value = blog.id;
    document.getElementById('blogTitle').value = blog.title;
    document.getElementById('blogSlug').value = blog.slug || '';
    document.getElementById('blogExcerpt').value = blog.excerpt;
    setEditorContent(blog.content);
    document.getElementById('blogImage').value = blog.image;
    document.getElementById('blogCategory').value = blog.category;
    document.getElementById('blogTags').value = blog.tags.join(', ');
    document.getElementById('authorName').value = blog.author.name;
    document.getElementById('authorRole').value = blog.author.role;
    document.getElementById('authorAvatar').value = blog.author.avatar;
    document.getElementById('authorBio').value = blog.author.bio;
    document.getElementById('readTime').value = blog.readTime.replace(' dk', '');

    isSlugManual = true;
    previewImage(blog.image);
    document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Güncelle';

    switchTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function saveBlog() {
    console.log('💾 Saving blog...');

    const blogTitle = document.getElementById('blogTitle').value;
    const blogSlugInput = document.getElementById('blogSlug');
    const slugValue = (blogSlugInput?.value || '').trim() || slugify(blogTitle);

    if (blogSlugInput) {
        blogSlugInput.value = slugValue;
    }
    
    const blogId = document.getElementById('blogId').value;
    const formData = {
        slug: slugValue,
        title: blogTitle,
        excerpt: document.getElementById('blogExcerpt').value,
        content: getEditorContent(),
        image: document.getElementById('blogImage').value,
        category: document.getElementById('blogCategory').value,
        tags: document.getElementById('blogTags').value.split(',').map(t => t.trim()),
        author: {
            name: document.getElementById('authorName').value,
            role: document.getElementById('authorRole').value,
            avatar: document.getElementById('authorAvatar').value,
            bio: document.getElementById('authorBio').value
        },
        date: new Date().toISOString().split('T')[0],
        readTime: document.getElementById('readTime').value + ' dk'
    };

    // Yeni blog veya güncelleme
    if (blogId) {
        updateBlogViaAPI(parseInt(blogId), formData);
    } else {
        createBlogViaAPI(formData);
    }
}

// API üzerinden blog oluştur
function createBlogViaAPI(blogData) {
    console.log('📝 Creating blog via API...');

    if (typeof window.showInfoToast !== 'undefined') {
        window.showInfoToast('Blog oluşturuluyor...');
    }

    fetch('/api/blogsapi', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(blogData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Blog oluşturulamadı');
        }
        return response.json();
    })
    .then(createdBlog => {
        console.log('✅ Blog created successfully');
        
        // LocalStorage'ı da güncelle
        allBlogs.push(createdBlog);
        saveBlogsToLocalStorage();
        
        // Form'u güncelle
        document.getElementById('blogId').value = createdBlog.id;
        document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Güncelle';
        
        renderBlogsList();
        
        if (typeof window.showSuccessToast !== 'undefined') {
            window.showSuccessToast('Yeni blog yazısı başarıyla eklendi!');
        } else {
            alert('✅ Yeni blog yazısı başarıyla eklendi!');
        }
    })
    .catch(error => {
        console.error('❌ Error creating blog:', error);
        
        if (typeof window.showErrorToast !== 'undefined') {
            window.showErrorToast('Blog eklenirken hata oluştu: ' + error.message);
        } else {
            alert('❌ Blog eklenirken hata oluştu: ' + error.message);
        }
    });
}

// API üzerinden blog güncelle
function updateBlogViaAPI(blogId, blogData) {
    console.log('✏️ Updating blog via API...');
    
    if (typeof window.showInfoToast !== 'undefined') {
        window.showInfoToast('Blog güncelleniyor...');
    }
    
    fetch(`/api/blogsapi/${blogId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...blogData, id: blogId })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Blog güncellenemedi');
        }
        return response.json();
    })
    .then(updatedBlog => {
        console.log('✅ Blog updated successfully');
        
        // LocalStorage'ı da güncelle
        const index = allBlogs.findIndex(b => b.id === blogId);
        if (index !== -1) {
            allBlogs[index] = updatedBlog;
            saveBlogsToLocalStorage();
        }
        
        renderBlogsList();
        
        if (typeof window.showSuccessToast !== 'undefined') {
            window.showSuccessToast('Blog yazısı başarıyla güncellendi!');
        } else {
            alert('✅ Blog yazısı başarıyla güncellendi!');
        }
    })
    .catch(error => {
        console.error('❌ Error updating blog:', error);
        
        if (typeof window.showErrorToast !== 'undefined') {
            window.showErrorToast('Blog güncellenirken hata oluştu: ' + error.message);
        } else {
            alert('❌ Blog güncellenirken hata oluştu: ' + error.message);
        }
    });
}

function deleteBlog(blogId) {
    console.log('🗑️ Deleting blog...');
    
    if (typeof window.showWarningToast !== 'undefined') {
        window.showWarningToast('Blog siliniyor...');
    }
    
    // API üzerinden sil
    fetch(`/api/blogsapi/${blogId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Blog silinemedi');
        }
        
        console.log('✅ Blog deleted successfully');
        
        // LocalStorage'dan da sil
        allBlogs = allBlogs.filter(b => b.id !== blogId);
        saveBlogsToLocalStorage();
        
        renderBlogsList();
        
        if (typeof window.showSuccessToast !== 'undefined') {
            window.showSuccessToast('Blog yazısı başarıyla silindi!');
        } else {
            alert('✅ Blog yazısı başarıyla silindi!');
        }
        
        $('#deleteBlogModal').modal('hide');
    })
    .catch(error => {
        console.error('❌ Error deleting blog:', error);
        
        if (typeof window.showErrorToast !== 'undefined') {
            window.showErrorToast('Blog silinirken hata oluştu: ' + error.message);
        } else {
            alert('❌ Blog silinirken hata oluştu: ' + error.message);
        }
    });
}

function showDeleteBlogModal(blogId, title) {
    document.getElementById('confirmDeleteBtn').dataset.blogId = blogId;
    $('#deleteBlogModal').modal('show');
}

function resetBlogForm() {
    document.getElementById('blogForm').reset();
    document.getElementById('blogId').value = '';
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Kaydet';
    clearEditorContent();
    isSlugManual = false;
    currentEditBlogId = null;
}

function previewImage(url) {
    if (!url) {
        document.getElementById('imagePreview').style.display = 'none';
        return;
    }

    const preview = document.getElementById('imagePreview');
    const img = document.getElementById('previewImg');
    img.src = url;
    img.onload = function() {
        preview.style.display = 'block';
    };
    img.onerror = function() {
        preview.style.display = 'none';
    };
}

function saveBlogsToLocalStorage() {
    localStorage.setItem('fintech_blogs', JSON.stringify({
        blogs: allBlogs,
        lastUpdated: new Date().toISOString()
    }));
    localStorage.setItem('fintech_admin_update', new Date().toISOString());
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    event.target?.classList.add('active');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('tr-TR', options);
}

function getEditorContent() {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        return $('#blogContent').summernote('code');
    }

    return document.getElementById('blogContent').value;
}

function setEditorContent(value) {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        $('#blogContent').summernote('code', value || '');
        return;
    }

    document.getElementById('blogContent').value = value || '';
}

function clearEditorContent() {
    if (window.jQuery && typeof jQuery.fn.summernote === 'function') {
        $('#blogContent').summernote('code', '');
        return;
    }

    document.getElementById('blogContent').value = '';
}

function slugify(text) {
    if (!text) return '';

    return text
        .toString()
        .toLowerCase()
        .replace(/ı/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\s/g, '-')
        .replace(/-+/g, '-');
}
