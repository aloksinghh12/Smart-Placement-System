const express = require('express')

const router = express.Router()
const auth = require('../middleware/authMiddleware')
const { createFeedback, getFeedback } = require('../controllers/feedbackController')

router.get('/', getFeedback)
router.post('/', auth, createFeedback)

module.exports = router
