const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;
app.use(bodyParser.json());

const db = new sqlite3.Database("./event_mgmt.db");

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS colleges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    college_id INTEGER,
    name TEXT NOT NULL,
    email TEXT,
    FOREIGN KEY(college_id) REFERENCES colleges(id)
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    college_id INTEGER,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    event_date TEXT,
    max_capacity INTEGER,
    FOREIGN KEY(college_id) REFERENCES colleges(id)
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    event_id INTEGER,
    UNIQUE(student_id, event_id),
    FOREIGN KEY(student_id) REFERENCES students(id),
    FOREIGN KEY(event_id) REFERENCES events(id)
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id INTEGER,
    attended BOOLEAN,
    FOREIGN KEY(registration_id) REFERENCES registrations(id)
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id INTEGER,
    rating INTEGER CHECK(rating >= 1 AND rating <= 5),
    FOREIGN KEY(registration_id) REFERENCES registrations(id)
  )`);
});

// --- API Endpoints ---
app.post("/api/colleges", (req, res) => {
    const { name } = req.body;
    db.run(`INSERT INTO colleges (name) VALUES (?)`, [name], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ college_id: this.lastID });
    });
});

app.post("/api/students", (req, res) => {
    const { name, email, college_id } = req.body;
    db.run(`INSERT INTO students (name, email, college_id) VALUES (?,?,?)`,
        [name, email, college_id], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ student_id: this.lastID });
        });
});

app.post("/api/events", (req, res) => {
    const { college_id, name, type, event_date, max_capacity } = req.body;
    db.run(`INSERT INTO events (college_id, name, type, event_date, max_capacity) VALUES (?,?,?,?,?)`,
        [college_id, name, type, event_date, max_capacity], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ event_id: this.lastID });
        });
});

app.post("/api/students/register", (req, res) => {
    const { student_id, event_id } = req.body;
    db.run(`INSERT INTO registrations (student_id, event_id) VALUES (?,?)`,
        [student_id, event_id], function (err) {
            if (err) {
                if (err.code === "SQLITE_CONSTRAINT") {
                    return res.status(400).json({ error: "Student already registered" });
                }
                return res.status(500).json({ error: err.message });
            }
            res.json({ registration_id: this.lastID });
        });
});

app.post("/api/attendance", (req, res) => {
    const { registration_id, attended } = req.body;
    db.run(`INSERT INTO attendance (registration_id, attended) VALUES (?,?)`,
        [registration_id, attended], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ attendance_id: this.lastID });
        });
});

app.post("/api/feedback", (req, res) => {
    const { registration_id, rating } = req.body;
    db.run(`INSERT INTO feedback (registration_id, rating) VALUES (?,?)`,
        [registration_id, rating], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ feedback_id: this.lastID });
        });
});

// Reports
app.get("/api/reports/event-popularity", (req, res) => {
    db.all(`SELECT e.name, COUNT(r.id) as total_registrations
          FROM events e
          LEFT JOIN registrations r ON e.id = r.event_id
          GROUP BY e.id
          ORDER BY total_registrations DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/reports/student-participation", (req, res) => {
    db.all(`SELECT s.name, COUNT(a.id) as events_attended
          FROM students s
          JOIN registrations r ON s.id = r.student_id
          JOIN attendance a ON r.id = a.registration_id
          WHERE a.attended = 1
          GROUP BY s.id
          ORDER BY events_attended DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/reports/top-active-students", (req, res) => {
    db.all(`SELECT s.id AS student_id, s.name, COUNT(a.id) AS events_attended
          FROM students s
          JOIN registrations r ON s.id = r.student_id
          JOIN attendance a ON r.id = a.registration_id
          WHERE a.attended = 1
          GROUP BY s.id
          ORDER BY events_attended DESC
          LIMIT 3`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// ✅ Attendance percentage per event
app.get("/api/reports/attendance-percentage", (req, res) => {
    db.all(`SELECT e.name,
                   COUNT(a.id) * 100.0 / COUNT(r.id) AS attendance_percentage
            FROM events e
            LEFT JOIN registrations r ON e.id = r.event_id
            LEFT JOIN attendance a ON r.id = a.registration_id AND a.attended = 1
            GROUP BY e.id`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// ✅ Average feedback score per event
app.get("/api/reports/average-feedback", (req, res) => {
    db.all(`SELECT e.name,
                   ROUND(AVG(f.rating), 2) AS avg_feedback
            FROM events e
            LEFT JOIN registrations r ON e.id = r.event_id
            LEFT JOIN feedback f ON r.id = f.registration_id
            GROUP BY e.id`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});


app.get("/", (req, res) => res.send("Campus Event Management API running"));
app.use(express.static("public"));

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
