const mongoose = require('mongoose');

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
    },
    ageCategory: {
      type: String,
      required: [true, 'Please select your age category'],
    },
    gender: {
      type: String,
      required: [true, 'Please select your gender'],
      enum: ['Male', 'Female'],
    },
    height: { 
      type: Number, 
      required: [true, 'Please add your height'] 
    },
    weight: { 
      type: Number, 
      required: [true, 'Please add your weight'] 
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);