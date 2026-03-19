const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Root route (for testing)
app.get("/", (req, res) => {
    res.send("Smart Tailor Backend is running 🚀");
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-tailor-platform')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/tailor', require('./routes/tailor.routes'));
app.use('/api/customer', require('./routes/customer.routes'));
app.use('/api/order', require('./routes/order.routes'));
// ✅ ADD THIS HERE
app.get("/api/auth/test", (req, res) => {
    res.send("Auth route working ✅");
});
// ❌ REMOVE app.listen
// ✅ REQUIRED for Vercel
module.exports = app;