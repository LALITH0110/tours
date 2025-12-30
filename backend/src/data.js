const crypto = require("node:crypto")

// In-memory store for demo; replace with a real DB for production use.
const settings = {
  maxTicketsPerStudent: 2,
  fillingFastThreshold: 0.25, // 25% or less remaining => filling-fast
  announcement: "Next tour leaves from Booth A",
}

const tours = [
  {
    id: "tour-1",
    name: "Engineering Campus Tour",
    startTime: "2025-03-15T10:00:00-05:00",
    endTime: "2025-03-15T11:30:00-05:00",
    capacity: 25,
    registered: 17,
    checkedIn: 12,
    paused: false,
    canceled: false,
  },
  {
    id: "tour-2",
    name: "Architecture Showcase",
    startTime: "2025-03-15T11:00:00-05:00",
    endTime: "2025-03-15T12:00:00-05:00",
    capacity: 20,
    registered: 18,
    checkedIn: 4,
    paused: false,
    canceled: false,
  },
  {
    id: "tour-3",
    name: "Business & Technology",
    startTime: "2025-03-15T13:00:00-05:00",
    endTime: "2025-03-15T14:30:00-05:00",
    capacity: 30,
    registered: 12,
    checkedIn: 2,
    paused: false,
    canceled: false,
  },
]

const students = [
  { id: "student-1", name: "John Doe", email: "jdoe@iit.edu", studentId: "A20123456" },
  { id: "student-2", name: "Jane Smith", email: "jsmith@iit.edu", studentId: "A20123457" },
  { id: "student-3", name: "Sam Patel", email: "spatel@iit.edu", studentId: "A20123458" },
  { id: "student-4", name: "Ava Rodriguez", email: "arodriguez@iit.edu", studentId: "A20123459" },
  { id: "student-5", name: "Liam Nguyen", email: "lnguyen@iit.edu", studentId: "A20123460" },
  { id: "student-6", name: "Maya Chen", email: "mchen@iit.edu", studentId: "A20123461" },
  { id: "student-7", name: "Ethan Walker", email: "ewalker@iit.edu", studentId: "A20123462" },
  { id: "student-8", name: "Noah Brooks", email: "nbrooks@iit.edu", studentId: "A20123463" },
  { id: "student-9", name: "Sophia Kim", email: "skim@iit.edu", studentId: "A20123464" },
  { id: "student-10", name: "Olivia Davis", email: "odavis@iit.edu", studentId: "A20123465" },
  { id: "student-11", name: "Isabella Torres", email: "itorres@iit.edu", studentId: "A20123466" },
  { id: "student-12", name: "Lucas Martinez", email: "lmartinez@iit.edu", studentId: "A20123467" },
  { id: "student-13", name: "Amelia Johnson", email: "ajohnson@iit.edu", studentId: "A20123468" },
  { id: "student-14", name: "Mason Clark", email: "mclark@iit.edu", studentId: "A20123469" },
  { id: "student-15", name: "Harper Allen", email: "hallen@iit.edu", studentId: "A20123470" },
  { id: "student-16", name: "Elijah Wright", email: "ewright@iit.edu", studentId: "A20123471" },
  { id: "student-17", name: "Charlotte Scott", email: "cscott@iit.edu", studentId: "A20123472" },
  { id: "student-18", name: "Benjamin Young", email: "byoung@iit.edu", studentId: "A20123473" },
  { id: "student-19", name: "Evelyn Hill", email: "ehill@iit.edu", studentId: "A20123474" },
  { id: "student-20", name: "James Green", email: "jgreen@iit.edu", studentId: "A20123475" },
  { id: "student-21", name: "Abigail Adams", email: "aadams@iit.edu", studentId: "A20123476" },
  { id: "student-22", name: "Henry Perez", email: "hperez@iit.edu", studentId: "A20123477" },
  { id: "student-23", name: "Emily Baker", email: "ebaker@iit.edu", studentId: "A20123478" },
  { id: "student-24", name: "Alexander Price", email: "aprice@iit.edu", studentId: "A20123479" },
  { id: "student-25", name: "Ella Collins", email: "ecollins@iit.edu", studentId: "A20123480" },
  { id: "student-26", name: "Sebastian Rivera", email: "srivera@iit.edu", studentId: "A20123481" },
  { id: "student-27", name: "Victoria Reed", email: "vreed@iit.edu", studentId: "A20123482" },
  { id: "student-28", name: "Daniel Cooper", email: "dcooper@iit.edu", studentId: "A20123483" },
  { id: "student-29", name: "Grace Foster", email: "gfoster@iit.edu", studentId: "A20123484" },
  { id: "student-30", name: "Logan Hayes", email: "lhayes@iit.edu", studentId: "A20123485" },
]

