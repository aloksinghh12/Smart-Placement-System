const PlacementDrive = require("../models/PlacementDrive")
const Student = require("../models/Student")
const { emitNotification } = require('../utils/realtime')
const { logActivity } = require('../utils/auditLogger')

exports.createDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.create({
      companyName: req.body.companyName,
      driveDate: req.body.driveDate,
      eligibilityCriteria: req.body.eligibilityCriteria,
      description: req.body.description,
      location: req.body.location,
      registrationLink: req.body.registrationLink,
      status: req.body.status || "Upcoming",
      createdByAdmin: req.user.id
    })

    void logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'placement drive created',
      entityType: 'drive',
      entityId: drive._id,
      details: { companyName: drive.companyName, status: drive.status },
      req
    })

    emitNotification({
      audience: 'student',
      type: 'drive',
      title: 'Placement drive alert',
      message: `${drive.companyName} has a new ${drive.status.toLowerCase()} drive on ${new Date(drive.driveDate).toLocaleDateString()}.`,
      meta: { driveId: drive._id, companyName: drive.companyName }
    })

    return res.status(201).json(drive)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.getDrives = async (req, res) => {
  try {
    const drives = await PlacementDrive.find().sort({ driveDate: 1 })
    return res.json(drives)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.updateDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.findByIdAndUpdate(
      req.params.id,
      {
        companyName: req.body.companyName,
        driveDate: req.body.driveDate,
        eligibilityCriteria: req.body.eligibilityCriteria,
        description: req.body.description,
        location: req.body.location,
        registrationLink: req.body.registrationLink,
        status: req.body.status
      },
      { new: true, runValidators: true }
    )

    if (!drive) {
      return res.status(404).json({ message: "Drive not found" })
    }

    void logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'placement drive updated',
      entityType: 'drive',
      entityId: drive._id,
      details: { companyName: drive.companyName, status: drive.status },
      req
    })

    emitNotification({
      audience: 'student',
      type: 'drive',
      title: 'Placement drive alert',
      message: `${drive.companyName} drive has been updated.`,
      meta: { driveId: drive._id, companyName: drive.companyName }
    })

    return res.json(drive)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.deleteDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.findByIdAndDelete(req.params.id)
    if (!drive) {
      return res.status(404).json({ message: "Drive not found" })
    }

    void logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'placement drive deleted',
      entityType: 'drive',
      entityId: req.params.id,
      details: { companyName: drive.companyName },
      req
    })

    return res.json({ message: "Drive deleted successfully" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.registerDrive = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id })
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" })
    }

    const drive = await PlacementDrive.findById(req.params.id)
    if (!drive) {
      return res.status(404).json({ message: "Drive not found" })
    }

    const alreadyRegistered = drive.registeredStudents.some((id) => id.toString() === student._id.toString())
    if (alreadyRegistered) {
      return res.status(400).json({ message: "Already registered for this drive" })
    }

    drive.registeredStudents.push(student._id)
    await drive.save()

    void logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'drive registration',
      entityType: 'drive',
      entityId: drive._id,
      details: { companyName: drive.companyName },
      req
    })

    return res.json({ message: "Drive registration successful", drive })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}
