const express = require('express');
const Sponsor = require('../models/Sponsor');

const router = express.Router();

// Get all sponsors (admin only)
router.get('/all', async (req, res) => {
    try {
        const sponsors = await Sponsor.find().sort({ createdAt: -1 });
        res.json({
            message: 'Sponsors retrieved successfully',
            count: sponsors.length,
            sponsors
        });
    } catch (error) {
        console.error('Error fetching sponsors:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get sponsors by status
router.get('/status/:status', async (req, res) => {
    try {
        const { status } = req.params;

        if (!['pending', 'contacted', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const sponsors = await Sponsor.find({ status }).sort({ createdAt: -1 });

        res.json({
            message: `Sponsors with status '${status}' retrieved successfully`,
            count: sponsors.length,
            sponsors
        });
    } catch (error) {
        console.error('Error fetching sponsors by status:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get sponsor by ID
router.get('/:id', async (req, res) => {
    try {
        const sponsor = await Sponsor.findById(req.params.id);
        
        if (!sponsor) {
            return res.status(404).json({ error: 'Sponsor not found' });
        }
        
        res.json({
            message: 'Sponsor retrieved successfully',
            sponsor
        });
    } catch (error) {
        console.error('Error fetching sponsor:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create new sponsor (submit sponsorship request)
router.post('/submit', async (req, res) => {
    try {
        const { companyName, contactName, email, phone, website, sponsorshipType, budget, message } = req.body;

        // Validate required fields
        if (!companyName || !contactName || !email || !phone || !budget) {
            return res.status(400).json({ 
                error: 'Missing required fields: companyName, contactName, email, phone, budget' 
            });
        }

        // Check if email already submitted
        const existingSponsor = await Sponsor.findOne({ email });
        if (existingSponsor) {
            return res.status(400).json({ error: 'Email already submitted as sponsor' });
        }

        // Create new sponsor record
        const sponsor = new Sponsor({
            companyName,
            contactName,
            email,
            phone,
            website: website || '',
            sponsorshipType: sponsorshipType || 'Partner',
            budget,
            message: message || '',
            status: 'pending'
        });

        await sponsor.save();

        res.status(201).json({
            message: 'Sponsorship request submitted successfully',
            sponsorId: sponsor._id,
            sponsor
        });
    } catch (error) {
        console.error('Sponsorship submission error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update sponsor status (admin only)
router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;

        if (!['pending', 'contacted', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const sponsor = await Sponsor.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!sponsor) {
            return res.status(404).json({ error: 'Sponsor not found' });
        }

        res.json({
            message: 'Sponsor status updated successfully',
            sponsor
        });
    } catch (error) {
        console.error('Error updating sponsor status:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update sponsor information
router.put('/:id', async (req, res) => {
    try {
        const { companyName, contactName, phone, website, sponsorshipType, budget, message } = req.body;

        const sponsor = await Sponsor.findByIdAndUpdate(
            req.params.id,
            {
                companyName,
                contactName,
                phone,
                website,
                sponsorshipType,
                budget,
                message
            },
            { new: true, runValidators: true }
        );

        if (!sponsor) {
            return res.status(404).json({ error: 'Sponsor not found' });
        }

        res.json({
            message: 'Sponsor information updated successfully',
            sponsor
        });
    } catch (error) {
        console.error('Error updating sponsor:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete sponsor
router.delete('/:id', async (req, res) => {
    try {
        const sponsor = await Sponsor.findByIdAndDelete(req.params.id);

        if (!sponsor) {
            return res.status(404).json({ error: 'Sponsor not found' });
        }

        res.json({
            message: 'Sponsor deleted successfully',
            sponsor
        });
    } catch (error) {
        console.error('Error deleting sponsor:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
