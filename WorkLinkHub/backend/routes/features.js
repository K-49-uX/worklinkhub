const router = require('express').Router();
const c = require('../controllers/features');
const { authenticate, authorizeRoles, optionalAuthenticate } = require('../middleware/auth');
const checkSubscription = require('../middleware/subscription');
const validate = require('../middleware/validate');
const { body, param } = require('express-validator');
const resident = [authenticate, authorizeRoles('resident')];
const organization = [authenticate, authorizeRoles('organization')];
const admin = [authenticate, authorizeRoles('superadmin')];
const opportunityRules = [body('title').trim().notEmpty().withMessage('Title is required'), body('category').isIn(['job', 'training', 'volunteer']).withMessage('Invalid category'), body('description').trim().notEmpty().withMessage('Description is required'), body('howToApply').trim().notEmpty().withMessage('How to apply is required'), body('requirements').optional().isArray().withMessage('Requirements must be a list'), body('deadline').optional({ checkFalsy: true }).isISO8601().withMessage('Deadline must be a valid date'), validate];
const updateOpportunityRules = [body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'), body('category').optional().isIn(['job', 'training', 'volunteer']).withMessage('Invalid category'), body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'), body('howToApply').optional().trim().notEmpty().withMessage('How to apply cannot be empty'), body('requirements').optional().isArray().withMessage('Requirements must be a list'), body('deadline').optional({ checkFalsy: true }).isISO8601().withMessage('Deadline must be a valid date'), validate];

router.get('/plans', c.plans);
router.get('/public/summary', c.publicSummary);
router.get('/public/organizations', optionalAuthenticate, c.publicOrganizations);
router.post('/support/messages', [body('name').trim().notEmpty().isLength({ max: 120 }), body('contact').trim().notEmpty().isLength({ max: 160 }), body('message').trim().notEmpty().isLength({ max: 3000 }), validate], c.createSupportMessage);
router.get('/announcements', authenticate, c.announcements);
router.get('/organization/payment-instructions', ...organization, c.paymentInstructions);
router.get('/admin/payment-instructions', ...admin, c.paymentInstructions);
router.put('/admin/payment-instructions', ...admin, [body('method').trim().notEmpty().isLength({ max: 120 }), body('number').trim().notEmpty().isLength({ max: 120 }), validate], c.updatePaymentInstructions);
router.get('/organizations/:id', optionalAuthenticate, c.publicOrg);

router.get('/opportunities/following', ...resident, c.followingOpportunities);
router.get('/opportunities', authenticate, c.listOpportunities);
router.get('/opportunities/:id', authenticate, c.opportunityDetail);
router.post('/opportunities/:id/report', ...resident, [param('id').isMongoId(), body('reason').isIn(['asked-for-money', 'false-information', 'offensive-content', 'other']), body('details').optional().isLength({ max: 1000 }), validate], c.reportOpportunity);
router.post('/opportunities', ...organization, checkSubscription, opportunityRules, c.createOpportunity);
router.put('/opportunities/:id', ...organization, updateOpportunityRules, c.updateOpportunity);
router.delete('/opportunities/:id', ...organization, c.deleteOpportunity);
router.patch('/opportunities/:id/status', ...organization, [body('status').isIn(['open', 'closed']).withMessage('Status must be open or closed'), validate], c.setOpportunityStatus);

