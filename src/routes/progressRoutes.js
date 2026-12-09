const express = require('express');
const progressController = require('../controllers/progressController');

const router = express.Router();

function requireSession(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Inicia sesión para modificar tu progreso.' });
    }
    next();
}

router.post('/progress/complete', requireSession, progressController.completeLesson);
router.post('/progress/reset', requireSession, progressController.resetProgress);
router.post('/deleteLesson', requireSession, progressController.deleteLesson);

module.exports = router;
