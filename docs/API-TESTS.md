# API smoke-test sequence

Use Postman or curl after starting the backend.

1. `POST /api/auth/register` JSON: `{"fullName":"Demo Citizen","email":"citizen@example.com","password":"Passw0rd!"}`
2. Copy `token` from response; set `Authorization: Bearer <token>`.
3. `POST /api/complaints` JSON: `{"title":"Streetlight not working","description":"The streetlight near the community park has not worked for three nights.","address":"Community Park Road","latitude":17.385,"longitude":78.4867}`
4. `GET /api/complaints/my`
5. Promote your test user to ADMIN using the SQL in README, sign in again.
6. As ADMIN: `GET /api/admin/dashboard`, `GET /api/admin/complaints`.
7. `PUT /api/admin/complaints/{id}/status` JSON: `{"status":"IN_PROGRESS","remark":"Assigned to field team."}`
8. Set status to `RESOLVED` when work is complete.

Expected security behavior: anonymous requests to protected routes return 401; citizen requests to `/api/admin/**` return 403; citizens can only access their own complaint.
