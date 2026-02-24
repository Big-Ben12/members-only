const express = require('express');
const router = express.Router();
const db = require('../db/queries');
const { isLoggedIn, isAdmin } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const messages = await db.getAllMessages();
    res.render('index', { messages });
  } catch (err) {
    console.error(err);
    res.status(500).send('Database error');
  }
});

router.get('/join', isLoggedIn, (req, res) => {
  res.render('join', { error: null });
});

router.post('/join', isLoggedIn, async (req, res) => {
  if (req.body.passcode === process.env.MEMBERSHIP_PASSCODE) {
    await db.setMembership(req.user.id);
    res.redirect('/');
  } else {
    res.render('join', { error: 'Incorrect passcode. Try again.' });
  }
});

router.get('/admin', isLoggedIn, (req, res) => {
  res.render('admin', { error: null });
});

router.post('/admin', isLoggedIn, async (req, res) => {
  if (req.body.passcode === process.env.ADMIN_PASSCODE) {
    await db.setAdmin(req.user.id);
    res.redirect('/');
  } else {
    res.render('admin', { error: 'Incorrect admin passcode.' });
  }
});

router.get('/new-message', isLoggedIn, (req, res) => {
  res.render('new-message', { errors: [] });
});

router.post('/new-message', isLoggedIn, async (req, res) => {
  const { title, text } = req.body;
  if (!title || !text) {
    return res.render('new-message', { errors: [{ msg: 'Title and message are both required' }] });
  }
  await db.createMessage({ title, text, author_id: req.user.id });
  res.redirect('/');
});

router.post('/messages/:id/delete', isAdmin, async (req, res) => {
  try {
    await db.deleteMessage(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting message');
  }
});

module.exports = router;
