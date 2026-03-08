/**
 * StudentListPage - View all registered students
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { studentApi } from "@/services/api";
import { Student } from "@/types/backend";
import { Home, LayoutDashboard, Trash2, Download } from "@/components/ui/icons";
import { formatDateTime } from "@/utils/dateFormat";
import { studentsToCSV, generateCSVFilename } from "@/utils/csvExport";

export function StudentListPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await studentApi.getAll();

      if (result.success && result.data) {
        setStudents(result.data);
      } else {
        setError(result.error?.message || "Failed to fetch students");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Fetch students error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch students on mount
  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleDeleteClick = (student: Student) => {
    setStudentToDelete(student);
  };

  const handleDeleteConfirm = async () => {
    if (!studentToDelete) return;

    setIsDeleting(true);
    setError(null);

    try {
      const result = await studentApi.delete(studentToDelete.id);

      if (result.success) {
        // Remove from list
        setStudents((prev) => prev.filter((s) => s.id !== studentToDelete.id));
        setStudentToDelete(null);
      } else {
        setError(result.error?.message || "Failed to delete student");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Delete student error:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setStudentToDelete(null);
  };

  // Handle CSV export
  const handleExportCSV = useCallback(() => {
    const csvData = studentsToCSV(students);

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
    link.setAttribute("download", generateCSVFilename("students"));
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [students]);

  return (
    <Layout>
      <div className="min-h-screen p-8 bg-cream">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
            <div>
              <h1 className="text-6xl font-black uppercase tracking-tighter text-navy mb-3">
                Registered Students
              </h1>
              <div className="w-20 h-2 bg-navy mb-4" />
              <p className="text-xl text-navy/70 mt-3 font-medium">
                View all registered students in the system
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => navigate("/admin/dashboard")}
                variant="outline"
                className="h-11 px-5 text-base font-semibold"
              >
                <LayoutDashboard className="mr-2 h-5 w-5" />
                Dashboard
              </Button>
              <Button
                onClick={() => navigate("/")}
                variant="outline"
                className="h-11 px-5 text-base font-semibold"
              >
                <Home className="mr-2 h-5 w-5" />
                Home
              </Button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <ScanFeedback
              type="error"
              title="Error"
              message={error}
              className="mb-10"
            />
          )}

          {/* Students Table */}
          <Card className="bg-white border-2 border-navy">
            <CardHeader className="pb-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                  <CardTitle className="text-3xl font-black uppercase tracking-tighter">
                    Students
                  </CardTitle>
                  <CardDescription className="text-base font-medium mt-2">
                    {students.length}{" "}
                    {students.length === 1 ? "student" : "students"} registered
                  </CardDescription>
                </div>
                <Button
                  onClick={handleExportCSV}
                  disabled={students.length === 0}
                  className="h-11 px-6 text-base font-semibold"
                >
                  <Download className="mr-2 h-5 w-5" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center py-16">
                  <Spinner className="h-10 w-10" />
                  <p className="ml-4 text-lg text-muted-foreground font-medium">
                    Loading students...
                  </p>
                </div>
              ) : students.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-xl text-muted-foreground font-medium">
                    No students registered yet.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden border-2 border-navy">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-base font-bold">
                          ID
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Full Name
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Student ID Number
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Registered At
                        </TableHead>
                        <TableHead className="text-right text-base font-bold">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow
                          key={student.id}
                          className="hover:bg-muted/50"
                        >
                          <TableCell className="font-mono text-base">
                            {student.id}
                          </TableCell>
                          <TableCell className="font-semibold text-base">
                            {student.full_name}
                          </TableCell>
                          <TableCell className="font-mono text-base">
                            {student.id_number}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-base">
                            {formatDateTime(student.created_at)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteClick(student)}
                              className="h-9 px-4 text-sm font-semibold"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!studentToDelete} onOpenChange={handleDeleteCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Student</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{studentToDelete?.full_name}</strong>? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
