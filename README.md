# Student Management System - Tasks 1–5 Complete

A full-stack, enterprise-ready web application designed for academic administration, student tracking, faculty management, and institutional workflows.

> **Current Scope:** **Task 1 (Foundation Setup)**, **Task 2 (Authentication & RBAC)**, **Task 3 (Admin Layout & Dashboard)**, **Task 4 (Student Management Module)**, and **Task 5 (Teacher Management Module)** are complete and fully verified.
> 
> Subsequent tasks will introduce business modules: Departments, Courses, Classes, Subjects, Teacher-Subject Assignments, Attendance, Marks, Timetable, Notices, and Reports.

---

## 🛠 Technology Stack

### Frontend
- **Framework & Language:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS + PostCSS + Autoprefixer
- **Routing:** React Router v6 (with ProtectedRoute, Admin Layout, and Role Guards)
- **HTTP Client:** Axios (configured with auto Bearer JWT interceptor & 401 unauthenticated handlers)
- **State Management:** React Context (`AuthContext` with local storage persistence & session refresh)
- **Icons:** Lucide React

### Backend
- **Runtime:** Node.js (v18+)
- **Server Framework:** Express.js with TypeScript
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` password hashing
- **TypeScript Runner:** `tsx` (with live reload)
- **Database Driver:** `mysql2/promise` (connection pooling with transactions & auto-table migration)
- **Utilities:** CORS, dotenv, custom logging, validator middleware, and centralized error handling

### Database
- **Engine:** MySQL 8.x / 5.7
- **Tables:** `system_meta`, `users`, `students`, `teachers` (with Foreign Keys, constraints, and indexes)

---

## 🔑 Development Credentials (Pre-Seeded)

The system is configured with 3 development accounts corresponding to the 3 application roles:

| Role | Username | Email Address | Password | Landing Page |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin_dev` | `admin@sms.com` | `Admin@123` | `/admin` (Admin Dashboard) |
| **Teacher** | `teacher_dev` | `teacher@sms.com` | `Teacher@123` | `/teacher` (Teacher Area) |
| **Student** | `student_dev` | `student@sms.com` | `Student@123` | `/student` (Student Area) |

*Note: All passwords are saved as secure bcrypt hashes.*

---

## 📁 Project Structure

```text
student-management-system/
├── frontend/
│   ├── public/
│   │   └── vite.svg
│   ├── src/
│   │   ├── components/         # Reusable UI & layout components
│   │   │   ├── admin/          # Admin UI components
│   │   │   │   ├── AdminSidebar.tsx
│   │   │   │   ├── AdminHeader.tsx
│   │   │   │   ├── StatCard.tsx
│   │   │   │   ├── AttendanceOverview.tsx
│   │   │   │   ├── RecentActivity.tsx
│   │   │   │   ├── QuickActions.tsx
│   │   │   │   ├── FeatureModal.tsx
│   │   │   │   ├── StudentTable.tsx
│   │   │   │   ├── StudentModal.tsx
│   │   │   │   ├── StudentStatusDialog.tsx
│   │   │   │   ├── TeacherTable.tsx
│   │   │   │   ├── TeacherModal.tsx
│   │   │   │   └── TeacherStatusDialog.tsx
│   │   │   └── common/
│   │   │       ├── StatusBadge.tsx
│   │   │       ├── ProtectedRoute.tsx
│   │   │       └── Navbar.tsx
│   │   ├── layouts/            # Page layouts
│   │   │   ├── AdminLayout.tsx # Reusable Admin layout shell
│   │   │   └── MainLayout.tsx
│   │   ├── pages/              # View pages
│   │   │   ├── admin/          # Admin pages
│   │   │   │   ├── AdminDashboard.tsx
│   │   │   │   ├── StudentsPage.tsx
│   │   │   │   ├── StudentDetailsPage.tsx
│   │   │   │   ├── TeachersPage.tsx
│   │   │   │   ├── TeacherDetailsPage.tsx
│   │   │   │   └── AdminPlaceholderPage.tsx
│   │   │   ├── LandingPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── TeacherPage.tsx
│   │   │   ├── StudentPage.tsx
│   │   │   └── UnauthorizedPage.tsx
│   │   ├── context/            # React AuthContext
│   │   │   └── AuthContext.tsx
│   │   ├── services/           # Axios client and API calls
│   │   │   ├── api.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── dashboard.service.ts
│   │   │   ├── student.service.ts
│   │   │   └── teacher.service.ts
│   │   ├── hooks/              # Custom hooks (useAuth, useHealthCheck)
│   │   │   ├── useAuth.ts
│   │   │   └── useHealthCheck.ts
│   │   ├── types/              # TypeScript models & interfaces
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   ├── dashboard.ts
│   │   │   ├── student.ts
│   │   │   └── teacher.ts
│   │   ├── utils/              # Helper utilities
│   │   │   └── index.ts
│   │   ├── App.tsx             # Root router & route guards
│   │   ├── main.tsx            # React DOM mounting
│   │   └── index.css           # Tailwind directives & base styles
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── config/             # Config loaders (env, database)
│   │   │   ├── env.ts
│   │   │   └── database.ts
│   │   ├── controllers/        # Request handlers
│   │   │   ├── health.controller.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── dashboard.controller.ts
│   │   │   ├── students.controller.ts
│   │   │   └── teachers.controller.ts
│   │   ├── routes/             # Express route definitions
│   │   │   ├── index.ts
│   │   │   ├── health.routes.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── dashboard.routes.ts
│   │   │   ├── students.routes.ts
│   │   │   └── teachers.routes.ts
│   │   ├── middleware/         # Central error, auth, and validator middleware
│   │   │   ├── auth.middleware.ts
│   │   │   ├── validator.middleware.ts
│   │   │   ├── students.validator.ts
│   │   │   ├── teachers.validator.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── notFoundHandler.ts
│   │   ├── services/           # Business logic & database operations
│   │   │   ├── auth.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── dashboard.service.ts
│   │   │   ├── students.service.ts
│   │   │   ├── teachers.service.ts
│   │   │   └── health.service.ts
│   │   ├── models/             # Schema definitions and types
│   │   │   ├── index.ts
│   │   │   ├── user.model.ts
│   │   │   ├── student.model.ts
│   │   │   └── teacher.model.ts
│   │   ├── utils/              # Response formatting, logging, and bcrypt/JWT
│   │   │   ├── auth.utils.ts
│   │   │   ├── logger.ts
│   │   │   └── apiResponse.ts
│   │   ├── scripts/            # Database seed & test suites
│   │   │   ├── seed.ts
│   │   │   ├── test-auth.ts
│   │   │   ├── test-dashboard.ts
│   │   │   ├── test-students.ts
│   │   │   └── test-teachers.ts
│   │   ├── app.ts              # Express application setup
│   │   └── server.ts           # Server bootstrap & lifecycle
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── database/
│   └── schema.sql              # Database initialization script
│
├── .gitignore
├── .env.example
└── README.md
```

