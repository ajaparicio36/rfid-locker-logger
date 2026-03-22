/**
 * Home Page
 *
 * Main scanning interface for students (kiosk mode)
 */

import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { RFIDInput } from "@/components/RFIDInput";
import { ScanFeedback } from "@/components/ScanFeedback";
import { AdminAccessDialog } from "@/components/AdminAccessDialog";
import { useRFIDScanner } from "@/hooks/useRFIDScanner";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";
import { useScanStore } from "@/stores/scanStore";
import { scanApi } from "@/services/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCog, Sell } from "@/components/ui/icons";

export function HomePage() {
  const navigate = useNavigate();
  const {
    setStage,
    setScanResult,
    setStudent,
    setStudentRfid,
    setError,
    reset,
  } = useScanStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRetrieveSuccess, setShowRetrieveSuccess] = useState(false);
  const [retrieveMessage, setRetrieveMessage] = useState("");
  const [showAdminDialog, setShowAdminDialog] = useState(false);

  const handleReset = useCallback(() => {
    reset();
    setShowRetrieveSuccess(false);
    setRetrieveMessage("");
  }, [reset]);

  useIdleTimeout(handleReset, 60000);

  const handleScan = useCallback(
    async (rfid: string) => {
      setIsProcessing(true);
      setStage("processing");
      setShowRetrieveSuccess(false);

      try {
        const response = await scanApi.scanStudent(rfid);

        if (response.success && response.data) {
          const { action, student, message } = response.data;
          setScanResult(response.data);

          switch (action) {
            case "register":
              // Store RFID temporarily for registration
              setStudentRfid(rfid);
              navigate("/register");
              break;

            case "deposit":
              if (student) {
                setStudent(student, rfid);
                navigate("/deposit");
              }
              break;

            case "retrieve":
              setStage("success");
              setShowRetrieveSuccess(true);
              setRetrieveMessage(message || "Locker is now vacant.");
              setTimeout(() => {
                handleReset();
              }, 3000);
              break;
          }
        } else {
          setError(response.error?.message || "Scan failed");
          setStage("error");
        }
      } catch (error) {
        setError("An error occurred during scanning");
        setStage("error");
      } finally {
        setIsProcessing(false);
      }
    },
    [
      setStage,
      setScanResult,
      setStudent,
      setStudentRfid,
      setError,
      navigate,
      handleReset,
    ],
  );

  const { isDevelopment, manualScan } = useRFIDScanner({
    onScan: handleScan,
    enabled: !isProcessing,
  });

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

      {/* Admin Access Dialog */}
      <AdminAccessDialog
        open={showAdminDialog}
        onOpenChange={setShowAdminDialog}
      />

      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="w-full max-w-3xl bg-white border-2 border-navy">
          <CardHeader className="text-center pb-8 pt-12 px-8">
            <CardTitle className="text-6xl font-black uppercase tracking-tighter text-navy mb-4">
              Locker Management System
            </CardTitle>
            <div className="mx-auto w-20 h-2 bg-navy mb-4" />
            <p className="text-lg mt-2 font-medium text-navy/50">
              Henry Luce III Library
            </p>
            <CardDescription className="text-2xl mt-6 font-medium text-navy/70">
              Please scan your student ID card
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 px-8 pb-12">
            {showRetrieveSuccess && (
              <ScanFeedback
                type="success"
                title="Success!"
                message={retrieveMessage}
              />
            )}

            {isProcessing && !showRetrieveSuccess && (
              <ScanFeedback
                type="loading"
                title="Processing..."
                message="Please wait while we process your scan"
              />
            )}

            {isDevelopment && !isProcessing && !showRetrieveSuccess && (
              <div className="border-2 border-dashed border-navy p-8 bg-cream">
                <p className="text-base text-navy/60 mb-6 text-center font-bold uppercase tracking-widest">
                  Development Mode - Manual Input
                </p>
                <RFIDInput
                  label="Student RFID"
                  onSubmit={manualScan}
                  placeholder="Enter student RFID..."
                  disabled={isProcessing}
                />
              </div>
            )}

            {!isDevelopment && !isProcessing && !showRetrieveSuccess && (
              <div className="text-center py-16">
                <Sell className="text-8xl text-bauhaus-yellow mx-auto mb-6" />
                <p className="text-xl text-navy/60 font-bold uppercase tracking-widest">
                  Waiting for RFID scan...
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
