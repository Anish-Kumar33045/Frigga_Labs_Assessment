# CampusFix

**CampusFix** is a MERN-stack Campus Maintenance and Issue Tracking System. It provides students with a simple way to report campus maintenance problems and gives administrators a centralised interface for reviewing, prioritising, and resolving those reports.

## Project Title and Description

CampusFix is a role-based web application for managing campus maintenance issues. Students can submit reports and track their own requests, while administrators can review all reports, inspect reporter details, monitor dashboard statistics, and update issue statuses.

The application uses a React frontend, an Express REST API, MongoDB with Mongoose, and JWT authentication.

## Problem Statement

Students need an organised way to describe maintenance problems, identify affected locations, and track progress. On the administrative side, maintenance teams need a central list of reports rather than disconnected messages or paper records.

CampusFix addresses this problem with a shared digital workflow:

1. A student registers and submits a maintenance issue.
2. The issue is stored with its category, location, priority, status, and reporter.
3. The student can search, filter, view, edit, or delete the report while it is not resolved.
4. An administrator can view all reports, read reporter details, and change the status to **Open**, **In Progress**, or **Resolved**.

## Features and Functionality

### Student Features

- Register for a student account.
- Sign in with email and password.
- Create maintenance issues with:
  - Title
  - Description
  - Category
  - Location
  - Priority
- View only issues submitted by the signed-in student.
- Search issues and filter by category, priority, or status.
- View issue details and status.
- Edit and delete unresolved issues.
- Prevent editing or deletion after an issue becomes **Resolved**.

### Administrator Features

- Sign in to an administrator account created by the seed script.
- View all student-reported issues.
- View issue reporter names and, on the detail page, reporter email addresses.
- View dashboard totals for:
  - Total issues
  - Open issues
  - In-progress issues
  - Resolved issues
  - Registered students
- Search and filter all issues.
- Change an issue status among **Open**, **In Progress**, and **Resolved**.

### Categories, Priorities, and Statuses

| Data | Implemented values |
| --- | --- |
| Categories | Electrical, Plumbing, Internet, Furniture, Cleaning, Other |
| Priorities | Low, Medium, High |
| Statuses | Open, In Progress, Resolved |

## Technologies Used

### Frontend

| Technology | Purpose |
| --- | --- |
| React.js | User interface components and state |
| Vite | Frontend development and production builds |
| React Router | Application routes and protected routes |
| Axios | HTTP requests to the Express API |
| CSS | Responsive application styling |

### Backend

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript server runtime |
| Express.js | REST API, routing, middleware, and error handling |
| REST APIs | Communication between frontend and backend |

### Database

| Technology | Purpose |
| --- | --- |
| MongoDB Atlas or local MongoDB | Persistent application data |
| Mongoose | Schemas, models, validation, queries, and ObjectId relationships |

### Authentication and Security

| Technology | Purpose |
| --- | --- |
| JSON Web Tokens (JWT) | Stateless authenticated API access |
| bcryptjs | Password hashing and verification |
| Role-based middleware | Student and administrator route authorization |

### Validation and Testing

| Technology | Purpose |
| --- | --- |
| express-validator | Request-body and route-parameter validation |
| Jest | Backend test runner |
| Supertest | HTTP integration testing |
| mongodb-memory-server | Isolated in-memory MongoDB used by backend tests |

## Application Architecture

CampusFix follows a conventional MERN architecture:

- The **React frontend** renders role-specific pages and sends authenticated Axios requests.
- The **Node.js runtime** executes the backend application.
- **Express** exposes REST routes and applies authentication, authorization, validation, and error-handling middleware.
- **Controllers** implement registration, login, issue operations, and administration.
- **Mongoose models** define schemas and interact with MongoDB.
- **MongoDB Atlas or local MongoDB** stores users and issues.
- **JWT middleware** reads the bearer token and loads the authenticated user.
- **Role middleware** prevents students from performing administrator operations and vice versa.

