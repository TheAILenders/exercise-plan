import express from 'express';
import User from '../models/User.js';
import authMiddleware from '../middleware/auth.js';
import nodemailer from 'nodemailer';

const router = express.Router();

// Create email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// POST /api/payment/request - User submits Payoneer transaction ID
router.post('/request', authMiddleware, async (req, res) => {
  try {
    const { transactionId } = req.body;

    if (!transactionId || typeof transactionId !== 'string') {
      return res.status(400).json({ message: 'Transaction ID is required' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user payment status
    user.paymentStatus = 'pending';
    user.paymentReference = transactionId;
    await user.save();

    // Send confirmation email to user
    await transporter.sendMail({
      from: `"FitnessGPT" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: 'Payment Request Received',
      text: `Hi ${user.name},

We have received your payment request with Transaction ID: ${transactionId}.

Our team will verify your payment and activate your Pro account within 24 hours.

Thank you for choosing FitnessGPT!

Best regards,
FitnessGPT Team`
    });

    // Send notification email to admin
    const adminEmail = process.env.EMAIL_USER;
    await transporter.sendMail({
      from: `"FitnessGPT" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      subject: 'New Payment Pending - Manual Verification Required',
      text: `New payment pending verification:

User: ${user.name}
Email: ${user.email}
Transaction ID: ${transactionId}

Please verify and activate the user's Pro account.`
    });

    res.json({ message: 'Payment request submitted. You will be activated within 24 hours.' });
  } catch (error) {
    console.error('Payment request error:', error);
    res.status(500).json({ message: 'Failed to submit payment request' });
  }
});

// POST /api/payment/verify/:userId - Admin verifies and activates user
router.post('/verify/:userId', authMiddleware, async (req, res) => {
  try {
    // Check if requesting user is admin
    if (req.userId !== process.env.ADMIN_ID) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { userId } = req.params;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user to Pro status
    user.isPro = true;
    user.paymentStatus = 'verified';
    await user.save();

    // Send activation email to user
    await transporter.sendMail({
      from: `"FitnessGPT" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: 'Your Pro Account is Now Active!',
      text: `Hi ${user.name},

Great news! Your payment has been verified and your Pro account is now active.

Enjoy unlimited personalized plans and all Pro features!

Best regards,
FitnessGPT Team`
    });

    res.json({ message: 'User activated successfully' });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ message: 'Failed to verify payment' });
  }
});

// GET /api/payment/status - Get user's payment status
router.get('/status', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      isPro: user.isPro,
      paymentStatus: user.paymentStatus
    });
  } catch (error) {
    console.error('Payment status error:', error);
    res.status(500).json({ message: 'Failed to get payment status' });
  }
});

export default router;
