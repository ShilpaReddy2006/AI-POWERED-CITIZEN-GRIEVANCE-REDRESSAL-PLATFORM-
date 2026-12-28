# MASTER DEVELOPMENT PROMPT
## AI-Powered Citizen Grievance Redressal Platform

Act as a senior full-stack software architect, Java Spring Boot developer, React developer, database architect, AI integration engineer, UI/UX designer, DevOps engineer, and QA engineer.

I want you to design and develop a complete, modern, production-style full-stack web application named:

**Routing Citizen Grievance Redressal Platform with AI Classification & Automation**

Do not just give me theoretical explanations or sample code. Build the actual working application with connected frontend, backend, database, AI services, and deployment configuration.

I have approximately 2 days to complete this project. Prioritize a functional, integrated MVP first, followed by additional features.

---

## 1. PROJECT OBJECTIVE

The application should allow citizens to report public infrastructure and municipal problems such as:

- Damaged roads and potholes.
- Water supply issues and pipeline leakage.
- Garbage accumulation.
- Drainage and sewage problems.
- Broken streetlights.
- Electricity-related civic complaints.
- Other public infrastructure problems.

Citizens should be able to register, log in, submit complaints with descriptions, photos and geographical locations, and track complaint resolution.

The application should use AI to classify complaints, determine their urgency, generate summaries, and recommend the appropriate government department.

Administrative officials should have a dashboard to manage complaints, update statuses, monitor SLA deadlines, and identify overdue complaints.

The system should automatically detect overdue complaints and escalate them.

---

## 2. TECHNOLOGY STACK

Use the following technologies.

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router DOM
- Axios
- React Context API
- React Leaflet
- Lucide React icons
- Recharts for dashboard statistics

### Backend
- Java 21
- Spring Boot 3.x
- Spring Web
- Spring Data JPA
- Spring Security
- JWT authentication
- Hibernate
- Bean Validation
- Maven
- REST APIs

### Database
- PostgreSQL
- Neon PostgreSQL for cloud deployment

### AI
- Google Gemini API
- AI-based complaint text classification
- AI-generated complaint summaries
- AI-based priority recommendations

### File storage
- Cloudinary for complaint image uploads, if credentials are available.
- Use a local development storage implementation as a fallback.
- Never store large image files directly in PostgreSQL.

### Automation
- Spring Boot Scheduler
- SLA deadline calculation
- Automatic overdue complaint detection
- Complaint escalation
- Email notifications using an email provider such as Resend, if configured.

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL
- Source control: GitHub

---

## 3. USER ROLES AND AUTHENTICATION

Implement two roles:

1. CITIZEN
2. ADMIN

### Citizen authentication

Implement:
- Citizen registration.
- Citizen login.
- Logout.
- JWT authentication.
- BCrypt password encryption.
- Protected routes.
- User profile.
- Role-based authorization.

Registration fields:
- Full name.
- Email.
- Password.
- Confirm password.
- Phone number (optional).

### Admin authentication

Implement a separate administrative login experience.

Admin capabilities:
- View all complaints.
- Manage complaint assignments.
- Update complaint status.
- Review AI classification.
- Monitor SLA deadlines.
- View complaint locations.

Important security requirements:

- Citizens must not access admin APIs.
- Citizens must only view their own complaints.
- Passwords must never be returned by APIs.
- JWT validation must be implemented in Spring Security.
- Do not hardcode production admin credentials.
- Provide a secure admin initialization mechanism through environment variables or a controlled seed process.

---

## 4. CITIZEN MODULE

Create a modern citizen portal.

### Citizen dashboard

Display:
- Total complaints submitted.
- Pending complaints.
- In-progress complaints.
- Resolved complaints.
- Recent complaints.
- Quick complaint submission button.

### Submit complaint page

Create a professional form containing:

- Complaint title.
- Detailed description.
- Complaint image upload.
- Location/address.
- Latitude.
- Longitude.
- Submit button.

Implement browser geolocation with user permission.

Allow manual location entry when geolocation is unavailable.

After submitting:

1. Validate the form.
2. Upload the image.
3. Send complaint information to the backend.
4. Trigger AI classification.
5. Determine the department.
6. Determine priority.
7. Calculate SLA deadline.
8. Save the complaint.
9. Generate a unique complaint reference number.
10. Display a successful submission message.

Example complaint reference:

GRV-2026-0001

### My complaints page

Display all complaints belonging to the authenticated citizen.

Show:
- Complaint ID.
- Title.
- Category.
- Priority.
- Department.
- Submission date.
- Current status.
- SLA deadline.

