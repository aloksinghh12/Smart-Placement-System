const express = require('express')

const router = express.Router()
const auth = require('../middleware/authMiddleware')
const role = require('../middleware/roleMiddleware')
const { createInterview, getInterviews } = require('../controllers/interviewController')

router.get('/', auth, getInterviews)
router.post('/', auth, role('admin'), createInterview)

module.exports = router
