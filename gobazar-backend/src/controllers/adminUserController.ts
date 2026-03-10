import { Request, Response } from 'express';
import prisma from '@/config/database';
import { ApiResponse } from '@/types';

const adminUserController = {
  /**
   * Get all users for admin panel
   * @route GET /api/admin/users
   */
  async getAllUsers(req: Request, res: Response<ApiResponse>) {
    try {
      const users = await prisma.user.findMany({
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          isActive: true,
        },
      });

      return res.json({
        success: true,
        data: users,
      });
    } catch (error) {
      console.error('💥 [AdminUserController] Error fetching users:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch users',
      });
    }
  },
};

export default adminUserController;

