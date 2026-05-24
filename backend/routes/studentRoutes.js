const express=require("express")

const router=express.Router()

const auth=require(
"../middleware/authMiddleware"
)

const { uploadLimiter } = require('../middleware/rateLimitMiddleware')

const upload=require(
"../middleware/uploadMiddleware"
)

const imageUpload=require(
"../middleware/imageUploadMiddleware"
)

const{

getProfile,
updateProfile,
uploadResume,
getDashboard,
getApplications,
uploadProfileImage

}=require(
"../controllers/studentController"
)

router.get(
"/profile",
auth,
getProfile
)

router.put(
"/profile",
auth,
updateProfile
)

router.post(
"/upload",
auth,
uploadLimiter,
upload.single("resume"),
uploadResume
)

router.post(
"/upload-profile-image",
auth,
uploadLimiter,
imageUpload.single("profileImage"),
uploadProfileImage
)

router.get(
"/dashboard",
auth,
getDashboard
)

router.get(
"/applications",
auth,
getApplications
)

module.exports=router