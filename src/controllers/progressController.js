const User = require('../models/userModel');
const lessons = require('../lessons');

async function completeLesson(req, res) {
    const { lessonId } = req.body || {};
    if (!lessons.has(lessonId)) {
        return res.status(400).json({ message: 'Lección inválida.' });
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
        { $set: { completedLessons: [] } }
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
