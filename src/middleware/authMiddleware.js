const lessons = require('../lessons');
const lessonPaths = new Map(Array.from(lessons.keys(), id => [id.toLowerCase(), '/' + id]));

const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    const destination = lessonPaths.get(res.locals.currentPath.slice(1));
    if (destination) req.session.lessonAfterLogin = destination;
    res.redirect('/login');
};

module.exports = isAuthenticated;