```mermaid
flowchart TD
    A[Student / Administrator] --> B[React Frontend]
    B --> C[Express REST APIs]
    C --> D[Authentication and Authorization Middleware]
    D --> E[Controllers]
    E --> F[Mongoose Models]
    F --> G[(MongoDB)]
```

## Database Design

### User Collection

The `users` collection is created from the `User` Mongoose model.

| Field | Type | Constraints |
| --- | --- | --- |
| `_id` | ObjectId | Generated by MongoDB |
| `name` | String | Required, trimmed, maximum 80 characters |
| `email` | String | Required, unique, trimmed, converted to lowercase |
| `password` | String | Required, minimum 6 characters, stored as a bcrypt hash; excluded from normal queries |
| `role` | String enum | `STUDENT` or `ADMIN`; public registration always uses `STUDENT` |
| `createdAt` | Date | Added by Mongoose timestamps |
| `updatedAt` | Date | Added by Mongoose timestamps |

### Issue Collection

The `issues` collection is created from the `Issue` Mongoose model.

| Field | Type | Constraints |
| --- | --- | --- |
| `_id` | ObjectId | Generated by MongoDB |
| `title` | String | Required, 3 to 100 characters |
| `description` | String | Required, 10 to 2000 characters |
| `category` | String enum | Electrical, Plumbing, Internet, Furniture, Cleaning, or Other |
| `location` | String | Required, 2 to 150 characters |
| `priority` | String enum | Low, Medium, or High; defaults to Medium |
| `status` | String enum | Open, In Progress, or Resolved; defaults to Open |
| `reporter` | ObjectId | Required reference to `User`; populated with name and email when details are returned |
| `createdAt` | Date | Added by Mongoose timestamps |
| `updatedAt` | Date | Added by Mongoose timestamps |

The relationship is one user to many issues: each Issue stores a `reporter` ObjectId that references the submitting User. Students can only list and open their own reports. Administrators can list and open all reports.

## Project Folder Structure

```text
Frigga_Labs_Assessment/
├── README.md
├── client/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       ├── styles.css
│       ├── components/
│       ├── context/
│       └── pages/
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── scripts/
│   └── tests/
└── images/
    ├── login.png
    ├── student-dashboard.png
    ├── report-issue.png
    └── admin-dashboard.png
```

## Application Screenshots

### Login Page

![CampusFix authentication page](./images/login.png)

CampusFix authentication page for student and administrator sign-in.

### Student Dashboard

![Student interface showing submitted maintenance issues and status](./images/student-dashboard.png)

Student interface showing submitted maintenance issues and their status.

### Report Issue Form

![Form for reporting campus maintenance problems](./images/report-issue.png)

Form used by students to report campus maintenance problems.

### Admin Dashboard

![Administrator interface for monitoring and managing reports](./images/admin-dashboard.png)

Administrator interface for monitoring maintenance reports and viewing dashboard statistics.

## API Documentation

The API base path is `/api`. Except where marked public, protected routes require:

```http
Authorization: Bearer <JWT token>
```

### Authentication

| Method | Endpoint | Purpose | Authentication | Required role |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a student account | Public | None |
| `POST` | `/api/auth/login` | Authenticate a user and return a JWT | Public | None |
| `GET` | `/api/auth/me` | Return the currently authenticated user | Required | Student or Administrator |

Public registration always creates a user with the `STUDENT` role. The `role` field from a registration request is ignored.

### Issue Management

| Method | Endpoint | Purpose | Authentication | Required role |
| --- | --- | --- | --- | --- |
| `GET` | `/api/issues` | List issues visible to the user; supports `q`, `category`, `priority`, and `status` query parameters | Required | Student or Administrator |
| `POST` | `/api/issues` | Create an issue for the signed-in student | Required | Student |
| `GET` | `/api/issues/:id` | Read an issue; ownership is enforced for students | Required | Student or Administrator |
| `PATCH` | `/api/issues/:id` | Edit an unresolved issue owned by the student | Required | Student owner |
| `DELETE` | `/api/issues/:id` | Delete an unresolved issue owned by the student | Required | Student owner |
| `PATCH` | `/api/issues/:id/status` | Change the issue status | Required | Administrator |

