# RFID Locker Logger System

A desktop application for managing electronic locker access in a university setting using RFID technology.

## 🎯 Overview

This system tracks student locker usage through RFID card scanning, managing bag deposits and retrievals with automatic logging and reporting capabilities.

### Key Features

- ✅ **Admin Authentication** - Secure admin access with JWT session management
- ✅ **First-Time Setup** - Guided setup for initial admin account creation
- ✅ **Student Registration** - Quick RFID-based student enrollment
- ✅ **Bag Deposit/Retrieval** - Streamlined two-scan process
- ✅ **Automatic Logging** - Timestamp-based session tracking
- ✅ **Advanced Reporting** - Date filtering and CSV export
- ✅ **Security** - bcrypt password hashing, SHA-256 RFID hashing

## 🏗️ Tech Stack

### Backend (Rust)
- **Tauri 2.x** - Desktop application framework
- **Diesel 2.2** - ORM with SQLite
- **bcrypt** - Password hashing
- **JWT** - Session authentication
- **SHA-256** - RFID hashing

### Frontend
- **React 18+** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling (configured via shadcn/ui components)

## 📂 Project Structure

```
rfid-logger/
├── src/                          # Frontend source
│   ├── types/
│   │   └── backend.ts           # TypeScript type definitions
│   ├── examples/
│   │   └── api-usage.tsx        # API usage examples
│   └── components/              # React components
├── src-tauri/                   # Backend source
│   ├── .env                     # Environment configuration
│   ├── migrations/              # Database migrations
│   └── src/
│       ├── commands/            # Tauri IPC commands
│       ├── services/            # Business logic
│       ├── db/                  # Database models
│       └── utils/               # Utilities (hashing, JWT, etc.)
├── BACKEND_API.md               # Complete API documentation
├── PROJECT_SUMMARY.md           # Implementation summary
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm/pnpm
- **Rust** 1.70+
- **Diesel CLI** (for migrations)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rfid-logger
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Install Diesel CLI**
   ```bash
   cargo install diesel_cli --no-default-features --features "sqlite-bundled"
   ```

4. **Set up environment variables**
   ```bash
   cd src-tauri
   cp .env.example .env
   # Edit .env and set JWT_SECRET to a secure random value
   ```

5. **Run database migrations**
   ```bash
   cd src-tauri
   diesel migration run
   ```

6. **Run in development mode**
   ```bash
   # From project root
   npm run tauri dev
   ```

## 🎮 Usage

### First-Time Setup

1. Launch the application
2. System detects no admin account exists
3. Fill in admin setup form:
   - Full Name
   - Email
   - Password (min 8 characters)
4. Automatically logged in after setup

### Daily Operations

#### Bag Deposit
1. Student scans ID card
2. If new → Fill registration form
3. System prompts for locker scan
4. Student scans locker RFID
5. System displays "Bag Deposited"
6. Returns to home screen

#### Bag Retrieval
1. Student scans ID card
2. System detects active session
3. Automatically closes session
4. System displays "Bag Retrieved"
5. Returns to home screen

### Admin Dashboard

1. Login with admin credentials
2. Access dashboard
3. Select date range and filters
4. View logs in table format
5. Export to CSV for records

## 📡 API Commands

See [BACKEND_API.md](./BACKEND_API.md) for complete documentation.

### Quick Reference

```typescript
// Authentication
await invoke('check_admin_exists');
await invoke('setup_admin', { request });
await invoke('login_admin', { request });
await invoke('verify_admin_token', { token });

// Student Management
await invoke('check_student_by_rfid', { rfid });
await invoke('register_student', { request });
await invoke('get_all_students');

// Scanning Workflow
await invoke('scan_student_rfid', { rfid });
await invoke('scan_locker_rfid', { student_rfid, locker_rfid });

// Reporting
await invoke('get_filtered_logs', { filter });
await invoke('get_recent_logs', { limit });
```

## 🔐 Security

- **Passwords**: bcrypt hashing with cost factor 12
- **RFID**: SHA-256 hashing (not reversible)
- **Sessions**: JWT with configurable expiration
- **Database**: SQLite with foreign key constraints
- **Input Validation**: Server-side validation for all inputs

## 🧪 Development

### Build Commands

```bash
# Frontend development
npm run dev

# Backend development
cd src-tauri && cargo build

# Full app development
npm run tauri dev

# Run tests
cd src-tauri && cargo test

# Production build
npm run tauri build
```

### Database Commands

```bash
# Create new migration
diesel migration generate <name>

# Run migrations
diesel migration run

# Revert last migration
diesel migration revert

# Check migration status
diesel migration list
```

## 📊 Database Schema

### Tables
1. **admins** - System administrators
2. **students** - Registered students
3. **lockers** - Available lockers
4. **locker_logs** - Session logs

See [BACKEND_API.md](./BACKEND_API.md#database-schema) for detailed schema.

## 📝 Documentation

- **[BACKEND_API.md](./BACKEND_API.md)** - Complete API reference with examples
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Implementation details and status
- **[src/types/backend.ts](./src/types/backend.ts)** - TypeScript type definitions
- **[src/examples/api-usage.tsx](./src/examples/api-usage.tsx)** - Frontend usage examples

## 🎯 Roadmap

### ✅ Completed (Backend)
- [x] Database schema and migrations
- [x] All 13 API commands
- [x] Authentication system
- [x] Student management
- [x] Locker session tracking
- [x] Advanced filtering and reporting
- [x] Comprehensive error handling
- [x] Security features (bcrypt, SHA-256, JWT)
- [x] Unit tests
- [x] API documentation

### 📋 Next Steps (Frontend)
- [ ] Setup/Login screens
- [ ] Home/Scan screen with RFID integration
- [ ] Student registration form
- [ ] Deposit/Retrieval confirmation screens
- [ ] Admin dashboard with filtering
- [ ] CSV/Excel export functionality
- [ ] Protected routes
- [ ] Error handling UI
- [ ] Loading states and animations

### 🔮 Future Enhancements
- [ ] Multi-admin support
- [ ] Student photo capture
- [ ] Email notifications
- [ ] Mobile app version
- [ ] Analytics dashboard
- [ ] Backup/restore functionality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- Tauri team for the excellent framework
- Diesel team for the robust ORM
- shadcn/ui for the beautiful components

---

For detailed API documentation, see [BACKEND_API.md](./BACKEND_API.md).

For implementation details, see [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md).
