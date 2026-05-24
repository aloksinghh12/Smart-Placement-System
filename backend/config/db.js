const mongoose=require("mongoose")
const {MongoMemoryServer}=require("mongodb-memory-server")

let memoryServer

const connectDB=async(uri)=>{

if(!uri){
throw new Error("MongoDB connection string is missing")
}

try{
await mongoose.connect(uri,{serverSelectionTimeoutMS:8000})
console.log("MongoDB Connected")
return "atlas"
}
catch(error){
console.error("MongoDB connection failed, switching to in-memory MongoDB")
if(!memoryServer){
memoryServer=await MongoMemoryServer.create()
}
await mongoose.connect(memoryServer.getUri())
console.log("In-memory MongoDB Connected")
return "memory"
}

}

module.exports=connectDB