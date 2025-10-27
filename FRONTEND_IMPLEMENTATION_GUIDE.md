# RFID Locker Logger - Frontend Implementation Guide

## ✅ Completed Work

### Testing & Setup (100% Complete)
- ✅ Vitest configuration with 84 passing tests
- ✅ React Testing Library setup
- ✅ Environment configuration (.env files)
- ✅ Mock data and test utilities

### Core Services & State (100% Complete)
- ✅ API service layer with full Tauri IPC integration
- ✅ Zustand stores (Auth, Scan)
- ✅ Custom hooks (useAuth, useIdleTimeout, useRFIDScanner)
- ✅ Utility functions (validation, date formatting, CSV export)
- ✅ All with comprehensive unit tests

### Components (100% Complete)
- ✅ Layout component
- ✅ RFIDInput component (manual input for dev mode)
- ✅ ScanFeedback component (visual feedback)
- ✅ ProtectedRoute component (route guards)
- ✅ All with component tests

### Pages (Partial)
- ✅ HomePage (main scanning interface)
- ✅ LoginPage (admin login)
- ⚠️ Missing pages need to be created

### Routing (Partial)
- ✅ Basic App.tsx with routing structure
- ⚠️ Missing page routes

---

## 🚧 Remaining Work

### 1. Missing Pages

#### AdminSetupPage
```tsx
// Location: src/pages/AdminSetupPage.tsx
// Purpose: First-time admin account creation
// Features:
- Form with name, email, password fields
- Validation using react-hook-form + zod
- Auto-login after setup
- Redirect to admin dashboard
```

#### StudentRegistrationPage
```tsx
// Location: src/pages/StudentRegistrationPage.tsx
// Purpose: Register new student when unknown RFID scanned
// Features:
- Pre-filled RFID from query params
- Form with full_name, id_number fields
- Validation (ID number format: YYYY-NNNNN)
- Auto-continue to deposit flow after registration
```

#### DepositFlowPage
```tsx
// Location: src/pages/DepositFlowPage.tsx
// Purpose: Handle locker scan for bag deposit
// Features:
- Display student name
- "Please scan locker RFID" message
- RFID scanner integration
- Manual input in dev mode
- Success confirmation
- Auto-redirect to home after 3 seconds
```

#### RetrievalConfirmationPage
```tsx
// Location: src/pages/RetrievalConfirmationPage.tsx
// Purpose: Show bag retrieval confirmation
// Features:
- Display student name
- Show duration (login to logout time)
- "Bag Retrieved" message
- Auto-redirect to home after 3 seconds
```

#### AdminDashboardPage
```tsx
// Location: src/pages/AdminDashboardPage.tsx
// Purpose: Admin reporting and log viewing
// Features:
- Date range picker (start_date, end_date)
- Status filter (active/completed/all)
- Data table with logs
- CSV export button using react-csv
- Logout button
- Real-time log updates
```

### 2. Update App.tsx Routes

Add missing routes to `src/App.tsx`:

```tsx
import { AdminSetupPage } from '@/pages/AdminSetupPage';
import { StudentRegistrationPage } from '@/pages/StudentRegistrationPage';
import { DepositFlowPage } from '@/pages/DepositFlowPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';

// In Routes:
<Route path="/setup" element={<AdminSetupPage />} />
<Route path="/register" element={<StudentRegistrationPage />} />
<Route path="/deposit" element={<DepositFlowPage />} />
<Route path="/admin/dashboard" element={
  <ProtectedRoute>
    <AdminDashboardPage />
  </ProtectedRoute>
} />
```

### 3. Add Setup Flow Logic

Update `App.tsx` to redirect to setup if no admin exists:

```tsx
// After checking admin existence:
if (!hasAdmin) {
  return <Navigate to="/setup" replace />;
}
```

### 4. Integration Tests

Create `src/test/integration/` folder with:

#### userFlows.test.tsx
```tsx
describe('User Flows', () => {
  it('should complete first-time setup flow');
  it('should complete admin login flow');
  it('should complete bag deposit flow');
  it('should complete bag retrieval flow');
  it('should complete student registration flow');
});
```

### 5. Component Tests for New Pages

Each page needs:
- Rendering test
- Form validation tests
- Submit/action tests
- Error handling tests
- Navigation tests

---

## 📋 Implementation Steps

### Step 1: AdminSetupPage
1. Create `src/pages/AdminSetupPage.tsx`
2. Create `src/pages/AdminSetupPage.test.tsx`
3. Use react-hook-form + zod for validation
4. Call `useAuth().setupAdmin()`
5. Redirect to `/admin/dashboard` on success

### Step 2: StudentRegistrationPage
1. Create `src/pages/StudentRegistrationPage.tsx`
2. Create `src/pages/StudentRegistrationPage.test.tsx`
3. Get RFID from URL query params
4. Form with full_name and id_number
5. Call `studentApi.register()`
6. Navigate to `/deposit` with student data

