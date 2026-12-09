const lessons = require('./lessons');

const challenges = [
    {
        id: 'hasta-15',
        title: 'Sumas y restas hasta 15',
        description: 'Junta y separa grupos más grandes en la Mesa de fichas.',
        points: 2,
        min: 11,
        limit: 15
    },
    {
        id: 'hasta-20',
        title: 'Sumas y restas hasta 20',
        description: 'Practica con grupos de hasta veinte fichas.',
        points: 6,
        min: 16,
        limit: 20
    }
];

const lessonPoints = Object.fromEntries(Array.from(lessons, ([id, lesson]) => [id, lesson.points]));

function pointsFor(completedLessons) {
    return Array.from(new Set(completedLessons)).reduce((sum, id) => sum + (lessons.get(id)?.points || 0), 0);
}

module.exports = { challenges, lessonPoints, pointsFor };
