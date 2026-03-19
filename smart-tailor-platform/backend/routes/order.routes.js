const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// Customer creating a new order
router.post('/', async (req, res) => {
    try {
        const { tailorId, customerId, clothingType, measurements, referenceImage, deliveryDate } = req.body;
        const order = new Order({
            tailorId, customerId, clothingType, measurements, referenceImage, deliveryDate
        });
        await order.save();
        res.status(201).json(order);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Get tailor orders
router.get('/tailor/:id', async (req, res) => {
    try {
        const orders = await Order.find({ tailorId: req.params.id })
            .populate('customerId', 'name phone address location')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Get customer orders
router.get('/customer/:id', async (req, res) => {
    try {
        const orders = await Order.find({ customerId: req.params.id })
            .populate('tailorId', 'name phone location')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Update order status
router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Update order price
router.put('/:id/price', async (req, res) => {
    try {
        const { price } = req.body;
        const order = await Order.findByIdAndUpdate(req.params.id, { price }, { new: true });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Rate a completed order
router.put('/:id/rate', async (req, res) => {
    try {
        const { rating } = req.body;
        const order = await Order.findByIdAndUpdate(req.params.id, { rating }, { new: true });
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Update tailor overall rating
        const Tailor = require('../models/Tailor');
        const tailor = await Tailor.findById(order.tailorId);

        const newTotalRatings = tailor.totalRatings + 1;
        const newAverage = ((tailor.rating * tailor.totalRatings) + rating) / newTotalRatings;

        tailor.rating = newAverage;
        tailor.totalRatings = newTotalRatings;
        await tailor.save();

        res.json({ order, tailor });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

module.exports = router;
