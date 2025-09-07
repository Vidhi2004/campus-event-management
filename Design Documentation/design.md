## DESIGN DOCUMENT

1. Overview
The Campus Event Management system is a web-based platform to streamline event handling at universities. It supports student registration, event management, attendance tracking, and feedback collection, providing administrators and organizers with a centralized dashboard.

-------------------------------------------------------------------------------------------------------------------------------------

2. Assumptions & Decisions
    •	Technology stack: Node.js + Express (backend), SQLite (lightweight DB).
    •	Database choice: SQLite chosen for simplicity and portability. Can be scaled later to PostgreSQL/MySQL.
    •	Authentication: Not implemented in this version; assumed to be handled externally or via student roll numbers.
    •	Event capacity: Each event has a maximum capacity. Registrations beyond this are disallowed.
    •	AI brainstorming: ChatGPT and DeepSeek was used to structure endpoints and improve documentation. Some suggestions (e.g., using PostgreSQL or adding authentication middleware) were deferred for simplicity in the prototype.

-------------------------------------------------------------------------------------------------------------------------------------

3. System Architecture

## Components:
1.	Frontend (future scope) – Students and admins interact through a UI.
2.	Backend API (Node.js/Express) – Handles core business logic.
3.	Database (SQLite) – Stores students, events, registrations, attendance, and feedback.

-------------------------------------------------------------------------------------------------------------------------------------

4. Database Schema

Students:
Field	Type	Notes
student_id	INTEGER	PK, Auto Increment
name	TEXT	Required
email	TEXT	Unique

Events:
Field	Type	Notes
event_id	INTEGER	PK, Auto Increment
organizer_id	INTEGER	Ref to organizer (future scope)
name	TEXT	Required
type	TEXT	Workshop, Seminar, etc.
date	TEXT	YYYY-MM-DD
capacity	INTEGER	Max seats

Registrations:
Field	Type	Notes
registration_id	INTEGER	PK
student_id	INTEGER	FK → students
event_id	INTEGER	FK → events

Attendance:
Field	Type	Notes
attendance_id	INTEGER	PK
registration_id	INTEGER	FK → registrations
attended	BOOLEAN	true/false

Feedback:
Field	Type	Notes
feedback_id	INTEGER	PK
registration_id	INTEGER	FK → registrations
rating	INTEGER	1–5

---------------------------------------------------------------------------------------------------------------------------------------

5. API Endpoints

Student Management
•	POST /api/students → Add new student
•	GET /api/students → View all students

Event Management
•	POST /api/events → Add new event
•	GET /api/events → View all events

Registrations
•	POST /api/students/register → Register student for event
•	Business rule: Reject if event is full

Attendance
•	POST /api/attendance → Mark attendance

Feedback
•	POST /api/feedback → Submit event feedback

Reports:
Event Popularity Report
    GET /api/reports/event-popularity

Student Participation Report
    GET /api/reports/student-participation

Top 3 Most Active Students
    GET /api/reports/top-active-students

---------------------------------------------------------------------------------------------------------------------------------------

6. Data Flow
    1. Student registers for event → Entry in registrations.
    2. Attendance marked → attendance updated.
    3. Feedback collected → Stored in feedback.

Admin can then query reports like:
    •	List of students per event
    •	Attendance statistics
    •	Event feedback averages

------------------------------------------------------------------------------------------------------------------------------------

7. Future Enhancements
    •	Authentication + role-based access (Admin vs Student).
    •	Dashboard with charts for analytics.
    •	Notifications (email/SMS) for reminders.
    •	Integration with Google Calendar/Meet.

------------------------------------------------------------------------------------------------------------------------------------

8. Deviation from AI Suggestions
    •	AI suggested PostgreSQL for scalability → I chose SQLite for simplicity.
    •	AI suggested middleware validation → For prototype, validation is minimal.
    •	AI suggested JWT auth → Not implemented yet.

------------------------------------------------------------------------------------------------------------------------------------

## Database Schema

-- Colleges Table
CREATE TABLE IF NOT EXISTS colleges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    college_id INTEGER,
    name TEXT NOT NULL,
    email TEXT,
    FOREIGN KEY(college_id) REFERENCES colleges(id)
);

-- Events Table
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    college_id INTEGER,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    event_date TEXT,
    max_capacity INTEGER,
    FOREIGN KEY(college_id) REFERENCES colleges(id)
);

-- Registrations Table (linking Students & Events)
CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    event_id INTEGER,
    UNIQUE(student_id, event_id),
    FOREIGN KEY(student_id) REFERENCES students(id),
    FOREIGN KEY(event_id) REFERENCES events(id)
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id INTEGER,
    attended BOOLEAN,
    FOREIGN KEY(registration_id) REFERENCES registrations(id)
);

-- Feedback Table
CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id INTEGER,
    rating INTEGER CHECK(rating >= 1 AND rating <= 5),
    FOREIGN KEY(registration_id) REFERENCES registrations(id)
);

## Core Queries

1. Insert College
INSERT INTO colleges (name) VALUES (?);

2. Insert Student
INSERT INTO students (name, email, college_id) VALUES (?,?,?);

3. Insert Event
INSERT INTO events (college_id, name, type, event_date, max_capacity) 
VALUES (?,?,?,?,?);

4. Register Student for Event
INSERT INTO registrations (student_id, event_id) VALUES (?,?);

5. Mark Attendance
INSERT INTO attendance (registration_id, attended) VALUES (?,?);

6. Submit Feedback
INSERT INTO feedback (registration_id, rating) VALUES (?,?);

## Reporting Queries

1. Event Popularity (Registrations per Event)

SELECT e.name, COUNT(r.id) AS total_registrations
FROM events e
LEFT JOIN registrations r ON e.id = r.event_id
GROUP BY e.id
ORDER BY total_registrations DESC;

2. Student Participation (Events Attended)

SELECT s.name, COUNT(a.id) AS events_attended
FROM students s
JOIN registrations r ON s.id = r.student_id
JOIN attendance a ON r.id = a.registration_id
WHERE a.attended = 1
GROUP BY s.id
ORDER BY events_attended DESC;

3. Top 3 Active Students

SELECT s.id AS student_id, s.name, COUNT(a.id) AS events_attended
FROM students s
JOIN registrations r ON s.id = r.student_id
JOIN attendance a ON r.id = a.registration_id
WHERE a.attended = 1
GROUP BY s.id
ORDER BY events_attended DESC
LIMIT 3;

## ER DIAGRAM
![alt text](image.png)

## Relationships Between Tables 
![alt text](image-1.png)

## SEQUENCE DIAGRAM:
![alt text](image-2.png)

## Admin Portal (Web)- UI mockup/wireframe:
![alt text](image-3.png)

## Student App (Mobile) - UI mockup/wireframe:
1. Screensize 1
![alt text](image-4.png)
 
2. Screensize 2
![alt text](image-5.png)