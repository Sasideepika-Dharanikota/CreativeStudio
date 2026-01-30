// Admin Panel JavaScript
const API_BASE_URL = 'http://localhost:5000/api';
let currentProjectId = null;
let currentClientId = null;
let deleteCallback = null;

// Initialize Admin Panel
document.addEventListener('DOMContentLoaded', function() {
    // Navigation
    setupNavigation();
    
    // Load initial data
    loadDashboardData();
    loadProjects();
    loadClients();
    loadContacts();
    loadSubscribers();
    
    // Setup modals
    setupModals();
    
    // Setup forms
    setupForms();
    
    // Setup image previews
    setupImagePreviews();
    
    // Initialize charts
    initializeCharts();
});

// Navigation
function setupNavigation() {
    const navItems = document.querySelectorAll('.sidebar-nav li');
    const pageTitle = document.getElementById('pageTitle');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            navItems.forEach(i => i.classList.remove('active'));
            // Add active class to clicked item
            this.classList.add('active');
            
            // Get section name
            const section = this.dataset.section;
            pageTitle.textContent = this.textContent.trim();
            
            // Show corresponding section
            showSection(section);
        });
    });
}

// Show/Hide Sections
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(`${sectionName}Section`);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Refresh data if needed
        switch(sectionName) {
            case 'projects':
                loadProjects();
                break;
            case 'clients':
                loadClients();
                break;
            case 'contacts':
                loadContacts();
                break;
            case 'subscribers':
                loadSubscribers();
                break;
        }
    }
}

