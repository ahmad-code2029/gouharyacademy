import { Router } from 'express';
import { requireStaffAuth, requireSuperAdmin } from '../middleware/staffAuth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { me } from '../controllers/authController.js';
import {
  listInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from '../controllers/inquiryController.js';
import {
  listAllPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
  listAllArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  listAllAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getAcademyAdmin,
  updateAcademy,
  teachersAdmin,
  achievementsAdmin,
} from '../controllers/adminContentController.js';
import { listManagers, createManager, updateManager, deleteManager } from '../controllers/managerController.js';
import { listMessages, createMessage, deleteMessage } from '../controllers/messageController.js';
import { handleUpload, uploadMedia, listMedia, deleteMedia } from '../controllers/mediaController.js';

const router = Router();

/*
 * Everything below needs a signed-in staff member:
 *   Super Admin (x-admin-key header) or an active Manager (Bearer token).
 */
router.use(requireStaffAuth);

router.get('/me', me);
router.get('/verify', me); // kept for older frontends

// Inquiries
router.get('/inquiries', asyncHandler(listInquiries));
router.patch('/inquiries/:id', asyncHandler(updateInquiryStatus));
router.delete('/inquiries/:id', asyncHandler(deleteInquiry));

// Courses & schedules
router.get('/programs', asyncHandler(listAllPrograms));
router.post('/programs', asyncHandler(createProgram));
router.patch('/programs/:id', asyncHandler(updateProgram));
router.delete('/programs/:id', asyncHandler(deleteProgram));

// Articles
router.get('/articles', asyncHandler(listAllArticles));
router.post('/articles', asyncHandler(createArticle));
router.patch('/articles/:id', asyncHandler(updateArticle));
router.delete('/articles/:id', asyncHandler(deleteArticle));

// Teachers
router.get('/teachers', asyncHandler(teachersAdmin.list));
router.post('/teachers', asyncHandler(teachersAdmin.create));
router.patch('/teachers/:id', asyncHandler(teachersAdmin.update));
router.delete('/teachers/:id', asyncHandler(teachersAdmin.remove));

// Achievements
router.get('/achievements', asyncHandler(achievementsAdmin.list));
router.post('/achievements', asyncHandler(achievementsAdmin.create));
router.patch('/achievements/:id', asyncHandler(achievementsAdmin.update));
router.delete('/achievements/:id', asyncHandler(achievementsAdmin.remove));

// Announcements
router.get('/announcements', asyncHandler(listAllAnnouncements));
router.post('/announcements', asyncHandler(createAnnouncement));
router.patch('/announcements/:id', asyncHandler(updateAnnouncement));
router.delete('/announcements/:id', asyncHandler(deleteAnnouncement));

// Academy info
router.get('/academy', asyncHandler(getAcademyAdmin));
router.patch('/academy', asyncHandler(updateAcademy));

// Messages to students
router.get('/messages', asyncHandler(listMessages));
router.post('/messages', asyncHandler(createMessage));
router.delete('/messages/:id', asyncHandler(deleteMessage));

// Picture uploads (stored in the database, served at /api/media/:id)
router.get('/media', asyncHandler(listMedia));
router.post('/media', handleUpload, asyncHandler(uploadMedia));
router.delete('/media/:id', asyncHandler(deleteMedia));

// Managers — Super Admin only (max 4)
router.get('/managers', requireSuperAdmin, asyncHandler(listManagers));
router.post('/managers', requireSuperAdmin, asyncHandler(createManager));
router.patch('/managers/:id', requireSuperAdmin, asyncHandler(updateManager));
router.delete('/managers/:id', requireSuperAdmin, asyncHandler(deleteManager));

export default router;