router.get('/organization/me', ...organization, c.orgMe);
router.get('/organization/preview', ...organization, c.organizationPreview);
router.put('/organization/me', ...organization, [
  body('contactEmail').optional({ checkFalsy: true }).isEmail().withMessage('Contact email must be valid'),
  body('website').optional({ checkFalsy: true }).isURL({ require_protocol: true, protocols: ['http', 'https'] }).withMessage('Website must be a valid http or https URL'),
  body('linkedin').optional({ checkFalsy: true }).isURL({ require_protocol: true, protocols: ['http', 'https'] }).withMessage('LinkedIn must be a valid http or https URL').bail().custom(value => /(^|\.)linkedin\.com$/i.test(new URL(value).hostname)).withMessage('LinkedIn link must use linkedin.com'),
  body('emergencyContact').optional({ checkFalsy: true }).isLength({ max: 180 }).withMessage('Emergency contact must be 180 characters or fewer'),
  validate
], c.updateOrgMe);
router.get('/organization/stats', ...organization, c.orgStats);
router.get('/organization/followers/count', ...organization, c.followersCount);
router.get('/organization/opportunities', ...organization, c.orgOpportunities);
router.get('/organization/opportunities/:id/interested', ...organization, c.interestedResidents);
router.post('/organization/payments', ...organization, [body('planId').isMongoId().withMessage('Valid planId required'), body('reference').trim().notEmpty().withMessage('Payment reference required'), validate], c.requestPayment);
router.get('/organization/payments', ...organization, c.orgPayments);

router.get('/resident/profile', ...resident, c.profile);
router.put('/resident/profile', ...resident, [body('skills').optional().isArray(), body('languages').optional().isArray(), validate], c.updateProfile);
router.get('/follows', ...resident, c.follows);
router.post('/follows/:orgId', ...resident, c.follow);
router.delete('/follows/:orgId', ...resident, c.unfollow);
router.get('/notifications/unread-count', ...resident, c.unreadCount);
router.get('/notifications', ...resident, c.notifications);
router.patch('/notifications/read-all', ...resident, c.readAllNotifications);
router.patch('/notifications/:id/read', ...resident, c.readNotification);
router.post('/interests/:oppId', ...resident, c.addInterest);
router.delete('/interests/:oppId', ...resident, c.removeInterest);
router.get('/interests', ...resident, c.myInterests);
router.post('/bookmarks/:oppId', ...resident, c.addBookmark);
router.delete('/bookmarks/:oppId', ...resident, c.removeBookmark);
router.get('/bookmarks', ...resident, c.myBookmarks);
router.delete('/resident/account', ...resident, c.deleteResidentAccount);

router.get('/admin/stats', ...admin, c.adminStats);
router.post('/admin/announcements', ...admin, [body('audience').isIn(['resident', 'organization', 'everyone']), body('title').trim().notEmpty().isLength({ max: 160 }), body('message').trim().notEmpty().isLength({ max: 3000 }), validate], c.createAnnouncement);
router.get('/admin/reports', ...admin, c.adminReports);
router.patch('/admin/reports/:id', ...admin, [param('id').isMongoId(), body('action').isIn(['remove', 'suspend', 'dismiss']), validate], c.resolveReport);
router.get('/admin/organizations', ...admin, c.adminOrganizations);
router.patch('/admin/organizations/:id/status', ...admin, [body('status').isIn(['active', 'suspended', 'rejected']).withMessage('Invalid organization status'), validate], c.adminOrgStatus);
router.patch('/admin/organizations/:id/subscription', ...admin, [body('planId').isMongoId().withMessage('Valid planId required'), body('extraDays').optional().isInt({ min: 0 }).withMessage('extraDays must be a non-negative integer'), validate], c.adminSubscription);
router.get('/admin/payments', ...admin, c.adminPayments);
router.patch('/admin/payments/:id/confirm', ...admin, c.confirmPayment);
router.patch('/admin/payments/:id/reject', ...admin, c.rejectPayment);
router.get('/admin/users', ...admin, c.adminUsers);
router.patch('/admin/users/:id/status', ...admin, [body('status').isIn(['active', 'suspended']).withMessage('Invalid user status'), validate], c.adminUserStatus);
router.delete('/admin/users/:id', ...admin, c.deleteUser);
router.get('/admin/opportunities', ...admin, c.adminOpportunities);
router.patch('/admin/opportunities/:id/remove', ...admin, c.removeOpportunity);

module.exports = router;
