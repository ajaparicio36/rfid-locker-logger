/**
 * DepositFlowPage - Handle locker scan for bag deposit
 */

import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { RFIDInput } from '@/components/RFIDInput';
import { ScanFeedback } from '@/components/ScanFeedback';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { scanApi } from '@/services/api';
import { useRFIDScanner } from '@/hooks/useRFIDScanner';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';
import type { Student } from '@/types/backend';

interface LocationState {
  student: Student;
  studentRfid: string;
}

export function DepositFlowPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Redirect to home after 60 seconds of inactivity
  useIdleTimeout(() => {
    navigate('/');
  }, 60000);

  // If no student data, redirect to home
  useEffect(() => {
    if (!state || !state.student || !state.studentRfid) {
      navigate('/');
    }
  }, [state, navigate]);

  const handleLockerScan = useCallback(async (lockerRfid: string) => {
    if (!state) return;

    setIsProcessing(true);
    setError(null);

    try {
      const result = await scanApi.scanLocker(
        state.studentRfid,
        lockerRfid
      );

      if (result.success && result.data) {
        setSuccess(true);
        setSuccessMessage(result.data.message || 'Bag deposited successfully');

        // Auto-redirect to home after 3 seconds
        setTimeout(() => {
          navigate('/');
        }, 3000);
      } else {
        setError(result.error?.message || 'Failed to scan locker');
        setIsProcessing(false);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setIsProcessing(false);
      console.error('Locker scan error:', err);
    }
  }, [state, navigate]);

  const { isDevelopment, manualScan } = useRFIDScanner({
    onScan: handleLockerScan,
    enabled: !isProcessing && !success,
  });

  // Don't render if no student data
  if (!state || !state.student) {
    return null;
  }

  const { student } = state;

  // Success state
  if (success) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl">
            <CardContent className="pt-6">
              <ScanFeedback
                type="success"
                title="Bag Deposited!"
                message={successMessage}
                className="mb-6"
              />
              <p className="text-center text-muted-foreground">
                Redirecting to home...
              </p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl">Please Scan Locker</CardTitle>
            <CardDescription className="text-xl mt-2">
              Student: <span className="font-semibold">{student.full_name}</span>
            </CardDescription>
            <CardDescription className="text-lg">
              ID: <span className="font-mono">{student.id_number}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <ScanFeedback
                type="error"
                title="Scan Failed"
                message={error}
                className="mb-4"
              />
            )}

            {isDevelopment ? (
              <div className="space-y-4">
                <RFIDInput
                  label="Scan Locker RFID"
                  onSubmit={manualScan}
                  disabled={isProcessing}
                  placeholder="Enter locker RFID..."
                />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/')}
                  disabled={isProcessing}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="animate-pulse space-y-4">
                  <div className="text-6xl">🏷️</div>
                  <p className="text-xl text-muted-foreground">
                    Waiting for locker scan...
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="mt-8"
                  onClick={() => navigate('/')}
                >
                  Cancel
                </Button>
              </div>
            )}

            {isProcessing && (
              <div className="mt-4 text-center">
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
