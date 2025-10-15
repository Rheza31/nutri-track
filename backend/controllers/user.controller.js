const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');

// Fungsi untuk membuat Token (JWT)
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user
// @route   POST /api/users/register
const registerUser = async (req, res) => {
  const { name, email, password, ageCategory, gender, height, weight } = req.body;

  if (!name || !email || !password || !ageCategory || !gender || !height || !weight) {
    return res.status(400).json({ message: 'Please add all fields' });
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name, email, password: hashedPassword, ageCategory, gender, height, weight,
  });

  if (user) {
    res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      ageCategory: user.ageCategory,
      gender: user.gender,
      height: user.height,
      weight: user.weight,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
};

// @desc    Authenticate a user (login)
// @route   POST /api/users/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      ageCategory: user.ageCategory,
      gender: user.gender,
      height: user.height,
      weight: user.weight,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Invalid credentials' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateUserProfile = async (req, res) => {
  try {
    // 1. Dapatkan data yang ingin diubah dari body
    const { name, ageCategory, gender, height, weight } = req.body;

    // 2. Temukan pengguna berdasarkan ID dan langsung perbarui
    // Opsi { new: true } memastikan Mongoose mengembalikan dokumen yang sudah diperbarui
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id, 
      { name, ageCategory, gender, height, weight }, 
      { new: true, runValidators: true }
    ).select('-password'); // Jangan sertakan password dalam hasil

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 3. Kirim kembali data pengguna yang lengkap dan sudah diperbarui
    res.json({
      _id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      ageCategory: updatedUser.ageCategory,
      gender: updatedUser.gender,
      height: updatedUser.height,
      weight: updatedUser.weight,
      token: generateToken(updatedUser._id), // Kirim token baru
    });

  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Server error while updating profile." });
  }
};

module.exports = { registerUser, loginUser, updateUserProfile };