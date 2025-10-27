# RFID Locker Logger - Backend API Documentation

## Overview

This is the Rust backend for the RFID Locker Logger system. It uses:
- **Tauri**: For the desktop application framework and IPC
- **Diesel**: As the ORM with SQLite
- **bcrypt**: For password hashing
- **JWT**: For session management
- **SHA-256**: For RFID hashing

## Database Schema

### Tables

#### 1. `admins`
- `id` (INTEGER PRIMARY KEY)
- `name` (TEXT)
- `email` (TEXT UNIQUE)
- `password_hash` (TEXT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### 2. `students`
- `id` (INTEGER PRIMARY KEY)
- `rfid_hash` (TEXT UNIQUE) - SHA-256 hash of RFID
- `full_name` (TEXT)
- `id_number` (TEXT) - Student ID number
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### 3. `lockers`
- `id` (INTEGER PRIMARY KEY)
- `rfid_hash` (TEXT UNIQUE) - SHA-256 hash of locker RFID
- `created_at` (TIMESTAMP)

#### 4. `locker_logs`
- `id` (INTEGER PRIMARY KEY)
- `student_id` (INTEGER FK -> students)
- `locker_id` (INTEGER FK -> lockers)
- `login_time` (TIMESTAMP)
- `logout_time` (TIMESTAMP NULLABLE)
- `status` (TEXT) - 'active' or 'completed'
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## API Response Format

All commands return a consistent `ApiResponse` structure:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    type: string;
    message: string;
  };
  message?: string;
}
```

### Error Types
- `DatabaseError`: Database operation failed
- `NotFound`: Resource not found
- `ValidationError`: Input validation failed
- `Unauthorized`: Authentication failed
- `InternalError`: Internal server error
- `Conflict`: Resource conflict (e.g., duplicate entry)

## Tauri Commands (IPC)

### Authentication Commands

#### 1. `check_admin_exists`
Check if an admin account exists in the database.

**Parameters:** None

**Returns:** `ApiResponse<boolean>`

**Example:**
```typescript
const response = await invoke<ApiResponse<boolean>>('check_admin_exists');
if (response.success && response.data) {
  // Admin exists, show login
} else {
  // No admin, show setup
}
```

---

#### 2. `setup_admin`
Create the initial admin account (first-time setup).

**Parameters:**
```typescript
interface AdminSetupRequest {
  name: string;
  email: string;
  password: string; // Must be at least 8 characters
}
```

**Returns:** `ApiResponse<Admin>`

**Validation:**
- Name cannot be empty
- Email must be valid (contains @)
- Password must be at least 8 characters
- Admin account must not already exist

**Example:**
```typescript
const response = await invoke<ApiResponse<Admin>>('setup_admin', {
  request: {
    name: "Admin User",
    email: "admin@university.edu",
    password: "SecurePassword123"
  }
});
```

---

#### 3. `login_admin`
Authenticate admin and receive JWT token.

**Parameters:**
```typescript
interface LoginRequest {
  email: string;
  password: string;
  remember_me: boolean;
}
```

**Returns:** `ApiResponse<LoginResponse>`

```typescript
interface LoginResponse {
  admin: Admin;
  token: string; // JWT token
}
```

**Token Expiration:**
- `remember_me: true` → 7 days
- `remember_me: false` → 1 day

**Example:**
```typescript
const response = await invoke<ApiResponse<LoginResponse>>('login_admin', {
  request: {
    email: "admin@university.edu",
    password: "SecurePassword123",
    remember_me: true
  }
});

if (response.success) {
  localStorage.setItem('authToken', response.data.token);
}
```

---

#### 4. `verify_admin_token`
Verify a JWT token and get admin details.

**Parameters:**
```typescript
{
  token: string
}
```

**Returns:** `ApiResponse<Admin>`

**Example:**
```typescript
const token = localStorage.getItem('authToken');
const response = await invoke<ApiResponse<Admin>>('verify_admin_token', { token });

if (!response.success) {
  // Token invalid, redirect to login
}
```

---

### Student Commands

#### 5. `check_student_by_rfid`
Check if a student exists by their RFID.

**Parameters:**
```typescript
{
  rfid: string // Raw RFID value (will be hashed internally)
}
```

**Returns:** `ApiResponse<Student | null>`

**Example:**
```typescript
const response = await invoke<ApiResponse<Student | null>>('check_student_by_rfid', {
  rfid: "RFID123456"
});

