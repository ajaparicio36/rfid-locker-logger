/**
 * StudentRegistrationPage - Register new student when unknown RFID scanned
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/Layout";
import { ScanFeedback } from "@/components/ScanFeedback";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { studentApi } from "@/services/api";
import { useScanStore } from "@/stores/scanStore";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";
import { AdminAccessDialog } from "@/components/AdminAccessDialog";
import { UserCog } from "@/components/ui/icons";

// Validation schema
const registrationSchema = z.object({
  full_name: z.string().min(1, "Full name is required"),
  id_number: z
    .string()
    .regex(/^\d{2}-\d{4}-\d{2}$/, "Format: NN-NNNN-NN (e.g., 12-3456-78)"),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

export function StudentRegistrationPage() {
  const navigate = useNavigate();
  const { currentStudentRfid, setStudent, reset } = useScanStore();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAdminDialog, setShowAdminDialog] = useState(false);

  // Redirect to home after 60 seconds of inactivity
  useIdleTimeout(() => {
    reset();
    navigate("/");
  }, 60000);

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      full_name: "",
      id_number: "",
    },
  });

  // If no RFID in store, redirect to home
  if (!currentStudentRfid) {
    return (
      <Layout hideNav>
        <div className="min-h-screen flex items-center justify-center p-6">
          <Card className="w-full max-w-lg bg-white border-2 border-navy">
            <CardContent className="pt-10 pb-10">
              <ScanFeedback
                type="error"
                title="Session Expired"
                message="Please scan your student ID card again."
              />
              <Button
                className="w-full mt-6 h-12 text-lg font-semibold"
                onClick={() => navigate("/")}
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
    if (!currentStudentRfid) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await studentApi.register({
        rfid: currentStudentRfid,
        ...data,
      });

      if (result.success && result.data) {
        // Store student in scan store
        setStudent(result.data, currentStudentRfid);

        // Navigate to deposit flow
        navigate("/deposit");
      } else {
        setError(result.error?.message || "Failed to register student");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Registration error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout hideNav>
      {/* Admin Access Button - Top Right */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-6 right-6 z-50 hover:bg-bauhaus-yellow/20 transition-colors border-2 border-navy"
        onClick={() => setShowAdminDialog(true)}
        aria-label="Admin Access"
      >
        <UserCog className="h-6 w-6" />
      </Button>
      <AdminAccessDialog
        open={showAdminDialog}
        onOpenChange={setShowAdminDialog}
      />

      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="w-full max-w-lg bg-white border-2 border-navy">
          <CardHeader className="text-center pb-8 pt-10 px-8">
            <CardTitle className="text-5xl font-black uppercase tracking-tighter text-navy mb-3">
              Register New Student
            </CardTitle>
            <div className="mx-auto w-20 h-2 bg-navy mb-4" />
            <CardDescription className="text-lg font-medium text-navy/70">
              Please complete your registration
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-10">
            {error && (
              <ScanFeedback
                type="error"
                title="Registration Failed"
                message={error}
                className="mb-6"
              />
            )}

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">
                        Full Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="John Doe"
                          disabled={isLoading}
                          className="h-12 text-base"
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
                      <FormLabel className="text-base font-semibold">
                        Student ID Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="12-3456-78"
                          disabled={isLoading}
                          className="h-12 text-base"
                        />
                      </FormControl>
                      <FormDescription className="text-sm">
                        Format: NN-NNNN-NN
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-12 text-base font-semibold"
                    onClick={() => navigate("/")}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-12 text-lg font-semibold"
                    disabled={isLoading}
                    size="lg"
                  >
                    {isLoading ? "Registering..." : "Register Student"}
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
