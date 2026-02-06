// Career Management JavaScript

let allJobs = [];
let currentEditJobId = null;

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
    console.log('💼 Career Management Script Loaded');
    
    // Check if toast functions exist
    ensureToastFunctionsExist();
    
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
            showErrorToast('İş ilanları yüklenirken hata oluştu');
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
        postedBy: 'Yönetici',
        icon: 'fa-briefcase'
    };

    // Yeni iş ilanı veya güncelleme
    if (jobId) {
        updateJobViaAPI(parseInt(jobId), formData);
    } else {
        createJobViaAPI(formData);
    }
}

// API üzerinden iş ilanı oluştur
function createJobViaAPI(jobData) {
    showInfoToast('İş ilanı oluşturuluyor...');
    
    fetch('/api/jobsapi', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('İş ilanı oluşturulamadı');
        }
        return response.json();
    })
    .then(createdJob => {
        // LocalStorage'ı da güncelle
        allJobs.push(createdJob);
        saveJobsToLocalStorage();
        
        // Form'u güncelle
        document.getElementById('jobId').value = createdJob.id;
        document.getElementById('submitJobBtn').innerHTML = '<i class="fas fa-save"></i> Güncelle';
        
        renderJobsList();
        showSuccessToast('Yeni iş ilanı başarıyla eklendi!');
    })
    .catch(error => {
        console.error('Error:', error);
        showErrorToast('İş ilanı eklenirken hata oluştu: ' + error.message);
    });
}

// API üzerinden iş ilanı güncelle
function updateJobViaAPI(jobId, jobData) {
    showInfoToast('İş ilanı güncelleniyor...');
    
    fetch(`/api/jobsapi/${jobId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...jobData, id: jobId })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('İş ilanı güncellenemedi');
        }
        return response.json();
    })
    .then(updatedJob => {
        // LocalStorage'ı da güncelle
        const index = allJobs.findIndex(j => j.id === jobId);
        if (index !== -1) {
            allJobs[index] = updatedJob;
            saveJobsToLocalStorage();
        }
        
        renderJobsList();
        showSuccessToast('İş ilanı başarıyla güncellendi!');
    })
    .catch(error => {
        console.error('Error:', error);
        showErrorToast('İş ilanı güncellenirken hata oluştu: ' + error.message);
    });
}

function deleteJob(jobId) {
    showWarningToast('İş ilanı siliniyor...');
    
    // API üzerinden sil
    fetch(`/api/jobsapi/${jobId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('İş ilanı silinemedi');
        }
        
        // LocalStorage'dan da sil
        allJobs = allJobs.filter(j => j.id !== jobId);
        saveJobsToLocalStorage();
        
        renderJobsList();
        showSuccessToast('İş ilanı başarıyla silindi!');
        $('#deleteJobModal').modal('hide');
    })
    .catch(error => {
        console.error('Error:', error);
        showErrorToast('İş ilanı silinirken hata oluştu: ' + error.message);
    });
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