if (response.success && response.data) {
  console.log('Student found:', response.data.full_name);
} else {
  console.log('Student not registered');
}
```

---

#### 6. `register_student`
Register a new student.

**Parameters:**
```typescript
interface StudentRegistrationRequest {
  rfid: string;       // Raw RFID (will be hashed)
  full_name: string;
  id_number: string;  // Student ID number
}
```

**Returns:** `ApiResponse<Student>`

**Validation:**
- Full name cannot be empty
- ID number cannot be empty
- RFID cannot be empty
- RFID must not already exist

**Example:**
```typescript
const response = await invoke<ApiResponse<Student>>('register_student', {
  request: {
    rfid: "RFID123456",
    full_name: "John Doe",
    id_number: "2021-12345"
  }
});
```

---

#### 7. `get_all_students`
Get all registered students.

**Parameters:** None

**Returns:** `ApiResponse<Student[]>`

**Example:**
```typescript
const response = await invoke<ApiResponse<Student[]>>('get_all_students');
console.log(`Total students: ${response.data?.length}`);
```

---

#### 8. `get_student_by_id`
Get a specific student by their database ID.

**Parameters:**
```typescript
{
  student_id: number
}
```

**Returns:** `ApiResponse<Student>`

**Example:**
```typescript
const response = await invoke<ApiResponse<Student>>('get_student_by_id', {
  student_id: 1
});
```

---

### Scan Commands (Main Workflow)

#### 9. `scan_student_rfid`
Handle student RFID scan - determines action based on student state.

**Parameters:**
```typescript
{
  rfid: string
}
```

**Returns:** `ApiResponse<ScanResult>`

```typescript
interface ScanResult {
  action: "register" | "deposit" | "retrieve";
  student?: Student;
  log?: LockerLog;
  message: string;
}
```

**Workflow:**
1. If student not found → `action: "register"` - Show registration form
2. If student found with NO active session → `action: "deposit"` - Prompt for locker scan
3. If student found with active session → `action: "retrieve"` - Automatically close session

**Example:**
```typescript
const response = await invoke<ApiResponse<ScanResult>>('scan_student_rfid', {
  rfid: scannedRfid
});

if (response.success) {
  switch (response.data.action) {
    case 'register':
      // Show student registration form
      showRegistrationForm(scannedRfid);
      break;
    
    case 'deposit':
      // Student ready to deposit, wait for locker scan
      showMessage("Please scan locker RFID");
      waitForLockerScan(scannedRfid);
      break;
    
    case 'retrieve':
      // Bag retrieved
      showMessage("Bag Retrieved");
      setTimeout(returnToHome, 3000);
      break;
  }
}
```

---

#### 10. `scan_locker_rfid`
Handle locker RFID scan (after student scan for deposit).

**Parameters:**
```typescript
{
  student_rfid: string;
  locker_rfid: string;
}
```

**Returns:** `ApiResponse<ScanResult>`

**Workflow:**
1. Validates student exists
2. Checks student has no active session
3. Registers locker if new (silent auto-registration)
4. Creates new locker log entry with status: 'active'
5. Sets login_time to current timestamp

**Example:**
```typescript
const response = await invoke<ApiResponse<ScanResult>>('scan_locker_rfid', {
  student_rfid: studentRfid,
  locker_rfid: lockerRfid
});

if (response.success) {
  showMessage("Bag Deposited");
  setTimeout(returnToHome, 3000);
}
```

---

### Log/Report Commands

#### 11. `get_filtered_logs`
Get locker logs with date range and status filters.

**Parameters:**
```typescript
interface LogFilterRequest {
  start_date?: string; // ISO format "YYYY-MM-DD"
  end_date?: string;   // ISO format "YYYY-MM-DD"
  status?: "active" | "completed"; // Optional filter
}
```

**Returns:** `ApiResponse<LockerLogWithDetails[]>`

```typescript
interface LockerLogWithDetails {
  id: number;
  student_name: string;
  student_id_number: string;
  login_time: string; // ISO datetime
  logout_time?: string; // ISO datetime
  status: "active" | "completed";
}
```

**Example:**
```typescript
// Get all logs for today
const today = new Date().toISOString().split('T')[0];
const response = await invoke<ApiResponse<LockerLogWithDetails[]>>('get_filtered_logs', {
  filter: {
    start_date: today,
    end_date: today,
    status: "completed"
  }
});

// Export to CSV
exportToCSV(response.data);
```

---

#### 12. `get_recent_logs`
Get the most recent N logs.

**Parameters:**
```typescript
{
  limit: number
}
```

**Returns:** `ApiResponse<LockerLogWithDetails[]>`

**Example:**
```typescript
const response = await invoke<ApiResponse<LockerLogWithDetails[]>>('get_recent_logs', {
  limit: 50
});
```

---

#### 13. `get_student_logs`
Get all logs for a specific student.

**Parameters:**
```typescript
{
  student_id: number
}
```

**Returns:** `ApiResponse<LockerLog[]>`

**Example:**
```typescript
const response = await invoke<ApiResponse<LockerLog[]>>('get_student_logs', {
  student_id: 1
});
```

---

## Typical User Flows

### First-Time Setup Flow
```typescript
// 1. Check if admin exists
const checkResponse = await invoke('check_admin_exists');

