// Blog Management JavaScript

let allBlogs = [];
let currentEditBlogId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadBlogs();
    setupEventListeners();
});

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
            allBlogs = data.blogs || [];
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
            showAlert('Blog yazıları yükleme başarısız!', 'danger');
        });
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
            <img src="${blog.image}" alt="${blog.title}" class="blog-thumbnail" onerror="this.src='/images/placeholder.png'">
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
                    <span class="meta-tag">
                        <i class="fas fa-eye"></i>
                        ${blog.views} görüntülenme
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
            <img src="${blog.image}" alt="${blog.title}" class="blog-thumbnail" onerror="this.src='/images/placeholder.png'">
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
                    <span class="meta-tag">
                        <i class="fas fa-eye"></i>
                        ${blog.views} görüntülenme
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
    document.getElementById('blogExcerpt').value = blog.excerpt;
    document.getElementById('blogContent').value = blog.content;
    document.getElementById('blogImage').value = blog.image;
    document.getElementById('blogCategory').value = blog.category;
    document.getElementById('blogTags').value = blog.tags.join(', ');
    document.getElementById('authorName').value = blog.author.name;
    document.getElementById('authorRole').value = blog.author.role;
    document.getElementById('authorAvatar').value = blog.author.avatar;
    document.getElementById('authorBio').value = blog.author.bio;
    document.getElementById('readTime').value = blog.readTime.replace(' dk', '');
    document.getElementById('views').value = blog.views;

    previewImage(blog.image);
    document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Güncelle';

    switchTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function saveBlog() {
    const blogId = document.getElementById('blogId').value;
    const formData = {
        title: document.getElementById('blogTitle').value,
        excerpt: document.getElementById('blogExcerpt').value,
        content: document.getElementById('blogContent').value,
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
        readTime: document.getElementById('readTime').value + ' dk',
        views: parseInt(document.getElementById('views').value) || 0
    };

    if (blogId) {
        const index = allBlogs.findIndex(b => b.id === parseInt(blogId));
        if (index !== -1) {
            allBlogs[index] = { ...allBlogs[index], ...formData };
            showAlert('Blog yazısı başarıyla güncellendi!', 'success');
        }
    } else {
        const newId = allBlogs.length > 0 ? Math.max(...allBlogs.map(b => b.id)) + 1 : 1;
        allBlogs.push({ id: newId, ...formData });
        document.getElementById('blogId').value = newId;
        document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Güncelle';
        showAlert('Yeni blog yazısı başarıyla eklendi!', 'success');
    }

    saveBlogsToLocalStorage();
    renderBlogsList();
}

function deleteBlog(blogId) {
    allBlogs = allBlogs.filter(b => b.id !== blogId);
    saveBlogsToLocalStorage();
    renderBlogsList();
    showAlert('Blog yazısı başarıyla silindi!', 'success');
    $('#deleteBlogModal').modal('hide');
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

function showAlert(message, type) {
    // Create alert
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span>${message}</span>
            <button class="close" onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; cursor: pointer; font-size: 1.5rem;">×</button>
        </div>
    `;
    
    const mainContent = document.querySelector('.admin-main-content');
    mainContent.insertBefore(alertDiv, mainContent.firstChild);

    setTimeout(() => alertDiv.remove(), 4000);
}
