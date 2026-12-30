const express = require('express')
const bcrypt = require('bcryptjs')
const {protect} = require('../middleware/auth')
const User = require('../models/User')


const router = express.Router()



router.post('/registration', async(req, res)=>{
    try {
        const {name, email, password} = req.body
        if(!name || !email || !password){
            return res.status(400).json({message: "Name, email, password are required"})
        }
        const exist = await User.findOne({email: email.toLowerCase()})
        if(exist){
            return res.status(400).json({message: "User already exists"})
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({name, email, password: hashedPassword, role:'user'})

        req.session.userId = user._id.toString()
        res.status(201).json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            hasVoted: user.hasVoted
        })
    } catch (error) {
        res.status(500).json({message: err.message})
    }
})



router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    req.session.userId = user._id.toString();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      hasVoted: user.hasVoted,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



router.post('/logout', (req, res) => {
  if (!req.session) return res.json({ message: 'Logged out' });
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed' });
    res.clearCookie('election.sid');
    res.json({ message: 'Logged out successfully' });
  });
});



// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  console.log(req.user)
  res.status(200).json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    hasVoted: req.user.hasVoted,
    votedFor: req.user.votedFor,
  });
});



module.exports = router