// Blog Detail Page JavaScript

// Sample blog data (will be loaded from JSON/localStorage)
let blogPosts = [];

// Load blogs from JSON/localStorage
function loadBlogsData() {
    return new Promise((resolve) => {
        // First, try to load from localStorage (admin updates)
        const stored = localStorage.getItem('fintech_blogs');
        if (stored) {
            try {
                const data = JSON.parse(stored);
                blogPosts = data.blogs || [];
                resolve();
                return;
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
                resolve();
            })
            .catch(error => {
                console.error('Error loading blog posts:', error);
                blogPosts = [];
                resolve();
            });
    });
}

// Get blog post by ID
function getBlogPost(id) {
    return blogPosts.find(post => post.id === parseInt(id));
}

// Get related posts
function getRelatedPosts(currentPostId, category, limit = 3) {
    return blogPosts
        .filter(post => post.id !== currentPostId && post.category === category)
        .slice(0, limit);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadBlogsData().then(() => {
        // Get blog ID from URL
        const pathParts = window.location.pathname.split('/');
        const blogId = pathParts[pathParts.length - 1];
        
        // Load and render blog post
        const post = getBlogPost(blogId);
        
        if (post) {
            renderBlogPost(post);
            renderRelatedPosts(post.id, post.category);
        } else {
            // Redirect to blog page if post not found
            window.location.href = '/Home/Blog';
        }
        
        // Newsletter form
        const newsletterForm = document.getElementById('newsletterForm');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', function(e) {
                e.preventDefault();
                handleNewsletterSubmit(this);
            });
        }
        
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
});

// Render blog post
function renderBlogPost(post) {
    // Header
    const blogHeader = document.getElementById('blogHeader');
    if (blogHeader) {
        blogHeader.innerHTML = `
            <span class="blog-detail-category">
                <i class="fas fa-folder"></i>
                ${post.category}
            </span>
            <h1 class="blog-detail-title">${post.title}</h1>
            <div class="blog-detail-meta">
                <div class="meta-author">
                    <div class="author-avatar">
                        <img src="${post.author.avatar}" alt="${post.author.name}">
                    </div>
                    <div class="author-info">
                        <div class="author-name">${post.author.name}</div>
                        <div class="author-role">${post.author.role}</div>
                    </div>
                </div>
                <div class="meta-item">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(post.date)}</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-clock"></i>
                    <span>${post.readTime} okuma</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-eye"></i>
                    <span>${post.views.toLocaleString('tr-TR')} görüntülenme</span>
                </div>
            </div>
        `;
    }
    
    // Featured image
    const featuredImage = document.getElementById('featuredImage');
    if (featuredImage) {
        featuredImage.innerHTML = `
            <img src="${post.image}" alt="${post.title}">
        `;
    }
    
    // Content
    const blogContent = document.getElementById('blogContent');
    if (blogContent) {
        blogContent.innerHTML = post.content;
    }
    
    // Tags
    const blogTags = document.getElementById('blogTags');
    if (blogTags) {
        blogTags.innerHTML = `
            <h4>
                <i class="fas fa-tags"></i>
                Etiketler
            </h4>
            <div class="blog-detail-tags">
                ${post.tags.map(tag => `
                    <a href="/Home/Blog?tag=${encodeURIComponent(tag)}" class="blog-detail-tag">
                        <i class="fas fa-hashtag"></i>
                        ${tag}
                    </a>
                `).join('')}
            </div>
        `;
    }
    
    // Author box
    const authorBox = document.getElementById('authorBox');
    if (authorBox) {
        authorBox.innerHTML = `
            <div class="author-box-header">
                <div class="author-box-avatar">
                    <img src="${post.author.avatar}" alt="${post.author.name}">
                </div>
                <div class="author-box-info">
                    <h3 class="author-box-name">${post.author.name}</h3>
                    <p class="author-box-role">${post.author.role}</p>
                </div>
            </div>
            <p class="author-box-bio">${post.author.bio}</p>
        `;
    }
    
    // Update page title
    document.title = `${post.title} - Fintech Blog`;
}

// Render related posts
function renderRelatedPosts(currentPostId, category) {
    const relatedPostsContainer = document.getElementById('relatedPosts');
    if (!relatedPostsContainer) return;
    
    const relatedPosts = getRelatedPosts(currentPostId, category);
    
    if (relatedPosts.length === 0) {
        relatedPostsContainer.closest('.related-posts-section').style.display = 'none';
        return;
    }
    
    relatedPostsContainer.innerHTML = relatedPosts.map(post => `
        <div class="col-lg-4 col-md-6 mb-4" data-aos="fade-up">
            <a href="/Home/BlogDetail/${post.id}" class="related-post-card">
                <div class="related-post-image">
                    <img src="${post.image}" alt="${post.title}">
                    <span class="related-post-category">${post.category}</span>
                </div>
                <div class="related-post-content">
                    <div class="related-post-meta">
                        <span>
                            <i class="fas fa-calendar"></i>
                            ${formatDate(post.date)}
                        </span>
                        <span>
                            <i class="fas fa-clock"></i>
                            ${post.readTime}
                        </span>
                    </div>
                    <h3 class="related-post-title">${post.title}</h3>
                    <p class="related-post-excerpt">${post.excerpt}</p>
                </div>
            </a>
        </div>
    `).join('');
}

// Social share functions
function shareOnTwitter() {
    const url = window.location.href;
    const title = document.querySelector('.blog-detail-title')?.textContent || '';
    const twitterUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
    window.open(twitterUrl, '_blank', 'width=600,height=400');
}

function shareOnFacebook() {
    const url = window.location.href;
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    window.open(facebookUrl, '_blank', 'width=600,height=400');
}

function shareOnLinkedIn() {
    const url = window.location.href;
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    window.open(linkedInUrl, '_blank', 'width=600,height=400');
}

function shareOnWhatsApp() {
    const url = window.location.href;
    const title = document.querySelector('.blog-detail-title')?.textContent || '';
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`;
    window.open(whatsappUrl, '_blank');
}

function copyLink() {
    const url = window.location.href;
    
    // Copy to clipboard
    navigator.clipboard.writeText(url).then(() => {
        // Show toast notification
        showToast();
    }).catch(err => {
        console.error('Failed to copy link:', err);
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = url;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showToast();
        } catch (err) {
            console.error('Fallback: Failed to copy', err);
        }
        document.body.removeChild(textArea);
    });
}

// Show toast notification
function showToast() {
    const toast = document.getElementById('linkCopiedToast');
    if (toast) {
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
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
