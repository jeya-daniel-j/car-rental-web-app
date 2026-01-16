const express = require('express');
const router = express.Router();
const Rental = require('../models/Rental');
const Car = require('../models/Car');
const { protect } = require('../middleware/auth');

// @route   POST /api/rentals
// @desc    Create rental request
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { carId, startDate, endDate, message } = req.body;
    
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    if (!car.availability) {
      return res.status(400).json({ message: 'Car is not available' });
    }
    
    // Calculate total price
    const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
    const totalPrice = days * car.pricePerDay;
    
    const rental = await Rental.create({
      car: carId,
      renter: req.user._id,
      owner: car.owner,
      startDate,
      endDate,
      totalPrice,
      message
    });
    
    res.status(201).json(rental);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/rentals/my-requests
// @desc    Get renter's rental requests
// @access  Private
router.get('/my-requests', protect, async (req, res) => {
  try {
    const rentals = await Rental.find({ renter: req.user._id })
      .populate('car')
      .populate('owner', 'name email phone')
      .sort('-createdAt');
    
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/rentals/my-bookings
// @desc    Get car owner's received rental requests
// @access  Private
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const rentals = await Rental.find({ owner: req.user._id })
      .populate('car')
      .populate('renter', 'name email phone address')
      .sort('-createdAt');
    
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/rentals/:id/status
// @desc    Update rental status (approve/reject)
// @access  Private (Owner only)
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const rental = await Rental.findById(req.params.id);
    
    if (!rental) {
      return res.status(404).json({ message: 'Rental request not found' });
    }
    
    if (rental.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    rental.status = status;
    rental.updatedAt = Date.now();
    await rental.save();
    
    res.json(rental);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/rentals/:id
// @desc    Get single rental details
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id)
      .populate('car')
      .populate('owner', 'name email phone')
      .populate('renter', 'name email phone address');
    
    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }
    
    // Check if user is owner or renter
    if (rental.owner._id.toString() !== req.user._id.toString() && 
        rental.renter._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    res.json(rental);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;