const User = require('../models/userModel');
const lessons = require('../lessons');
const { challenges, pointsFor } = require('../challenges');

async function completeLesson(req, res) {
    const { lessonId, challengeId } = req.body || {};
    if (!lessons.has(lessonId)) {
        return res.status(400).json({ message: 'Lección inválida.' });
    }
    if (challengeId !== undefined) {
        const challenge = challenges.find(item => item.id === challengeId);
        if (lessonId !== 'practice' || !challenge) {
            return res.status(400).json({ message: 'Reto inválido.' });
        }
        const user = await User.findById(req.session.user._id).select('completedLessons');
        if (!user) {
            return res.status(404).json({ message: 'Usuario no encontrado.' });
        }
        const completedLessons = user.completedLessons || [];
        if (pointsFor(completedLessons) < challenge.points) {
            return res.status(403).json({ message: 'Aún no has desbloqueado este reto.' });
        }
        const result = await User.updateOne(
            { _id: user._id, completedLessons },
            { $addToSet: { completedChallenges: challenge.id } }
        );
        if (!result.matchedCount) {
            return res.status(409).json({ message: 'Tu progreso cambió. Intenta guardar el reto de nuevo.' });
        }
        return res.json({ message: 'Reto superado.' });
    }

    const result = await User.updateOne(
        { _id: req.session.user._id },
        { $addToSet: { completedLessons: lessonId } }
    );
    if (!result.matchedCount) {
        return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json({ message: 'Lección completada.' });
}

async function resetProgress(req, res) {
    const result = await User.updateOne(
        { _id: req.session.user._id },
        { $set: { completedLessons: [], completedChallenges: [] } }
    );
    if (!result.matchedCount) {
        return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json({ message: 'Progreso reiniciado.' });
}

async function deleteLesson(req, res) {
    const { lesson } = req.body || {};
    if (typeof lesson !== 'string' || !lesson || lesson.length > 128) {
        return res.status(400).json({ message: 'Lección inválida.' });
    }

    const result = await User.updateOne(
        { _id: req.session.user._id },
        { $pull: { completedLessons: lesson } }
    );
    if (!result.matchedCount) {
        return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json({ message: 'Lección eliminada.' });
}

module.exports = { completeLesson, resetProgress, deleteLesson };
