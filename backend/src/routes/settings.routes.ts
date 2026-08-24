import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import { validateChangePassword, validateUpdateSettings } from '../middleware/settings.validator.js';

const router = Router();

// All settings routes are Admin only
router.use(authenticateToken);
router.use(requireRole('admin'));

router.get('/system', SettingsController.getSystemSettings);
router.put('/system', validateUpdateSettings, SettingsController.updateSystemSettings);
router.get('/profile', SettingsController.getProfile);
router.put('/change-password', validateChangePassword, SettingsController.changePassword);

export default router;
