const express=require("express")

const router=express.Router()

const auth=require(
"../middleware/authMiddleware"
)

const role=require(
"../middleware/roleMiddleware"
)

const{

addCompany,
getCompanies,
addJob,
getStudents,
getApplications,
updateStatus,
getAnalytics,
getMonitoring,
getActivityLogs,
createAdmin,
updateJob,
deleteJob

}=require(
"../controllers/adminController"
)

router.post(

"/create-admin",

auth,
role("admin"),

createAdmin

)

router.post(

"/company",

auth,
role("admin"),

addCompany

)

router.get(
"/companies",
auth,
role("admin"),
getCompanies
)

router.post(

"/job",

auth,
role("admin"),

addJob

)

router.put(

"/job/:id",

auth,
role("admin"),

updateJob

)

router.delete(

"/job/:id",

auth,
role("admin"),

deleteJob

)

router.get(

"/students",

auth,
role("admin"),

getStudents

)

router.get(

"/applications",

auth,
role("admin"),

getApplications

)

router.put(

"/status/:id",

auth,
role("admin"),

updateStatus

)

router.put(

"/application-status/:id",

auth,
role("admin"),

updateStatus

)

router.get(
"/analytics",
auth,
role("admin"),
getAnalytics
)

router.get(
"/monitoring",
auth,
role("admin"),
getMonitoring
)

router.get(
"/activity",
auth,
role("admin"),
getActivityLogs
)

module.exports=router