// Dashboard Data
async function loadDashboardData() {
    try {
        // Load counts
        const [projects, clients, contacts, subscribers] = await Promise.all([
            fetch(`${API_BASE_URL}/projects`).then(r => r.json()),
            fetch(`${API_BASE_URL}/clients`).then(r => r.json()),
            fetch(`${API_BASE_URL}/contacts`).then(r => r.json()),
            fetch(`${API_BASE_URL}/subscribers`).then(r => r.json())
        ]);
        
        // Update counts
        document.getElementById('totalProjects').textContent = projects.length || 0;
        document.getElementById('totalClients').textContent = clients.length || 0;
        document.getElementById('totalContacts').textContent = contacts.length || 0;
        document.getElementById('totalSubscribers').textContent = subscribers.length || 0;
        
        // Load recent contacts
        loadRecentContacts(contacts);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Recent Contacts
function loadRecentContacts(contacts) {
    const container = document.getElementById('recentContacts');
    if (!container) return;
    
    // Sort by date (newest first) and take first 5
    const recentContacts = [...contacts]
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
        .slice(0, 5);
    
    container.innerHTML = recentContacts.map(contact => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fas fa-envelope"></i>
            </div>
            <div>
                <h4>${contact.fullName}</h4>
                <p>${contact.email} • ${contact.city}</p>
                <small>${new Date(contact.submittedAt).toLocaleDateString()}</small>
            </div>
            <span class="status-badge ${contact.read ? 'status-read' : 'status-unread'}">
                ${contact.read ? 'Read' : 'Unread'}
            </span>
        </div>
    `).join('');
}

// Projects Management
async function loadProjects() {
    try {
        const response = await fetch(`${API_BASE_URL}/projects`);
        const projects = await response.json();
        
        const tableBody = document.getElementById('projectsTable');
        if (!tableBody) return;
        
        tableBody.innerHTML = projects.map(project => `
            <tr>
                <td>
                    <img src="${project.imageUrl || 'https://via.placeholder.com/50'}" 
                         alt="${project.name}" 
                         class="table-image">
                </td>
                <td>${project.name}</td>
                <td>${project.description.substring(0, 60)}...</td>
                <td>
                    <span class="status-badge">
                        ${project.category.charAt(0).toUpperCase() + project.category.slice(1)}
                    </span>
                </td>
                <td>${new Date(project.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="btn-action btn-edit" onclick="editProject('${project._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="confirmDelete('project', '${project._id}', '${project.name}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading projects:', error);
    }
}

// Clients Management
async function loadClients() {
    try {
        const response = await fetch(`${API_BASE_URL}/clients`);
        const clients = await response.json();
        
        const tableBody = document.getElementById('clientsTable');
        if (!tableBody) return;
        
        tableBody.innerHTML = clients.map(client => `
            <tr>
                <td>
                    <img src="${client.imageUrl || 'https://via.placeholder.com/50'}" 
                         alt="${client.name}" 
                         class="table-image">
                </td>
                <td>${client.name}</td>
                <td>${client.designation}</td>
                <td>${client.company || '-'}</td>
                <td>${client.description.substring(0, 60)}...</td>
                <td>
                    <button class="btn-action btn-edit" onclick="editClient('${client._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="confirmDelete('client', '${client._id}', '${client.name}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading clients:', error);
    }
}

// Contacts Management
async function loadContacts() {
    try {
        const response = await fetch(`${API_BASE_URL}/contacts`);
        const contacts = await response.json();
        
        const tableBody = document.getElementById('contactsTable');
        if (!tableBody) return;
        
        tableBody.innerHTML = contacts.map(contact => `
            <tr>
                <td>${contact.fullName}</td>
                <td>${contact.email}</td>
                <td>${contact.mobile}</td>
                <td>${contact.city}</td>
                <td>${contact.message ? contact.message.substring(0, 40) + '...' : '-'}</td>
                <td>${new Date(contact.submittedAt).toLocaleDateString()}</td>
                <td>
                    <span class="status-badge ${contact.read ? 'status-read' : 'status-unread'}">
                        ${contact.read ? 'Read' : 'Unread'}
                    </span>
                </td>
                <td>
                    <button class="btn-action btn-view" onclick="viewContact('${contact._id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="confirmDelete('contact', '${contact._id}', '${contact.fullName}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading contacts:', error);
    }
}

// Subscribers Management
async function loadSubscribers() {
    try {
        const response = await fetch(`${API_BASE_URL}/subscribers`);
        const subscribers = await response.json();
        
        const tableBody = document.getElementById('subscribersTable');
        if (!tableBody) return;
        
        tableBody.innerHTML = subscribers.map(subscriber => `
            <tr>
                <td>${subscriber.email}</td>
                <td>${new Date(subscriber.subscribedAt).toLocaleDateString()}</td>
                <td>
                    <span class="status-badge ${subscriber.verified ? 'status-verified' : 'status-pending'}">
                        ${subscriber.verified ? 'Verified' : 'Pending'}
                    </span>
                </td>
                <td>
                    <button class="btn-action btn-delete" onclick="confirmDelete('subscriber', '${subscriber._id}', '${subscriber.email}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading subscribers:', error);
    }
}

// Open Project Modal
function openProjectModal(projectId = null) {
    const modal = document.getElementById('projectModal');
    const title = document.getElementById('projectModalTitle');
    const form = document.getElementById('projectForm');
    
    if (projectId) {
        title.textContent = 'Edit Project';
        currentProjectId = projectId;
        loadProjectData(projectId);
    } else {
        title.textContent = 'Add New Project';
        currentProjectId = null;
        form.reset();
        document.getElementById('projectImagePreview').innerHTML = `
            <i class="fas fa-image"></i>
            <p>Click to upload image</p>
        `;
    }
    
    modal.style.display = 'flex';
}

// Load Project Data for Editing
async function loadProjectData(projectId) {
    try {
        const response = await fetch(`${API_BASE_URL}/projects/${projectId}`);
        const project = await response.json();
        
        document.getElementById('projectId').value = project._id;
        document.getElementById('projectName').value = project.name;
        document.getElementById('projectDescription').value = project.description;
        document.getElementById('projectCategory').value = project.category;
        document.getElementById('projectTags').value = project.tags?.join(', ') || '';
        
        // Show image preview if exists
        if (project.imageUrl) {
            document.getElementById('projectImagePreview').innerHTML = `
                <img src="${project.imageUrl}" alt="Project Preview">
            `;
        }
    } catch (error) {
        console.error('Error loading project data:', error);
        alert('Failed to load project data');
    }
}

// Open Client Modal
function openClientModal(clientId = null) {
    const modal = document.getElementById('clientModal');
    const title = document.getElementById('clientModalTitle');
    const form = document.getElementById('clientForm');
    
    if (clientId) {
        title.textContent = 'Edit Client';
        currentClientId = clientId;
        loadClientData(clientId);
    } else {
        title.textContent = 'Add New Client';
        currentClientId = null;
        form.reset();
        document.getElementById('clientImagePreview').innerHTML = `
            <i class="fas fa-user"></i>
            <p>Click to upload photo</p>
        `;
        resetRating();
    }
    
    modal.style.display = 'flex';
}

// Load Client Data for Editing
async function loadClientData(clientId) {
    try {
        const response = await fetch(`${API_BASE_URL}/clients/${clientId}`);
        const client = await response.json();
        
        document.getElementById('clientId').value = client._id;
        document.getElementById('clientName').value = client.name;
        document.getElementById('clientDesignation').value = client.designation;
        document.getElementById('clientCompany').value = client.company || '';
        document.getElementById('clientTestimonial').value = client.description;
        document.getElementById('clientRating').value = client.rating || 5;
        
        // Set rating stars
        setRating(client.rating || 5);
        
        // Show image preview if exists
        if (client.imageUrl) {
            document.getElementById('clientImagePreview').innerHTML = `
                <img src="${client.imageUrl}" alt="Client Preview">
            `;
        }
    } catch (error) {
        console.error('Error loading client data:', error);
        alert('Failed to load client data');
    }
}

// Setup Modals
function setupModals() {
    // Close modals when clicking X
    document.querySelectorAll('.close-modal').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // Cancel buttons
    document.querySelectorAll('.btn-cancel').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
}

// Setup Forms
function setupForms() {
    // Project Form
    const projectForm = document.getElementById('projectForm');
    if (projectForm) {
        projectForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData();
            formData.append('name', document.getElementById('projectName').value);
            formData.append('description', document.getElementById('projectDescription').value);
            formData.append('category', document.getElementById('projectCategory').value);
            formData.append('tags', document.getElementById('projectTags').value);
            
            const imageInput = document.getElementById('projectImage');
            if (imageInput.files[0]) {
                formData.append('image', imageInput.files[0]);
            }
            
            const url = currentProjectId 
                ? `${API_BASE_URL}/projects/${currentProjectId}`
                : `${API_BASE_URL}/projects`;
            
            const method = currentProjectId ? 'PUT' : 'POST';
            
            try {
                const response = await fetch(url, {
                    method: method,
                    body: formData
                });
                
                if (response.ok) {
                    alert(currentProjectId ? 'Project updated successfully!' : 'Project created successfully!');
                    document.getElementById('projectModal').style.display = 'none';
                    loadProjects();
                    loadDashboardData();
                } else {
                    alert('Failed to save project');
                }
            } catch (error) {
                console.error('Error saving project:', error);
                alert('Network error. Please try again.');
            }
        });
    }
    
    // Client Form
    const clientForm = document.getElementById('clientForm');
    if (clientForm) {
        clientForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData();
            formData.append('name', document.getElementById('clientName').value);
            formData.append('designation', document.getElementById('clientDesignation').value);
            formData.append('company', document.getElementById('clientCompany').value);
            formData.append('description', document.getElementById('clientTestimonial').value);
            formData.append('rating', document.getElementById('clientRating').value);
            
            const imageInput = document.getElementById('clientImage');
            if (imageInput.files[0]) {
                formData.append('image', imageInput.files[0]);
            }
            
            const url = currentClientId 
                ? `${API_BASE_URL}/clients/${currentClientId}`
                : `${API_BASE_URL}/clients`;
            
            const method = currentClientId ? 'PUT' : 'POST';
            
            try {
                const response = await fetch(url, {
                    method: method,
                    body: formData
                });
                
                if (response.ok) {
                    alert(currentClientId ? 'Client updated successfully!' : 'Client added successfully!');
                    document.getElementById('clientModal').style.display = 'none';
                    loadClients();
                    loadDashboardData();
                } else {
                    alert('Failed to save client');
                }
            } catch (error) {
                console.error('Error saving client:', error);
                alert('Network error. Please try again.');
            }
        });
    }
}

// Setup Image Previews
function setupImagePreviews() {
    // Project image preview
    const projectImageInput = document.getElementById('projectImage');
    const projectPreview = document.getElementById('projectImagePreview');
    
    if (projectImageInput && projectPreview) {
        projectPreview.addEventListener('click', () => projectImageInput.click());
        
        projectImageInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    projectPreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Client image preview
    const clientImageInput = document.getElementById('clientImage');
    const clientPreview = document.getElementById('clientImagePreview');
    
    if (clientImageInput && clientPreview) {
        clientPreview.addEventListener('click', () => clientImageInput.click());
        
        clientImageInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    clientPreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            }
        });
    }
}

// Rating System
function setupRating() {
    const stars = document.querySelectorAll('.rating-stars i');
    const ratingInput = document.getElementById('clientRating');
    
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            setRating(rating);
            if (ratingInput) ratingInput.value = rating;
        });
    });
}

function setRating(rating) {
    const stars = document.querySelectorAll('.rating-stars i');
    stars.forEach(star => {
        const starRating = parseInt(star.dataset.rating);
        if (starRating <= rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function resetRating() {
    setRating(5);
    const ratingInput = document.getElementById('clientRating');
    if (ratingInput) ratingInput.value = 5;
}

// Initialize setupRating after DOM is loaded
setTimeout(() => {
    setupRating();
}, 100);

// Edit Functions
async function editProject(projectId) {
    openProjectModal(projectId);
}

async function editClient(clientId) {
    openClientModal(clientId);
}

function viewContact(contactId) {
    // In a real app, this would open a modal with full contact details
    alert('View contact details - Feature coming soon!');
}

// Delete Confirmation
function confirmDelete(type, id, name) {
    const modal = document.getElementById('confirmModal');
    const message = document.getElementById('confirmMessage');
    
    let actionText = '';
    switch(type) {
        case 'project':
            actionText = `delete project "${name}"`;
            deleteCallback = () => deleteProject(id);
            break;
        case 'client':
            actionText = `delete client "${name}"`;
            deleteCallback = () => deleteClient(id);
            break;
        case 'contact':
            actionText = `delete contact from "${name}"`;
            deleteCallback = () => deleteContact(id);
            break;
        case 'subscriber':
            actionText = `remove subscriber "${name}"`;
            deleteCallback = () => deleteSubscriber(id);
            break;
    }
    
    message.textContent = `Are you sure you want to ${actionText}? This action cannot be undone.`;
    modal.style.display = 'flex';
    
    // Setup confirm button
    const confirmBtn = modal.querySelector('.btn-confirm');
    confirmBtn.onclick = function() {
        if (deleteCallback) {
            deleteCallback();
        }
        modal.style.display = 'none';
    };
}

// Delete Functions
async function deleteProject(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Project deleted successfully!');
            loadProjects();
            loadDashboardData();
        } else {
            alert('Failed to delete project');
        }
    } catch (error) {
        console.error('Error deleting project:', error);
        alert('Network error. Please try again.');
    }
}

async function deleteClient(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Client deleted successfully!');
            loadClients();
            loadDashboardData();
        } else {
            alert('Failed to delete client');
        }
    } catch (error) {
        console.error('Error deleting client:', error);
        alert('Network error. Please try again.');
    }
}

async function deleteContact(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Contact deleted successfully!');
            loadContacts();
            loadDashboardData();
        } else {
            alert('Failed to delete contact');
        }
    } catch (error) {
        console.error('Error deleting contact:', error);
        alert('Network error. Please try again.');
    }
}

async function deleteSubscriber(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/subscribers/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Subscriber removed successfully!');
            loadSubscribers();
            loadDashboardData();
        } else {
            alert('Failed to remove subscriber');
        }
    } catch (error) {
        console.error('Error deleting subscriber:', error);
        alert('Network error. Please try again.');
    }
}

// Initialize Charts
function initializeCharts() {
    // Activity Chart
    const activityCtx = document.getElementById('activityChart')?.getContext('2d');
    if (activityCtx) {
        new Chart(activityCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Projects',
                    data: [12, 19, 8, 15, 14, 22],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Contacts',
                    data: [5, 10, 7, 12, 8, 15],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    // Submission Chart
    const submissionCtx = document.getElementById('submissionChart')?.getContext('2d');
    if (submissionCtx) {
        new Chart(submissionCtx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Form Submissions',
                    data: [4, 7, 3, 9, 6, 2, 5],
                    backgroundColor: '#f59e0b'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    // Analytics Chart
    const analyticsCtx = document.getElementById('analyticsChart')?.getContext('2d');
    if (analyticsCtx) {
        new Chart(analyticsCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
                datasets: [
                    {
                        label: 'Page Views',
                        data: [1200, 1900, 1500, 2100, 1800, 2200, 2400],
                        backgroundColor: '#6366f1'
                    },
                    {
                        label: 'Form Submissions',
                        data: [45, 78, 52, 89, 67, 94, 102],
                        backgroundColor: '#10b981'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // In a real app, this would clear authentication tokens
        window.location.href = '../index.html';
    }
}

// Settings
document.getElementById('imageQuality')?.addEventListener('input', function() {
    document.getElementById('qualityValue').textContent = this.value + '%';
});