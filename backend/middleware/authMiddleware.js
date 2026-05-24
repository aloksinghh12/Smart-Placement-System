const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const User = require('../models/User')
const { getRefreshSecret, setAccessCookie, signAccessToken } = require('../utils/authTokens')

const getBearerToken = (req) => {
	const header = req.headers.authorization || ''
	return header.startsWith('Bearer ') ? header.split(' ')[1] : ''
}

module.exports = async (req, res, next) => {
	const accessToken = req.cookies?.accessToken || getBearerToken(req)

	if (accessToken) {
		try {
			req.user = jwt.verify(accessToken, process.env.JWT_SECRET)
			return next()
		} catch (error) {
			// Fall through to refresh token logic.
		}
	}

	const refreshToken = req.cookies?.refreshToken
	if (!refreshToken) {
		return res.status(401).json({ message: 'Unauthorized' })
	}

	try {
		const decoded = jwt.verify(refreshToken, getRefreshSecret())
		const user = await User.findById(decoded.id).select('+refreshTokenHash')

		if (!user?.refreshTokenHash) {
			return res.status(401).json({ message: 'Unauthorized' })
		}

		const matches = await bcrypt.compare(refreshToken, user.refreshTokenHash)
		if (!matches) {
			return res.status(401).json({ message: 'Unauthorized' })
		}

		const nextAccessToken = signAccessToken({ id: user._id.toString(), role: user.role })
		setAccessCookie(res, nextAccessToken)
		req.user = { id: user._id.toString(), role: user.role }
		return next()
	} catch (error) {
		return res.status(401).json({ message: 'Invalid token' })
	}
}