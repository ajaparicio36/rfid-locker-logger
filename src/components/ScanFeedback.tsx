/**
 * ScanFeedback Component
 * 
 * Visual feedback for scanning operations
 */

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export type FeedbackType = 'success' | 'error' | 'warning' | 'info' | 'loading';

interface ScanFeedbackProps {
  type: FeedbackType;
  title: string;
  message?: string;
  className?: string;
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: AlertCircle,
  loading: Spinner,
};

const variants = {
  success: 'default',
  error: 'destructive',
  warning: 'default',
  info: 'default',
  loading: 'default',
} as const;

export function ScanFeedback({ type, title, message, className }: ScanFeedbackProps) {
  const Icon = icons[type];

  return (
    <Alert variant={variants[type]} className={className}>
      <Icon className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      {message && <AlertDescription>{message}</AlertDescription>}
    </Alert>
  );
}
