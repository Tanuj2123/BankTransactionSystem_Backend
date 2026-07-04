const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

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

    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET);

    res.status(201).json({
        message:"User registered Succesffuly"
    });
}



module.exports = {registerUserController};