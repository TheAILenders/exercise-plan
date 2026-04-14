import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  sets: {
    type: Number,
    required: true
  },
  reps: {
    type: String,
    required: true
  },
  restSeconds: {
    type: Number,
    required: true
  },
  instructions: {
    type: String,
    required: true
  }
}, { _id: false });

const daySchema = new mongoose.Schema({
  day: {
    type: Number,
    required: true,
    min: 1,
    max: 7
  },
  exercises: {
    type: [exerciseSchema],
    required: true
  },
  focus: {
    type: String,
    required: true
  },
  estimatedMinutes: {
    type: Number,
    required: true
  }
}, { _id: false });

const planSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  days: {
    type: [daySchema],
    required: true,
    validate: {
      validator: function(v) {
        return v.length === 7;
      },
      message: 'Plan must have exactly 7 days'
    }
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  weekNumber: {
    type: Number,
    default: 1
  }
});

const Plan = mongoose.model('Plan', planSchema);

export default Plan;
