const mongoose = require('mongoose');

const tailorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true }, // [longitude, latitude]
        address: { type: String }
    },
    serviceRadius: { type: Number, default: 10 }, // in km
    priceRange: { type: String, default: '₹200 - ₹5000' },
    services: { type: [String], default: [] },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

tailorSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Tailor', tailorSchema);
