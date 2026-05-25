const express=require("express")

const router=express.Router()

const auth=require(
"../middleware/authMiddleware"
)

const{

getJobs,
getJobById,
applyJob,
getMyApplications

}=require(
"../controllers/jobController"
)

const {addJob,updateJob,deleteJob}=require("../controllers/adminController")
const { getSavedJobs, saveJob, removeSavedJob } = require('../controllers/savedJobController')
const role=require("../middleware/roleMiddleware")

router.get(
"/",
auth,
getJobs
)

router.post(
"/",
auth,
role("admin"),
addJob
)

router.put(
"/:id",
auth,
role("admin"),
updateJob
)

router.delete(
"/:id",
auth,
role("admin"),
deleteJob
)

router.get(
"/mine",
auth,
getMyApplications
)

router.get(
"/saved",
auth,
role("student"),
getSavedJobs
)

router.post(
"/:id/save",
auth,
role("student"),
saveJob
)

router.delete(
"/:id/save",
auth,
role("student"),
removeSavedJob
)

router.post(
"/apply/:id",
auth,
applyJob
)

router.post(
"/:id/apply",
auth,
applyJob
)

router.get(
"/:id",
getJobById
)

module.exports=router