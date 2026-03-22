/**
 * DepositFlowPage - Handle locker scan for bag deposit
 */

import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { RFIDInput } from "@/components/RFIDInput";
import { ScanFeedback } from "@/components/ScanFeedback";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sell } from "@/components/ui/icons";
import { scanApi } from "@/services/api";
import { useRFIDScanner } from "@/hooks/useRFIDScanner";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";
import { useScanStore } from "@/stores/scanStore";
import { AdminAccessDialog } from "@/components/AdminAccessDialog";
import { UserCog } from "@/components/ui/icons";

export function DepositFlowPage() {
  const navigate = useNavigate();
  const { currentStudent, currentStudentRfid, reset } = useScanStore();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showAdminDialog, setShowAdminDialog] = useState(false);

  // If no student data, redirect to home immediately
  useEffect(() => {
    if (!currentStudent || !currentStudentRfid) {
      navigate("/");
    }
  }, [currentStudent, currentStudentRfid, navigate]);

  // Redirect to home after 60 seconds of inactivity
  useIdleTimeout(() => {
    reset();
    navigate("/");
  }, 60000);

  const handleLockerScan = useCallback(
    async (lockerRfid: string) => {
      if (!currentStudentRfid) return;

      setIsProcessing(true);
      setError(null);

      try {
        const result = await scanApi.scanLocker(currentStudentRfid, lockerRfid);

        if (result.success && result.data) {
          setSuccess(true);
          setSuccessMessage(
            result.data.message || "Locker is now occupied.",
          );

          // Auto-redirect to home after 3 seconds
          setTimeout(() => {
            reset();
            navigate("/");
          }, 3000);
        } else {
          setError(result.error?.message || "Failed to scan locker");
          setIsProcessing(false);
        }
      } catch (err) {
        setError("An unexpected error occurred");
        setIsProcessing(false);
        console.error("Locker scan error:", err);
      }
    },
    [currentStudentRfid, reset, navigate],
  );

  const { isDevelopment, manualScan } = useRFIDScanner({
    onScan: handleLockerScan,
    enabled: !isProcessing && !success,
  });

  // Early return for safety (should not reach here due to useEffect redirect)
  if (!currentStudent) {
    return (
      <Layout hideNav>
        <div className="min-h-screen flex items-center justify-center p-6">
          <Card className="w-full max-w-3xl bg-white border-2 border-navy">
            <CardContent className="pt-12 pb-12">
              <p className="text-center text-xl text-navy/60 font-medium">
                Redirecting...
              </p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  // Success state
  if (success) {
    return (
      <Layout hideNav>
        <div className="min-h-screen flex items-center justify-center p-6">
          <Card className="w-full max-w-3xl bg-white border-2 border-navy">
            <CardContent className="pt-12 pb-12">
              <ScanFeedback
                type="success"
                title="Locker Occupied!"
                message={successMessage}
                className="mb-8"
              />
              <p className="text-center text-xl text-navy/60 font-medium">
                Redirecting to home...
              </p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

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
        <Card className="w-full max-w-3xl bg-white border-2 border-navy">
          <CardHeader className="text-center pb-8 pt-12 px-8">
            <CardTitle className="text-5xl font-black uppercase tracking-tighter text-navy mb-4">
              Please Scan Locker
            </CardTitle>
            <div className="mx-auto w-16 h-2 bg-navy mb-4" />
            <CardDescription className="text-2xl mt-4 font-semibold text-navy/80">
              Student:{" "}
              <span className="text-cobalt">{currentStudent.full_name}</span>
            </CardDescription>
            <CardDescription className="text-xl mt-2 font-medium">
              ID:{" "}
              <span className="font-mono text-navy/70">
                {currentStudent.id_number}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-12">
            {error && (
              <ScanFeedback
                type="error"
                title="Scan Failed"
                message={error}
                className="mb-6"
              />
            )}

            {isDevelopment ? (
              <div className="space-y-6">
                <RFIDInput
                  label="Scan Locker RFID"
                  onSubmit={manualScan}
                  disabled={isProcessing}
                  placeholder="Enter locker RFID..."
                />
                <Button
                  variant="outline"
                  className="w-full h-12 text-lg font-semibold"
                  onClick={() => {
                    reset();
                    navigate("/");
                  }}
                  disabled={isProcessing}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="space-y-6">
                  <Sell className="text-8xl text-bauhaus-yellow mx-auto" />
                  <p className="text-2xl text-navy/60 font-bold uppercase tracking-widest">
                    Waiting for locker scan...
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="mt-10 h-12 px-8 text-lg font-semibold"
                  onClick={() => {
                    reset();
                    navigate("/");
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}

            {isProcessing && (
              <div className="mt-6 text-center">
                <ScanFeedback
                  type="loading"
                  title="Processing..."
                  message="Please wait"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
