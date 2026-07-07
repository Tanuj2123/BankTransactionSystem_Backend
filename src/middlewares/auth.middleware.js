const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");



async function verifyToken(req,res,next){
    const token = req.cookies.token || req.headers.authorization?.spilt(" ")[1]

    if(!token){
        return res.status(401).json({
            message:"Unauthorized access"
        });
    }

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        req.user = await userModel.findById(decoded.userId);
        return next();
    }catch(error){
        return res.status(401).json({
            message:"Unauthorized access"
        });
    }
}

module.exports = {verifyToken};