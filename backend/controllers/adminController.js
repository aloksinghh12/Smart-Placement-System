const Company=require("../models/Company")
const Student=require("../models/Student")
const Application=require("../models/Application")
const Job=require("../models/Job")
const User=require("../models/User")
const PlacementDrive=require("../models/PlacementDrive")
const bcrypt=require("bcrypt")

const normalizeList=(value)=>{
if(Array.isArray(value)) return value
if(typeof value==="string" && value.trim()){
return value.split(",").map((item)=>item.trim()).filter(Boolean)
}
return []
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