const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const multer = require('multer');

const upload = multer({ dest: 'uploads/documents/' });

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d'
  });
};

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, address, termsAccepted } = req.body;
    
    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    if (!termsAccepted) {
      return res.status(400).json({ message: 'You must accept terms and conditions' });
    }
    
    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      address,
      termsAccepted
    });
    
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    
    if (user && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/upload-documents
// @desc    Upload verification documents
// @access  Private
router.post('/upload-documents', 
  upload.fields([
    { name: 'drivingLicense', maxCount: 1 },
    { name: 'aadhaar', maxCount: 1 }
  ]), 
  async (req, res) => {
    try {
      const userId = req.body.userId;
      
      const updateData = {};
      if (req.files.drivingLicense) {
        updateData.drivingLicense = req.files.drivingLicense[0].path;
      }
      if (req.files.aadhaar) {
        updateData.aadhaar = req.files.aadhaar[0].path;
      }
      
      const user = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true }
      ).select('-password');
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
});

module.exports = router;