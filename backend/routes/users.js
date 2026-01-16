const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const multer = require('multer');

const upload = multer({ dest: 'uploads/documents/' });

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (user) {
      user.name = name || user.name;
      user.phone = phone || user.phone;
      user.address = address || user.address;
      
      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        address: updatedUser.address,
        isVerified: updatedUser.isVerified
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/users/verify-documents
// @desc    Upload verification documents
// @access  Private
router.put('/verify-documents', protect, upload.fields([
  { name: 'drivingLicense', maxCount: 1 },
  { name: 'aadhaar', maxCount: 1 }
]), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (req.files.drivingLicense) {
      user.drivingLicense = req.files.drivingLicense[0].path;
    }
    
    if (req.files.aadhaar) {
      user.aadhaar = req.files.aadhaar[0].path;
    }
    
    // Auto-verify if both documents are uploaded
    if (user.drivingLicense && user.aadhaar) {
      user.isVerified = true;
    }
    
    await user.save();
    
    res.json({
      message: 'Documents uploaded successfully',
      isVerified: user.isVerified,
      drivingLicense: user.drivingLicense,
      aadhaar: user.aadhaar
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID (for viewing owner details)
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -aadhaar -drivingLicense');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      isVerified: user.isVerified
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/users/change-role
// @desc    Change user role (owner/renter/both)
// @access  Private
router.put('/change-role', protect, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['owner', 'renter', 'both'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.role = role;
    await user.save();
    
    res.json({
      message: 'Role updated successfully',
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user has active rentals or listings
    const Car = require('../models/Car');
    const Rental = require('../models/Rental');
    
    const activeCars = await Car.countDocuments({ owner: user._id });
    const activeRentals = await Rental.countDocuments({
      $or: [{ owner: user._id }, { renter: user._id }],
      status: { $in: ['pending', 'approved'] }
    });
    
    if (activeCars > 0 || activeRentals > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete account with active listings or rentals' 
      });
    }
    
    await user.deleteOne();
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;