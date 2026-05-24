const fs = require("fs")
const path = require("path")
const crypto = require("crypto")
const multer = require("multer")

const uploadDir = path.join(__dirname, "..", "uploads")

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png'
    cb(null, `${crypto.randomUUID()}${ext}`)
  }
})

const fileFilter = (req, file, cb) => {
  const allowedMimes = ["image/jpeg", "image/png"]
  const allowedExts = [".jpg", ".jpeg", ".png"]
  const ext = path.extname(file.originalname || '').toLowerCase()
  if (!allowedMimes.includes(file.mimetype) || !allowedExts.includes(ext)) {
    return cb(new Error("Only JPG, JPEG, and PNG images are allowed"))
  }
  cb(null, true)
}

module.exports = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } })
