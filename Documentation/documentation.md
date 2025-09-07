## Campus Event Management Platform

## Assumptions & Decisions
1.	Database Choice →
    o	I chose SQLite because it is lightweight, requires no setup, and works well for prototypes.
    o	Easy to package the .db file along with the code for submission.
    o	For production, I would recommend PostgreSQL or MySQL for scalability.

2.	Data Model →
    o	Tables: colleges, students, events, registrations, attendance, feedback.
    o	Relationships: One college → many students & events, one student → many registrations, one registration → one attendance + one feedback.

3.	Constraints & Validation →
    o	Used UNIQUE(student_id, event_id) to prevent duplicate registrations.
    o	feedback.rating has a constraint CHECK (rating BETWEEN 1 AND 5) to ensure only valid feedback.
    o	Attendance defaults to false, only set to true when a student actually attends.

4.	Scale Assumption →
    o	About 50 colleges × 500 students each = 25,000 students.
    o	Each semester: ~20 events per college → ~1,000 total events.
    o	SQLite can handle this for demo purposes; larger DB engines required for real use.

5.	Unique IDs →
    o	Every entity uses INTEGER PRIMARY KEY AUTOINCREMENT.
    o	IDs are unique system-wide, not just within a college.

---------------------------------------------------------------------------------------------

## Use of LLM Tools
•	I used ChatGPT and Deepseek to brainstorm and refine the design:
    o	Helped create the database schema.
    o	Drafted API endpoints.
    o	Suggested queries for reports (event popularity, student participation, top active students).
    o	Generated ER diagram and sequence diagram visuals.

---------------------------------------------------------------------------------------------

## Following vs Deviating from AI Suggestions
•	Followed:

    o	Adopted the suggestion of using UNIQUE(student_id, event_id) instead of checking manually for duplicate registrations.
    o	Used AI’s SQL queries for generating reports (with minor adjustments).
    o	Accepted the schema with feedback and attendance tables linked to registrations.

•	Deviated:

    o	AI suggested some additional features (e.g., cancelled events, separate admin roles) → I noted them as future scope but did not implement, since they were not required for the prototype.
    o	Adjusted queries slightly in SQLite syntax when errors appeared (COUNT(r.id) vs COUNT(*)).
    o	Kept the project API-only backend with optional UI mockups instead of building a full frontend, because the task emphasized a working prototype.
 
## AI CONVERSATIONS
 ![alt text](image.png)
 
 ![alt text](image-1.png)

 ![alt text](image-2.png)

 ![alt text](image-3.png)
