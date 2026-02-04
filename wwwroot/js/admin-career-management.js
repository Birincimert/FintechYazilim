// Career Management JavaScript

let allJobs = [];
let currentEditJobId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadJobs();
    setupEventListeners();
});

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });

    // New job button
    document.getElementById('newJobBtn').addEventListener('click', function() {
        resetJobForm();
        switchTab('editor');
    });

    // Form submission
    document.getElementById('jobForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveJob();
    });

    // Cancel button
    document.getElementById('cancelJobBtn').addEventListener('click', function() {
        resetJobForm();
        switchTab('list');
    });

    // Search
    document.getElementById('jobSearch').addEventListener('input', function(e) {
        filterJobs(e.target.value.toLowerCase());
    });

    // Delete confirmation
    document.getElementById('confirmDeleteJobBtn').addEventListener('click', function() {
        const jobId = parseInt(this.dataset.jobId);
        deleteJob(jobId);
    });
}

function loadJobs() {
    const stored = localStorage.getItem('fintech_jobs');
    if (stored) {
        try {
            const data = JSON.parse(stored);
            allJobs = data.jobs || [];
        } catch (e) {
            console.log('Loading from JSON file');
            loadJobsFromJson();
        }
    } else {
        loadJobsFromJson();
    }
    renderJobsList();
}

function loadJobsFromJson() {
    fetch('/api/jobsapi')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            allJobs = data.jobs || [];
            renderJobsList();
        })
        .catch(error => {
            console.error('Error loading jobs:', error);
            showAlert('İş ilanları yükleme başarısız!', 'danger');
        });
}

