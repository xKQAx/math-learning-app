const express = require('express');
const path = require('path');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const mongoose = require('mongoose');
const authRoutes = require('./src/routes/authRoutes');
const progressRoutes = require('./src/routes/progressRoutes');
const User = require('./src/models/userModel');
const isAuthenticated = require('./src/middleware/authMiddleware');
const lessons = require('./src/lessons');
const { challenges, lessonPoints, pointsFor } = require('./src/challenges');

const { MONGODB_URI, SESSION_SECRET, TRUST_PROXY, VERCEL } = process.env;
const accountsEnabled = Boolean(MONGODB_URI && SESSION_SECRET);
const app = express();
app.disable('x-powered-by');
if (TRUST_PROXY || VERCEL) {
    app.set('trust proxy', TRUST_PROXY || 1);
}

app.set('view engine', 'ejs');
app.engine('ejs', require('ejs').renderFile);
app.set('views', path.join(__dirname, 'src', 'views'));
app.locals.accountsEnabled = accountsEnabled;
app.locals.challenges = challenges;
app.locals.lessonPoints = lessonPoints;

app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('X-Frame-Options', 'DENY');
    if (req.method === 'POST' && req.get('Sec-Fetch-Site') === 'cross-site') {
        return res.status(403).send('Solicitud de otro sitio rechazada.');
    }
    next();
});

app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));
app.use(express.json({ limit: '16kb' }));

if (accountsEnabled) {
    mongoose.set('sanitizeFilter', true);
    let sessionReady;

    async function createSessionMiddleware() {
        await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        await User.init();
        return session({
            secret: SESSION_SECRET,
            resave: false,
            saveUninitialized: false,
            store: MongoStore.create({ client: mongoose.connection.getClient() }),
            cookie: {
                httpOnly: true,
                sameSite: 'lax',
                secure: 'auto',
                maxAge: 24 * 60 * 60 * 1000
            }
        });
    }

    app.use(async (req, res, next) => {
        if (!sessionReady) {
            sessionReady = createSessionMiddleware().catch(error => {
                sessionReady = undefined;
                throw error;
            });
        }
        const middleware = await sessionReady;
        middleware(req, res, next);
    });
}

app.use((req, res, next) => {
    res.locals.user = req.session?.user || null;
    res.locals.currentPath = req.path.toLowerCase().replace(/\/$/, '') || '/';
    res.set('Cache-Control', 'no-store');
    next();
});

app.get(['/', '/index.html'], (req, res) => {
    if (res.locals.user) return res.redirect('/loggedHome');
    res.render('home', { lessons, completedLessons: [] });
});

if (accountsEnabled) {
    app.use(authRoutes);
    app.use(progressRoutes);
} else {
    app.get(['/login', '/register', '/loggedHome'], (req, res) => res.redirect('/games'));
    app.post(['/login', '/register', '/logout', '/progress/complete', '/progress/reset', '/deleteLesson'], (req, res) => {
        res.status(503).json({ message: 'Las cuentas están desactivadas. El progreso se guarda en este navegador.' });
    });
}

const requireAccount = accountsEnabled ? [isAuthenticated] : [];
for (const page of lessons.keys()) {
    if (page !== 'practice') app.get('/' + page, ...requireAccount, (req, res) => res.render(page));
}

const progressViews = accountsEnabled ? ['progress', 'loggedHome', 'games', 'practice'] : ['progress', 'games', 'practice'];
for (const view of progressViews) {
    app.get('/' + view, ...requireAccount, async (req, res, next) => {
        const completed = res.locals.user ?
            await User.findById(res.locals.user._id).select('username completedLessons completedChallenges') : null;
        if (res.locals.user && !completed) {
            return req.session.destroy(error => {
                if (error) return next(error);
                res.clearCookie('connect.sid').redirect('/login');
            });
        }
        const completedLessons = Array.from(new Set(completed?.completedLessons || [])).filter(id => lessons.has(id));
        const completedChallenges = completed?.completedChallenges || [];
        const points = pointsFor(completedLessons);
        res.render(view, { user: completed, completedLessons, completedChallenges, lessons, points });
    });
}

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status === 400 || error.status === 413) {
        return res.status(error.status).send('Solicitud inválida o demasiado grande.');
    }
    console.error('Error al atender la solicitud:', error.name);
    res.status(500).send('Ocurrió un error. Inténtalo de nuevo.');
});

module.exports = app;

if (require.main === module) {
    const port = Number(process.env.PORT || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('PORT debe ser un número de puerto válido.');
    }
    app.listen(port, () => console.log(`Servidor corriendo en http://localhost:${port}`));
}
