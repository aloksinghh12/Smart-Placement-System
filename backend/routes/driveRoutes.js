const express = require("express")

const router = express.Router()

const auth = require("../middleware/authMiddleware")
const role = require("../middleware/roleMiddleware")
const {
  createDrive,
  getDrives,
  updateDrive,
  deleteDrive,
  registerDrive
} = require("../controllers/driveController")

router.get("/", auth, getDrives)
router.post("/", auth, role("admin"), createDrive)
router.put("/:id", auth, role("admin"), updateDrive)
router.delete("/:id", auth, role("admin"), deleteDrive)
router.post("/:id/register", auth, role("student"), registerDrive)

module.exports = router
