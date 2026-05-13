const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { auth, isUser } = require('../middlewares/Auth');

// Create Razorpay order
router.post('/create-razorpay-order', auth, isUser, transactionController.createRazorpayOrder);

// Verify Razorpay payment
router.post('/verify-razorpay-payment', auth, isUser, transactionController.verifyRazorpayPayment);

// Get user transactions
router.get('/user-transactions', auth, isUser, transactionController.getUserTransactions);

// Process refund
router.post('/refund', auth, isUser, transactionController.processRefund);

// Get transaction analytics
router.get('/analytics', auth, transactionController.getTransactionAnalytics);

module.exports = router;