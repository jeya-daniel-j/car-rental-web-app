const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const { protect } = require('../middleware/auth');
const multer = require('multer');

const upload = multer({ dest: 'uploads/cars/' });

// @route   GET /api/cars
// @desc    Get all cars with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { carType, minPrice, maxPrice, search } = req.query;
    
    let query = { availability: true };
    
    if (carType) {
      query.carType = carType;
    }
    
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }
    
    if (search) {
      query.$or = [
        { model: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const cars = await Car.find(query).populate('owner', 'name email phone');
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/cars/:id
// @desc    Get single car
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('owner', 'name email phone address');
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    res.json(car);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/cars
// @desc    Create new car listing
// @access  Private
router.post('/', protect, upload.fields([
  { name: 'rcBook', maxCount: 1 },
  { name: 'insurance', maxCount: 1 },
  { name: 'carBills', maxCount: 1 },
  { name: 'front', maxCount: 1 },
  { name: 'back', maxCount: 1 },
  { name: 'top', maxCount: 1 },
  { name: 'leftSide', maxCount: 1 },
  { name: 'rightSide', maxCount: 1 }
]), async (req, res) => {
  try {
    const { carType, model, manufacturingYear, description, pricePerDay } = req.body;
    
    // Validate all required files
    const requiredFiles = ['rcBook', 'insurance', 'carBills', 'front', 'back', 'top', 'leftSide', 'rightSide'];
    for (let field of requiredFiles) {
      if (!req.files[field]) {
        return res.status(400).json({ message: `${field} is required` });
      }
    }
    
    const car = await Car.create({
      owner: req.user._id,
      carType,
      model,
      manufacturingYear,
      description,
      pricePerDay,
      rcBook: req.files.rcBook[0].path,
      insurance: req.files.insurance[0].path,
      carBills: req.files.carBills[0].path,
      images: {
        front: req.files.front[0].path,
        back: req.files.back[0].path,
        top: req.files.top[0].path,
        leftSide: req.files.leftSide[0].path,
        rightSide: req.files.rightSide[0].path
      }
    });
    
    res.status(201).json(car);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/cars/:id
// @desc    Update car listing
// @access  Private (Owner only)
router.put('/:id', protect, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    // Check ownership
    if (car.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this car' });
    }
    
    const updatedCar = await Car.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    
    res.json(updatedCar);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/cars/:id
// @desc    Delete car listing
// @access  Private (Owner only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    if (car.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this car' });
    }
    
    await car.deleteOne();
    res.json({ message: 'Car removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/cars/owner/my-listings
// @desc    Get car owner's listings
// @access  Private
router.get('/owner/my-listings', protect, async (req, res) => {
  try {
    const cars = await Car.find({ owner: req.user._id });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;