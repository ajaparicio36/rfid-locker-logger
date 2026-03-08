/**
 * AdminAccessDialog Component
 *
 * Password verification dialog for admin access
 */

import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { authApi } from "@/services/api";

interface AdminAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminAccessDialog({
  open,
  onOpenChange,
}: AdminAccessDialogProps) {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!password.trim()) {
        setError("Please enter a password");
        return;
      }

      setIsVerifying(true);
      setError(null);

      try {
        const result = await authApi.verifyAdminPassword(password);

        if (result.success && result.data === true) {
          // Password is correct, navigate to dashboard
          onOpenChange(false);
          setPassword("");
          navigate("/admin/dashboard");
        } else {
          setError(result.error?.message || "Invalid password");
        }
      } catch (err) {
        setError("An error occurred while verifying password");
        console.error("Verify password error:", err);
      } finally {
        setIsVerifying(false);
      }
    },
    [password, onOpenChange, navigate],
  );

  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!newOpen) {
        // Reset state when dialog closes
        setPassword("");
        setError(null);
      }
      onOpenChange(newOpen);
    },
    [onOpenChange],
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="uppercase font-black tracking-tighter text-navy">
              Admin Access
            </DialogTitle>
            <DialogDescription>
              Enter your admin password to access the dashboard
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label
                htmlFor="admin-password"
                className="uppercase font-bold tracking-widest text-sm"
              >
                Password
              </Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                disabled={isVerifying}
                autoFocus
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isVerifying}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isVerifying || !password.trim()}>
              {isVerifying ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Verifying...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
