import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  age: {
    type: Number,
    min: 1,
    max: 120
  },
  height: {
    type: Number,
    min: 50,
    max: 250
  },
  weight: {
    type: Number,
    min: 20,
    max: 300
  },
  goal: {
    type: String,
    enum: ['weight_loss', 'muscle_gain', 'general_fitness', 'flexibility']
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced']
  },
  isPro: {
    type: Boolean,
    default: false
  },
  planStartDate: {
    type: Date
  },
  paymentStatus: {
    type: String,
    enum: ['none', 'pending', 'verified'],
    default: 'none'
  },
  paymentReference: {
    type: String,
    default: ''
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationOTP: {
    type: String,
    default: null
  },
  emailVerificationOTPExpires: {
    type: Date,
    default: null
  },
  resetPasswordOTP: {
    type: String,
    default: null
  },
  resetPasswordOTPExpires: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
