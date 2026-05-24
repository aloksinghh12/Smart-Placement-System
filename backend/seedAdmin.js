const path = require("path")
const dotenv = require("dotenv")
const bcrypt = require("bcrypt")

dotenv.config({ path: path.join(__dirname, ".env") })

const connectDB = require("./config/db")
const User = require("./models/User")

const seedAdmin = async () => {
  try {
    await connectDB(process.env.MONGO_URI)

    const email = (process.env.DEFAULT_ADMIN_EMAIL || "admin@gmail.com").toLowerCase()
    const password = process.env.DEFAULT_ADMIN_PASSWORD || "admin123"

    const existing = await User.findOne({ email })
    if (existing) {
      existing.role = "admin"
      if (!existing.password) {
        existing.password = await bcrypt.hash(password, 10)
      }
      await existing.save()
      console.log(`Admin ensured for ${email}`)
      process.exit(0)
    }

    const hash = await bcrypt.hash(password, 10)
    await User.create({
      name: "Placement Admin",
      email,
      password: hash,
      role: "admin"
    })

    console.log(`Default admin created: ${email}`)
    process.exit(0)
  } catch (error) {
    console.error("Unable to seed admin:", error.message)
    process.exit(1)
  }
}

seedAdmin()
