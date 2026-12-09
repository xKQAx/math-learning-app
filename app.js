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

async function start() {
    const { MONGODB_URI, SESSION_SECRET, PORT = '3000', TRUST_PROXY } = process.env;
    if (!MONGODB_URI || !SESSION_SECRET) {
        throw new Error('Configura MONGODB_URI y SESSION_SECRET antes de iniciar el servidor.');
    }

    const port = Number(PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('PORT debe ser un número de puerto válido.');
    }

    mongoose.set('sanitizeFilter', true);
    await mongoose.connect(MONGODB_URI);
    await User.init();

    const app = express();
    app.disable('x-powered-by');
    if (TRUST_PROXY) {
        app.set('trust proxy', TRUST_PROXY);
    }

    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'src', 'views'));

    app.use((req, res, next) => {
        res.set('X-Content-Type-Options', 'nosniff');
        res.set('X-Frame-Options', 'DENY');
        if (req.method === 'POST' && req.get('Sec-Fetch-Site') === 'cross-site') {
            return res.status(403).send('Solicitud de otro sitio rechazada.');
        }
        next();
    });
    for (const directory of ['css', 'js']) {
        app.use('/' + directory, express.static(path.join(__dirname, 'public', directory)));
    }
    app.get('/vendor/p5.min.js', (req, res) => res.sendFile(require.resolve('p5/lib/p5.min.js')));
    app.get('/vendor/gsap.min.js', (req, res) => res.sendFile(require.resolve('gsap/dist/gsap.min.js')));
    app.use(express.urlencoded({ extended: false, limit: '16kb' }));
    app.use(express.json({ limit: '16kb' }));
    app.use(session({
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
    }));
    app.use((req, res, next) => {
        res.locals.user = req.session.user || null;
        res.set('Cache-Control', 'no-store');
        next();
    });

    app.get(['/', '/index.html'], (req, res) => {
        if (req.session.user) {
            return res.redirect('/loggedHome');
        }
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    app.use(authRoutes);
    app.use(progressRoutes);

    for (const page of ['practice', 'numberFriends', 'subtraction', 'differences', 'games']) {
        app.get('/' + page, isAuthenticated, (req, res) => res.render(page));
    }

    app.get(['/progress', '/loggedHome'], isAuthenticated, async (req, res, next) => {
        const user = await User.findById(req.session.user._id).select('username completedLessons');
        if (!user) {
            return req.session.destroy(error => {
                if (error) return next(error);
                res.clearCookie('connect.sid').redirect('/login');
            });
        }
        const completedLessons = user.completedLessons || [];
        const points = completedLessons.reduce((sum, id) => sum + (lessons.get(id)?.points || 0), 0);
        const view = req.path.toLowerCase().startsWith('/progress') ? 'progress' : 'loggedHome';
        res.render(view, { user, completedLessons, lessons, points });
    });

    app.use((error, req, res, next) => {
        if (res.headersSent) return next(error);
        if (error.status === 400 || error.status === 413) {
            return res.status(error.status).send('Solicitud inválida o demasiado grande.');
        }
        console.error('Error al atender la solicitud:', error.name);
        res.status(500).send('Ocurrió un error. Inténtalo de nuevo.');
    });

    await new Promise((resolve, reject) => {
        const server = app.listen(port, resolve);
        server.once('error', reject);
    });
    console.log(`Servidor corriendo en http://localhost:${port}`);
}

start().catch(async error => {
    if (!process.env.MONGODB_URI || !process.env.SESSION_SECRET || error.message.startsWith('PORT')) {
        console.error(error.message);
    } else {
        console.error('No se pudo iniciar el servidor:', error.code || error.name);
    }
    process.exitCode = 1;
    await mongoose.disconnect();
});