### Step 3: DepositFlowPage
1. Create `src/pages/DepositFlowPage.tsx`
2. Create `src/pages/DepositFlowPage.test.tsx`
3. Get student from scan store
4. Use `useRFIDScanner` for locker scan
5. Call `scanApi.scanLocker(studentRfid, lockerRfid)`
6. Show success and auto-redirect

### Step 4: AdminDashboardPage
1. Create `src/pages/AdminDashboardPage.tsx`
2. Create `src/pages/AdminDashboardPage.test.tsx`
3. Use `react-day-picker` for date range
4. Use `@/components/ui/table` for data display
5. Use `react-csv` CSVLink component
6. Call `logsApi.getFiltered()` with filters
7. Format dates using `dateFormat` utils

### Step 5: Update Routing
1. Import all new pages in `App.tsx`
2. Add routes with proper nesting
3. Add setup flow logic
4. Test navigation flows

### Step 6: Integration Tests
1. Create test files in `src/test/integration/`
2. Mock Tauri invoke calls
3. Test complete user journeys
4. Verify state changes across pages

---

## 🎨 UI/UX Guidelines

### Kiosk Mode Features
- **Large touch targets**: min 48px height for buttons
- **Clear visual feedback**: loading states, success/error messages
- **Auto-transitions**: reduce manual navigation
- **High contrast**: easy to read from distance
- **Idle timeout**: 60s auto-return to home

### Component Patterns

#### Form Pages
```tsx
<Layout>
  <Card>
    <CardHeader>
      <CardTitle>Page Title</CardTitle>
      <CardDescription>Instructions</CardDescription>
    </CardHeader>
    <CardContent>
      {error && <ScanFeedback type="error" />}
      <Form>...</Form>
    </CardContent>
  </Card>
</Layout>
```

#### Scanning Pages
```tsx
<Layout className="flex items-center justify-center">
  <Card className="w-full max-w-2xl">
    <CardHeader className="text-center">
      <CardTitle className="text-4xl">Message</CardTitle>
    </CardHeader>
    <CardContent>
      {isDevelopment && <RFIDInput />}
      {!isDevelopment && <p>Waiting for scan...</p>}
    </CardContent>
  </Card>
</Layout>
```

---

## 🧪 Testing Checklist

### Unit Tests
- [x] API service (13 tests)
- [x] Zustand stores (10 tests)
- [x] Custom hooks (18 tests)
- [x] Utilities (22 tests)
- [x] Components (21 tests)
- [ ] AdminSetupPage
- [ ] StudentRegistrationPage
- [ ] DepositFlowPage
- [ ] AdminDashboardPage

### Integration Tests
- [ ] Setup flow
- [ ] Login flow
- [ ] Deposit flow
- [ ] Retrieval flow
- [ ] Registration flow
- [ ] Admin reporting flow

---

## 📦 Build & Run

```bash
# Development
yarn dev

# Run tests
yarn test

# Run tests with UI
yarn test:ui

# Run tests with coverage
yarn test:coverage

# Build for production
yarn build

# Build Tauri app
yarn tauri build
```

---

## 🔍 Code Quality Standards

### TypeScript
- ✅ Strict mode enabled
- ✅ No implicit any
- ✅ Proper typing for all props and returns
- ✅ Interface over type for objects

### React Best Practices
- ✅ useCallback for event handlers
- ✅ useMemo for expensive computations
- ✅ Proper dependency arrays in useEffect
- ✅ Custom hooks for reusable logic
- ✅ Functional components with TypeScript

### Testing
- ✅ Test user behavior, not implementation
- ✅ Use Testing Library queries (getByRole, etc.)
- ✅ Mock external dependencies (Tauri invoke)
- ✅ Test error states and edge cases
- ✅ Maintain >80% code coverage

---

## 🚀 Deployment Checklist

- [ ] All pages implemented and tested
- [ ] Integration tests passing
- [ ] Environment variables configured
- [ ] RFID scanner hardware tested
- [ ] Idle timeout working correctly
- [ ] CSV export functional
- [ ] Error handling comprehensive
- [ ] Loading states implemented
- [ ] Navigation flows tested
- [ ] Production build successful
- [ ] Tauri app packaged
- [ ] Installation guide created

---

## 📝 Notes

### Current Test Status
- **Total Tests**: 84 passing
- **Test Coverage**: Services, stores, hooks, components, utilities
- **Missing Tests**: Page components, integration tests

### Known Issues
- None currently - all implemented code is tested and passing

### Next Priority
1. Implement AdminSetupPage with tests
2. Implement StudentRegistrationPage with tests
3. Implement DepositFlowPage with tests
4. Implement AdminDashboardPage with tests
5. Add integration tests
6. Final E2E testing with hardware

---

## 🎯 Success Criteria

Frontend is complete when:
1. ✅ All 13 backend commands have UI implementations
2. ✅ All user flows work end-to-end
3. ✅ Test coverage >80%
4. ✅ No TypeScript errors
5. ✅ Responsive design works on target screen size
6. ✅ RFID scanner integration tested
7. ✅ CSV export produces valid files
8. ✅ Idle timeout returns to home
9. ✅ Error messages are user-friendly
10. ✅ Loading states provide feedback

---

**Ready for implementation! All foundations are in place.**
