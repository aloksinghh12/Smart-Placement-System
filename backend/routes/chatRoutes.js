const express = require('express')

const router = express.Router()
const { getReply } = require('../controllers/chatController')

router.get('/', getReply)

module.exports = router
