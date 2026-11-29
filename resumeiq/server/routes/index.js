const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const requireAuth = require('../middleware/auth');
const upload = require('../middleware/upload');
const auth = require('../controllers/auth');
const resume = require('../controllers/resume');
const analysis = require('../controllers/analysis');
const profile = require('../controllers/profile');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Please wait a few minutes and try again.' } });
const analyzeLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'Analysis limit reached for this hour. Please try again later.' } });

router.post('/auth/register', authLimiter, auth.register);
router.post('/auth/login', authLimiter, auth.login);
router.get('/auth/me', requireAuth, auth.me);

router.get('/resumes', requireAuth, resume.list);
router.post('/resumes/upload', requireAuth, upload, resume.upload);
router.delete('/resumes/:id', requireAuth, resume.remove);

router.post('/analysis/analyze', requireAuth, analyzeLimiter, analysis.analyze);
router.get('/analysis/history', requireAuth, analysis.history);
router.get('/analysis/:id/pdf', requireAuth, analysis.pdf);
router.get('/analysis/:id', requireAuth, analysis.get);
router.delete('/analysis/:id', requireAuth, analysis.remove);

router.get('/profile', requireAuth, profile.get);
router.put('/profile', requireAuth, profile.update);

module.exports = router;
