import { Router } from 'express';
import categoryController from '@/controllers/categoryController';
import { authenticateToken, requireAdmin } from '@/middleware/auth';

const router = Router();

// Public routes
router.get('/', categoryController.getCategories);
router.get('/subcategories', categoryController.getSubcategories);
router.get('/:id', categoryController.getCategoryById);
router.get('/slug/:slug', categoryController.getCategoryBySlug);
router.get('/subcategories/:id', categoryController.getSubcategoryById);
router.get('/subcategories/slug/:slug', categoryController.getSubcategoryBySlug);

// Admin routes (for future use)
router.post('/', authenticateToken, requireAdmin, categoryController.createCategory);
router.put('/:id', authenticateToken, requireAdmin, categoryController.updateCategory);
router.delete('/:id', authenticateToken, requireAdmin, categoryController.deleteCategory);
router.post('/subcategories', authenticateToken, requireAdmin, categoryController.createSubcategory);
router.put('/subcategories/:id', authenticateToken, requireAdmin, categoryController.updateSubcategory);
router.delete('/subcategories/:id', authenticateToken, requireAdmin, categoryController.deleteSubcategory);

export default router;
