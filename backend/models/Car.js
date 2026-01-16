const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  carType: { 
    type: String, 
    enum: ['Hatchback', 'Sedan', 'SUV & Crossover', 'MUV'],
    required: true 
  },
  model: { type: String, required: true },
  manufacturingYear: { type: Number, required: true },
  description: { type: String },
  
  // Document uploads
  rcBook: { type: String, required: true },
  insurance: { type: String, required: true },
  carBills: { type: String, required: true },
  
  // Car images (all mandatory)
  images: {
    front: { type: String, required: true },
    back: { type: String, required: true },
    top: { type: String, required: true },
    leftSide: { type: String, required: true },
    rightSide: { type: String, required: true }
  },
  
  pricePerDay: { type: Number, required: true },
  availability: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Car', carSchema);

