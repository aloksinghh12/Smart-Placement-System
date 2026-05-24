const express = require("express")

const router = express.Router()

const auth = require("../middleware/authMiddleware")
const imageUpload = require("../middleware/imageUploadMiddleware")
const { getProfile, updateProfile } = require("../controllers/userController")
const { uploadProfileImage } = require("../controllers/studentController")

router.get("/profile", auth, getProfile)
router.put("/profile", auth, updateProfile)
router.post("/profile-image", auth, imageUpload.single("profileImage"), uploadProfileImage)

module.exports = router