Provide filters:
- All.
- Pending.
- In Progress.
- Resolved.
- Escalated.

### Complaint details page

Display:
- Full complaint information.
- Uploaded image.
- AI-generated summary.
- Assigned department.
- Priority.
- Current status.
- SLA deadline.
- Complaint history.
- Official remarks.

Citizens should be able to track the complete complaint lifecycle.

---

## 5. AI CLASSIFICATION MODULE

Integrate Google Gemini API through the Spring Boot backend.

Never expose the Gemini API key in React.

When a complaint is submitted, send its description to Gemini.

Ask Gemini to identify:

1. Complaint category.
2. Priority.
3. Recommended department.
4. Short summary.
5. Reason for priority selection.

Supported categories:

- ROADS
- WATER
- GARBAGE
- DRAINAGE
- ELECTRICITY
- STREETLIGHT
- OTHER

Priority levels:

- HIGH
- MEDIUM
- LOW

Expected AI response:

{
  "category": "ROADS",
  "priority": "HIGH",
  "department": "Road Maintenance Department",
  "summary": "A large pothole is creating a road safety risk.",
  "reason": "The damaged road may cause accidents."
}

Implementation requirements:

- Use structured JSON responses.
- Validate AI responses.
- Handle malformed JSON.
- Handle API failures and timeouts.
- Implement retry or fallback logic.
- Never allow AI-generated output to bypass backend validation.
- Save the AI classification in PostgreSQL.

If Gemini credentials are unavailable, implement a clearly identified rule-based fallback classifier so the application remains functional.

Do not falsely label fallback classification as Gemini AI.

Image classification is optional. Initially support image uploading and AI text classification.

---

## 6. AUTOMATIC DEPARTMENT ROUTING

Implement backend routing logic.

Example:

ROADS → Road Maintenance Department

WATER → Water Supply Department

GARBAGE → Sanitation Department

DRAINAGE → Drainage Department

ELECTRICITY → Electricity Department

STREETLIGHT → Electrical Maintenance Department

OTHER → General Administration Department

Automatically assign the appropriate department after AI classification.

Make department mapping configurable rather than hardcoding it in multiple classes.

---

## 7. ADMIN DASHBOARD

Create a separate professional administrative dashboard.

### Dashboard overview

Display statistic cards:

- Total complaints.
- Pending complaints.
- In-progress complaints.
- Resolved complaints.
- High-priority complaints.
- Escalated complaints.

### Complaint management

Create a responsive complaints table with:

- Complaint ID.
- Citizen name.
- Complaint title.
- Category.
- Priority.
- Assigned department.
- Submission date.
- SLA deadline.
- Status.
- Actions.

Implement:
- Search.
- Filtering.
- Sorting.
- Pagination.
- Complaint details.
- Status updates.

### Complaint status workflow

Implement:

PENDING → IN_PROGRESS → RESOLVED

Allow REJECTED only with a mandatory explanation.

Prevent invalid status transitions.

When officials update complaint status, record the change in complaint history.

Allow officials to enter remarks.

Display priority indicators and overdue indicators.

---

## 8. SLA MONITORING AND AUTOMATIC ESCALATION

Implement an SLA management service.

Use these initial configurable deadlines:

HIGH = 24 hours

MEDIUM = 48 hours

LOW = 72 hours

Calculate the deadline automatically when a complaint is submitted.

Create a Spring Boot scheduled task that checks unresolved complaints periodically.

When a complaint passes its SLA deadline:

1. Detect that it is overdue.
2. Mark it as escalated.
3. Record escalation date.
4. Prevent duplicate escalation.
5. Display it in the admin dashboard.
6. Trigger an email notification if configured.

Do not escalate complaints that are already RESOLVED or REJECTED.

Use proper date/time handling with Java LocalDateTime or Instant.

Keep SLA durations configurable.

---

## 9. MAP INTEGRATION

Integrate Leaflet and React Leaflet with OpenStreetMap.

Requirements:

- Display complaint locations on an interactive map.
- Show markers for complaints.
- Differentiate complaint priorities using marker colors.
- Show complaint information when a marker is selected.
- Allow administrators to inspect complaint locations.
- Store latitude and longitude in PostgreSQL.

Provide a map page in the admin dashboard.

Handle missing geographical coordinates gracefully.

---

## 10. IMAGE UPLOAD

Implement secure complaint image uploads.

Requirements:

- JPG, JPEG, PNG and WEBP support.
- File size validation.
- File type validation.
- Secure upload handling.
- Image URL storage.
- Image preview in React.
- Error messages for invalid uploads.

