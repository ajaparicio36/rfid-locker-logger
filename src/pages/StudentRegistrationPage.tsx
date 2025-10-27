/**
 * StudentRegistrationPage - Register new student when unknown RFID scanned
 */

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Layout } from '@/components/Layout';
import { ScanFeedback } from '@/components/ScanFeedback';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { studentApi } from '@/services/api';
import { useScanStore } from '@/stores/scanStore';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';

// Validation schema
const registrationSchema = z.object({
  full_name: z.string().min(1, 'Full name is required'),
  id_number: z.string().regex(
    /^\d{2}-\d{4}-\d{2}$/,
    'Format: NN-NNNN-NN (e.g., 12-3456-78)'
  ),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

export function StudentRegistrationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rfid = searchParams.get('rfid');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { setStudent } = useScanStore();

  // Redirect to home after 60 seconds of inactivity
  useIdleTimeout(() => {
    navigate('/');
  }, 60000);

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      full_name: '',
      id_number: '',
    },
  });

  // If no RFID in URL, show error
  if (!rfid) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <ScanFeedback
                type="error"
                title="No RFID provided"
                message="Please scan a student ID card first."
              />
              <Button
                className="w-full mt-4"
                onClick={() => navigate('/')}
              >
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const onSubmit = async (data: RegistrationFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await studentApi.register({
        rfid,
        ...data,
      });

      if (result.success && result.data) {
        // Store student in scan store
        setStudent(result.data, rfid);

        // Navigate to deposit flow
        navigate('/deposit', {
          state: {
            student: result.data,
            studentRfid: rfid,
          },
        });
      } else {
        setError(result.error?.message || 'Failed to register student');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Registration error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">Register New Student</CardTitle>
            <CardDescription className="text-lg">
              RFID: <span className="font-mono font-semibold">{rfid}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <ScanFeedback
                type="error"
                title="Registration Failed"
                message={error}
                className="mb-4"
              />
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="John Doe"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="id_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student ID Number</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="12-3456-78"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Format: NN-NNNN-NN
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate('/')}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={isLoading}
                    size="lg"
                  >
                    {isLoading ? 'Registering...' : 'Register Student'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
