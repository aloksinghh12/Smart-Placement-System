const mongoose = require('mongoose')

const JobSchema = new mongoose.Schema(
	{
		title: { type: String, required: true, trim: true },
		companyName: { type: String, default: '' },
		description: { type: String, required: true },
		skills: [String],
		skillsRequired: [String],
		requiredSkills: [String],
		location: String,
		employmentType: String,
		jobType: String,
		salary: String,
		deadline: Date,
		minimumCGPA: { type: String, default: '' },
		branchEligibility: { type: [String], default: [] },
		backlogAllowed: { type: Boolean, default: true },
		company: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Company'
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User'
		},
		createdByAdmin: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User'
		},
		matchScore: { type: Number, default: 0 },
		eligibleStudents: { type: [mongoose.Schema.Types.ObjectId], ref: 'Student', default: [] }
	},
	{ timestamps: true }
)

module.exports = mongoose.model('Job', JobSchema)