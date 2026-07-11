const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlackListModel = require("../models/blackList.model");


async function verifyToken(req,res,next){
    const token = req.cookies.token || req.headers.authorization?.spilt(" ")[1]

    if(!token){
        return res.status(401).json({
            message:"Unauthorized access"
        });
    }

    const isBlackListed = await tokenBlackListModel.findOne({token:token});

    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthorized"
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

async function checkSystemUser(req,res,next){
    const token = req.cookies.token || req.headers.authorization?.spilt(" ")[1];

    if(!token){
        return res.status(401).json({
            message:"Unauthorized"
        });
    }

    const isBlackListed = await tokenBlackListModel.findOne({token:token});

    if(isBlackListed){
        return res.status(401).json({
            message:"Unauthorized"
        });
    }

    try {
        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        const user = await userModel.findOne({_id:decoded.userId}).select("+systemUser");
        console.log(user.systemUser);
        if(user.systemUser !== true){
            return res.status(403).json({
                message:"You dont have access"
            });
        }

        req.user = user;

        next();
    } catch (error) {
        return res.status(401).json({
            message:"Unauthorized"
        });
    }
}

module.exports = {verifyToken,checkSystemUser};