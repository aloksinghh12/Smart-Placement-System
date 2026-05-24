const mongoose = require("mongoose")

const PlacementDriveSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true
    },
    driveDate: {
      type: Date,
      required: true
    },
    eligibilityCriteria: {
      type: String,
      default: ""
    },
    description: {
      type: String,
      default: ""
    },
    location: {
      type: String,
      default: ""
    },
    registrationLink: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["Upcoming", "Open", "Closed", "Completed"],
      default: "Upcoming"
    },
    createdByAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    registeredStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student"
      }
    ]
  },
  { timestamps: true }
)

module.exports = mongoose.model("PlacementDrive", PlacementDriveSchema)
