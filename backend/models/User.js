const mongoose=require("mongoose")

const UserSchema=new mongoose.Schema({

name:{
type:String,
required:true,
trim:true
},

email:{
type:String,
required:true,
unique:true,
trim:true,
lowercase:true,
index:true,
match:[/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/,"Invalid email address"]
},

password:{
type:String,
default:null,
select:false
},

refreshTokenHash:{
type:String,
default:"",
select:false
},

phone:{
type:String,
default:""
},

college:{
type:String,
default:""
},

branch:{
type:String,
default:""
},

skills:{
type:[String],
default:[]
},

profilePicture:{
type:String,
default:""
},

profileImage:{
type:String,
default:""
},

resumeUrl:{
type:String,
default:""
},

parsedSkills:{
type:[String],
default:[]
},

education:{
type:[mongoose.Schema.Types.Mixed],
default:[]
},

projects:{
type:[mongoose.Schema.Types.Mixed],
default:[]
},

cgpa:{
type:String,
default:""
},

documents:{
type:[mongoose.Schema.Types.Mixed],
default:[]
},

savedJobs:{
type:[{
type:mongoose.Schema.Types.ObjectId,
ref:"Job"
}],
default:[]
},

backlogs:{
type:Number,
default:0,
min:0
},

experience:{
type:String,
default:""
},

role:{
type:String,
enum:["student","admin"],
default:"student",
index:true
}

},{timestamps:true})

module.exports=mongoose.model(
"User",
UserSchema
)