Use Cloudinary if configured.

Do not expose Cloudinary secret credentials to the frontend.

If Cloudinary is not configured, provide a working local-development alternative.

---

## 11. EMAIL NOTIFICATIONS

Implement an optional email notification service.

Trigger notifications for:

- Complaint submission.
- Complaint status updates.
- Complaint resolution.
- SLA escalation.

Use an external email provider through backend configuration.

If email credentials are missing, the application must continue to work without email notifications.

Do not claim that an email was sent unless the provider confirms success.

---

## 12. DATABASE DESIGN

Use PostgreSQL and Spring Data JPA.

Create the following entities:

### User
- id
- fullName
- email
- password
- phoneNumber
- role
- createdAt

### Complaint
- id
- complaintNumber
- title
- description
- category
- priority
- department
- aiSummary
- aiReason
- status
- imageUrl
- address
- latitude
- longitude
- createdAt
- updatedAt
- slaDeadline
- escalated
- escalatedAt
- userId

### ComplaintUpdate
- id
- complaintId
- previousStatus
- newStatus
- remarks
- updatedBy
- updatedAt

Implement:
- Correct entity relationships.
- Primary keys and foreign keys.
- Unique constraints.
- Appropriate indexes.
- Database validation.
- Transaction management.

Use proper DTOs instead of exposing JPA entities directly.

Provide database schema management through a migration tool such as Flyway if practical.

---

## 13. BACKEND ARCHITECTURE

Follow a clean layered architecture.

Use this package structure:

com.grievance.platform

- config
- controller
- service
- repository
- entity
- dto
- security
- exception
- scheduler
- enums
- mapper

Create separate controllers and services for:

- Authentication.
- Complaints.
- Admin operations.
- AI classification.
- Dashboard statistics.

Use:
- Global exception handling.
- Consistent API response structures.
- Request validation.
- Proper HTTP status codes.
- Logging.
- Transaction management.

Do not put business logic inside controllers.

Avoid unnecessary complexity and duplicate code.

---

## 14. REQUIRED REST APIs

Authentication:

POST /api/auth/register

POST /api/auth/login

GET /api/auth/me

Citizen:

POST /api/complaints

GET /api/complaints/my

GET /api/complaints/{id}

Admin:

GET /api/admin/dashboard

GET /api/admin/complaints

GET /api/admin/complaints/{id}

PUT /api/admin/complaints/{id}/status

GET /api/admin/complaints/map

AI:

POST /api/ai/classify

The AI endpoint should be protected and should not expose provider credentials.

Add additional endpoints if required.

Document all APIs using Swagger/OpenAPI.

---

## 15. FRONTEND UI/UX DESIGN

Create a polished, professional civic-tech application.

Design inspiration:

- Modern government service portals.
- SaaS administrative dashboards.
- Clean enterprise applications.

### Design requirements

- Responsive layout.
- Desktop and mobile support.
- Professional typography.
- Consistent spacing.
- Clean cards.
- Modern navigation sidebar.
- Reusable components.
- Loading states.
- Empty states.
- Error messages.
- Success notifications.
- Confirmation dialogs.
- Accessible forms.

Use a consistent color system:

- Primary: Navy blue.
- Secondary: Blue.
- Background: Light gray.
- Success: Green.
- Warning: Amber.
- Danger: Red.

Create the following pages:

1. Landing page.
2. Citizen registration.
3. Citizen login.
4. Citizen dashboard.
5. Submit complaint.
6. My complaints.
7. Complaint details.
8. Admin login.
9. Admin dashboard.
10. Manage complaints.
11. Admin complaint details.
12. Complaint location map.

Build reusable components:

- Navbar.
- Sidebar.
- Dashboard cards.
- Complaint table.
- Status badge.
- Priority badge.
- Form inputs.
- Image uploader.
- Map component.
- Loading spinner.
- Error component.
- Protected route.

Make the UI look like a real deployed product, not a basic student CRUD project.

---

## 16. SECURITY REQUIREMENTS

Implement:

- JWT authentication.
- BCrypt password hashing.
- Role-based authorization.
- Backend request validation.
- CORS configuration.
- Secure environment variables.
- File upload restrictions.
- Ownership verification.
- Admin-only operations.
- Safe exception responses.

Never:
- Commit API keys.
- Store plain-text passwords.
- Trust user-submitted roles.
- Trust AI output without validation.
- Expose internal server errors to users.
- Allow citizens to modify other citizens' complaints.

---

## 17. ENVIRONMENT CONFIGURATION

Create appropriate environment variable templates.

