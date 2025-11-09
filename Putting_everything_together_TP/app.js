require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;

const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;

// connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/book_tracker';
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.warn('MongoDB connection warning:', err.message));

// middlewares
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({ secret: process.env.SESSION_SECRET || 'keyboard cat', resave: false, saveUninitialized: false }));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

// passport setup
passport.use(new LocalStrategy(async (username, password, done) => {
  try{
    const user = await User.findOne({ username });
    if(!user) return done(null, false, { message: 'Incorrect username.' });
    const isMatch = await user.comparePassword(password);
    if(!isMatch) return done(null, false, { message: 'Incorrect password.' });
    return done(null, user);
  }catch(err){
    return done(err);
  }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try{
    const user = await User.findById(id);
    done(null, user);
  }catch(err){
    done(err);
  }
});

// simple in-memory books for the TP (this resets on server restart)
let books = [
  {
    id: 'sample-1',
    title: 'Sample Book',
    author: 'Author Example',
    pages: 300,
    pagesRead: 120,
    status: 'Currently reading',
    format: 'Ebook',
    suggestedBy: 'Friend',
    price: 0,
    finished: false
  }
];

function ensureAuthenticated(req, res, next){
  if(req.isAuthenticated()) return next();
  res.redirect('/login');
}

// routes
app.get('/', (req, res) => {
  res.redirect('/books');
});

app.get('/register', (req, res) => {
  res.render('register', { messages: req.flash('error') });
});

app.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if(!username || !email || !password){
    req.flash('error', 'All fields are required');
    return res.redirect('/register');
  }
  try{
    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if(existing){
      req.flash('error', 'Username or email already taken');
      return res.redirect('/register');
    }
    const user = new User({ username, email, password });
    await user.save();
    // auto-login after registration
    req.login(user, (err) => {
      if(err) return res.redirect('/login');
      return res.redirect('/books');
    });
  }catch(err){
    console.error(err);
    req.flash('error', 'Registration failed');
    res.redirect('/register');
  }
});

app.get('/login', (req, res) => {
  res.render('login', { messages: req.flash('error') });
});

app.post('/login', passport.authenticate('local', {
  successRedirect: '/books',
  failureRedirect: '/login',
  failureFlash: true
}));

app.get('/logout', (req, res, next) => {
  req.logout(function(err){
    if(err) return next(err);
    res.redirect('/login');
  });
});

// books page (protected)
app.get('/books', ensureAuthenticated, (req, res) => {
  // compute percentage and totals
  const enriched = books.map(b => ({
    ...b,
    percentage: b.pages ? Math.round((b.pagesRead / b.pages) * 100) : 0
  }));
  const totalFinished = enriched.filter(b => b.pages > 0 && b.pagesRead >= b.pages).length;
  const totalPagesRead = enriched.reduce((s, b) => s + (Number(b.pagesRead) || 0), 0);
  res.render('books', { user: req.user, books: enriched, totalFinished, totalPagesRead });
});

// simple API to add a book (only for demonstration)
app.post('/books/add', ensureAuthenticated, (req, res) => {
  const { title, author, pages = 0, pagesRead = 0, status, format, price = 0, suggestedBy = '' } = req.body;
  const book = {
    id: Date.now().toString(36),
    title, author, pages: Number(pages), pagesRead: Number(pagesRead), status, format, price: Number(price), suggestedBy,
    finished: Number(pagesRead) >= Number(pages)
  };
  books.push(book);
  res.redirect('/books');
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