const registrations = [
  {
    id: "reg-1",
    studentId: "student-1",
    tourId: "tour-1",
    tickets: 2,
    code: "A7KF2",
    checkedIn: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "reg-2",
    studentId: "student-2",
    tourId: "tour-1",
    tickets: 1,
    code: "B3MN8",
    checkedIn: true,
    createdAt: new Date().toISOString(),
  },
]

const getStatus = (tour) => {
  if (tour.canceled) return "canceled"
  if (tour.paused) return "paused"
  const remaining = Math.max(tour.capacity - tour.registered, 0)
  if (remaining === 0) return "full"
  const percentRemaining = remaining / tour.capacity
  if (percentRemaining <= 0.1) return "almost-full"
  if (percentRemaining <= settings.fillingFastThreshold) return "filling-fast"
  return "available"
}

const listTours = () =>
  tours.map((tour) => {
    const remaining = Math.max(tour.capacity - tour.registered, 0)
    return {
      ...tour,
      remaining,
      status: getStatus(tour),
    }
  })

const findTour = (id) => listTours().find((t) => t.id === id)

const findStudent = (id) => students.find((s) => s.id === id)

const searchStudents = (query) => {
  if (!query) return students
  const q = query.toLowerCase()
  return students.filter(
    (s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q),
  )
}

const addStudent = ({ name, email, studentId }) => {
  const existing = students.find((s) => s.email.toLowerCase() === email.toLowerCase())
  if (existing) return existing
  const newStudent = { id: `student-${crypto.randomUUID()}`, name, email, studentId }
  students.push(newStudent)
  return newStudent
}

const nextCode = () => crypto.randomUUID().slice(0, 5).toUpperCase()

const createTour = ({ name, startTime, endTime, capacity }) => {
  const newTour = {
    id: `tour-${crypto.randomUUID()}`,
    name,
    startTime,
    endTime,
    capacity,
    registered: 0,
    checkedIn: 0,
    paused: false,
    canceled: false,
  }
  tours.push(newTour)
  return findTour(newTour.id)
}

const updateTour = (tourId, updates) => {
  const tour = tours.find((t) => t.id === tourId)
  if (!tour) return null

  if (typeof updates.capacity === "number") {
    if (updates.capacity < tour.registered) {
      const error = new Error("Capacity cannot be lower than registered count")
      error.code = "INVALID_CAPACITY"
      throw error
    }
    tour.capacity = updates.capacity
  }

  if (typeof updates.name === "string") tour.name = updates.name
  if (typeof updates.startTime === "string") tour.startTime = updates.startTime
  if (typeof updates.endTime === "string") tour.endTime = updates.endTime
  if (typeof updates.paused === "boolean") tour.paused = updates.paused
  if (typeof updates.canceled === "boolean") tour.canceled = updates.canceled

  return findTour(tourId)
}

const overrideCapacity = (tourId, capacity) => updateTour(tourId, { capacity })

const pauseTour = (tourId) => updateTour(tourId, { paused: true })

const resumeTour = (tourId) => updateTour(tourId, { paused: false })