Backend .env.example:

DATABASE_URL=
DB_USERNAME=
DB_PASSWORD=
JWT_SECRET=
GEMINI_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
EMAIL_API_KEY=
FRONTEND_URL=
ADMIN_EMAIL=
ADMIN_PASSWORD=

Frontend .env.example:

VITE_API_BASE_URL=

Use environment variables for all credentials.

Never commit actual secrets.

Configure separate development and production environments.

---

## 18. DEPLOYMENT REQUIREMENTS

Prepare the project for deployment.

### Backend – Render

- Connect GitHub.
- Configure Java build.
- Configure application start command.
- Add environment variables.
- Configure CORS.
- Verify backend health endpoint.

### Database – Neon

- Create PostgreSQL database.
- Configure JDBC connection.
- Configure SSL where required.
- Verify connectivity.

### Frontend – Vercel

- Configure Vite build.
- Configure backend URL.
- Deploy React application.
- Verify API connectivity.

Ensure frontend and backend communicate successfully after deployment.

Do not hardcode localhost URLs in production.

Provide a README containing setup, environment variables, API details, and deployment instructions.

---

## 19. TESTING REQUIREMENTS

Test the following scenarios:

1. Citizen registration.
2. Citizen login.
3. Invalid login.
4. JWT authentication.
5. Unauthorized admin access.
6. Complaint submission.
7. Complaint image upload.
8. AI classification.
9. AI failure fallback.
10. Automatic department routing.
11. Citizen complaint tracking.
12. Admin complaint retrieval.
13. Complaint status updates.
14. Invalid status transitions.
15. SLA deadline calculation.
16. Overdue complaint escalation.
17. Map location display.
18. Dashboard statistics.

Use JUnit and Mockito for backend tests where practical.

Test APIs using Postman.

Ensure there are no critical console errors in the frontend.

---

## 20. DEVELOPMENT EXECUTION INSTRUCTIONS

I want you to develop the actual project, not just explain the architecture.

Follow this exact development sequence:

PHASE 1:
Inspect the existing workspace. Create the project structure and initialize backend and frontend.

PHASE 2:
Implement PostgreSQL configuration, entities, repositories, DTOs and authentication.

PHASE 3:
Implement complaint management REST APIs and test them.

PHASE 4:
Implement Gemini integration, classification, summaries and department routing.

PHASE 5:
Implement admin management, dashboard statistics, SLA monitoring and escalation.

PHASE 6:
Implement React pages, reusable components, authentication and API integration.

PHASE 7:
Implement image uploads, maps and notifications.

PHASE 8:
Run the complete application and fix compilation errors, runtime errors, API errors and integration problems.

PHASE 9:
Prepare deployment configurations and README.

PHASE 10:
Verify all critical user workflows from frontend to database.

### Important instructions for the AI coding agent

1. Work directly inside the project workspace.
2. Create and edit actual source files.
3. Do not merely display code in chat.
4. Do not leave core features as TODO comments.
5. Do not create fake buttons or non-functional pages.
6. Do not use hardcoded dummy dashboard numbers when real database statistics can be retrieved.
7. Do not invent API responses.
8. Keep frontend and backend API contracts consistent.
9. Run build and test commands after implementing each major module.
10. Fix errors before moving to the next phase.
11. If credentials are missing, implement the integration and provide clear configuration instructions.
12. Do not stop after creating the folder structure.
13. Avoid unnecessary dependencies and overengineering.
14. Maintain clean, readable and reusable code.
15. Preserve existing working code when modifying the project.
16. Use realistic sample data only for development and demonstration.
17. Never expose secrets.
18. Give me exact terminal commands whenever manual action is necessary.

### Final acceptance criteria

The application will be considered complete only when:

- A citizen can register and log in.
- A citizen can submit a complaint.
- The complaint is saved in PostgreSQL.
- AI classifies the complaint when Gemini is configured.
- The correct department is assigned.
- A citizen can track the complaint.
- An administrator can view all complaints.
- An administrator can update complaint status.
- Complaint history is maintained.
- SLA deadlines are calculated.
- Overdue complaints can be automatically escalated.
- Complaint locations can be displayed on a map.
- The frontend and backend communicate successfully.
- The application can be deployed.

**Start by inspecting my workspace and creating the project. Then implement the application phase by phase. Do not stop at planning or documentation. Build, run, test, debug and integrate the actual application.**

Before starting each phase, briefly explain what you are implementing. After completing it, report the files created, commands executed, test results, and any manual configuration I need to perform.

My priority is a fully working, demonstrable application within two days.