const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Tailor = require('../models/Tailor');
const Customer = require('../models/Customer');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey';

// TAILOR REGISTER
router.post('/tailor/register', async (req, res) => {
    try {
        const { name, phone, password, location, serviceRadius, priceRange, services } = req.body;

        let tailor = await Tailor.findOne({ phone });
        if (tailor) return res.status(400).json({ message: 'Tailor already exists with this phone number' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        tailor = new Tailor({
            name, phone, password: hashedPassword, location, serviceRadius, priceRange, services
        });

        await tailor.save();
        res.status(201).json({ message: 'Tailor registered successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// TAILOR LOGIN
router.post('/tailor/login', async (req, res) => {
    try {
        const { phone, password } = req.body;
        const tailor = await Tailor.findOne({ phone });
        if (!tailor) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, tailor.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: tailor._id, role: 'tailor' }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: tailor._id, name: tailor.name, phone: tailor.phone, role: 'tailor' } });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// CUSTOMER REGISTER
router.post('/customer/register', async (req, res) => {
    try {
        const { name, phone, password, location } = req.body;

        let customer = await Customer.findOne({ phone });
        if (customer) return res.status(400).json({ message: 'Customer already exists with this phone number' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        customer = new Customer({
            name, phone, password: hashedPassword, location
        });

        await customer.save();
        res.status(201).json({ message: 'Customer registered successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// CUSTOMER LOGIN
router.post('/customer/login', async (req, res) => {
    try {
        const { phone, password } = req.body;
        const customer = await Customer.findOne({ phone });
        if (!customer) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, customer.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: customer._id, role: 'customer' }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: customer._id, name: customer.name, phone: customer.phone, role: 'customer' } });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// MIDDLEWARE
router.authMiddleware = function (req, res, next) {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

module.exports = router;