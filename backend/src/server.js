const express = require("express")
const cors = require("cors")

const {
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
} = require("./data")

const app = express()
app.use(cors())
app.use(express.json())

app.get("/health", (_req, res) => {
  res.json({ status: "ok" })
})

app.get("/settings", (_req, res) => {
  res.json({ data: settings })
})

app.patch("/settings", (req, res) => {
  const { maxTicketsPerStudent, fillingFastThreshold, announcement } = req.body || {}
  if (maxTicketsPerStudent !== undefined) {
    const max = Number.parseInt(maxTicketsPerStudent, 10)
    if (!Number.isFinite(max) || max < 1) {
      return res.status(400).json({ error: "maxTicketsPerStudent must be a positive integer" })
    }
  }
  if (fillingFastThreshold !== undefined) {
    const threshold = Number.parseFloat(fillingFastThreshold)
    if (!Number.isFinite(threshold) || threshold <= 0) {
      return res.status(400).json({ error: "fillingFastThreshold must be a positive number" })
    }
  }
  const updated = updateSettings({ maxTicketsPerStudent, fillingFastThreshold, announcement })
  res.json({ data: updated })
})

app.get("/tours", (_req, res) => {
  res.json({ data: listTours() })
})

app.get("/tours/:id", (req, res) => {
  const tour = findTour(req.params.id)
  if (!tour) return res.status(404).json({ error: "Tour not found" })
  res.json({ data: tour })
})

app.post("/tours", (req, res) => {
  const { name, startTime, endTime, capacity } = req.body || {}
  if (!name || !startTime || !endTime) {
    return res.status(400).json({ error: "name, startTime, and endTime are required" })
  }
  const cap = Number.parseInt(capacity, 10)
  if (!Number.isFinite(cap) || cap < 1) {
    return res.status(400).json({ error: "capacity must be a positive integer" })
  }
  const created = createTour({ name, startTime, endTime, capacity: cap })
  res.status(201).json({ data: created })
})

app.patch("/tours/:id", (req, res) => {
  const { name, startTime, endTime, capacity, paused, canceled } = req.body || {}
  try {
    const updated = updateTour(req.params.id, {
      name,
      startTime,
      endTime,
      capacity: capacity !== undefined ? Number.parseInt(capacity, 10) : undefined,
      paused,
      canceled,
    })
    if (!updated) return res.status(404).json({ error: "Tour not found" })
    res.json({ data: updated })
  } catch (err) {
    if (err.code === "INVALID_CAPACITY") {
      return res.status(400).json({ error: err.message })
    }
    return res.status(400).json({ error: err.message || "Unable to update tour" })
  }
})

app.post("/tours/:id/override-capacity", (req, res) => {
  const { capacity } = req.body || {}
  const cap = Number.parseInt(capacity, 10)
  if (!Number.isFinite(cap) || cap < 1) {
    return res.status(400).json({ error: "capacity must be a positive integer" })
  }
  try {
    const updated = overrideCapacity(req.params.id, cap)
    if (!updated) return res.status(404).json({ error: "Tour not found" })
    res.json({ data: updated })
  } catch (err) {
    if (err.code === "INVALID_CAPACITY") {
      return res.status(400).json({ error: err.message })
    }
    return res.status(400).json({ error: err.message || "Unable to override capacity" })
  }
})

app.post("/tours/:id/pause", (req, res) => {
  const updated = pauseTour(req.params.id)
  if (!updated) return res.status(404).json({ error: "Tour not found" })
  res.json({ data: updated })
})

app.post("/tours/:id/resume", (req, res) => {
  const updated = resumeTour(req.params.id)
  if (!updated) return res.status(404).json({ error: "Tour not found" })
  res.json({ data: updated })
})

app.post("/tours/:id/cancel", (req, res) => {
  const updated = cancelTour(req.params.id)
  if (!updated) return res.status(404).json({ error: "Tour not found" })
  res.json({ data: updated })
})

app.post("/tours/:id/uncancel", (req, res) => {
  const updated = uncancelTour(req.params.id)
  if (!updated) return res.status(404).json({ error: "Tour not found" })
  res.json({ data: updated })
})

app.get("/students", (req, res) => {
  const { q } = req.query
  res.json({ data: searchStudents(q ? String(q) : "") })
})

app.post("/students", (req, res) => {
  const { name, email, studentId } = req.body || {}
  if (!name || !email || !studentId) {
    return res.status(400).json({ error: "name, email, and studentId are required" })
  }
  const student = addStudent({ name, email, studentId })
  res.status(201).json({ data: student })
})

app.get("/registrations", (req, res) => {
  const { tourId, studentId } = req.query
  res.json({
    data: listRegistrations(tourId ? String(tourId) : undefined, studentId ? String(studentId) : undefined),
  })
})

app.post("/registrations", (req, res) => {
  const { tourId, studentId, student } = req.body || {}
  if (!tourId) return res.status(400).json({ error: "tourId is required" })

  let finalStudentId = studentId
  if (!finalStudentId) {
    if (!student || !student.name || !student.email || !student.studentId) {
      return res.status(400).json({ error: "studentId or student object is required" })
    }
    const created = addStudent({
      name: student.name,
      email: student.email,
      studentId: student.studentId,
    })
    finalStudentId = created.id
  }

  try {
    const { registration, tour } = addRegistration({ studentId: finalStudentId, tourId })
    return res.status(201).json({ data: { registration, tour } })
  } catch (err) {
    if (err.code === "INSUFFICIENT_CAPACITY") {
      return res.status(409).json({ error: "Not enough capacity" })
    }
    if (err.code === "ALREADY_REGISTERED") {
      return res.status(409).json({ error: "Student already registered for this tour" })
    }
    if (err.code === "TOUR_LIMIT_REACHED") {
      return res.status(409).json({ error: "Student already registered for maximum tours" })
    }
    return res.status(400).json({ error: err.message || "Unable to create registration" })
  }
})

app.patch("/registrations/:id/checkin", (req, res) => {
  const updated = toggleCheckIn(req.params.id)
  if (!updated) return res.status(404).json({ error: "Registration not found" })
  res.json({ data: updated })
})

app.delete("/registrations/:id", (req, res) => {
  const removed = removeRegistration(req.params.id)
  if (!removed) return res.status(404).json({ error: "Registration not found" })
  res.json({ data: removed })
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: "Internal server error" })
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`)
})
