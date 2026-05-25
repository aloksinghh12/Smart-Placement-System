const Company=require("../models/Company")
const Student=require("../models/Student")
const Application=require("../models/Application")
const Job=require("../models/Job")
const User=require("../models/User")
const PlacementDrive=require("../models/PlacementDrive")
const bcrypt=require("bcrypt")
const mongoose = require('mongoose')
const path = require('path')
const fs = require('fs/promises')
const Activity = require('../models/Activity')
const { emitNotification } = require('../utils/realtime')
const { logActivity } = require('../utils/auditLogger')
const { getActiveUserCount, getRecentErrors } = require('../utils/monitoringStore')

const normalizeList=(value)=>{
if(Array.isArray(value)) return value
if(typeof value==="string" && value.trim()){
return value.split(",").map((item)=>item.trim()).filter(Boolean)
}
return []
}

const emitJobAlert = (job, title, message) => {
	emitNotification({
		audience: 'student',
		type: 'job',
		title,
		message,
		meta: { jobId: job?._id, companyId: job?.company || null }
	})
}

exports.addCompany=async(req,res)=>{
try{
const company=await Company.create({
name:req.body.name,
industry:req.body.industry,
location:req.body.location,
website:req.body.website,
description:req.body.description
})
return res.status(201).json(company)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getCompanies=async(req,res)=>{
try{
const companies=await Company.find().sort({createdAt:-1})
return res.json(companies)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.addJob=async(req,res)=>{
try{
const job=await Job.create({
title:req.body.title,
description:req.body.description,
skills:normalizeList(req.body.skills||req.body.skillsRequired),
skillsRequired:normalizeList(req.body.skillsRequired||req.body.skills),
location:req.body.location,
employmentType:req.body.employmentType||req.body.jobType,
jobType:req.body.jobType||req.body.employmentType,
salary:req.body.salary,
deadline:req.body.deadline||null,
company:req.body.company,
createdBy:req.user.id,
createdByAdmin:req.user.id
})

void logActivity({
	actorId: req.user.id,
	actorRole: req.user.role,
	action: 'job created',
	entityType: 'job',
	entityId: job._id,
	details: { title: job.title, company: req.body.company },
	req
})

emitJobAlert(job, 'New job alert', `${job.title} is now available.`)

return res.status(201).json(job)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.updateJob=async(req,res)=>{
try{
const job=await Job.findByIdAndUpdate(
req.params.id,
{
title:req.body.title,
description:req.body.description,
skills:normalizeList(req.body.skills||req.body.skillsRequired),
skillsRequired:normalizeList(req.body.skillsRequired||req.body.skills),
location:req.body.location,
employmentType:req.body.employmentType||req.body.jobType,
jobType:req.body.jobType||req.body.employmentType,
salary:req.body.salary,
deadline:req.body.deadline||null,
company:req.body.company
},
{new:true,runValidators:true}
)

if(!job){
return res.status(404).json({message:"Job not found"})
}

void logActivity({
	actorId: req.user.id,
	actorRole: req.user.role,
	action: 'job updated',
	entityType: 'job',
	entityId: job._id,
	details: { title: job.title },
	req
})

emitJobAlert(job, 'Job update alert', `${job.title} has been updated.`)

return res.json(job)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.deleteJob=async(req,res)=>{
try{
const job=await Job.findByIdAndDelete(req.params.id)
if(!job){
return res.status(404).json({message:"Job not found"})
}

void logActivity({
	actorId: req.user.id,
	actorRole: req.user.role,
	action: 'job deleted',
	entityType: 'job',
	entityId: req.params.id,
	details: { title: job.title },
	req
})

emitJobAlert(job, 'Job removed', `${job.title} has been removed.`)

return res.json({message:"Job deleted successfully"})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getStudents=async(req,res)=>{
try{
const students=await Student.find().populate("userId","name email role").sort({createdAt:-1})
return res.json(students)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getApplications=async(req,res)=>{
try{
const applications=await Application.find().populate({path:"student",populate:{path:"userId",select:"name email role"}}).populate({path:"job",populate:{path:"company"}}).sort({createdAt:-1})
return res.json(applications)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.updateStatus=async(req,res)=>{
try{
const application=await Application.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true}).populate({path:"student",populate:{path:"userId",select:"name email role"}}).populate({path:"job",populate:{path:"company"}})

if (application) {
	void logActivity({
		actorId: req.user.id,
		actorRole: req.user.role,
		action: 'application status changed',
		entityType: 'application',
		entityId: application._id,
		details: { status: application.status, jobId: application.job?._id },
		req
	})

	emitNotification({
		audience: 'student',
		type: application.status.toLowerCase(),
		title: `${application.status} alert`,
		message: `${application.student?.userId?.name || 'A student'} application status changed to ${application.status}.`,
		meta: { applicationId: application._id, jobId: application.job?._id, status: application.status }
	})
}

return res.json(application)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.createAdmin=async(req,res)=>{
try{
const{name,email,password}=req.body
if(!name||!email||!password){
return res.status(400).json({message:"Name, email and password are required"})
}

const existing=await User.findOne({email:email.toLowerCase()})
if(existing){
return res.status(400).json({message:"User already exists"})
}

const hash=await bcrypt.hash(password,10)
const admin=await User.create({name,email:email.toLowerCase(),password:hash,role:"admin"})
return res.status(201).json({id:admin._id,name:admin.name,email:admin.email,role:admin.role})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getAnalytics=async(req,res)=>{
try{
const [userCount,studentCount,companyCount,jobCount,applicationCount,upcomingDrives,statuses,recentApplications]=await Promise.all([
User.countDocuments(),
Student.countDocuments(),
Company.countDocuments(),
Job.countDocuments(),
Application.countDocuments(),
PlacementDrive.countDocuments({driveDate:{$gte:new Date()}}),
Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
,
Application.find().sort({createdAt:-1}).limit(10).populate({path:"student",populate:{path:"userId",select:"name"}}).populate({path:"job",select:"title"})
])

return res.json({
totals:{userCount,studentCount,companyCount,jobCount,applicationCount,upcomingDrives},
statusBreakdown:statuses.map((item)=>({name:item._id,value:item.count})),
recentActivity:recentApplications.map((item)=>({
id:item._id,
studentName:item.student?.userId?.name||"Student",
jobTitle:item.job?.title||"Job",
status:item.status,
timestamp:item.createdAt
}))
})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getActivityLogs=async(req,res)=>{
try{
const logs=await Activity.find().populate('actorId','name email role').sort({createdAt:-1}).limit(50)
return res.json(logs)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getMonitoring=async(req,res)=>{
try{
const uploadsDir = path.join(__dirname, '..', 'uploads')
let totalUploads = 0

try {
	const files = await fs.readdir(uploadsDir)
	totalUploads = files.length
} catch (error) {
	totalUploads = 0
}

return res.json({
	activeUsers: getActiveUserCount(),
	apiHealth: 'ok',
	dbStatus: {
		state: mongoose.connection.readyState,
		label: ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown'
	},
	totalUploads,
	recentErrors: getRecentErrors()
})
}
catch(error){
return res.status(500).json({message:error.message})
}
}