Issue filtering:

- `q`: case-insensitive search across title, description, and location
- `category`: one of the six implemented categories
- `priority`: `Low`, `Medium`, or `High`
- `status`: `Open`, `In Progress`, or `Resolved`

### Administration

| Method | Endpoint | Purpose | Authentication | Required role |
| --- | --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | Return issue and student counts | Required | Administrator |

### Health Check

| Method | Endpoint | Purpose | Authentication | Required role |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Confirm that the API is running | Public | None |

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- A MongoDB Atlas account, or another accessible MongoDB database

### Clone the Repository

```sh
git clone https://github.com/Anish-Kumar33045/Frigga_Labs_Assessment.git
cd Frigga_Labs_Assessment
```

### Backend Setup

```sh
cd server
npm install
```

### Frontend Setup

Open a second terminal:

```sh
cd client
npm install
```

## Environment Configuration

Create the environment files from their examples. Do not commit real credentials or secrets.

### Server Environment: `server/.env`

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campusfix
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
ADMIN_NAME=CampusFix Admin
ADMIN_EMAIL=admin@campusfix.local
ADMIN_PASSWORD=ChangeMe123!
```

Environment variable meanings:

- `PORT`: Express server port.
- `MONGODB_URI`: MongoDB connection string.
- `JWT_SECRET`: Private secret used to sign and verify JWTs.
- `JWT_EXPIRES_IN`: JWT lifetime; the code defaults to `7d`.
- `ADMIN_NAME`: Name assigned by the administrator seed script.
- `ADMIN_EMAIL`: Administrator login email.
- `ADMIN_PASSWORD`: Administrator password seeded during setup.

The example password is a placeholder. Use a private password for a real deployment.

### Frontend Environment: `client/.env`

```dotenv
VITE_API_URL=http://localhost:5000/api
```

`VITE_API_URL` is the Express API base URL. The frontend also falls back to `http://localhost:5000/api` if this variable is not set.

### Configure MongoDB Atlas

1. Create a MongoDB Atlas project and cluster.
2. Create a database user with an appropriate username and password.
3. Configure Network Access for the machine or deployment that will run the server.
4. Obtain the Node.js connection string for the cluster.
5. Replace `mongodb://127.0.0.1:27017/campusfix` in `server/.env` with that Atlas connection string.
6. Keep usernames, passwords, database credentials, and JWT secrets outside source control.

## Running the Application

Create and seed the administrator first:

```sh
cd server
npm run seed:admin
```

The seed command creates an administrator using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. It reuses an existing account if the email already belongs to an administrator and stops without promoting or changing an account if that email belongs to a student.

Start the backend in one terminal:

```sh
cd server
npm run dev
```

The backend uses port `5000` by default.

Start the frontend in another terminal:

```sh
cd client
npm run dev
```

Vite prints the local frontend URL, normally `http://localhost:5173`.

## Testing and Verification

### Automated Backend Testing

Run the backend integration tests from the repository root:

```sh
npm test --prefix server
```

The test suite uses Jest, Supertest, and `mongodb-memory-server`. It verifies:

- Student registration and prevention of role escalation
- Invalid registration input
- Login and invalid credentials
- Missing authentication
- Student-only issue creation and issue ownership
- Issue viewing restrictions
- Editing and deleting unresolved issues
- Resolved issue protection
- Administrator issue listing and status updates
- Administrator statistics
- Administrator route restrictions
- Invalid issue input and invalid MongoDB IDs

Verified result: **1 test suite passed, 11 tests passed**.

### Frontend Production Build

Run the frontend build from the repository root:

```sh
npm run build --prefix client
```

Verified result: **Vite production build completed successfully**.

### Manual Application Testing

