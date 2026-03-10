import { Response } from 'express';
import { ResponseUtil } from '@/utils/response';
import { asyncHandler } from '@/middleware/errorHandler';
import { AuthenticatedRequest } from '@/types';
import prisma from '@/config/database';

class AdminCouponController {
  // List coupons (simple, no pagination for now)
  getAllCoupons = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return ResponseUtil.success(res, coupons, 'Coupons retrieved successfully');
  });

  // Create coupon
  createCoupon = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderValue,
      maxDiscount,
      validFrom,
      validTo,
      isActive,
      usageLimit,
    } = req.body;

    const coupon = await prisma.coupon.create({
      data: {
        code,
        description,
        discountType,
        discountValue: parseFloat(discountValue),
        minOrderValue: parseFloat(minOrderValue),
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        validFrom: new Date(validFrom),
        validTo: new Date(validTo),
        isActive: typeof isActive === 'boolean' ? isActive : true,
        usageLimit: usageLimit ? parseInt(usageLimit, 10) : null,
      },
    });

    return ResponseUtil.success(res, coupon, 'Coupon created successfully', 201);
  });

  // Update coupon
  updateCoupon = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderValue,
      maxDiscount,
      validFrom,
      validTo,
      isActive,
      usageLimit,
    } = req.body;

    const data: any = {
      code,
      description,
      discountType,
    };

    if (discountValue !== undefined) data.discountValue = parseFloat(discountValue);
    if (minOrderValue !== undefined) data.minOrderValue = parseFloat(minOrderValue);
    if (maxDiscount !== undefined) data.maxDiscount = maxDiscount ? parseFloat(maxDiscount) : null;
    if (validFrom) data.validFrom = new Date(validFrom);
    if (validTo) data.validTo = new Date(validTo);
    if (typeof isActive === 'boolean') data.isActive = isActive;
    if (usageLimit !== undefined) data.usageLimit = usageLimit ? parseInt(usageLimit, 10) : null;

    const coupon = await prisma.coupon.update({
      where: { id },
      data,
    });

    return ResponseUtil.success(res, coupon, 'Coupon updated successfully');
  });

  // Delete coupon
  deleteCoupon = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;

    await prisma.coupon.delete({
      where: { id },
    });

    return ResponseUtil.success(res, null, 'Coupon deleted successfully');
  });
}

export default new AdminCouponController();

