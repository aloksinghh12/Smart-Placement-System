const mongoose=require("mongoose")
const {MongoMemoryServer}=require("mongodb-memory-server")

let memoryServer

const canUseInMemoryFallback = () => {
	const isProduction = process.env.NODE_ENV === 'production'
	const isVercel = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV)
	return !isProduction && !isVercel
}

const connectDB = async (uri) => {
	// If a connection URI is provided, try connecting to it first.
	if (uri) {
		try {
			await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
			console.log('MongoDB Connected')
			return 'atlas'
		} catch (err) {
			if (!canUseInMemoryFallback()) {
				throw new Error(`MongoDB connection failed: ${err.message}`)
			}

			console.error('MongoDB connection failed, falling back to in-memory MongoDB:', err.message)
		}
	} else {
		if (!canUseInMemoryFallback()) {
			throw new Error('MONGO_URI is required in production')
		}

		console.warn('MONGO_URI not provided — starting in-memory MongoDB for development')
	}

	// Start or reuse an in-memory MongoDB instance for local development / CI.
	if (!memoryServer) {
		memoryServer = await MongoMemoryServer.create()
	}

	await mongoose.connect(memoryServer.getUri())
	console.log('In-memory MongoDB Connected')
	return 'memory'
}

module.exports=connectDB