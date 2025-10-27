# Quick Reference Guide - RFID Locker Logger Frontend

## 🎯 Quick Commands

```bash
# Development
yarn dev                    # Start dev server
yarn test                   # Run tests (watch mode)
yarn test --run             # Run tests once
yarn test:ui                # Test UI
yarn test:coverage          # Coverage report

# Tauri
yarn tauri dev              # Dev with Tauri
yarn tauri build            # Production build

# Other
yarn build                  # Build web app
```

---

## 📦 Key Imports

```tsx
// Routing
import { useNavigate, useSearchParams } from 'react-router-dom';

// Hooks
import { useAuth } from '@/hooks/useAuth';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';
import { useRFIDScanner } from '@/hooks/useRFIDScanner';

// Stores
import { useAuthStore } from '@/stores/authStore';
import { useScanStore } from '@/stores/scanStore';

// API
import { authApi, studentApi, scanApi, logsApi } from '@/services/api';

// Components
import { Layout } from '@/components/Layout';
import { RFIDInput } from '@/components/RFIDInput';
import { ScanFeedback } from '@/components/ScanFeedback';
import { ProtectedRoute } from '@/components/ProtectedRoute';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Form, FormField, FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

// Forms
import { useForm } from 'react-hook-form';
import { zodResolver } from '@/hookform/resolvers/zod';
import { z } from 'zod';

// Utils
import { isValidEmail, isValidPassword, isValidIdNumber } from '@/utils/validation';
import { formatDateTime, formatDate, formatTime } from '@/utils/dateFormat';
import { logsToCSV, generateCSVFilename } from '@/utils/csvExport';
```

---

## 🔧 Common Patterns

### Page Template
```tsx
export function MyPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await someApi.method();
      if (response.success) {
        navigate('/next-page');
      } else {
        setError(response.error?.message || 'Failed');
      }
    } catch (err) {
      setError('Unexpected error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
        </CardHeader>
        <CardContent>
          {error && <ScanFeedback type="error" title="Error" message={error} />}
          {/* Content */}
        </CardContent>
      </Card>
    </Layout>
  );
}
```

### Form with Validation
```tsx
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

export function FormPage() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: FormData) => {
    // Handle submit
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input {...field} type="email" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
```

### RFID Scanning
```tsx
export function ScanPage() {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScan = useCallback(async (rfid: string) => {
    setIsProcessing(true);
    try {
      const response = await scanApi.scanStudent(rfid);
      if (response.success) {
        // Handle result
      }
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const { isDevelopment, manualScan } = useRFIDScanner({
    onScan: handleScan,
    enabled: !isProcessing,
  });

  return (
    <Layout>
      {isDevelopment && (
        <RFIDInput 
          label="Scan RFID" 
          onSubmit={manualScan} 
          disabled={isProcessing}
        />
      )}
    </Layout>
  );
}
```

### Protected Route
```tsx
// In App.tsx
<Route
  path="/admin/dashboard"
  element={
    <ProtectedRoute>
      <AdminDashboardPage />
    </ProtectedRoute>
  }
/>
```

### Idle Timeout
```tsx
export function KioskPage() {
  const navigate = useNavigate();
  
  useIdleTimeout(() => {
    navigate('/');
  }, 60000); // 60 seconds

  return <div>Content</div>;
}
```

---

## 🧪 Testing Patterns

### Component Test
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('should render', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('should handle click', async () => {
    const user = userEvent.setup();
    render(<MyComponent />);
    
    const button = screen.getByRole('button');
    await user.click(button);
    
    expect(screen.getByText('Clicked')).toBeInTheDocument();
  });
});
```

### Hook Test
```tsx
import { renderHook, act } from '@testing-library/react';
import { useMyHook } from './useMyHook';

describe('useMyHook', () => {
  it('should update state', () => {
    const { result } = renderHook(() => useMyHook());
    
    act(() => {
      result.current.updateValue('new');
    });
    
    expect(result.current.value).toBe('new');
  });
});
```

### API Mock
```tsx
import { vi } from 'vitest';
import { invoke } from '@tauri-apps/api/core';

