const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('../config/passport');
const { body, validationResult } = require('express-validator');
const db = require('../db/queries');

router.get('/sign-up', (req, res) => {
  res.render('sign-up', { errors: [], formData: {} });
});

router.post('/sign-up', [
  body('first_name').trim().notEmpty().withMessage('First name is required'),
  body('last_name').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('A valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('sign-up', { errors: errors.array(), formData: req.body });
  }
  try {
    const hashed = await bcrypt.hash(req.body.password, 10);
    await db.createUser({
      first_name: req.body.first_name,
      last_name:  req.body.last_name,
      email:      req.body.email,
      password:   hashed,
    });
    res.redirect('/login');
  } catch {
    res.render('sign-up', {
      errors: [{ msg: 'That email is already registered' }],
      formData: req.body,
    });
  }
});

router.get('/login', (req, res) => {
  res.render('login', { error: req.session.messages?.[0] || null });
});

router.post('/login', passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/login',
  failureMessage: true,
}));

router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
});

module.exports = router;
