# Smart Digital Attendance & Performance Tracking System
## How to Run This Project

---

## Prerequisites

Make sure the following are installed on your machine before starting:

| Tool | Version | Check Command |
|------|---------|---------------|
| Java JDK | 17 or higher | `java -version` |
| Maven | 3.6 or higher | `mvn -version` |
| Node.js | 18 or higher | `node -version` |
| npm | 9 or higher | `npm -version` |
| PostgreSQL | 14 or higher | `psql --version` |

---

## Step 1 — Set Up the PostgreSQL Database

Open a terminal and log into PostgreSQL:

```bash
psql -U postgres
```

Then run the following SQL commands:

```sql
CREATE DATABASE smart_attendance;
\q
```

> If your PostgreSQL username is not `postgres`, update it in the config file (see Step 2).

---

## Step 2 — Configure the Backend Database Connection

Open this file:

```
backend/src/main/resources/application.properties
```

Edit the following lines to match your PostgreSQL credentials:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/smart_attendance
spring.datasource.username=postgres
spring.datasource.password=password
```

Change `postgres` and `password` to your actual PostgreSQL username and password.

---

## Step 3 — Run the Backend (Spring Boot)

Open a terminal and navigate to the backend folder:

```bash
cd backend
```

Run the Spring Boot application. Use whichever command works on your machine:

```bash
# Option 1 — using the Maven wrapper (recommended)
./mvnw spring-boot:run

# Option 2 — using system Maven (if mvnw is missing or gives permission error)
mvn spring-boot:run
```

If you get `./mvnw: No such file or directory`, use `mvn spring-boot:run` instead.

If you get `Permission denied` on the wrapper, fix it first:

```bash
chmod +x mvnw
./mvnw spring-boot:run
```

> The first time you run this, Maven will download all dependencies. This may take a few minutes.

You should see this message when it is ready:

```
Started SmartAttendanceApplication in X.XXX seconds
```

The backend API will be running at:

```
http://localhost:8080
```

> Keep this terminal open. Do not close it while using the app.

---

## Step 4 — Install Frontend Dependencies

Open a **second terminal** and navigate to the frontend folder:

```bash
cd frontend
```

Install all npm packages:

```bash
npm install
```

> This only needs to be done once. Skip this step on future runs.

---

## Step 5 — Run the Frontend (React + Vite)

Still inside the `frontend` folder, start the development server:

```bash
npm run dev
```

You should see:

```
  VITE v5.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

---

## Step 6 — Open the App in Your Browser

Open your browser and go to:

```
http://localhost:5173
```

The Smart Attendance System dashboard will load.

---

## How to Use the System

### Dashboard
- Shows total students, total sessions, average attendance rate, and perfect attendance count.
- Displays a bar chart of attendance by department.

### Students
- Click **+ Add Student** to enroll a new student.
- Fill in Student ID, name, department, year level, and optional fields.
- Use the search bar to find students by name or student ID.
- Click **Edit** to update student details.
- Click the **Active/Inactive** badge to toggle a student's enrollment status.
- Click **Delete** to permanently remove a student.

### Sessions
- Click **+ New Session** to create a class or lecture session.
- Each session requires a subject name and date.
- After marking attendance, the session table shows Present / Absent / Late / Excused counts.
- Click **Edit** to change session details.
- Click **Delete** to remove a session and all its attendance records.

### Attendance
1. Select a session from the dropdown.
2. For each student, click one of the four status buttons: **Present**, **Absent**, **Late**, or **Excused**.
3. Click **Save All** to submit all statuses at once.
4. Use the **Edit** link on an existing record to update the status or add remarks.
5. Use the **Del** link to remove a specific record.

### Reports
- Shows each student's attendance percentage and performance grade.
- Click **View** on any row to open a detailed report with a pie chart and session-by-session history.
- Check **Show low attendance only** and set a threshold (default 75%) to filter at-risk students.

---

## Stopping the App

- To stop the **backend**: press `Ctrl + C` in the backend terminal.
- To stop the **frontend**: press `Ctrl + C` in the frontend terminal.

---

## Running Both Together (Quick Reference)

```bash
# Terminal 1 — Backend
cd backend
mvn spring-boot:run          # or: ./mvnw spring-boot:run

# Terminal 2 — Frontend
cd frontend
npm install   # first time only
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## API Endpoints (Reference)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/{id}` | Update a student |
| DELETE | `/api/students/{id}` | Delete a student |
| GET | `/api/attendance/sessions` | Get all sessions |
| POST | `/api/attendance/sessions` | Create a session |
| POST | `/api/attendance/records/bulk` | Bulk mark attendance |
| GET | `/api/reports/dashboard` | Dashboard statistics |
| GET | `/api/reports/students` | All student reports |
| GET | `/api/reports/students/{id}` | Single student report |

---

## Common Errors and Fixes

### Backend fails to start — cannot connect to database
- Make sure PostgreSQL is running.
- Verify the username and password in `application.properties`.
- Confirm the database `smart_attendance` was created.

### Port 8080 already in use
Change the backend port in `application.properties`:
```properties
server.port=8081
```
Then update `frontend/vite.config.js`:
```js
proxy: { '/api': { target: 'http://localhost:8081' } }
```

### Port 5173 already in use
Vite will automatically try the next available port (5174, 5175, etc.) and print the actual URL in the terminal.

### npm install fails
Make sure Node.js 18+ is installed. Try deleting the `node_modules` folder and running `npm install` again.

### `mvnw` permission denied (Linux / Mac)
```bash
chmod +x mvnw
```

---

## Project Folder Structure

```
smart_attendence/
├── backend/                         Spring Boot Maven project
│   ├── src/main/java/com/attendance/
│   │   ├── model/                   JPA entity classes (Student, Session, Record)
│   │   ├── repository/              Spring Data JPA repositories
│   │   ├── service/                 Business logic interfaces and implementations
│   │   ├── controller/              REST API controllers
│   │   ├── dto/                     Data Transfer Objects
│   │   └── config/                  CORS configuration
│   └── src/main/resources/
│       └── application.properties   Database and server config
│
└── frontend/                        React + Vite + Tailwind project
    └── src/
        ├── pages/                   Dashboard, Students, Sessions, Attendance, Reports
        ├── components/              Reusable UI components (Modal, Toast, Sidebar)
        ├── services/                API call functions
        └── api/                     Axios base configuration
```
