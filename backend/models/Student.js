const mongoose=require("mongoose")

const EducationSchema=new mongoose.Schema({

institution:String,
degree:String,
year:String,
percentage:String

},{_id:false})

const StudentSchema=new mongoose.Schema({

userId:{

type:mongoose.Schema.Types.ObjectId,
ref:"User"
,
required:true,
unique:true,
index:true

},

headline:String,

phone:String,

skills:[String],

education:[EducationSchema],

about:String,

linkedin:String,

github:String,

resume:String

,

profileImage:{
type:String,
default:""
},

documents:{
type:[mongoose.Schema.Types.Mixed],
default:[]
},

parsedResume:{
type:mongoose.Schema.Types.Mixed,
default:{}
},

matchScore:{
type:Number,
default:0
},

backlogs:{
type:Number,
default:0,
min:0
}

},{timestamps:true})

module.exports=mongoose.model(
"Student",
StudentSchema
)