const express=require("express")
const http = require('http')
const path=require("path")
const dotenv=require("dotenv")
const cors=require("cors")
const cookieParser=require("cookie-parser")
const compression=require("compression")
const helmet=require("helmet")
const mongoSanitize=require("express-mongo-sanitize")
const hpp=require("hpp")
const xss=require("xss-clean")
const bcrypt=require("bcrypt")
const jwt = require('jsonwebtoken')
const { Server } = require('socket.io')
const { apiLimiter } = require('./middleware/rateLimitMiddleware')
const { getJwtSecret } = require('./utils/authTokens')
const { setSocketServer } = require('./utils/realtime')
const { recordError, registerConnection, unregisterConnection } = require('./utils/monitoringStore')

dotenv.config({path:path.join(__dirname,".env")})

const connectDB=require("./config/db")
const User=require("./models/User")

if (!process.env.MONGO_URI && process.env.NODE_ENV !== 'production') {
	console.warn('Warning: MONGO_URI is not defined in backend/.env — in-memory MongoDB will be used for development')
}

const ensureDefaultAdmin=async()=>{
const email=(process.env.DEFAULT_ADMIN_EMAIL||"admin@gmail.com").toLowerCase()
const password=process.env.DEFAULT_ADMIN_PASSWORD||"admin123"

const existing=await User.findOne({email}).select('+password +refreshTokenHash')
if(existing){
if(existing.role!=="admin"){
existing.role="admin"
}
if(!existing.password){
existing.password=await bcrypt.hash(password,12)
}
await existing.save()
return
}

await User.create({
name:"Placement Admin",
email,
password:await bcrypt.hash(password,12),
role:"admin"
})
}

const app=express()

app.disable("x-powered-by")
app.set("trust proxy",1)

const normalizeOrigin = (value) => {
	if (!value) return null
	if (/^https?:\/\//i.test(value)) return value
	return `https://${value}`
}

const isAllowedOrigin = (origin) => {
	if (!origin) return true

	if (allowedOrigins.includes(origin)) return true

	try {
		const parsed = new URL(origin)
		return parsed.hostname.endsWith('.vercel.app') || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'
	} catch (error) {
		return false
	}

}

const allowedOrigins=[
	normalizeOrigin(process.env.FRONTEND_URL)||"http://localhost:5173",
"http://127.0.0.1:5173",
	normalizeOrigin(process.env.CLIENT_URL),
	normalizeOrigin(process.env.VERCEL_URL),
	normalizeOrigin(process.env.VERCEL_BRANCH_URL)
].filter(Boolean)

let bootstrapPromise
const bootstrap = async () => {
	if (!bootstrapPromise) {
		bootstrapPromise = (async () => {
			await connectDB(process.env.MONGO_URI)
			await ensureDefaultAdmin()
		})().catch((error) => {
			bootstrapPromise = undefined
			throw error
		})
	}

	return bootstrapPromise
}

app.use(helmet())
app.use(compression())
app.use(cookieParser())
app.use(express.json({limit:"10kb"}))
app.use(express.urlencoded({extended:true,limit:"10kb"}))
app.use(mongoSanitize())
app.use(hpp())
app.use(xss())
app.use(cors({
origin:(origin,cb)=>{
if(isAllowedOrigin(origin)){
return cb(null,true)
}
return cb(new Error("Not allowed by CORS"))
},
credentials:true,
methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
allowedHeaders:["Content-Type","Authorization"]
}))

app.use(async (req, res, next) => {
	try {
		await bootstrap()
		next()
	} catch (error) {
		next(error)
	}
})

app.use('/api', apiLimiter)
app.use("/uploads",express.static(path.join(__dirname,"uploads")))

const server = http.createServer(app)
const io = new Server(server, {
	cors: {
		origin: allowedOrigins,
		credentials: true
	}
})

setSocketServer(io)

io.use((socket, next) => {
	const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, '')

	if (!token) {
		return next(new Error('Unauthorized'))
	}

	try {
		socket.user = jwt.verify(token, getJwtSecret())
		return next()
	} catch (error) {
		return next(new Error('Unauthorized'))
	}
})

io.on('connection', (socket) => {
	registerConnection(socket.id, socket.user)

	socket.on('disconnect', () => {
		unregisterConnection(socket.id)
	})
})

app.get("/api",(req,res)=>{
res.json({message:"Smart Placement Management System API is running"})
})

app.use("/api/auth",require("./routes/authRoutes"))
app.use("/api/student",require("./routes/studentRoutes"))
app.use("/api/user",require("./routes/userRoutes"))
app.use("/api/resume",require("./routes/resumeRoutes"))
app.use("/api/jobs",require("./routes/jobRoutes"))
app.use("/api/drives",require("./routes/driveRoutes"))
app.use("/api/announcements",require("./routes/announcementRoutes"))
app.use("/api/interview",require("./routes/interviewRoutes"))
app.use("/api/mentors",require("./routes/mentorRoutes"))
app.use("/api/feedback",require("./routes/feedbackRoutes"))
app.use("/api/chat",require("./routes/chatRoutes"))
app.use("/api/leaderboard",require("./routes/leaderboardRoutes"))
app.use("/api/admin",require("./routes/adminRoutes"))

app.use((req,res)=>{
res.status(404).json({message:"Route not found"})
})

app.use((err,req,res,next)=>{
console.error("Unhandled error:",err.message)
recordError({
	message: err.message,
	stack: err.stack,
	source: req.path,
	status: err.status||err.statusCode||500
})
const status=err.status||err.statusCode||500
const message=process.env.NODE_ENV==="production"&&status===500?"Internal server error":err.message
res.status(status).json({message})
})

const DEFAULT_PORT = Number(process.env.PORT) || 5000
const MAX_PORT_RETRIES = 10

const startServer = async () => {
	await bootstrap()

	let port = DEFAULT_PORT
	let attempts = 0

	const listen = () => {
		server.listen(port, () => {
			console.log(`Server running on port ${port}`)
		})
	}

	server.on('error', (err) => {
		if (err && err.code === 'EADDRINUSE') {
			attempts++
			if (attempts <= MAX_PORT_RETRIES) {
				console.warn(`Port ${port} in use, trying port ${port + 1}`)
				port += 1
				setTimeout(listen, 250)
				return
			}
			console.warn(`Ports ${DEFAULT_PORT}-${port} unavailable after ${MAX_PORT_RETRIES} attempts.`)
			console.warn('Falling back to an ephemeral port so the server can start for local development.')
			// Try an ephemeral port assigned by the OS to avoid crashing nodemon in dev
			server.listen(0, () => {
				const addr = server.address()
				console.log(`Server running on ephemeral port ${addr.port}`)
			})
			return
		}
		console.error("Server error:", err && err.message)
		process.exit(1)
	})

	listen()
}

if (require.main === module) {
	startServer().catch((error) => {
		console.error("Unable to start server:", error.message)
		process.exit(1)
	})
}

module.exports = app