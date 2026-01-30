const mongoose = require('mongoose');
const Project = require('./models/Project');
const Client = require('./models/Client');
const Contact = require('./models/Contact');
const Subscriber = require('./models/Subscriber');

async function setupDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/flipr_app', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        
        console.log('Connected to MongoDB');
        
        // Clear existing data (optional)
        await Promise.all([
            Project.deleteMany({}),
            Client.deleteMany({}),
            Contact.deleteMany({}),
            Subscriber.deleteMany({})
        ]);
        
        console.log('Cleared existing data');
        
        // Sample Projects
        const projects = [
            {
                name: 'E-Commerce Platform',
                description: 'A fully responsive e-commerce website with payment integration, user authentication, and admin dashboard. Built with modern web technologies.',
                imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=450&h=350&fit=crop',
                category: 'web',
                tags: ['ecommerce', 'responsive', 'payment'],
                featured: true
            },
            {
                name: 'Mobile Banking App',
                description: 'Secure mobile banking application with biometric authentication, transaction tracking, and financial analytics.',
                imageUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=450&h=350&fit=crop',
                category: 'mobile',
                tags: ['banking', 'mobile', 'security'],
                featured: true
            },
            {
                name: 'Corporate Branding',
                description: 'Complete branding package including logo design, brand guidelines, marketing materials, and digital assets.',
                imageUrl: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=450&h=350&fit=crop',
                category: 'branding',
                tags: ['branding', 'design', 'marketing'],
                featured: true
            }
        ];
        
        // Sample Clients
        const clients = [
            {
                name: 'Sarah Johnson',
                designation: 'CEO',
                company: 'Tech Innovations Inc.',
                description: 'Working with CreativeStudio was a game-changer for our business. Their attention to detail and innovative solutions helped us increase our online sales by 150%.',
                imageUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop',
                rating: 5,
                featured: true
            },
            {
                name: 'Michael Chen',
                designation: 'Marketing Director',
                company: 'Global Solutions Ltd.',
                description: 'The team delivered exceptional work on our mobile app. Their professionalism and technical expertise made the entire process smooth and efficient.',
                imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
                rating: 5,
                featured: true
            },
            {
                name: 'Emily Rodriguez',
                designation: 'Product Manager',
                company: 'StartUp Ventures',
                description: 'CreativeStudio transformed our brand identity completely. Their creative approach and dedication to quality exceeded our expectations.',
                imageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
                rating: 5,
                featured: true
            }
        ];
        
        // Sample Contacts
        const contacts = [
            {
                fullName: 'John Smith',
                email: 'john.smith@example.com',
                mobile: '+1 (555) 123-4567',
                city: 'New York',
                message: 'Interested in discussing a new web project. Please contact me to schedule a meeting.',
                read: true
            },
            {
                fullName: 'Lisa Wong',
                email: 'lisa.wong@example.com',
                mobile: '+1 (555) 987-6543',
                city: 'San Francisco',
                message: 'Looking for branding services for our startup. Would like to see your portfolio.',
                read: false
            }
        ];
        
        // Sample Subscribers
        const subscribers = [
            {
                email: 'newsletter@example.com',
                verified: true
            },
            {
                email: 'subscriber@example.com',
                verified: true
            }
        ];
        
        // Insert sample data
        await Project.insertMany(projects);
        await Client.insertMany(clients);
        await Contact.insertMany(contacts);
        await Subscriber.insertMany(subscribers);
        
        console.log('Sample data inserted successfully');
        console.log(`${projects.length} projects added`);
        console.log(`${clients.length} clients added`);
        console.log(`${contacts.length} contacts added`);
        console.log(`${subscribers.length} subscribers added`);
        
        process.exit(0);
    } catch (error) {
        console.error('Error setting up database:', error);
        process.exit(1);
    }
}

setupDatabase();