# AttendEase — Student Attendance System

A lightweight, browser-based student attendance management system. No backend, no database — all data is stored locally in the browser using `localStorage`.

## Features

- **Authentication** — Sign up / Log in with email and password. Supports "Remember me" and password strength indicator.
- **Dashboard** — Live stats: total students, present/absent count today, and attendance rate. Shows today's summary and recent activity.
- **Student Management** — Add, edit, and delete students (name, roll number, class/section, email). Live search and per-student attendance percentage.
- **Mark Attendance** — Select a date, then mark each student as Present, Late, or Absent. Bulk "All Present / All Absent" buttons. Saves per date.
- **Reports** — Filter by date range and student. Student-wise summary table and day-wise records table. Export to CSV.

## Tech Stack

| Layer | Details |
|---|---|
| HTML | `login.html` (auth), `index.html` (main app) |
| CSS | `style.css` (custom, no framework) |
| JavaScript | `app.js` (vanilla JS, no dependencies) |
| Icons | Font Awesome 6.5 (CDN) |
| Storage | Browser `localStorage` / `sessionStorage` |

## Getting Started

No build step required. Just open the files in a browser.

```bash
# Clone the repo
git clone https://github.com/iamajayprajapati/student_attendance_system.git
cd student_attendance_system

# Open in browser
start login.html        # Windows
open login.html         # macOS
xdg-open login.html     # Linux
```

Or simply double-click `login.html`.

## Usage

1. Open `login.html` and create an account (Sign Up tab).
2. Log in — you'll be redirected to the dashboard.
3. Go to **Students** → Add your students.
4. Go to **Mark Attendance** → Select a date and mark each student.
5. Go to **Reports** → Filter and export attendance data as CSV.

## Project Structure

```
student_attendance_system/
├── login.html    # Authentication page (sign up / log in)
├── index.html    # Main app (dashboard, students, attendance, reports)
├── style.css     # All styles
└── app.js        # All application logic
```

## Data & Privacy

All data (users, students, attendance records) is stored in your browser's `localStorage`. Nothing is sent to any server. Clearing browser data will erase all records.

## License

MIT
