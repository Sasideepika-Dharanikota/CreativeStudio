const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// GET all contact submissions
router.get('/', async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ submittedAt: -1 });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch contacts' });
    }
});

// POST create new contact submission
router.post('/', async (req, res) => {
    try {
        const { fullName, email, mobile, city, message } = req.body;
        
        // Validation
        if (!fullName || !email || !mobile || !city) {
            return res.status(400).json({ error: 'All fields except message are required' });
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email address' });
        }
        
        // Mobile validation (basic)
        if (mobile.length < 10) {
            return res.status(400).json({ error: 'Invalid mobile number' });
        }
        
        const contact = new Contact({
            fullName,
            email,
            mobile,
            city,
            message: message || ''
        });
        
        await contact.save();
        res.status(201).json({ 
            message: 'Contact form submitted successfully',
            contact 
        });
    } catch (error) {
        console.error('Error creating contact:', error);
        res.status(500).json({ error: 'Failed to submit contact form' });
    }
});

// PUT mark as read
router.put('/:id/read', async (req, res) => {
    try {
        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            { read: true },
            { new: true }
        );
        
        if (!contact) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        
        res.json(contact);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update contact' });
    }
});

// DELETE contact submission
router.delete('/:id', async (req, res) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);
        
        if (!contact) {
            return res.status(404).json({ error: 'Contact not found' });
        }
        
        res.json({ message: 'Contact deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete contact' });
    }
});

module.exports = router;