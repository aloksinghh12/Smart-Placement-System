const fs = require('fs/promises')
const pdfParse = require('pdf-parse')

const extractEmails = (text) => text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g) || []
const extractPhones = (text) => text.match(/(?:\+91[-\s]?)?[6-9]\d{9}/g) || []
const extractCgpa = (text) => {
  const match = text.match(/(?:CGPA|cgpa|GPA|gpa)\s*[:\-]?\s*(\d+(?:\.\d+)?)/)
  return match ? match[1] : ''
}

const extractSkills = (text) => {
  const skillKeywords = [
    'javascript', 'typescript', 'react', 'node', 'express', 'mongodb', 'mysql', 'sql',
    'html', 'css', 'tailwind', 'bootstrap', 'python', 'java', 'c++', 'c', 'spring',
    'docker', 'kubernetes', 'aws', 'git', 'github', 'rest api', 'graphql', 'redux',
    'data structures', 'algorithms', 'machine learning', 'communication', 'teamwork'
  ]

  const lower = text.toLowerCase()
  return skillKeywords.filter((skill) => lower.includes(skill))
}

const extractSections = (text, sectionNames) => {
  const result = []
  sectionNames.forEach((sectionName) => {
    const regex = new RegExp(`${sectionName}[\s\S]{0,250}`, 'ig')
    const matches = text.match(regex) || []
    matches.forEach((match) => result.push(match.trim()))
  })
  return result.slice(0, 5)
}

const parseResumeBuffer = async (buffer, fileName = '') => {
  const parsed = fileName.toLowerCase().endsWith('.pdf') ? await pdfParse(buffer) : { text: buffer.toString('utf8') }
  const text = parsed.text || ''

  return {
    rawText: text,
    emails: extractEmails(text),
    phones: extractPhones(text),
    cgpa: extractCgpa(text),
    skills: extractSkills(text),
    education: extractSections(text, ['education', 'academic', 'qualification']),
    projects: extractSections(text, ['project', 'projects']),
    experience: extractSections(text, ['experience', 'internship', 'work experience'])
  }
}

const parseResumeFile = async (filePath) => {
  const buffer = await fs.readFile(filePath)
  return parseResumeBuffer(buffer, filePath)
}

module.exports = {
  parseResumeBuffer,
  parseResumeFile
}
