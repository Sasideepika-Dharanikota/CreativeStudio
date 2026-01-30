// API Base URL (Update with your backend URL)
const API_BASE_URL = 'http://localhost:5000/api';

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    // Navigation toggle for mobile
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        });
    }

    // Initialize
    loadProjects();
    loadClients();
    setupContactForm();
    setupNewsletterForm();
    setupFilters();
});

// Load Projects from API
async function loadProjects(filter = 'all') {
    try {
        const response = await fetch(`${API_BASE_URL}/projects`);
        const projects = await response.json();
        
        const container = document.getElementById('projectsContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        const filteredProjects = filter === 'all' 
            ? projects 
            : projects.filter(p => p.category === filter);
        
        filteredProjects.forEach(project => {
            const projectCard = createProjectCard(project);
            container.appendChild(projectCard);
        });
    } catch (error) {
        console.error('Error loading projects:', error);
        document.getElementById('projectsContainer').innerHTML = 
            '<p class="error">Failed to load projects. Please try again later.</p>';
    }
}

// Create Project Card HTML
function createProjectCard(project) {
    const div = document.createElement('div');
    div.className = 'project-card';
    div.innerHTML = `
        <img src="${project.imageUrl || 'https://via.placeholder.com/400x250'}" 
             alt="${project.name}" class="project-img">
        <div class="project-content">
            <h3>${project.name}</h3>
            <p>${project.description.substring(0, 100)}...</p>
            <button class="btn-secondary read-more" data-id="${project._id}">Read More</button>
        </div>
    `;
    return div;
}

// Load Clients from API
async function loadClients() {
    try {
        const response = await fetch(`${API_BASE_URL}/clients`);
        const clients = await response.json();
        
        const container = document.getElementById('clientsContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        clients.forEach(client => {
            const clientCard = createClientCard(client);
            container.appendChild(clientCard);
        });
    } catch (error) {
        console.error('Error loading clients:', error);
        document.getElementById('clientsContainer').innerHTML = 
            '<p class="error">Failed to load clients. Please try again later.</p>';
    }
}

// Create Client Card HTML
function createClientCard(client) {
    const div = document.createElement('div');
    div.className = 'client-card';
    div.innerHTML = `
        <img src="${client.imageUrl || 'https://via.placeholder.com/100'}" 
             alt="${client.name}" class="client-img">
        <p class="client-description">"${client.description}"</p>
        <h4>${client.name}</h4>
        <p class="client-designation">${client.designation}</p>
    `;
    return div;
}

// Setup Contact Form
function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            mobile: document.getElementById('mobile').value,
            city: document.getElementById('city').value,
            message: document.getElementById('message').value
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/contacts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            if (response.ok) {
                showSuccessModal();
                form.reset();
            } else {
                alert('Failed to submit form. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Network error. Please check your connection.');
        }
    });
}

// Setup Newsletter Form
function setupNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('newsletterEmail').value;
        
        if (!validateEmail(email)) {
            alert('Please enter a valid email address.');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/subscribers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });
            
            if (response.ok) {
                alert('Thank you for subscribing to our newsletter!');
                form.reset();
            } else {
                alert('Subscription failed. You may already be subscribed.');
            }
        } catch (error) {
            console.error('Error subscribing:', error);
            alert('Network error. Please try again later.');
        }
    });
}

// Setup Project Filters
function setupFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Load filtered projects
            const filter = this.dataset.filter;
            loadProjects(filter);
        });
    });
}

// Show Success Modal
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.style.display = 'flex';
        
        // Close modal when X is clicked
        modal.querySelector('.close-modal').onclick = function() {
            modal.style.display = 'none';
        };
        
        // Close modal when clicking outside
        window.onclick = function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        };
    }
}

// Email Validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Smooth Scrolling for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});