if (!checkResponse.data) {
  // 2. Show setup form
  const setupResponse = await invoke('setup_admin', {
    request: { name, email, password }
  });
  
  if (setupResponse.success) {
    // 3. Auto-login
    const loginResponse = await invoke('login_admin', {
      request: { email, password, remember_me: true }
    });
    
    localStorage.setItem('authToken', loginResponse.data.token);
    navigateTo('/home');
  }
}
```

### Student Bag Deposit Flow
```typescript
// 1. Student scans their ID
const studentScan = await invoke('scan_student_rfid', { rfid: studentRfid });

if (studentScan.data.action === 'register') {
  // Student not found - show registration
  const registrationData = await showRegistrationForm();
  await invoke('register_student', { request: registrationData });
  
  // After registration, continue with deposit
  showMessage("Registration complete! Please scan locker RFID");
}

if (studentScan.data.action === 'deposit') {
  // 2. Wait for locker scan
  const lockerRfid = await waitForLockerScan();
  
  // 3. Complete deposit
  const depositResult = await invoke('scan_locker_rfid', {
    student_rfid: studentRfid,
    locker_rfid: lockerRfid
  });
  
  if (depositResult.success) {
    showMessage("Bag Deposited");
    // Return to home after 3 seconds
  }
}
```

### Student Bag Retrieval Flow
```typescript
// 1. Student scans their ID (they have active session)
const scanResult = await invoke('scan_student_rfid', { rfid: studentRfid });

if (scanResult.data.action === 'retrieve') {
  // Session automatically closed, logout_time set
  showMessage("Bag Retrieved");
  // Return to home after 3 seconds
}
```

### Admin Report Generation Flow
```typescript
// 1. Admin selects date range and filters
const startDate = "2025-10-01";
const endDate = "2025-10-31";
const status = "completed"; // or "active" or undefined

// 2. Fetch logs
const logsResponse = await invoke('get_filtered_logs', {
  filter: { start_date: startDate, end_date: endDate, status }
});

// 3. Export to CSV/Excel
const csvContent = convertToCSV(logsResponse.data, [
  'student_name',
  'student_id_number',
  'login_time',
  'logout_time',
  'status'
]);

downloadFile('locker_logs.csv', csvContent);
```

---

## Security Features

### Password Security
- Passwords are hashed using **bcrypt** with default cost factor (12)
- Password hash is never returned in API responses
- Minimum password length: 8 characters

### RFID Security
- All RFID values are hashed using **SHA-256** before storage
- Raw RFID values are never stored in database
- RFID hashes are not returned in API responses (except for internal use)

### JWT Session Management
- Tokens include: admin_id, email, issued_at, expiration, remember_me flag
- Token expiration: 7 days (remember me) or 1 day (default)
- Tokens are signed with secret key from environment variable
- Frontend should store token securely and include in protected requests

---

## Environment Variables

Create a `.env` file in `src-tauri/`:

```env
DATABASE_URL=sqlite://rfid_logger.db
JWT_SECRET=your-secret-key-change-this-in-production-make-it-long-and-random
JWT_EXPIRATION_DAYS=7
```

⚠️ **Important:** Change `JWT_SECRET` to a strong random value in production!

---

## Development Commands

```bash
# Run migrations
cd src-tauri
diesel migration run

# Build the application
cargo build

# Run in development mode
cargo tauri dev

# Build for production
cargo tauri build

# Run tests
cargo test
```

---

## Database Migrations

Migrations are located in `src-tauri/migrations/` and run automatically on application startup.

To create a new migration:
```bash
diesel migration generate migration_name
```

---

## Testing

Each service has unit tests. Run them with:
```bash
cargo test
```

Tests use an in-memory SQLite database and are isolated from the production database.

---

## Error Handling Best Practices

Always check the `success` field in responses:

```typescript
const response = await invoke('some_command', params);

if (response.success) {
  // Handle success
  const data = response.data;
} else {
  // Handle error
  const error = response.error;
  console.error(`${error.type}: ${error.message}`);
  
  // Show user-friendly message based on error type
  switch (error.type) {
    case 'ValidationError':
      showValidationError(error.message);
      break;
    case 'Unauthorized':
      redirectToLogin();
      break;
    case 'NotFound':
      showNotFoundMessage();
      break;
    default:
      showGenericError();
  }
}
```

---

## Next Steps

1. ✅ Backend API completed
2. 📋 Frontend implementation (React/TypeScript)
3. 🎨 UI/UX design for different screens:
   - Admin setup
   - Admin login
   - Home/Scan screen
   - Student registration
   - Admin dashboard
   - Log export functionality
4. 🔌 RFID scanner integration
5. 📊 CSV/Excel export implementation
6. 🧪 End-to-end testing
7. 📦 Production build and deployment

