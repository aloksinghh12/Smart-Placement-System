const Job=require("../models/Job")
const Student=require("../models/Student")
const Application=require("../models/Application")
const User=require("../models/User")
const { computeMatchScore, computeEligibility, toList } = require("../utils/placementMatcher")
const { logActivity } = require('../utils/auditLogger')

const getStudentContext=async(req)=>{
try{
if(!req.user||req.user.role!=="student") return null
const user=await User.findById(req.user.id).select("-password -refreshTokenHash")
const student=await Student.findOne({userId:req.user.id}).populate("userId","name email role phone college branch skills profilePicture backlogs cgpa")
if(!user||!student) return null
return {user,student}
}
catch(error){
return null
}
}

exports.getJobs=async(req,res)=>{
try{
const {search,skill,location}=req.query
const filter={}

if(search){
filter.$or=[
{title:{$regex:search,$options:"i"}},
{description:{$regex:search,$options:"i"}}
]
}

if(skill){
filter.$or=[...(filter.$or||[]),{skills:{$in:[new RegExp(skill,"i")]}},{skillsRequired:{$in:[new RegExp(skill,"i")]}}]
}

if(location){
filter.location={$regex:location,$options:"i"}
}

const jobs=await Job.find(filter).populate("company").sort({createdAt:-1})
const normalizedSearch=(search||"").trim().toLowerCase()
const filteredJobs=normalizedSearch?jobs.filter((job)=>job.company?.name?.toLowerCase().includes(normalizedSearch)||job.title?.toLowerCase().includes(normalizedSearch)||job.description?.toLowerCase().includes(normalizedSearch)):jobs

const studentContext=await getStudentContext(req)
const mappedJobs=filteredJobs.map((job)=>{
const jobDoc=job.toObject()
const requiredSkills=toList(jobDoc.requiredSkills||jobDoc.skillsRequired||jobDoc.skills)
if(studentContext){
const student=studentContext.student.toObject()
const matchScore=computeMatchScore(student.skills||studentContext.user.skills||[], requiredSkills)
const eligibility=computeEligibility(studentContext.student, jobDoc)
jobDoc.matchScore=matchScore
jobDoc.eligibility=eligibility
jobDoc.missingSkills=eligibility.missingSkills
jobDoc.isEligible=eligibility.eligible
jobDoc.skillGapSuggestions=eligibility.missingSkills
}
return jobDoc
})

const eligibleOnly=String(req.query.eligibleOnly||'').toLowerCase()==='true'
return res.json(eligibleOnly?mappedJobs.filter((job)=>job.isEligible!==false):mappedJobs)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getJobById=async(req,res)=>{
try{
const job=await Job.findById(req.params.id).populate("company")
if(!job){
return res.status(404).json({message:"Job not found"})
}
return res.json(job)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.applyJob=async(req,res)=>{
try{
const student=await Student.findOne({userId:req.user.id})
if(!student){
return res.status(404).json({message:"Student profile not found"})
}

const existing=await Application.findOne({student:student._id,job:req.params.id})
if(existing){
return res.status(400).json({message:"You have already applied for this job"})
}

const job=await Job.findById(req.params.id)
if(!job){
return res.status(404).json({message:"Job not found"})
}

const eligibility=computeEligibility(student, job.toObject())
if(!eligibility.eligible){
return res.status(400).json({message:`Not eligible: ${eligibility.reasons.join(', ')}`})
}

const matchScore=computeMatchScore(student.skills||[], job.requiredSkills||job.skillsRequired||job.skills||[])

const application=await Application.create({
student:student._id,
studentId:student._id,
job:req.params.id,
jobId:req.params.id,
coverLetter:req.body.coverLetter||"",
resumeSnapshot:student.resume||"",
resume:student.resume||"",
appliedDate:new Date(),
matchScore
})

void logActivity({
	actorId: req.user.id,
	actorRole: req.user.role,
	action: 'job application created',
	entityType: 'application',
	entityId: application._id,
	details: { jobId: req.params.id, status: application.status },
	req
})

return res.status(201).json(application)
}
catch(error){
return res.status(500).json({message:error.message})
}
}

exports.getMyApplications=async(req,res)=>{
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