# Task Management System

ReactJS (Vite, Tailwind) + NestJS (TypeScript) + MySQL (Prisma) + JWT.

```
task-management-system/
├── backend/    NestJS REST API, Prisma schema, seed, Swagger
└── frontend/   React + Vite + React Router + Axios + Tailwind
```

## 1. Шаардлага
- Node.js 20+ (`node -v`)
- MySQL 8+ (ажиллаж байх ёстой)
- VS Code

## 2. MySQL бэлтгэх
MySQL Workbench эсвэл CLI дээр:
```sql
CREATE DATABASE task_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 3. Backend
```powershell
cd backend
copy .env.example .env          # дараа нь .env доторх DATABASE_URL (нууц үг), JWT_SECRET-ийг засна
npm install
npm run db:migrate              # хүснэгтүүд + migration файл үүсгэнэ (prisma/migrations)
npm run db:seed                 # 1 ADMIN, 2 USER, 10 даалгавар
npm run start:dev
```
- API: http://localhost:3000
- Swagger: http://localhost:3000/docs  (Authorize товчинд `accessToken` оруулна)

`npm run db:migrate` нь `shadow database` үүсгэдэг тул MySQL хэрэглэгч CREATE DATABASE эрхтэй (root) байх ёстой.

## 4. Frontend
Шинэ terminal нээнэ:
```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```
Браузерт: http://localhost:5173

## 5. Туршилтын хэрэглэгчид (seed)
| Эрх   | Email              | Нууц үг       |
|-------|--------------------|---------------|
| ADMIN | admin@example.com  | Admin123!     |
| USER  | user1@example.com  | UserPass123!  |
| USER  | user2@example.com  | UserPass123!  |

## 6. Хэрэгжсэн зүйлс (шаардлагын дагуу)
- FR-01..FR-09: Register, Login/Logout, ADMIN/USER эрх, Task CRUD, хайлт/filter/эрэмбэ/pagination, Dashboard
- JWT (`Authorization: Bearer <accessToken>`), bcrypt hash, `createdBy` нь JWT-ээс
- Global `JwtAuthGuard` + `RolesGuard`, resource-level шалгалт (`tasks.service.ts`)
- DTO validation (class-validator), HTTP 400/401/403/404/409
- Login rate limit: минутад 5 хүсэлт (`@nestjs/throttler`), CORS тохируулсан
- Нууц мэдээлэл `.env` дотор (`.gitignore`-д орсон)

## 7. API товч
| Method | Endpoint | Эрх |
|---|---|---|
| POST | /auth/register, /auth/login | Public |
| GET | /auth/me | Нэвтэрсэн |
| GET | /users | ADMIN |
| GET | /users/assignees | Нэвтэрсэн |
| GET | /users/:id | ADMIN / өөрөө |
| PATCH | /users/:id/role | ADMIN |
| GET | /tasks?search&status&priority&assignedTo&overdue&sortBy&order&page&limit | Эрхийн хүрээнд |
| GET | /tasks/stats, /tasks/:id | Эрхийн хүрээнд |
| POST | /tasks | Нэвтэрсэн |
| PATCH | /tasks/:id | Үүсгэгч / ADMIN |
| PATCH | /tasks/:id/status | Үүсгэгч / хариуцагч / ADMIN |
| DELETE | /tasks/:id | Үүсгэгч / ADMIN |

## 8. GitHub-д оруулах
```powershell
git init
git add .
git commit -m "Task Management System"
```
`.env` файл commit хийгдэхгүй (`.gitignore`). Зөвхөн `.env.example` орно.

## 9. Тэмдэглэл
- Token-ыг одоогоор `localStorage` дээр хадгалж байна. Production-д HTTPS +
  `Secure, HttpOnly, SameSite` cookie ашиглахыг зөвлөнө (NFR-07).
- Frontend UI: Atlas загварын "My Tasks" дэлгэцийг үндэслэсэн.