const cancelTour = (tourId) => updateTour(tourId, { canceled: true, paused: true })

const uncancelTour = (tourId) => updateTour(tourId, { canceled: false, paused: false })

const updateSettings = ({ maxTicketsPerStudent, fillingFastThreshold, announcement }) => {
  if (typeof maxTicketsPerStudent === "number") settings.maxTicketsPerStudent = maxTicketsPerStudent
  if (typeof fillingFastThreshold === "number") {
    settings.fillingFastThreshold = fillingFastThreshold > 1 ? fillingFastThreshold / 100 : fillingFastThreshold
  }
  if (typeof announcement === "string") settings.announcement = announcement
  return settings
}

const addRegistration = ({ studentId, tourId }) => {
  const tour = tours.find((t) => t.id === tourId)
  if (!tour) throw new Error("Tour not found")
  if (tour.canceled) throw new Error("Tour is canceled")
  if (tour.paused) throw new Error("Tour is paused")
  const existingForTour = registrations.find((r) => r.studentId === studentId && r.tourId === tourId)
  if (existingForTour) {
    const error = new Error("Student already registered for this tour")
    error.code = "ALREADY_REGISTERED"
    throw error
  }
  const studentTourCount = new Set(
    registrations.filter((r) => r.studentId === studentId).map((r) => r.tourId),
  ).size
  if (studentTourCount >= settings.maxTicketsPerStudent) {
    const error = new Error("Student already registered for maximum tours")
    error.code = "TOUR_LIMIT_REACHED"
    throw error
  }
  const remaining = tour.capacity - tour.registered
  if (remaining < 1) {
    const error = new Error("Not enough capacity")
    error.code = "INSUFFICIENT_CAPACITY"
    throw error
  }
  const student = findStudent(studentId)
  if (!student) throw new Error("Student not found")

  const registration = {
    id: `reg-${crypto.randomUUID()}`,
    studentId,
    tourId,
    tickets: 1,
    code: nextCode(),
    checkedIn: false,
    createdAt: new Date().toISOString(),
  }
  registrations.push(registration)
  tour.registered += 1
  return { registration, tour: findTour(tourId) }
}

const listRegistrations = (tourId, studentId) => {
  return registrations
    .filter((r) => (tourId ? r.tourId === tourId : true))
    .filter((r) => (studentId ? r.studentId === studentId : true))
    .map((r) => ({
      ...r,
      student: findStudent(r.studentId),
      tour: findTour(r.tourId),
    }))
}

const toggleCheckIn = (registrationId) => {
  const reg = registrations.find((r) => r.id === registrationId)
  if (!reg) return null
  reg.checkedIn = !reg.checkedIn
  const tour = tours.find((t) => t.id === reg.tourId)
  if (tour) {
    tour.checkedIn += reg.checkedIn ? reg.tickets : -reg.tickets
    tour.checkedIn = Math.max(tour.checkedIn, 0)
  }
  return {
    ...reg,
    student: findStudent(reg.studentId),
    tour: findTour(reg.tourId),
  }
}

const removeRegistration = (registrationId) => {
  const index = registrations.findIndex((r) => r.id === registrationId)
  if (index === -1) return null
  const reg = registrations[index]
  registrations.splice(index, 1)
  const tour = tours.find((t) => t.id === reg.tourId)
  if (tour) {
    tour.registered = Math.max(tour.registered - 1, 0)
    if (reg.checkedIn) {
      tour.checkedIn = Math.max(tour.checkedIn - 1, 0)
    }
  }
  return reg
}

module.exports = {
  settings,
  listTours,
  findTour,
  searchStudents,
  addStudent,
  createTour,
  updateTour,
  overrideCapacity,
  pauseTour,
  resumeTour,
  cancelTour,
  uncancelTour,
  updateSettings,
  addRegistration,
  listRegistrations,
  toggleCheckIn,
  removeRegistration,
}