CampusFix was manually started and tested in the browser with a configured MongoDB database, including the authentication and student/admin workflows covered by the implemented interface. This manual testing was not recorded as a comprehensive automated or production-deployment test.

## AI Development Experience – Code0

I used the Code0 VS Code extension to assist with repository understanding, implementation planning, and verification. Code0 was useful for turning the assessment requirements into a structured build plan and for keeping implementation work organised, but I reviewed the generated files and repository behavior independently.

### 1. Repository inspection and CampusFix architecture planning

- **Requirement/problem addressed:** Determine whether the repository had reusable application code and translate the requirements into a suitable MERN architecture.
- **How Code0 assisted:** It inspected the initial repository, identified the empty application state, and prepared a three-phase plan covering backend/database work, frontend/API integration, and testing/documentation.
- **What I independently verified:** I reviewed the actual folders and source files, package dependencies, Mongoose models, routes, screenshots, and environment examples.
- **Final result:** A simple React/Express/MongoDB architecture was implemented with separate client and server folders and role-based access.

### 2. Backend setup, MongoDB models, and API implementation

- **Requirement/problem addressed:** Implement password security, JWT authentication, role authorization, issue ownership, validation, and REST APIs.
- **How Code0 assisted:** It supported implementation of the Express structure, `User` and `Issue` models, authentication middleware, controllers, and route modules.
- **What I independently verified:** I checked model field types and enums, public registration role behavior, bearer-token checks, student ownership rules, resolved-issue restrictions, and the actual route paths.
- **Final result:** The implemented authentication and issue/admin APIs match the documented endpoints and data rules.

### 3. React frontend development and backend integration

- **Requirement/problem addressed:** Provide responsive login, registration, dashboards, issue submission, issue details, editing, deletion, and status controls.
- **How Code0 assisted:** It helped organise the React Router structure and connect frontend pages with Axios and authentication context.
- **What I independently verified:** I reviewed protected routes, role redirects, API calls, filter parameters, form fields, status controls, and loading/error states in the source code.
- **Final result:** Student and administrator interfaces support the workflows that are actually implemented.

### 4. Debugging MongoDB Memory Server test setup and verification

- **Requirement/problem addressed:** Resolve a backend test timeout encountered during the first MongoDB Memory Server binary download and confirm automated behavior.
- **How Code0 assisted:** Its available session history identified a Jest `beforeAll` timeout while the test binary was still being downloaded and cautioned against changing test expectations or skipping failures.
- **What I independently verified:** I reran the approved backend command after dependencies and the binary were available and confirmed the test suite completed with all 11 tests passing.
- **Final result:** Backend tests pass through Jest and Supertest with an isolated in-memory MongoDB.

### 5. Production build and submission documentation

- **Requirement/problem addressed:** Verify the frontend build and replace the repository README with accurate, submission-ready documentation.
- **How Code0 assisted:** It organised the implementation review and highlighted the need to verify package scripts, environment variables, API routes, screenshots, and test evidence before documenting them.
- **What I independently verified:** I ran `npm run build --prefix client`, ran `npm test --prefix server`, inspected the actual source and image directory, and reviewed all README links and paths.
- **Final result:** The frontend build succeeds, all backend tests pass, and this README documents only implemented features.

## Future Improvements

The following are potential enhancements; they are not currently implemented:

- Image attachments for maintenance reports.
- Email or in-app notifications when issue statuses change.
- Advanced dashboards and downloadable maintenance reports.
- Pagination and server-side sorting for large issue lists.
- Deployment to a cloud platform with managed MongoDB, environment secrets, and production monitoring.

## Author and Project Information

- **Project:** CampusFix
- **Developer:** K Anish Kumar
- **GitHub repository:** [https://github.com/Anish-Kumar33045/Frigga_Labs_Assessment](https://github.com/Anish-Kumar33045/Frigga_Labs_Assessment)
- **Purpose:** Frigga Cloud Software Developer Intern Assessment
