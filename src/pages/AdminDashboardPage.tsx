/**
 * AdminDashboardPage - Admin reporting and log viewing
 */

import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Download, LogOut, Home, Package, Users } from "@/components/ui/icons";
import { logsApi } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { formatDateTime } from "@/utils/dateFormat";
import { logsToCSV, generateCSVFilename } from "@/utils/csvExport";
import type { LockerLogWithDetails } from "@/types/backend";

// Get today's date in YYYY-MM-DD format
function getTodayString(): string {
  const today = new Date();
  return today.toISOString().split("T")[0];
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { admin, clearAuth } = useAuthStore();
  const [logs, setLogs] = useState<LockerLogWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(getTodayString());
  const [endDate, setEndDate] = useState(getTodayString());
  const [statusFilter, setStatusFilter] = useState<
    "active" | "completed" | "all"
  >("all");

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await logsApi.getFiltered({
        start_date: startDate,
        end_date: endDate,
        status: statusFilter === "all" ? undefined : statusFilter,
      });

      if (result.success && result.data) {
        setLogs(result.data);
      } else {
        setError(result.error?.message || "Failed to fetch logs");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Fetch logs error:", err);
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
    navigate("/login");
  }, [clearAuth, navigate]);

  // Handle CSV export
  const handleExportCSV = useCallback(() => {
    const csvData = logsToCSV(logs);

    // Convert to CSV string
    const csvRows = [
      csvData.headers.join(","),
      ...csvData.data.map((row) =>
        row
          .map((cell) => {
            // Escape cells that contain commas, quotes, or newlines
            const cellStr = String(cell ?? "");
            if (
              cellStr.includes(",") ||
              cellStr.includes('"') ||
              cellStr.includes("\n")
            ) {
              return `"${cellStr.replace(/"/g, '""')}"`;
            }
            return cellStr;
          })
          .join(","),
      ),
    ];
    const csvContent = csvRows.join("\n");

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", generateCSVFilename());
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [logs]);

  return (
    <Layout>
      <div className="min-h-screen p-8 bg-cream">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
            <div>
              <h1 className="text-6xl font-black uppercase tracking-tighter text-navy mb-3">
                Admin Dashboard
              </h1>
              <div className="w-20 h-2 bg-navy mb-4" />
              <p className="text-xl text-navy/70 mt-3 font-medium">
                Welcome back,{" "}
                <span className="font-bold text-navy">{admin?.name}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => navigate("/admin/students")}
                variant="outline"
                className="h-11 px-5 text-base font-semibold"
              >
                <Users className="mr-2 h-5 w-5" />
                Students
              </Button>
              <Button
                onClick={() => navigate("/admin/lockers")}
                variant="outline"
                className="h-11 px-5 text-base font-semibold"
              >
                <Package className="mr-2 h-5 w-5" />
                Lockers
              </Button>
              <Button
                onClick={() => navigate("/")}
                variant="outline"
                className="h-11 px-5 text-base font-semibold"
              >
                <Home className="mr-2 h-5 w-5" />
                Home
              </Button>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="h-11 px-5 text-base font-semibold"
              >
                <LogOut className="mr-2 h-5 w-5" />
                Logout
              </Button>
            </div>
          </div>

          {/* Filters Card */}
          <Card className="mb-10 bg-white border-2 border-navy">
            <CardHeader className="pb-6">
              <CardTitle className="text-3xl font-bold">Filters</CardTitle>
              <CardDescription className="text-base font-medium">
                Filter logs by date range and status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Start Date */}
                <div className="space-y-3">
                  <Label
                    htmlFor="start-date"
                    className="text-base font-semibold"
                  >
                    Start Date
                  </Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-11 text-base"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-3">
                  <Label htmlFor="end-date" className="text-base font-semibold">
                    End Date
                  </Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-11 text-base"
                  />
                </div>

                {/* Status Filter */}
                <div className="space-y-3">
                  <Label
                    htmlFor="status-filter"
                    className="text-base font-semibold"
                  >
                    Status
                  </Label>
                  <Select
                    value={statusFilter}
                    onValueChange={(value: "active" | "completed" | "all") =>
                      setStatusFilter(value)
                    }
                  >
                    <SelectTrigger
                      id="status-filter"
                      className="h-11 text-base"
                    >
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
              <div className="mt-6 flex justify-end">
                <Button
                  onClick={handleExportCSV}
                  disabled={logs.length === 0}
                  className="h-11 px-6 text-base font-semibold"
                >
                  <Download className="mr-2 h-5 w-5" />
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
              className="mb-10"
            />
          )}

          {/* Logs Table */}
          <Card className="bg-white border-2 border-navy">
            <CardHeader className="pb-6">
              <CardTitle className="text-3xl font-bold">Locker Logs</CardTitle>
              <CardDescription className="text-base font-medium">
                {logs.length} {logs.length === 1 ? "log" : "logs"} found
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center py-16">
                  <Spinner className="h-10 w-10" />
                  <span className="ml-3 text-lg font-medium">
                    Loading logs...
                  </span>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <p className="text-xl font-medium">No logs found</p>
                  <p className="text-base mt-2">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-base font-bold">
                          Student Name
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          ID Number
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Locker
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Check-in Time
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Check-out Time
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Duration
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Status
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => {
                        const loginDate = new Date(log.login_time);
                        const logoutDate = log.logout_time
                          ? new Date(log.logout_time)
                          : null;
                        const duration = logoutDate
                          ? Math.round(
                              (logoutDate.getTime() - loginDate.getTime()) /
                                1000 /
                                60,
                            )
                          : null;

                        return (
                          <TableRow key={log.id} className="hover:bg-muted/50">
                            <TableCell className="font-semibold text-base">
                              {log.student_name}
                            </TableCell>
                            <TableCell className="font-mono text-base">
                              {log.student_id_number}
                            </TableCell>
                            <TableCell>
                              {log.locker_number ? (
                                <Badge
                                  variant="outline"
                                  className="text-sm font-semibold"
                                >
                                  {log.locker_number}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-base">
                                  —
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-base">
                              {formatDateTime(log.login_time)}
                            </TableCell>
                            <TableCell className="text-base">
                              {log.logout_time
                                ? formatDateTime(log.logout_time)
                                : "—"}
                            </TableCell>
                            <TableCell className="text-base font-medium">
                              {duration !== null ? `${duration} min` : "—"}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  log.status === "active"
                                    ? "default"
                                    : "secondary"
                                }
                                className="text-sm font-semibold px-3 py-1"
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