function renderJobsList() {
    const jobsList = document.getElementById('jobsList');
    const emptyState = document.getElementById('emptyJobsState');
    document.getElementById('jobCount').textContent = allJobs.length;

    if (allJobs.length === 0) {
        jobsList.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    jobsList.style.display = 'flex';
    emptyState.style.display = 'none';

    jobsList.innerHTML = allJobs.map(job => `
        <div class="job-item">
            <div class="job-meta">
                <h3 class="job-title">${job.title}</h3>
                <p class="job-description">${job.description}</p>
                <div class="meta-tags">
                    <span class="meta-tag">
                        <i class="fas fa-briefcase"></i>
                        ${job.categoryLabel || job.category}
                    </span>
                    <span class="meta-tag">
                        <i class="fas fa-map-marker-alt"></i>
                        ${job.location}
                    </span>
                    <span class="meta-tag">
                        <i class="fas fa-clock"></i>
                        ${job.jobType}
                    </span>
                    ${job.isActive !== false ? '<span class="meta-tag" style="color: #10b981;"><i class="fas fa-check-circle"></i> Aktif</span>' : '<span class="meta-tag" style="color: #ef4444;"><i class="fas fa-times-circle"></i> İnaktif</span>'}
                </div>
            </div>
            <div class="item-actions">
                <button class="btn-edit" onclick="editJob(${job.id})">
                    <i class="fas fa-edit"></i>
                    Düzenle
                </button>
                <button class="btn-delete" onclick="showDeleteJobModal(${job.id}, '${job.title.replace(/'/g, "\\'")}')">
                    <i class="fas fa-trash"></i>
                    Sil
                </button>
            </div>
        </div>
    `).join('');
}

function filterJobs(query) {
    const filtered = allJobs.filter(job =>
        job.title.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.categoryLabel?.toLowerCase().includes(query)
    );

    const jobsList = document.getElementById('jobsList');
    const emptyState = document.getElementById('emptyJobsState');

    if (filtered.length === 0) {
        jobsList.style.display = 'none';
        emptyState.style.display = 'block';
        emptyState.querySelector('p').textContent = 'İş ilanı bulunamadı';
        return;
    }

    jobsList.style.display = 'flex';
    emptyState.style.display = 'none';

    jobsList.innerHTML = filtered.map(job => `
        <div class="job-item">
            <div class="job-meta">
                <h3 class="job-title">${job.title}</h3>
                <p class="job-description">${job.description}</p>
                <div class="meta-tags">
                    <span class="meta-tag">
                        <i class="fas fa-briefcase"></i>
                        ${job.categoryLabel || job.category}
                    </span>
                    <span class="meta-tag">
                        <i class="fas fa-map-marker-alt"></i>
                        ${job.location}
                    </span>
                    <span class="meta-tag">
                        <i class="fas fa-clock"></i>
                        ${job.jobType}
                    </span>
                    ${job.isActive !== false ? '<span class="meta-tag" style="color: #10b981;"><i class="fas fa-check-circle"></i> Aktif</span>' : '<span class="meta-tag" style="color: #ef4444;"><i class="fas fa-times-circle"></i> İnaktif</span>'}
                </div>
            </div>
            <div class="item-actions">
                <button class="btn-edit" onclick="editJob(${job.id})">
                    <i class="fas fa-edit"></i>
                    Düzenle
                </button>
                <button class="btn-delete" onclick="showDeleteJobModal(${job.id}, '${job.title.replace(/'/g, "\\'")}')">
                    <i class="fas fa-trash"></i>
                    Sil
                </button>
            </div>
        </div>
    `).join('');
}

function editJob(jobId) {
    const job = allJobs.find(j => j.id === jobId);
    if (!job) return;

    currentEditJobId = jobId;

    document.getElementById('jobId').value = job.id;
    document.getElementById('jobTitle').value = job.title;
    document.getElementById('jobDescription').value = job.description;
    document.getElementById('jobOverview').value = job.overview || '';
    document.getElementById('jobResponsibilities').value = job.responsibilities ? job.responsibilities.join('\n') : '';
    document.getElementById('jobCategory').value = job.category;
    document.getElementById('jobLocation').value = job.location;
    document.getElementById('jobType').value = job.jobType;
    document.getElementById('jobRequirements').value = job.requirements.join('\n');
    document.getElementById('jobBadge').value = job.badge;
    document.getElementById('jobActive').checked = job.isActive !== false;

    document.getElementById('submitJobBtn').innerHTML = '<i class="fas fa-save"></i> Güncelle';

    switchTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function saveJob() {
    const jobId = document.getElementById('jobId').value;
    const requirements = document.getElementById('jobRequirements').value
        .split('\n')
        .map(req => req.trim())
        .filter(req => req.length > 0);

    const responsibilities = document.getElementById('jobResponsibilities').value
        .split('\n')
        .map(resp => resp.trim())
        .filter(resp => resp.length > 0);

    const formData = {
        title: document.getElementById('jobTitle').value,
        description: document.getElementById('jobDescription').value,
        overview: document.getElementById('jobOverview').value,
        responsibilities: responsibilities,
        category: document.getElementById('jobCategory').value,
        categoryLabel: document.querySelector('#jobCategory option:checked')?.textContent || '',
        location: document.getElementById('jobLocation').value,
        jobType: document.getElementById('jobType').value,
        requirements: requirements,
        badge: document.getElementById('jobBadge').value,
        isActive: document.getElementById('jobActive').checked,
        postedBy: 'Yönetici'
    };

    if (jobId) {
        const index = allJobs.findIndex(j => j.id === parseInt(jobId));
        if (index !== -1) {
            allJobs[index] = { 
                ...allJobs[index], 
                ...formData,
                updatedDate: new Date().toISOString().split('T')[0]
            };
            showAlert('İş ilanı başarıyla güncellendi!', 'success');
        }
    } else {
        const newId = allJobs.length > 0 ? Math.max(...allJobs.map(j => j.id)) + 1 : 1;
        allJobs.push({ 
            id: newId, 
            ...formData,
            createdDate: new Date().toISOString().split('T')[0],
            updatedDate: new Date().toISOString().split('T')[0],
            icon: 'fa-briefcase'
        });
        document.getElementById('jobId').value = newId;
        document.getElementById('submitJobBtn').innerHTML = '<i class="fas fa-save"></i> Güncelle';
        showAlert('Yeni iş ilanı başarıyla eklendi!', 'success');
    }

    saveJobsToLocalStorage();
    renderJobsList();
}

function deleteJob(jobId) {
    allJobs = allJobs.filter(j => j.id !== jobId);
    saveJobsToLocalStorage();
    renderJobsList();
    showAlert('İş ilanı başarıyla silindi!', 'success');
    $('#deleteJobModal').modal('hide');
}

function showDeleteJobModal(jobId, title) {
    document.getElementById('confirmDeleteJobBtn').dataset.jobId = jobId;
    $('#deleteJobModal').modal('show');
}

function resetJobForm() {
    document.getElementById('jobForm').reset();
    document.getElementById('jobId').value = '';
    document.getElementById('submitJobBtn').innerHTML = '<i class="fas fa-save"></i> Kaydet';
    currentEditJobId = null;
}

function saveJobsToLocalStorage() {
    localStorage.setItem('fintech_jobs', JSON.stringify({
        jobs: allJobs,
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

function showAlert(message, type) {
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
