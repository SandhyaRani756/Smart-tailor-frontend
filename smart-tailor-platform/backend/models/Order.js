const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    tailorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tailor', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    clothingType: { type: String, required: true },
    measurements: { type: String, default: '' },
    referenceImage: { type: String, default: '' },
    deliveryDate: { type: Date, required: true },
    price: { type: Number },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Ready for Delivery', 'Completed', 'Rejected'],
        default: 'Pending'
    },
    rating: { type: Number },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
