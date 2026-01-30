const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber');

// GET all subscribers
router.get('/', async (req, res) => {
    try {
        const subscribers = await Subscriber.find().sort({ subscribedAt: -1 });
        res.json(subscribers);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch subscribers' });
    }
});

// POST subscribe to newsletter
router.post('/', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }
        
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email address' });
        }
        
        // Check if already subscribed
        const existingSubscriber = await Subscriber.findOne({ email });
        if (existingSubscriber) {
            return res.status(400).json({ error: 'Email already subscribed' });
        }
        
        const subscriber = new Subscriber({
            email,
            preferences: {
                newsletters: true,
                updates: true
            }
        });
        
        await subscriber.save();
        res.status(201).json({ 
            message: 'Subscribed successfully!',
            subscriber 
        });
    } catch (error) {
        console.error('Error subscribing:', error);
        res.status(500).json({ error: 'Failed to subscribe' });
    }
});

// DELETE unsubscribe
router.delete('/:id', async (req, res) => {
    try {
        const subscriber = await Subscriber.findByIdAndDelete(req.params.id);
        
        if (!subscriber) {
            return res.status(404).json({ error: 'Subscriber not found' });
        }
        
        res.json({ message: 'Unsubscribed successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to unsubscribe' });
    }
});

module.exports = router;