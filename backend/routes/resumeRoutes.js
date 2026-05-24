const express = require('express')

const router = express.Router()
const auth = require('../middleware/authMiddleware')
const upload = require('../middleware/uploadMiddleware')
const { uploadLimiter } = require('../middleware/rateLimitMiddleware')
const { uploadResume, parseResume } = require('../controllers/resumeController')

router.post('/upload', auth, uploadLimiter, upload.single('resume'), uploadResume)
router.get('/parse', auth, parseResume)

module.exports = router
