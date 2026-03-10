import { Router } from 'express';
import couponController from '@/controllers/couponController';

const router = Router();

// Public coupons (no auth) - for showing in cart, etc.
router.get('/', couponController.getActiveCoupons);

export default router;