vi.mock('@tauri-apps/api/core');

it('should call API', async () => {
  vi.mocked(invoke).mockResolvedValue({
    success: true,
    data: mockData,
  });

  const result = await someApi.method();
  
  expect(invoke).toHaveBeenCalledWith('command_name', { params });
  expect(result.success).toBe(true);
});
```

---

## 🎨 ShadCN Components

### Available Components
- `Button` - Buttons with variants
- `Card` - Content containers
- `Input` - Text inputs
- `Label` - Form labels
- `Form` - Form wrapper
- `Checkbox` - Checkboxes
- `Select` - Dropdowns
- `Table` - Data tables
- `Alert` - Alerts/notifications
- `Spinner` - Loading indicator
- `Separator` - Dividers
- `Tabs` - Tab navigation
- `Dialog` - Modals
- Many more in `src/components/ui/`

### Common Variants
```tsx
<Button variant="default">Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
```

---

## 📊 State Flow

### Authentication Flow
```
1. Check admin exists (App.tsx on mount)
2. If no admin → /setup
3. If admin → /login (if not authenticated)
4. Login → Set token in Zustand + localStorage
5. Navigate to /admin/dashboard
```

### Scan Flow
```
1. HomePage - Wait for student RFID scan
2. Backend checks student:
   - Not found → /register (with rfid param)
   - Found + no active session → /deposit
   - Found + active session → Retrieve (auto-complete)
3. DepositFlowPage - Wait for locker RFID
4. Complete deposit → Show success → Return to home
```

---

## 🔍 Debugging Tips

### Check Zustand State
```tsx
// In component
console.log(useAuthStore.getState());
console.log(useScanStore.getState());
```

### Test API Calls
```tsx
// In browser console (dev mode)
import { authApi } from '@/services/api';
const result = await authApi.checkAdminExists();
console.log(result);
```

### Environment Check
```tsx
import { config } from '@/config/env';
console.log('Is Dev:', config.isDevelopment);
console.log('Timeout:', config.idleTimeout);
```

### View Test Coverage
```bash
yarn test:coverage
# Open coverage/index.html in browser
```

---

## 📝 Validation Schemas

### Admin Setup
```tsx
const setupSchema = z.object({
  name: z.string().min(1, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
});
```

### Login
```tsx
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  rememberMe: z.boolean(),
});
```

### Student Registration
```tsx
const registrationSchema = z.object({
  full_name: z.string().min(1, 'Name required'),
  id_number: z.string().regex(
    /^\d{4}-\d{5}$/,
    'Format: YYYY-NNNNN (e.g., 2021-12345)'
  ),
});
```

### Log Filters
```tsx
const filterSchema = z.object({
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['active', 'completed']).optional(),
});
```

---

## 🚨 Common Errors & Solutions

### "Cannot find module '@/...'"
- Check `tsconfig.json` has path alias configured
- Restart VS Code/dev server

### Tests failing with "invoke is not a function"
- Check `src/test/setup.ts` has Tauri mock
- Import `vi.mock('@tauri-apps/api/core')` in test

### "Type X is not assignable to type Y"
- Check zod schema matches FormData type
- Ensure resolver is properly typed

### State not persisting
- Check Zustand `persist` middleware configured
- Check localStorage key in browser DevTools

### RFID scanner not working
- In dev mode, use manual input
- In production, ensure USB HID device drivers installed
- Check permissions in Tauri config

---

## ✅ Pre-Deployment Checklist

- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] Environment variables set
- [ ] Backend API running
- [ ] RFID hardware connected (production)
- [ ] Idle timeout tested
- [ ] CSV export working
- [ ] All routes accessible
- [ ] Error states handled
- [ ] Loading states shown
- [ ] Forms validated
- [ ] Success messages clear
- [ ] Build succeeds (`yarn build`)
- [ ] Tauri build succeeds (`yarn tauri build`)

---

**Happy Coding! 🚀**
