// Career Page JavaScript

let jobsData = [];

document.addEventListener('DOMContentLoaded', function() {
    loadJobsData();
    setupEventListeners();
});

function loadJobsData() {
    // First try localStorage
    const stored = localStorage.getItem('fintech_jobs');
    if (stored) {
        try {
            const data = JSON.parse(stored);
            jobsData = data.jobs || [];
            renderJobs();
            return;
        } catch (e) {
            console.log('Using API endpoint');
        }
    }

    // Load from API
    fetch('/api/jobsapi')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            jobsData = data.jobs || [];
            renderJobs();
        })
        .catch(error => {
            console.error('Error loading jobs:', error);
            jobsData = [];
            renderJobs();
        });
}

function setupEventListeners() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.dataset.filter;
            filterJobs(filter);
            
            // Update active button
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Apply button event
    document.querySelectorAll('.btn-apply').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const jobCard = this.closest('.job-card');
            const jobTitle = jobCard.querySelector('.job-title').textContent;
            const jobId = jobCard.dataset.jobId;
            window.location.href = `/Home/CareerApply?position=${encodeURIComponent(jobTitle)}&jobId=${jobId}`;
        });
    });
}

function renderJobs() {
    const container = document.querySelector('.job-cards-container');
    
    if (!container) return;

    if (jobsData.length === 0) {
        container.innerHTML = '<div class="empty-jobs"><p>Şu anda açık iş ilanı bulunmamaktadır.</p></div>';
        return;
    }

    container.innerHTML = jobsData
        .filter(job => job.isActive !== false)
        .map(job => createJobCard(job))
        .join('');

    // Re-attach event listeners
    document.querySelectorAll('.btn-apply').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const jobCard = this.closest('.job-card');
            const jobTitle = jobCard.querySelector('.job-title').textContent;
            const jobId = jobCard.dataset.jobId;
            window.location.href = `/Home/CareerApply?position=${encodeURIComponent(jobTitle)}&jobId=${jobId}`;
        });
    });

    // Initialize AOS if available
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

function createJobCard(job) {
    const iconClass = job.icon || 'fa-briefcase';
    const requirementsHtml = job.requirements
        .map(req => `<li>${req}</li>`)
        .join('');

    return `
        <div class="job-card" data-category="${job.category}" data-job-id="${job.id}" data-aos="fade-up">
            <div class="job-card-header">
                <div class="job-icon">
                    <i class="fas ${iconClass}"></i>
                </div>
                <div class="job-badge">${job.badge}</div>
            </div>
            <div class="job-card-body">
                <h3 class="job-title">${job.title}</h3>
                <p class="job-description">${job.description}</p>
                <div class="job-meta">
                    <span class="job-location">
                        <i class="fas fa-map-marker-alt"></i>
                        ${job.location}
                    </span>
                    <span class="job-type">
                        <i class="far fa-clock"></i>
                        ${job.jobType}
                    </span>
                </div>
                
                ${job.overview ? `
                <div class="job-section">
                    <h5>Genel Bakış</h5>
                    <p>${job.overview}</p>
                </div>
                ` : ''}

                ${job.responsibilities && job.responsibilities.length > 0 ? `
                <div class="job-section">
                    <h5>Sorumluluklar</h5>
                    <ul>
                        ${job.responsibilities.map(resp => `<li>${resp}</li>`).join('')}
                    </ul>
                </div>
                ` : ''}

                <div class="job-requirements">
                    <h5>Aranan Özellikler:</h5>
                    <ul>
                        ${requirementsHtml}
                    </ul>
                </div>
            </div>
            <div class="job-card-footer">
                <button class="btn-apply">
                    <span>Başvur</span>
                    <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
    `;
}

function filterJobs(filter) {
    const container = document.querySelector('.job-cards-container');
    
    if (filter === 'all') {
        renderJobs();
    } else {
        const filtered = jobsData.filter(job => 
            job.category === filter && job.isActive !== false
        );

        if (filtered.length === 0) {
            container.innerHTML = '<div class="empty-jobs"><p>Bu kategoride iş ilanı bulunmamaktadır.</p></div>';
            return;
        }

        container.innerHTML = filtered
            .map(job => createJobCard(job))
            .join('');

        // Re-attach event listeners
        document.querySelectorAll('.btn-apply').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const jobCard = this.closest('.job-card');
                const jobTitle = jobCard.querySelector('.job-title').textContent;
                const jobId = jobCard.dataset.jobId;
                window.location.href = `/Home/CareerApply?position=${encodeURIComponent(jobTitle)}&jobId=${jobId}`;
            });
        });

        // Initialize AOS if available
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }
}
