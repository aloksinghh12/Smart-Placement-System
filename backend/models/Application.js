const mongoose=require("mongoose")

const ApplicationSchema=

new mongoose.Schema({

student:{

type:mongoose.Schema.Types.ObjectId,

ref:"Student"

},

studentId:{

type:mongoose.Schema.Types.ObjectId,

ref:"Student"

},

job:{

type:mongoose.Schema.Types.ObjectId,

ref:"Job"

},

jobId:{

type:mongoose.Schema.Types.ObjectId,

ref:"Job"

},

status:{

type:String,

enum:[

"Pending",
"Shortlisted",
"Interview",
"Selected",
"Rejected"

],

default:"Pending"

}
,
matchScore:{
type:Number,
default:0
},

coverLetter:String,

resumeSnapshot:String,

resume:String,

appliedDate:{
type:Date,
default:Date.now
}

},{timestamps:true})

ApplicationSchema.index({student:1,job:1},{unique:true})

module.exports=

mongoose.model(

"Application",

ApplicationSchema

)