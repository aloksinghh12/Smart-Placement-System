const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const Student = require('../models/Student')
const { buildKey, getAttemptState, recordFailure, resetAttempts } = require('../utils/authAttemptStore')
const {
	clearAuthCookies,
	setAuthCookies,
	signAccessToken,
	signRefreshToken,
	getRefreshSecret
} = require('../utils/authTokens')
const { logActivity } = require('../utils/auditLogger')

const passwordRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

const parseList = (value) => {
	if (Array.isArray(value)) return value
	if (typeof value === 'string' && value.trim()) {
		return value
			.split(',')
			.map((item) => item.trim())
			.filter(Boolean)
	}
	return []
}

const normalizeEmail = (email = '') => email.trim().toLowerCase()
const cleanText = (value = '') => String(value || '').trim()

const buildSafeUser = async (userId) => {
	const user = await User.findById(userId).select('-password -refreshTokenHash')
	return user
		? {
				id: user._id.toString(),
				name: user.name,
				email: user.email,
				role: user.role,
				phone: user.phone || '',
				college: user.college || '',
				branch: user.branch || '',
				skills: user.skills || [],
				profilePicture: user.profilePicture || '',
				profileImage: user.profileImage || ''
			}
		: null
}

const storeRefreshToken = async (userId, refreshToken) => {
	const refreshTokenHash = await bcrypt.hash(refreshToken, 12)
	await User.findByIdAndUpdate(userId, { refreshTokenHash })
}

const issueAuthSession = async (user, res) => {
	const payload = { id: user._id.toString(), role: user.role }
	const token = signAccessToken(payload)
	const refreshToken = signRefreshToken(payload)

	await storeRefreshToken(user._id, refreshToken)
	setAuthCookies(res, token, refreshToken)

	return {
		token,
		user: await buildSafeUser(user._id)
	}
}

const clearAuthSession = async (userId, res) => {
	if (userId) {
		await User.findByIdAndUpdate(userId, { refreshTokenHash: '' })
	}
	clearAuthCookies(res)
}

const validatePassword = (password) => {
	if (!passwordRule.test(password || '')) {
		return 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
	}
	return ''
}

const validateEmail = (email) => /^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(String(email || '').trim())

const validateRegistrationPayload = ({ name, email, password, college, branch, skills }) => {
	if (!String(name || '').trim()) return 'Full name is required'
	if (!String(email || '').trim()) return 'Email is required'
	if (!validateEmail(email)) return 'Enter a valid email'
	if (!String(password || '').trim()) return 'Password is required'
	if (!String(college || '').trim()) return 'College name is required'
	if (!String(branch || '').trim()) return 'Branch is required'
	if (!parseList(skills).length) return 'Skills are required'
	return ''
}

exports.register=async(req,res)=>{
try{
const{name,email,password,college,branch,skills,phone}=req.body

const registrationError = validateRegistrationPayload({ name, email, password, college, branch, skills })
if (registrationError) {
return res.status(400).json({message:registrationError})
}

const passwordError = validatePassword(password)
if (passwordError) {
return res.status(400).json({message: passwordError})
}

const normalizedEmail=normalizeEmail(email)
const userExist=await User.findOne({email:normalizedEmail})
if(userExist){
return res.status(400).json({message:"User already exists"})
}

const salt=await bcrypt.genSalt(12)
const hash=await bcrypt.hash(password,salt)

const normalizedSkills=parseList(skills)
const normalizedName=cleanText(name)
const normalizedCollege=cleanText(college)
const normalizedBranch=cleanText(branch)
const normalizedPhone=cleanText(phone)
const profilePicture=cleanText(req.body.profilePicture)
const profileImage=cleanText(req.body.profileImage || req.body.profilePicture)

let user
try {
	user=await User.create({
	name:normalizedName,
	email:normalizedEmail,
	password:hash,
	role:"student",
	college:normalizedCollege,
	branch:normalizedBranch,
	skills:normalizedSkills,
	phone:normalizedPhone,
	profilePicture,
	profileImage
	})
	await Student.create({
	userId:user._id,
	phone:normalizedPhone,
	skills:normalizedSkills,
	education:[]
	})
} catch (createError) {
	if (user?._id) {
		await User.findByIdAndDelete(user._id)
	}
	throw createError
}

const { token, user: safeUser } = await issueAuthSession(user, res)

return res.status(201).json({
	success:true,
	message:"Registration successful",
	token,
	user:safeUser
})
}
catch(error){
	if (error?.code === 11000 && error.keyPattern?.email) {
		return res.status(400).json({message:"User already exists"})
	}
return res.status(500).json({message:error.message})
}
}

