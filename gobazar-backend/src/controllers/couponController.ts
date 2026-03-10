import { Request, Response } from 'express';
import { ResponseUtil } from '@/utils/response';
import { asyncHandler } from '@/middleware/errorHandler';
import prisma from '@/config/database';

class CouponController {
  // Public endpoint: get all active & currently valid coupons
  getActiveCoupons = asyncHandler(async (_req: Request, res: Response) => {
    const now = new Date();

    const coupons = await prisma.coupon.findMany({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validTo: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
    });

    return ResponseUtil.success(res, coupons, 'Active coupons retrieved successfully');
  });
}

export default new CouponController();

