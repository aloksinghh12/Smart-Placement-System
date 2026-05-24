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