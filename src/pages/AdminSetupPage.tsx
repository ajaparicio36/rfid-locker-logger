/**
 * AdminSetupPage - First-time admin account creation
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

// Validation schema
const setupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type SetupFormData = z.infer<typeof setupSchema>;

interface AdminSetupPageProps {
  onSetupComplete?: () => void;
}

export function AdminSetupPage({ onSetupComplete }: AdminSetupPageProps) {
  const navigate = useNavigate();
  const { setupAdmin } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SetupFormData>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: SetupFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await setupAdmin(data);

      if (result.success) {
        // Signal that admin now exists so App re-renders routes
        onSetupComplete?.();
        // Auto-login successful, redirect to admin dashboard
        navigate("/admin/dashboard");
      } else {
        setError(result.error || "Failed to create admin account");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Setup error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="w-full max-w-lg bg-white border-2 border-navy">
          <CardHeader className="text-center pb-8 pt-10 px-8">
            <CardTitle className="text-5xl font-black uppercase tracking-tighter text-navy mb-3">
              Admin Setup
            </CardTitle>
            <div className="mx-auto w-16 h-2 bg-navy mb-3" />
            <CardDescription className="text-lg font-medium">
              Create your administrator account to get started
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-10">
            {error && (
              <ScanFeedback
                type="error"
                title="Setup Failed"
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
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">
                        Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Enter your full name"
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
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">
                        Email
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder="admin@university.edu"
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
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          placeholder="Minimum 8 characters"
                          disabled={isLoading}
                          className="h-12 text-base"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-12 text-lg font-semibold"
                  disabled={isLoading}
                  size="lg"
                >
                  {isLoading ? "Creating Account..." : "Create Admin Account"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
