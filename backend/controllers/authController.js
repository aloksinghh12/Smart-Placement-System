const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const Student = require('../models/Student')
const {
	clearAuthCookies,
	setAuthCookies,
	signAccessToken,
	signRefreshToken,
	getRefreshSecret
} = require('../utils/authTokens')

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

const buildSafeUser = async (userId) => {
	const user = await User.findById(userId).select('-password -refreshTokenHash')
	return user
		? {
				id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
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
	const accessToken = signAccessToken(payload)
	const refreshToken = signRefreshToken(payload)

	await storeRefreshToken(user._id, refreshToken)
	setAuthCookies(res, accessToken, refreshToken)

	return buildSafeUser(user._id)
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

exports.register=async(req,res)=>{
try{
const{name,email,password,college,branch,skills,phone}=req.body

if(!name||!email||!password){
return res.status(400).json({message:"Name, email and password are required"})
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

const user=await User.create({
name,
email:normalizedEmail,
password:hash,
role:"student",
college:college||"",
branch:branch||"",
skills:normalizedSkills,
phone:phone||"",
profilePicture:req.body.profilePicture||"",
profileImage:req.body.profileImage||req.body.profilePicture||""
})
await Student.create({
userId:user._id,
phone:phone||"",
skills:normalizedSkills,
education:[]
})

const safeUser = await issueAuthSession(user, res)

return res.status(201).json({
message:"Student registered successfully",
user:safeUser
})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.login=async(req,res)=>{
try{
const{email,password,role}=req.body

if(!email||!password){
return res.status(400).json({message:"Email and password are required"})
}

const user=await User.findOne({email:normalizeEmail(email)}).select("+password +refreshTokenHash")
if(!user){
return res.status(404).json({message:"User not found"})
}

if (role && user.role !== role) {
return res.status(403).json({message:"Invalid login role"})
}

if(!user.password){
return res.status(400).json({message:"Invalid credentials"})
}

const match=await bcrypt.compare(password,user.password)
if(!match){
return res.status(400).json({message:"Invalid credentials"})
}

const safeUser = await issueAuthSession(user, res)

return res.json({
user:safeUser
})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.me=async(req,res)=>{
try{
const user=await User.findById(req.user.id).select("-password -refreshTokenHash")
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
return res.json({user:safeUser})
}
catch(error){
clearAuthCookies(res)
return res.status(401).json({message:"Session expired"})
}
}