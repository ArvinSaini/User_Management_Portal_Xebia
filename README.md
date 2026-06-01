# 🛡️ User Management Portal

A full-stack **MERN** application with role-based access control, admin approval workflow, JWT authentication, and email notifications via Nodemailer.

---

## ✨ Features

### 👤 User
- Register with profile picture upload
- Account requires **admin approval** before login
- View/Edit profile, change password, update avatar
- Clear status messages (Pending / Approved / Rejected / Deactivated)

### 🛠️ Admin
- Approve or reject registration requests (with remarks + email notification)
- Activate / Deactivate user accounts
- Edit user details
- Create new admin accounts
- Enable / Disable other admins (cannot disable own account)
- View **audit logs** of all admin actions
- Dashboard with live statistics

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS v4 |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs (salt rounds: 12) |
| Email | Nodemailer (Gmail SMTP) |
| File Upload | Multer (local storage) |

---

## 📁 Project Structure

```
User_Management_Portal/
├── backend/
│   ├── config/          # DB & Nodemailer config
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, role guard, upload, audit, error
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── services/        # Business logic layer
│   ├── uploads/         # Profile picture storage
│   ├── utils/           # Token generator, API response helpers
│   ├── seed.js          # Seeds default admin account
│   └── server.js        # Entry point
└── frontend/
    └── src/
        ├── api/         # Axios API calls
        ├── components/  # Shared UI components
        ├── context/     # Auth context (global state)
        ├── hooks/       # useAuth hook
        └── pages/       # auth/, admin/, user/ pages
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`)

### 1. Clone the repo
```bash
git clone https://github.com/your-username/User_Management_Portal.git
cd User_Management_Portal
```

### 2. Setup Backend
```bash
cd backend
npm install

# Create your .env file (see Environment Variables below)
cp .env.example .env   # or manually create backend/.env

# Seed the default admin account
npm run seed

# Start the dev server
nodemon server.js
# or
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install

# Start the dev server
npm run dev
```

Frontend runs on → `http://localhost:5173`  
Backend runs on → `http://localhost:5000`

---

## 🔑 Default Admin Credentials

```
Email    : admin@portal.com
Password : Admin@123
```
> ⚠️ **Change this password immediately after first login!**

---

## 🌍 Environment Variables

### `backend/.env`
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/user_management_portal
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Nodemailer — Gmail SMTP
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM="User Management Portal <your_gmail@gmail.com>"
```

### `frontend/.env`
```env
VITE_API_BASE_URL=http://localhost:5000
```

> 💡 **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords → Generate. Use that 16-character password as `EMAIL_PASS`.

---

## 📡 API Endpoints

### Auth — `/api/auth`
| Method | Route | Description |
|---|---|---|
| POST | `/register` | Register new user |
| POST | `/login` | Login |
| GET | `/me` | Get current user |
| POST | `/logout` | Logout |

### Admin — `/api/admin` *(Admin only)*
| Method | Route | Description |
|---|---|---|
| GET | `/stats` | Dashboard statistics |
| GET | `/users` | Get all users |
| PUT | `/users/:id` | Edit user |
| PATCH | `/users/:id/activate` | Activate user |
| PATCH | `/users/:id/deactivate` | Deactivate user |
| DELETE | `/users/:id` | Delete user |
| GET | `/admins` | Get all admins |
| POST | `/admins` | Create new admin |
| PATCH | `/admins/:id/toggle-status` | Enable/disable admin |
| GET | `/audit-logs` | Get audit logs |

### Registration Requests — `/api/requests` *(Admin only)*
| Method | Route | Description |
|---|---|---|
| GET | `/` | Get all requests |
| GET | `/:id` | Get single request |
| PATCH | `/:id/approve` | Approve request |
| PATCH | `/:id/reject` | Reject request |

### User — `/api/users` *(Authenticated)*
| Method | Route | Description |
|---|---|---|
| GET | `/profile` | Get own profile |
| PUT | `/profile` | Update profile |
| PUT | `/change-password` | Change password |
| PUT | `/profile-picture` | Update profile picture |

---

## 🔒 Security

- Passwords hashed with **bcryptjs** (12 salt rounds)
- JWT stored in `httpOnly` cookie + `Authorization` header
- Role-based middleware on all protected routes
- File uploads validated (images only, max 5MB)
- Email & phone **unique** at database level
- All admin actions logged in **AuditLog** collection

---

## 📬 Email Notifications

Automatic emails are sent on:
- ✅ Registration **approved**
- ❌ Registration **rejected** (with remarks)
- 🔴 Account **deactivated**
- 🟢 Account **reactivated**

---

## 🚢 Deployment

| Service | What |
|---|---|
| **Vercel** | Frontend |
| **Render / Railway** | Backend |
| **MongoDB Atlas** | Database (replace `MONGO_URI` in `.env`) |

---

## 📄 License

MIT License — free to use and modify.
