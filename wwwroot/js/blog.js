// Blog Page JavaScript

// Sample blog data (will be replaced with JSON data)
let blogPosts = [];

// State management
let currentPage = 1;
let postsPerPage = 6;
let filteredPosts = [...blogPosts];
let activeCategory = 'all';
let activeTags = [];
let searchQuery = '';
let currentSort = 'newest'; // Aktif sıralama durumu

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeBlog();
    
    // Initialize AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100,
            easing: 'ease-out-cubic'
        });
    }
});

// Initialize blog
function initializeBlog() {
    // Load blog posts from JSON
    loadBlogPostsFromJSON();
}

// Load blog posts from JSON
function loadBlogPostsFromJSON() {
    // First, try to load from localStorage (admin updates)
    const stored = localStorage.getItem('fintech_blogs');
    if (stored) {
        try {
            const data = JSON.parse(stored);
            const storedBlogs = Array.isArray(data) ? data : data.blogs;
            if (Array.isArray(storedBlogs) && storedBlogs.length > 0) {
                blogPosts = storedBlogs;
                initializeContent();
                return;
            }
        } catch (e) {
            console.log('Using API endpoint');
        }
    }

    // If no localStorage data, load from API
    fetch('/api/blogsapi')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            blogPosts = data.blogs || [];
            initializeContent();
        })
        .catch(error => {
            console.error('Error loading blog posts:', error);
            // Use empty array if fetch fails
            blogPosts = [];
            initializeContent();
        });
}

// Initialize content after loading blogs
function initializeContent() {
    // Render initial content
    renderCategories();
    renderTags();
    renderRecentPosts();
    filterAndRenderPosts();
    
    // Setup event listeners
    setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('blogSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function(e) {
            searchQuery = e.target.value.toLowerCase();
            currentPage = 1;
            filterAndRenderPosts();
        }, 300));
    }
    
    // Sort
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', function(e) {
            currentSort = e.target.value; // Sıralama durumunu kaydet
            currentPage = 1;
            filterAndRenderPosts();
        });
    }
    
    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleNewsletterSubmit(this);
        });
    }
}

// Render categories
function renderCategories() {
    const categoryList = document.getElementById('categoryList');
    if (!categoryList) return;
    
    // Get unique categories
    const categories = [...new Set(blogPosts.map(post => post.category))];
    
    // Clear existing (except "All")
    const allItem = categoryList.querySelector('[data-category="all"]');
    categoryList.innerHTML = '';
    if (allItem) {
        allItem.addEventListener('click', function() {
            filterByCategory('all');
        });
        categoryList.appendChild(allItem);
    }
    
    // Add categories
    categories.forEach(category => {
        const count = blogPosts.filter(post => post.category === category).length;
        const li = document.createElement('li');
        li.className = 'category-item';
        li.setAttribute('data-category', category);
        li.innerHTML = `
            <span class="category-name">${category}</span>
            <span class="category-count">${count}</span>
        `;
        li.addEventListener('click', function() {
            filterByCategory(category);
        });
        categoryList.appendChild(li);
    });
    
    // Update "All" count
    const countAll = document.getElementById('countAll');
    if (countAll) countAll.textContent = blogPosts.length;
}

// Render tags
function renderTags() {
    const tagsList = document.getElementById('tagsList');
    if (!tagsList) return;
    
    // Get all unique tags
    const allTags = new Set();
    blogPosts.forEach(post => {
        post.tags.forEach(tag => allTags.add(tag));
    });
    
    // Render tags
    tagsList.innerHTML = '';
    allTags.forEach(tag => {
        const badge = document.createElement('a');
        badge.href = '#';
        badge.className = 'tag-badge';
        badge.innerHTML = `<i class="fas fa-hashtag"></i>${tag}`;
        badge.addEventListener('click', function(e) {
            e.preventDefault();
            filterByTag(tag);
        });
        tagsList.appendChild(badge);
    });
}

// Render recent posts (son 3 yazı tarihe göre)
function renderRecentPosts() {
    const recentPostsList = document.getElementById('recentPostsList');
    if (!recentPostsList) return;
    
    // Get 3 most recent posts by date (son 3 yazı)
    const recentPosts = [...blogPosts]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3);
    
    recentPostsList.innerHTML = recentPosts.map(post => {
        const slug = encodeURIComponent(post.slug || post.id);
        return (
            '<a href="/BlogDetail/' + slug + '" class="recent-post-item">' +
                '<div class="recent-post-image">' +
                    '<img src="' + post.image + '" alt="' + post.title + '">' +
                '</div>' +
                '<div class="recent-post-content">' +
                    '<h5 class="recent-post-title">' + post.title + '</h5>' +
                    '<div class="recent-post-date">' +
                        '<i class="fas fa-calendar"></i>' +
                        formatDate(post.date) +
                    '</div>' +
                '</div>' +
            '</a>'
        );
    }).join('');
}

