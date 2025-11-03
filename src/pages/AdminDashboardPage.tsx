/**
 * AdminDashboardPage - Admin reporting and log viewing
 */

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { Download, LogOut, Home, Package, Users } from 'lucide-react';
import { logsApi } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { formatDateTime } from '@/utils/dateFormat';
import { logsToCSV, generateCSVFilename } from '@/utils/csvExport';
import type { LockerLogWithDetails } from '@/types/backend';

// Get today's date in YYYY-MM-DD format
function getTodayString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { admin, clearAuth } = useAuthStore();
  const [logs, setLogs] = useState<LockerLogWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(getTodayString());
  const [endDate, setEndDate] = useState(getTodayString());
  const [statusFilter, setStatusFilter] = useState<'active' | 'completed' | 'all'>('all');

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await logsApi.getFiltered({
        start_date: startDate,
        end_date: endDate,
        status: statusFilter === 'all' ? undefined : statusFilter,
      });

      if (result.success && result.data) {
        setLogs(result.data);
      } else {
        setError(result.error?.message || 'Failed to fetch logs');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Fetch logs error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate, statusFilter]);

  // Fetch logs on mount and when filters change
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleLogout = useCallback(() => {
    clearAuth();
    navigate('/login');
  }, [clearAuth, navigate]);

  // Handle CSV export
  const handleExportCSV = useCallback(() => {
    const csvData = logsToCSV(logs);
    
    // Convert to CSV string
    const csvRows = [
      csvData.headers.join(','),
      ...csvData.data.map(row => 
        row.map(cell => {
          // Escape cells that contain commas, quotes, or newlines
          const cellStr = String(cell ?? '');
          if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
          }
          return cellStr;
        }).join(',')
      )
    ];
    const csvContent = csvRows.join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', generateCSVFilename());
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [logs]);

  return (
    <Layout>
      <div className="min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground mt-2">
                Welcome back, <span className="font-semibold">{admin?.name}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => navigate('/admin/students')} variant="outline">
                <Users className="mr-2 h-4 w-4" />
                Students
              </Button>
              <Button onClick={() => navigate('/admin/lockers')} variant="outline">
                <Package className="mr-2 h-4 w-4" />
                Lockers
              </Button>
              <Button onClick={() => navigate('/')} variant="outline">
                <Home className="mr-2 h-4 w-4" />
                Home
              </Button>
              <Button onClick={handleLogout} variant="outline">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>

          {/* Filters Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Filter logs by date range and status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Start Date */}
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                {/* End Date */}
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

                {/* Status Filter */}
                <div className="space-y-2">
                  <Label htmlFor="status-filter">Status</Label>
                  <Select
                    value={statusFilter}
                    onValueChange={(value: 'active' | 'completed' | 'all') =>
                      setStatusFilter(value)
                    }
                  >
                    <SelectTrigger id="status-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Export Button */}
              <div className="mt-4 flex justify-end">
                <Button 
                  onClick={handleExportCSV} 
                  disabled={logs.length === 0}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Error Message */}
          {error && (
            <ScanFeedback
              type="error"
              title="Error"
              message={error}
              className="mb-8"
            />
          )}

          {/* Logs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Locker Logs</CardTitle>
              <CardDescription>
                {logs.length} {logs.length === 1 ? 'log' : 'logs'} found
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Spinner className="h-8 w-8" />
                  <span className="ml-2">Loading logs...</span>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-lg">No logs found</p>
                  <p className="text-sm mt-2">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student Name</TableHead>
                        <TableHead>ID Number</TableHead>
                        <TableHead>Locker</TableHead>
                        <TableHead>Check-in Time</TableHead>
                        <TableHead>Check-out Time</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => {
                        const loginDate = new Date(log.login_time);
                        const logoutDate = log.logout_time
                          ? new Date(log.logout_time)
                          : null;
                        const duration = logoutDate
                          ? Math.round((logoutDate.getTime() - loginDate.getTime()) / 1000 / 60)
                          : null;

                        return (
                          <TableRow key={log.id}>
                            <TableCell className="font-medium">
                              {log.student_name}
                            </TableCell>
                            <TableCell>{log.student_id_number}</TableCell>
                            <TableCell>
                              {log.locker_number ? (
                                <Badge variant="outline">{log.locker_number}</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">—</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {formatDateTime(log.login_time)}
                            </TableCell>
                            <TableCell>
                              {log.logout_time
                                ? formatDateTime(log.logout_time)
                                : '—'}
                            </TableCell>
                            <TableCell>
                              {duration !== null ? `${duration} min` : '—'}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  log.status === 'active'
                                    ? 'default'
                                    : 'secondary'
                                }
                              >
                                {log.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
