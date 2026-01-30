const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// GET all clients
router.get('/', async (req, res) => {
    try {
        const clients = await Client.find().sort({ createdAt: -1 });
        res.json(clients);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch clients' });
    }
});

// POST create new client
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { name, designation, company, description } = req.body;
        
        if (!name || !designation || !description) {
            return res.status(400).json({ error: 'Name, designation and description are required' });
        }
        
        let imageUrl = '';
        
        if (req.file) {
            const uploadDir = path.join(__dirname, '../uploads/clients');
            await fs.mkdir(uploadDir, { recursive: true });
            
            const filename = `client-${Date.now()}-${Math.round(Math.random() * 1E9)}.jpg`;
            const filepath = path.join(uploadDir, filename);
            
            // Crop to square aspect ratio
            await sharp(req.file.buffer)
                .resize(400, 400, {
                    fit: 'cover',
                    position: 'center'
                })
                .jpeg({ quality: 80 })
                .toFile(filepath);
            
            imageUrl = `/uploads/clients/${filename}`;
        }
        
        const client = new Client({
            name,
            designation,
            company,
            description,
            imageUrl,
            rating: req.body.rating || 5
        });
        
        await client.save();
        res.status(201).json(client);
    } catch (error) {
        console.error('Error creating client:', error);
        res.status(500).json({ error: 'Failed to create client' });
    }
});

// PUT update client
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const updates = req.body;
        
        if (req.file) {
            const uploadDir = path.join(__dirname, '../uploads/clients');
            const filename = `client-${Date.now()}-${Math.round(Math.random() * 1E9)}.jpg`;
            const filepath = path.join(uploadDir, filename);
            
            await sharp(req.file.buffer)
                .resize(400, 400, {
                    fit: 'cover',
                    position: 'center'
                })
                .jpeg({ quality: 80 })
                .toFile(filepath);
            
            updates.imageUrl = `/uploads/clients/${filename}`;
        }
        
        const client = await Client.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );
        
        if (!client) {
            return res.status(404).json({ error: 'Client not found' });
        }
        
        res.json(client);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update client' });
    }
});

// DELETE client
router.delete('/:id', async (req, res) => {
    try {
        const client = await Client.findByIdAndDelete(req.params.id);
        
        if (!client) {
            return res.status(404).json({ error: 'Client not found' });
        }
        
        if (client.imageUrl && client.imageUrl.startsWith('/uploads/')) {
            const filepath = path.join(__dirname, '..', client.imageUrl);
            try {
                await fs.unlink(filepath);
            } catch (err) {
                console.warn('Could not delete image file:', err.message);
            }
        }
        
        res.json({ message: 'Client deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete client' });
    }
});

module.exports = router;