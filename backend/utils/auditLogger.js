const Activity = require('../models/Activity')

const logActivity = async ({
  actorId,
  actorRole,
  action,
  entityType = '',
  entityId = null,
  details = {},
  req
}) => {
  if (!actorId || !actorRole || !action) {
    return null
  }

  try {
    return await Activity.create({
      actorId,
      actorRole,
      action,
      entityType,
      entityId,
      details,
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || '',
      userAgent: req?.headers?.['user-agent'] || ''
    })
  } catch (error) {
    return null
  }
}

module.exports = {
  logActivity
}