// Filter by category
function filterByCategory(category) {
    activeCategory = category;
    currentPage = 1;
    
    // Update UI
    document.querySelectorAll('.category-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-category="${category}"]`)?.classList.add('active');
    
    filterAndRenderPosts();
}

// Filter by tag
function filterByTag(tag) {
    const index = activeTags.indexOf(tag);
    if (index > -1) {
        activeTags.splice(index, 1);
    } else {
        activeTags.push(tag);
    }
    
    currentPage = 1;
    
    // Update UI
    document.querySelectorAll('.tag-badge').forEach(badge => {
        const badgeTag = badge.textContent.replace('#', '').trim();
        if (activeTags.includes(badgeTag)) {
            badge.classList.add('active');
        } else {
            badge.classList.remove('active');
        }
    });
    
    filterAndRenderPosts();
}

// Filter and render posts (default sıralama: en yeni → en eski)
function filterAndRenderPosts() {
    // Apply filters
    filteredPosts = blogPosts.filter(post => {
        // Category filter
        if (activeCategory !== 'all' && post.category !== activeCategory) {
            return false;
        }
        
        // Tag filter
        if (activeTags.length > 0) {
            const hasTag = activeTags.some(tag => post.tags.includes(tag));
            if (!hasTag) return false;
        }
        
        // Search filter
        if (searchQuery) {
            const searchIn = `${post.title} ${post.excerpt} ${post.tags.join(' ')}`.toLowerCase();
            if (!searchIn.includes(searchQuery)) return false;
        }
        
        return true;
    });
    
    // Aktif sıralamayı uygula
    applySorting();
    
    // Update results count
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        resultsCount.textContent = filteredPosts.length;
    }
    
    // Render posts
    renderBlogPosts();
    renderPagination();
    
    // Show/hide no results
    const noResults = document.getElementById('noResults');
    const blogGrid = document.getElementById('blogGrid');
    if (filteredPosts.length === 0) {
        if (noResults) noResults.style.display = 'block';
        if (blogGrid) blogGrid.style.display = 'none';
    } else {
        if (noResults) noResults.style.display = 'none';
        if (blogGrid) blogGrid.style.display = 'grid';
    }
}

// Render blog posts
function renderBlogPosts() {
    const blogGrid = document.getElementById('blogGrid');
    if (!blogGrid) return;
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const postsToShow = filteredPosts.slice(startIndex, endIndex);
    
    // Render posts (okunma sayısı kaldırıldı)
    blogGrid.innerHTML = postsToShow.map(post => {
        const slug = encodeURIComponent(post.slug || post.id);
        const tagsHtml = (post.tags || []).slice(0, 2).map(tag => '<span class="blog-tag">' + tag + '</span>').join('');
        return (
            '<article class="blog-card" data-aos="fade-up" onclick="window.location.href=\'/BlogDetail/' + slug + '\'">' +
                '<div class="blog-card-image">' +
                    '<img src="' + post.image + '" alt="' + post.title + '">' +
                    '<span class="blog-card-category">' + post.category + '</span>' +
                '</div>' +
                '<div class="blog-card-content">' +
                    '<div class="blog-card-meta">' +
                        '<span>' +
                            '<i class="fas fa-calendar"></i>' +
                            formatDate(post.date) +
                        '</span>' +
                        '<span>' +
                            '<i class="fas fa-clock"></i>' +
                            post.readTime +
                        '</span>' +
                    '</div>' +
                    '<h3 class="blog-card-title">' + post.title + '</h3>' +
                    '<p class="blog-card-excerpt">' + post.excerpt + '</p>' +
                    '<div class="blog-card-footer">' +
                        '<div class="blog-card-tags">' +
                            tagsHtml +
                        '</div>' +
                        '<a href="/BlogDetail/' + slug + '" class="blog-read-more">' +
                            'Devamı <i class="fas fa-arrow-right"></i>' +
                        '</a>' +
                    '</div>' +
                '</div>' +
            '</article>'
        );
    }).join('');
    
    // Re-initialize AOS for new elements
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

// Render pagination
function renderPagination() {
    const paginationContainer = document.getElementById('blogPagination');
    if (!paginationContainer) return;
    
    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
            <i class="fas fa-chevron-left"></i>
        </button>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            paginationHTML += `
                <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">
                    ${i}
                </button>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            paginationHTML += '<span class="pagination-dots">...</span>';
        }
    }
    
    // Next button
    paginationHTML += `
        <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    paginationContainer.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
    currentPage = page;
    filterAndRenderPosts();
    
    // Scroll to top of blog grid
    const blogGrid = document.getElementById('blogGrid');
    if (blogGrid) {
        blogGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Apply sorting based on current sort state
function applySorting() {
    switch(currentSort) {
        case 'newest':
            filteredPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'oldest':
            filteredPosts.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        default:
            // Default: newest
            filteredPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
}

// Sort posts - sadece state güncelle
function sortPosts(sortBy) {
    currentSort = sortBy;
}

// Handle newsletter submit
function handleNewsletterSubmit(form) {
    const email = form.querySelector('input[type="email"]').value;
    
    // Show success message (you would normally send this to your backend)
    alert('Teşekkürler! E-bültenimize başarıyla abone oldunuz: ' + email);
    form.reset();
}

// Utility: Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('tr-TR', options);
}

// Utility: Debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
