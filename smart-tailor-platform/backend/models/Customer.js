const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
        address: { type: String }
    },
    createdAt: { type: Date, default: Date.now }
});

customerSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Customer', customerSchema);
