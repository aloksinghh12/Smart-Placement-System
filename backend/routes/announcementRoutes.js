const express = require('express')

const router = express.Router()
const auth = require('../middleware/authMiddleware')
const role = require('../middleware/roleMiddleware')
const { createAnnouncement, getAnnouncements } = require('../controllers/announcementController')

router.get('/', getAnnouncements)
router.post('/', auth, role('admin'), createAnnouncement)

module.exports = router
