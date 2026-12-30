const express = require('express')
require('dotenv').config()
const cors = require('cors')
const session = require('express-session');
const {MongoStore} = require('connect-mongo');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');


const connectDB = require('./config/db')
const User = require('./models/User');
const Settings = require('./models/Settings');

const authRoutes = require('./routes/auth');
const partyRoutes = require('./routes/parties');
const candidateRoutes = require('./routes/candidates');
const voteRoutes = require('./routes/votes');
const commentRoutes = require('./routes/comments');
const adminRoutes = require('./routes/admin');



const app = express()

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    name: 'election.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: 'sessions',
      ttl: 7 * 24 * 60 * 60,
    }),
    cookie: {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure : process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);



app.use('/api/auth', authRoutes);
app.use('/api/parties', partyRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/admin', adminRoutes);



app.get('/', (req, res) => res.json({ message: 'Election Portal API running' }));


// Seed default admin + settings
const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!adminExists) {
      const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
      await User.create({
        name: 'Admin',
        email: process.env.ADMIN_EMAIL,
        password: hashed,
        role: 'admin',
      });
      console.log('✅ Default admin created:', process.env.ADMIN_EMAIL);
    }
    const settingsExists = await Settings.findOne();
    if (!settingsExists) {
      await Settings.create({ votingOpen: true });
      console.log('✅ Default settings created (votingOpen=true)');
    }
  } catch (err) {
    console.error('Seed error:', err.message);
  }
};

const start = async () => {
  await connectDB();
  await seedAdmin();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));
};

start();