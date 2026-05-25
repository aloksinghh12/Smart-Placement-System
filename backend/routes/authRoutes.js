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
const authAttemptLimiter = require('../middleware/authAttemptMiddleware')

router.post("/register",register)

router.post("/login",authAttemptLimiter,login)

router.post("/logout",auth,logout)

router.post("/forgot-password",forgotPassword)

router.post("/refresh",refresh)

router.get("/me",auth,me)

module.exports=router