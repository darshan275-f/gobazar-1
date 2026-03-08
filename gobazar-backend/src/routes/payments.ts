import { Router } from 'express';
import paymentController from '@/controllers/paymentController';
import { authenticateToken } from '@/middleware/auth';

const router = Router();

// User routes (require authentication)
router.post('/initiate', authenticateToken, paymentController.initiatePayment);
router.get('/status/:transactionId', authenticateToken, paymentController.getPaymentStatus);

// PayU callback routes (no auth required)
// Support both POST and GET because some PayU flows use GET with query params
router.post('/callback', paymentController.handleCallback);
router.get('/callback', paymentController.handleCallback);
// router.post('/webhook', paymentController.handleWebhook);

export default router;
