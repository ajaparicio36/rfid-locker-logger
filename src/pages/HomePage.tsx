/**
 * Home Page
 * 
 * Main scanning interface for students (kiosk mode)
 */

import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { RFIDInput } from '@/components/RFIDInput';
import { ScanFeedback } from '@/components/ScanFeedback';
import { useRFIDScanner } from '@/hooks/useRFIDScanner';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';
import { useScanStore } from '@/stores/scanStore';
import { scanApi } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function HomePage() {
  const navigate = useNavigate();
  const { setStage, setScanResult, setStudent, setError, reset } = useScanStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleReset = useCallback(() => {
    reset();
    navigate('/');
  }, [reset, navigate]);

  useIdleTimeout(handleReset);

  const handleScan = useCallback(async (rfid: string) => {
    setIsProcessing(true);
    setStage('processing');

    try {
      const response = await scanApi.scanStudent(rfid);

      if (response.success && response.data) {
        const { action, student } = response.data;
        setScanResult(response.data);

        switch (action) {
          case 'register':
            navigate(`/register?rfid=${encodeURIComponent(rfid)}`);
            break;

          case 'deposit':
            if (student) {
              setStudent(student, rfid);
              navigate('/deposit');
            }
            break;

          case 'retrieve':
            setStage('success');
            setTimeout(() => {
              handleReset();
            }, 3000);
            break;
        }
      } else {
        setError(response.error?.message || 'Scan failed');
      }
    } catch (error) {
      setError('An error occurred during scanning');
    } finally {
      setIsProcessing(false);
    }
  }, [setStage, setScanResult, setStudent, setError, navigate, handleReset]);

  const { isDevelopment, manualScan } = useRFIDScanner({
    onScan: handleScan,
    enabled: !isProcessing,
  });

  return (
    <Layout className="flex items-center justify-center">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl">RFID Locker System</CardTitle>
          <CardDescription className="text-xl mt-4">
            Please scan your student ID card
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isProcessing && (
            <ScanFeedback
              type="loading"
              title="Processing..."
              message="Please wait while we process your scan"
            />
          )}

          {isDevelopment && !isProcessing && (
            <div className="border-2 border-dashed border-muted p-6 rounded-lg">
              <p className="text-sm text-muted-foreground mb-4 text-center">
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

          {!isDevelopment && !isProcessing && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Waiting for RFID scan...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
