const User = require('../models/User')


const protect = async(req, res, next)=> {
    try {
        if(!req.session || !req.session.userId){
            return res.status(401).json({message: "Not authorized, please login"})
        }
        const user = await User.findById(req.session.userId).select('-password')
        if(!user){
            req.session.destroy(() => {});
            return res.status(401).json({message: 'Session invalid, please login again'})
        }
        req.user = user
        next()
    } catch (error) {
        return res.status(401).json({message: "Not authorized"})
    }
}


const adminOnly = async(req, res, next)=>{
    console.log(req.user)
    if(req.user || req.user.role === "admin"){
      return  next()
    }
    return res.status(403).json({ message: 'Admin access only' });
}


module.exports = {protect, adminOnly}