exports.login=async(req,res)=>{
try{
const{email,password,role}=req.body
const authAttemptKey = req.authAttemptKey || buildKey(req, email)

if(!email||!password){
return res.status(400).json({message:"Email and password are required"})
}

const user=await User.findOne({email:normalizeEmail(email)}).select("+password +refreshTokenHash")
if(!user){
recordFailure(authAttemptKey)
return res.status(401).json({message:"Invalid email or password"})
}

if (role && user.role !== role) {
recordFailure(authAttemptKey)
return res.status(403).json({message:"This account type cannot sign in here"})
}

if(!user.password){
recordFailure(authAttemptKey)
return res.status(401).json({message:"Invalid email or password"})
}

const match=await bcrypt.compare(password,user.password)
if(!match){
const failedState = recordFailure(authAttemptKey)
if (failedState.failedCount >= 10) {
return res.status(429).json({message:"Too many failed attempts. Try again after 15 minutes."})
}
return res.status(401).json({message:"Invalid email or password"})
}

const { token, user: safeUser } = await issueAuthSession(user, res)
resetAttempts(authAttemptKey)

void logActivity({
	actorId: user._id,
	actorRole: user.role,
	action: `${user.role} login`,
	entityType: 'auth',
	entityId: user._id,
	details: { email: user.email },
	req
})

return res.json({
	success:true,
	message:"Login successful",
	token,
	user:safeUser
})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.me=async(req,res)=>{
try{
const user=await buildSafeUser(req.user.id)
if(!user){
return res.status(404).json({message:"User not found"})
}
return res.json(user)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.logout=async(req,res)=>{
try{
await clearAuthSession(req.user?.id, res)
return res.json({message:"Logged out successfully"})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.forgotPassword=async(req,res)=>{
try{
const{email}=req.body
if(!email){
return res.status(400).json({message:"Email is required"})
}

const user=await User.findOne({email:normalizeEmail(email)})
if(!user){
return res.json({message:"If the account exists, password reset instructions have been prepared."})
}

return res.json({message:"Password reset instructions are ready. Configure SMTP to send the email link automatically."})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.refresh=async(req,res)=>{
try{
const refreshToken=req.cookies?.refreshToken
if(!refreshToken){
return res.status(401).json({message:"Refresh token missing"})
}

const decoded=jwt.verify(refreshToken,getRefreshSecret())
const user=await User.findById(decoded.id).select("+refreshTokenHash")
if(!user?.refreshTokenHash){
clearAuthCookies(res)
return res.status(401).json({message:"Refresh token invalid"})
}

const matches=await bcrypt.compare(refreshToken,user.refreshTokenHash)
if(!matches){
clearAuthCookies(res)
return res.status(401).json({message:"Refresh token invalid"})
}

const payload={id:user._id.toString(),role:user.role}
const nextAccessToken=signAccessToken(payload)
const nextRefreshToken=signRefreshToken(payload)

await storeRefreshToken(user._id,nextRefreshToken)
setAuthCookies(res,nextAccessToken,nextRefreshToken)

const safeUser=await buildSafeUser(user._id)
return res.json({
	success:true,
	message:"Session refreshed",
	token:nextAccessToken,
	user:safeUser
})
}
catch(error){
clearAuthCookies(res)
return res.status(401).json({message:"Session expired"})
}
}