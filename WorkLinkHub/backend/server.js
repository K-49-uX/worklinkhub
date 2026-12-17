require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');
const User = require('./models/User');
const errorHandler = require('./middleware/error');

const app = express();
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        connectSrc: [
          "'self'",
          'http://localhost:5000',
          process.env.WEB_ORIGIN || 'http://localhost:5173',
        ].filter(Boolean),
      },
    },
  })
);
const origins = [process.env.WEB_ORIGIN, process.env.MOBILE_ORIGIN].filter(Boolean);
app.use(cors({ origin(origin, cb) { if (!origin || origins.includes(origin) || process.env.NODE_ENV !== 'production') return cb(null, true); cb(new Error('Origin not allowed by CORS')); } }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many requests. Please try again later.' } });
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/register-org', authLimiter);
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'WorkLinkHub API' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/features'));

// Serve built frontend (React Vite production build)
const distPath = path.resolve(__dirname, '../web/dist');
app.use(express.static(distPath));

// Catch-all: serve index.html for all non-API routes (client-side routing)
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'));
});

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

const port = process.env.PORT || 5000;

if (require.main === module) {
  connectDB().then(async () => {
    await ensureSuperAdmin();
    app.listen(port, () => console.log(`Server listening on port ${port}`));
  }).catch(err => { console.error(`Database connection failed: ${err.message}`); process.exit(1); });
}

async function ensureSuperAdmin() {
  const email = String(process.env.SUPERADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email || !password) {
    console.warn('SUPERADMIN_EMAIL/SUPERADMIN_PASSWORD not set — skipping super-admin creation.');
    return;
  }
  const existing = await User.findOne({ email }).select('+password');
  if (existing) {
    existing.name = existing.name || 'WorkLinkHub Super Admin';
    existing.password = password;
    existing.role = 'superadmin';
    existing.status = 'active';
    await existing.save();
    console.log(`Super-admin account ensured for ${email}.`);
  } else {
    await User.create({
      name: 'WorkLinkHub Super Admin',
      email,
      password,
      role: 'superadmin',
      status: 'active'
    });
    console.log(`Super-admin account created for ${email}.`);
  }
}

module.exports = app;
