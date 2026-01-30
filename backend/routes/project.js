const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// GET all projects
router.get('/', async (req, res) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        res.json(projects);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
});

// GET single project
router.get('/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        res.json(project);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch project' });
    }
});

// POST create new project with image upload
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { name, description, category } = req.body;
        
        // Validate required fields
        if (!name || !description) {
            return res.status(400).json({ error: 'Name and description are required' });
        }
        
        let imageUrl = '';
        
        // Process image if uploaded
        if (req.file) {
            // Create uploads directory if it doesn't exist
            const uploadDir = path.join(__dirname, '../uploads/projects');
            await fs.mkdir(uploadDir, { recursive: true });
            
            // Generate unique filename
            const filename = `project-${Date.now()}-${Math.round(Math.random() * 1E9)}.jpg`;
            const filepath = path.join(uploadDir, filename);
            
            // Resize and crop image to 450x350
            await sharp(req.file.buffer)
                .resize(450, 350, {
                    fit: 'cover',
                    position: 'center'
                })
                .jpeg({ quality: 80 })
                .toFile(filepath);
            
            imageUrl = `/uploads/projects/${filename}`;
        }
        
        // Create new project
        const project = new Project({
            name,
            description,
            imageUrl,
            category: category || 'web',
            tags: req.body.tags ? req.body.tags.split(',') : []
        });
        
        await project.save();
        res.status(201).json(project);
    } catch (error) {
        console.error('Error creating project:', error);
        res.status(500).json({ error: 'Failed to create project' });
    }
});

// PUT update project
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const updates = req.body;
        
        // Process image if uploaded
        if (req.file) {
            const uploadDir = path.join(__dirname, '../uploads/projects');
            const filename = `project-${Date.now()}-${Math.round(Math.random() * 1E9)}.jpg`;
            const filepath = path.join(uploadDir, filename);
            
            await sharp(req.file.buffer)
                .resize(450, 350, {
                    fit: 'cover',
                    position: 'center'
                })
                .jpeg({ quality: 80 })
                .toFile(filepath);
            
            updates.imageUrl = `/uploads/projects/${filename}`;
        }
        
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );
        
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        res.json(project);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update project' });
    }
});

// DELETE project
router.delete('/:id', async (req, res) => {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);
        
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        // Delete associated image file if exists
        if (project.imageUrl && project.imageUrl.startsWith('/uploads/')) {
            const filepath = path.join(__dirname, '..', project.imageUrl);
            try {
                await fs.unlink(filepath);
            } catch (err) {
                console.warn('Could not delete image file:', err.message);
            }
        }
        
        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete project' });
    }
});

module.exports = router;