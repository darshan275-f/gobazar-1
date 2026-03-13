import { Router } from 'express';
import paymentController from '@/controllers/paymentController';
import { authenticateToken } from '@/middleware/auth';

const router = Router();

// User routes (require authentication)
router.post('/initiate', authenticateToken, paymentController.initiatePayment);
router.get('/status/:transactionId', authenticateToken, paymentController.getPaymentStatus);

// PayU callback routes (no auth required)
// Separate endpoints for success and failure, both processed by the same handler
router.post('/callback/success', paymentController.handleCallback);
router.post('/callback/failure', paymentController.handleCallback);
router.post('/webhook', paymentController.handleWebhook);

export default router;