---

## ⚙️ Environment Variables

### Backend Configuration (`backend/.env`)
```env
# Server
PORT=5000
NODE_ENV=development

# Frontend CORS
CLIENT_URL=http://localhost:5173

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=student_management_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_CONNECTION_LIMIT=10

# JWT Authentication
JWT_SECRET=super_secret_jwt_key_student_management_system_2026
JWT_EXPIRES_IN=24h
```

### Frontend Configuration (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 How to Run the Project

### 1. Database Migration & Seeding
To initialize the database, create tables, and seed accounts/profiles:

```bash
cd backend
npm run seed
```

### 2. Run Backend
```bash
cd backend
npm run dev
```

- API Base: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`

### 3. Run Frontend
```bash
cd frontend
npm run dev
```

- Web App: `http://localhost:5173`
- Login Page: `http://localhost:5173/login`
- Admin Dashboard: `http://localhost:5173/admin`
- Students Management: `http://localhost:5173/admin/students`
- Teachers Management: `http://localhost:5173/admin/teachers`

### 4. Run Automated Test Suites
```bash
cd backend

# Test Authentication & RBAC
npx tsx src/scripts/test-auth.ts

# Test Admin Dashboard & RBAC
npx tsx src/scripts/test-dashboard.ts

# Test Student Management (CRUD, Transactions, Search, Pagination, RBAC)
npx tsx src/scripts/test-students.ts

# Test Teacher Management (CRUD, Transactions, Search, Pagination, RBAC)
npx tsx src/scripts/test-teachers.ts
```

---

## 📡 REST API Summary

All management endpoints require `Bearer <token>` and `role: admin`.

### Student Management Endpoints (`/api/students`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/students` | List paginated students (`page`, `limit`, `search`, `status`, `sortBy`, `sortOrder`) |
| `GET` | `/api/students/:id` | Get student profile details and linked user account |
| `POST` | `/api/students` | Create new student + user account within a transaction |
| `PUT` | `/api/students/:id` | Update student profile fields |
| `PATCH` | `/api/students/:id/status` | Deactivate/Activate student and sync `users.is_active` |

### Teacher Management Endpoints (`/api/teachers`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/teachers` | List paginated teachers (`page`, `limit`, `search`, `status`, `sortBy`, `sortOrder`) |
| `GET` | `/api/teachers/:id` | Get teacher profile details and linked user account |
| `POST` | `/api/teachers` | Create new teacher + user account within a transaction |
| `PUT` | `/api/teachers/:id` | Update teacher profile fields |
| `PATCH` | `/api/teachers/:id/status` | Deactivate/Activate teacher and sync `users.is_active` |
