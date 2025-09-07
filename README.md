## Campus Event Management Platform

This is a prototype I built as part of the Campus Drive Assignment by Webknot Technologies.
The idea is to design a simple system where colleges can create events, students can register, and we can track attendance and feedback, with a few useful reports at the end.

## Features

1. Create colleges and events
2. Register students for events
3. Mark student attendance
4. Collect feedback (rating 1–5)
5. Generate reports:
    - Event popularity (registrations per event)
    - Student participation (events attended)
    - Top active students
    - Attendance percentage per event
    - Average feedback score per event

## Tech Stack
- Node.js + Express → for the API
- SQLite → lightweight database that’s easy to set up and manage
- Optional (Created: Frontend: Simple HTML interface (index.html) for quick interaction with APIs) -> /public/index.html

## Setup Instructions

1. Clone the repo:

    git clone <repo-url>
    cd campus-event-management

2. Install dependencies

    npm install

3. Start the server

    node app.js

4. Server runs on:

    http://localhost:3000

5. Using the Frontend
    
    You can access the simple interface at: http://localhost:3000/index.html

## API ENDPOINTS 

1. Core APIs
- POST /api/colleges → Add a college
- POST /api/students → Add a student
- POST /api/events → Create an event
- POST /api/students/register → Register a student for an event
- POST /api/attendance → Mark attendance
- POST /api/feedback → Submit feedback

2. Reports

- GET /api/reports/event-popularity → Total registrations per event
- GET /api/reports/student-participation → Events attended by each student
- GET /api/reports/top-active-students → Top 3 most active students
- GET /api/reports/attendance-percentage → Attendance % per event
- GET /api/reports/average-feedback → Average feedback score per event

## Flow of my Prototype
1. Create a college
2. Add students under that college
3. Create an event
4. Register students for the event
5. Mark attendance after the event
6. Collect feedback from students
7. Run the reports to analyze participation, attendance %, and feedback

## Assumptions & Edge Cases

- Each student can register only once per event (enforced at API level).  
- Feedback is optional; reports calculate averages only from submitted ratings.  
- Cancelled events are not currently supported in this prototype.