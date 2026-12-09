const bcrypt = require('bcrypt');
const User = require('../models/userModel');

function renderRegister(req, res) {
    if (req.session.user) return res.redirect('/loggedHome');
    res.render('register', { error: null });
}

async function register(req, res) {
    if (req.session.user) return res.redirect('/loggedHome');

    const { username, email, password } = req.body || {};
    if (typeof username !== 'string' || !username.trim() || username.length > 80 ||
        typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
        return res.status(400).render('register', { error: 'Revisa el nombre, el correo y la contraseña.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        await User.create({ username: username.trim(), email: email.trim(), password: hashedPassword });
    } catch (error) {
        if (error.code !== 11000) throw error;
        return res.status(409).render('register', { error: 'El correo o el nombre de usuario ya está registrado.' });
    }
    res.redirect('/login');
}

function renderLogin(req, res) {
    if (req.session.user) return res.redirect('/loggedHome');
    res.render('login', { error: null });
}

async function login(req, res, next) {
    if (req.session.user) return res.redirect('/loggedHome');

    const { email, password } = req.body || {};
    const error = 'Correo o contraseña incorrectos.';
    if (typeof email !== 'string' || !email.trim() || email.length > 254 ||
        typeof password !== 'string' || !password) {
        return res.status(400).render('login', { error });
    }

    const user = await User.findOne({ email: email.trim() }).select('+password');
    if (!user || !await bcrypt.compare(password, user.password)) {
        return res.status(401).render('login', { error });
    }

    const destination = req.session.lessonAfterLogin || '/loggedHome';
    req.session.regenerate(error => {
        if (error) return next(error);
        req.session.user = { _id: user.id, username: user.username };
        req.session.save(error => {
            if (error) return next(error);
            res.redirect(destination);
        });
    });
}

function logout(req, res, next) {
    req.session.destroy(error => {
        if (error) return next(error);
        res.clearCookie('connect.sid').redirect('/login');
    });
}

module.exports = { renderRegister, register, renderLogin, login, logout };
