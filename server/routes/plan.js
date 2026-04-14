import express from 'express';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import authMiddleware from '../middleware/auth.js';
import { generatePlan } from '../services/groq.js';
import { sendDayPlan } from '../services/mailer.js';

const router = express.Router();

// All routes protected
router.use(authMiddleware);

// POST /api/plan/generate
router.post('/generate', async (req, res) => {
  try {
    const { age, height, weight, goal, level } = req.body;

    // Validation
    if (!age || !height || !weight || !goal || !level) {
      return res.status(400).json({ message: 'All fields are required: age, height, weight, goal, level' });
    }

    const validGoals = ['weight_loss', 'muscle_gain', 'general_fitness', 'flexibility'];
    const validLevels = ['beginner', 'intermediate', 'advanced'];

    if (!validGoals.includes(goal)) {
      return res.status(400).json({ message: `Invalid goal. Must be one of: ${validGoals.join(', ')}` });
    }

    if (!validLevels.includes(level)) {
      return res.status(400).json({ message: `Invalid level. Must be one of: ${validLevels.join(', ')}` });
    }

    // Update user profile
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.age = age;
    user.height = height;
    user.weight = weight;
    user.goal = goal;
    user.level = level;
    user.planStartDate = new Date();
    await user.save();

    // Generate plan using Groq
    const planData = await generatePlan({ age, height, weight, goal, level });

    // Save plan to database
    const plan = new Plan({
      userId: user._id,
      days: planData,
      generatedAt: new Date(),
      weekNumber: 1
    });
    await plan.save();

    // Send Day 1 plan via email
    try {
      await sendDayPlan(user.email, user.name, planData[0], 1);
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError.message);
      // Don't fail the request if email fails
    }

    res.status(201).json({
      message: 'Plan generated successfully',
      plan
    });
  } catch (error) {
    console.error('Generate plan error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate plan' });
  }
});

// GET /api/plan/my-plan
router.get('/my-plan', async (req, res) => {
  try {
    const plan = await Plan.findOne({ userId: req.userId })
      .sort({ generatedAt: -1 });

    if (!plan) {
      return res.status(404).json({ message: 'No plan found. Generate a plan first.' });
    }

    res.json({ plan });
  } catch (error) {
    console.error('Get plan error:', error);
    res.status(500).json({ message: 'Server error fetching plan' });
  }
});

// GET /api/plan/progress
router.get('/progress', async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.planStartDate) {
      return res.status(404).json({ message: 'No plan started yet' });
    }

    const now = new Date();
    const daysSinceStart = Math.floor(
      (now - new Date(user.planStartDate)) / (1000 * 60 * 60 * 24)
    );

    // If 7+ days and not Pro, show upgrade message
    if (daysSinceStart >= 7 && !user.isPro) {
      return res.json({
        showUpgrade: true,
        message: 'Congratulations on completing your first week! Upgrade to Pro for unlimited weekly plans.'
      });
    }

    res.json({
      showUpgrade: false,
      daysCompleted: Math.min(daysSinceStart + 1, 7)
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error fetching progress' });
  }
});

export default router;
