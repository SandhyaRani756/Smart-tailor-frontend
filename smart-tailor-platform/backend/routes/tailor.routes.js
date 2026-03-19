const express = require('express');
const router = express.Router();
const Tailor = require('../models/Tailor');

// Get nearby tailors using geospatial queries
router.get('/nearby', async (req, res) => {
    try {
        const { lat, lng, radius } = req.query;

        if (!lat || !lng) {
            // Fallback: return all if no location provided
            const tailors = await Tailor.find().select('-password');
            return res.json(tailors);
        }

        const maxDistance = radius ? parseInt(radius) * 1000 : 10000; // default 10km

        const tailors = await Tailor.aggregate([
            {
                $geoNear: {
                    near: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
                    distanceField: "calculatedDistance",
                    maxDistance: maxDistance,
                    spherical: true
                }
            },
            {
                $project: { password: 0 } // exclude password
            }
        ]);

        res.json(tailors);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Get tailor by ID
router.get('/:id', async (req, res) => {
    try {
        const tailor = await Tailor.findById(req.params.id).select('-password');
        if (!tailor) return res.status(404).json({ message: 'Tailor not found' });
        res.json(tailor);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

module.exports = router;
