const express = require('express')

const router = express.Router()
const auth = require('../middleware/authMiddleware')
const role = require('../middleware/roleMiddleware')
const { createFeedback, getFeedback, submitInterviewFeedback, getFeedbackAnalytics } = require('../controllers/feedbackController')

router.get('/', getFeedback)
router.post('/', auth, createFeedback)
router.post('/interview', auth, role('student'), submitInterviewFeedback)
router.get('/analytics', auth, role('admin'), getFeedbackAnalytics)

module.exports = router
