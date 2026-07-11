const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const emailService = require("../services/email.service");
const tokenBlackListModel = require("../models/blackList.model")


/**
 * 
 * - user register controller
 * - POST /api/auth/register
*/
async function registerUserController(req,res){

    const {email,name,password} = req.body;

    const isExists = await userModel.findOne({
        email:email
    });

    if(isExists){
        return res.status(409).json({
            message:"Email Already Exists"
        });
    }

    const user = await userModel.create({
        email,name,password
    });

    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET,{ expiresIn:"3d"});

    res.cookie("token",token);

    res.status(201).json({
        message:"User registered Succesffuly",
        user:{
            _id:user._id,
            email:user.email,
            name:user.name
        }
    });

    await emailService.sendRegistrationEmail(user.email,user.name);
}

/**
 * 
 * - user login controller
 * - POST /api/auth/login
 */
async function loginUserController(req,res){
    const {email,password} = req.body;

    const user = await userModel.findOne({email}).select("+password");

    if(!user){
        return res.status(401).json({
            message:"Invalid credentials"
        });
    }

    const isValidPassword = user.comparePassword(password);

    if(!isValidPassword){
        return res.status(401).json({
            message:"Invalid credentials"
        });
    }

    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"3d"});
    res.cookie("token",token);
    res.status(200).json({
        message:"User Logged in Successfully",
        user:{
            _id:user._id,
            name:user.name,
            email:user.email,
        }
    });

}

/**
 * - POST /api/auth/logout
 * - logout user
 */

async function logoutUserController(req,res){
    const token = req.cookies.token || req.headers.authorization?.spilt(" ")[1];

    if(!token){
        return res.status(200).json({
            message:"User logged out successfully"
        });
    }


    await tokenBlackListModel.create({
        token:token
    });

    res.clearCookie("token");

    res.status(200).json({
        message:"User logged out sucessfully"
    })

}



module.exports = {registerUserController,loginUserController,logoutUserController};