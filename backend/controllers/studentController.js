const Student=require("../models/Student")
const Application=require("../models/Application")
const User=require("../models/User")
const Job=require("../models/Job")
const PlacementDrive=require("../models/PlacementDrive")
const { computeMatchScore } = require("../utils/placementMatcher")
const { logActivity } = require('../utils/auditLogger')

const parseList=(value)=>{
if(Array.isArray(value)) return value
if(typeof value==="string" && value.trim()){
return value.split(",").map((item)=>item.trim()).filter(Boolean)
}
return []
}

const parseEducation=(value)=>{
if(Array.isArray(value)) return value
if(typeof value==="string" && value.trim()){
try{
const parsed=JSON.parse(value)
return Array.isArray(parsed)?parsed:[]
}
catch(error){
return []
}
}
return []
}

exports.getProfile=async(req,res)=>{
try{
const profile=await Student.findOne({userId:req.user.id}).populate("userId","name email role phone college branch skills profilePicture profileImage resumeUrl parsedSkills education projects cgpa documents backlogs experience")
return res.json(profile)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.updateProfile=async(req,res)=>{
try{
const {headline,phone,about,linkedin,github,skills,education,name,college,branch,cgpa,backlogs}=req.body
const normalizedSkills=parseList(skills)

await User.findByIdAndUpdate(req.user.id,{name,phone:phone||"",college:college||"",branch:branch||"",skills:normalizedSkills,cgpa:cgpa||"",backlogs:Number(backlogs||0)},{new:true})

const profile=await Student.findOneAndUpdate(
{userId:req.user.id},
{
headline,
phone,
about,
linkedin,
github,
skills:normalizedSkills,
education:parseEducation(education),
cgpa:cgpa||"",
backlogs:Number(backlogs||0)
},
{new:true,upsert:true,runValidators:true}
)

void logActivity({
	actorId: req.user.id,
	actorRole: req.user.role,
	action: 'profile update',
	entityType: 'profile',
	entityId: req.user.id,
	details: { source: 'student profile' },
	req
})

return res.json(profile)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.uploadProfileImage=async(req,res)=>{
try{
		void logActivity({
			actorId: req.user.id,
			actorRole: req.user.role,
			action: 'profile update',
			entityType: 'profile',
			entityId: req.user.id,
			details: { source: 'student profile' },
			req
		})
if(!req.file){
return res.status(400).json({message:"Profile image is required"})
}

const profilePicture=`/uploads/${req.file.filename}`

const user=await User.findByIdAndUpdate(req.user.id,{profilePicture,profileImage:profilePicture},{new:true}).select("-password")
await Student.findOneAndUpdate({userId:req.user.id},{profilePicture,profileImage:profilePicture},{upsert:true,new:true})

return res.json({message:"Profile image uploaded successfully",profilePicture,user})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.uploadResume=async(req,res)=>{
try{
if(!req.file){
return res.status(400).json({message:"Resume file is required"})
}

const resumePath=`/uploads/${req.file.filename}`
 const profile=await Student.findOneAndUpdate(
 {userId:req.user.id},
 {resume:resumePath},
{new:true,upsert:true}
)

 await User.findByIdAndUpdate(req.user.id,{resumeUrl:resumePath,documents:[{type:"resume",path:resumePath}]})

return res.json({message:"Resume uploaded successfully",resume:profile.resume})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getDashboard=async(req,res)=>{
try{
const student=await Student.findOne({userId:req.user.id})
const user=await User.findById(req.user.id)

if(!student){
return res.json({student:null,stats:{applied:0,pending:0,shortlisted:0,interview:0,selected:0,rejected:0},recentApplications:[]})
}

const applications=await Application.find({student:student._id}).populate({path:"job",populate:{path:"company"}}).sort({createdAt:-1})
const jobs=await Job.find().populate("company")
const drives=await PlacementDrive.find({driveDate:{$gte:new Date()}}).sort({driveDate:1}).limit(5)

const stats=applications.reduce((acc,application)=>{
acc.applied+=1
const key=application.status.toLowerCase()
if(key in acc){
acc[key]+=1
}
return acc
},{applied:0,pending:0,shortlisted:0,interview:0,selected:0,rejected:0})

const bestMatch = jobs.reduce((best, job) => {
const score = computeMatchScore(student.skills||[], job.requiredSkills||job.skillsRequired||job.skills||[])
return score > best.score ? { job: job.toObject(), score } : best
}, { job: null, score: 0 })

return res.json({student,user,stats,recentApplications:applications.slice(0,5),upcomingDrives:drives,bestMatch})
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getApplications=async(req,res)=>{
try{
const student=await Student.findOne({userId:req.user.id})
if(!student){
return res.json([])
}

const applications=await Application.find({student:student._id}).populate({path:"job",populate:{path:"company"}}).sort({createdAt:-1})
return res.json(applications)
}
catch(error){
return res.status(500).json({message:error.message})
}
}