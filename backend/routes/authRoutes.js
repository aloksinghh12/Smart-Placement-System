const express=require("express")

const router=express.Router()

const{

register,
login,
me,
logout,
forgotPassword,
refresh

}=require("../controllers/authController")

const auth=require("../middleware/authMiddleware")
const { authLimiter } = require('../middleware/rateLimitMiddleware')

router.post("/register",authLimiter,register)

router.post("/login",authLimiter,login)

router.post("/logout",auth,logout)

router.post("/forgot-password",authLimiter,forgotPassword)

router.post("/refresh",refresh)

router.get("/me",auth,me)

module.exports=router