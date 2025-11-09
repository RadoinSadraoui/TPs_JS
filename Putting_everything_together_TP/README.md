# Putting Everything Together - TP2

Express app with Passport.js authentication and Pug templates.

- Users are stored in MongoDB (configure `MONGO_URI` in `.env` or use default `mongodb://localhost:27017/book_tracker`).
- Books are stored in a local in-memory array (resets on server restart) as requested.

How to run (PowerShell on Windows):

```powershell
cd "c:\Users\info\OneDrive\Desktop\JS\TPs_JS\Putting_everything_together_TP"
npm install
# Optionally create a .env file with MONGO_URI and SESSION_SECRET
$env:MONGO_URI = 'mongodb://localhost:27017/book_tracker'
$env:SESSION_SECRET = 'your_secret'
npm start
```

Then open http://localhost:3000 in your browser.

Notes:
- This is a minimal demo for the TP. In production you'd use a persistent session store and better error handling.
- Passwords are hashed with bcrypt.
