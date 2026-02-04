// Admin Dashboard JavaScript

let blogsData = [];
let jobsData = [];
let productsData = [];

document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    initializeEventListeners();
});

function loadDashboardData() {
    // Load blogs
    fetch('/api/blogsapi')
        .then(response => response.json())
        .then(data => {
            blogsData = data.blogs || [];
            updateStats();
        })
        .catch(error => console.error('Error loading blogs:', error));

    // Load jobs
    fetch('/api/jobsapi')
        .then(response => response.json())
        .then(data => {
            jobsData = data.jobs || [];
            updateStats();
        })
        .catch(error => console.error('Error loading jobs:', error));

    // Load products
    fetch('/api/productsapi')
        .then(response => response.json())
        .then(data => {
            productsData = data.products || [];
            updateStats();
        })
        .catch(error => console.error('Error loading products:', error));
}

function updateStats() {
    // Blog stats
    document.getElementById('totalBlogs').textContent = blogsData.length;

    // Job stats
    const totalJobs = jobsData.length;
    const activeJobs = jobsData.filter(job => job.isActive !== false).length;
    
    document.getElementById('totalJobs').textContent = totalJobs;
    document.getElementById('activeJobs').textContent = activeJobs;

    // Product stats
    const totalProducts = productsData.length;
    document.getElementById('totalProducts').textContent = totalProducts;

    // Last update
    const stored = localStorage.getItem('fintech_admin_update');
    if (stored) {
        const date = new Date(stored);
        document.getElementById('lastUpdate').textContent = formatDate(date);
    } else {
        document.getElementById('lastUpdate').textContent = 'Hiç güncellenmedi';
    }
}

function initializeEventListeners() {
    // Will be implemented if needed
}

function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('tr-TR', options);
}
