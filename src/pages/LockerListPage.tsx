/**
 * LockerListPage - View and manage lockers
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Home, Plus, X, Pencil, Trash2, Sell } from "@/components/ui/icons";
import { lockerApi } from "@/services/api";
import { useRFIDScanner } from "@/hooks/useRFIDScanner";
import type { Locker } from "@/types/backend";
import { formatDateTime } from "@/utils/dateFormat";

export function LockerListPage() {
  const navigate = useNavigate();
  const [lockers, setLockers] = useState<Locker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [scannedRfid, setScannedRfid] = useState<string>("");
  const [lockerNumber, setLockerNumber] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingLocker, setEditingLocker] = useState<Locker | null>(null);
  const [editLockerNumber, setEditLockerNumber] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Delete state
  const [lockerToDelete, setLockerToDelete] = useState<Locker | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLockers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await lockerApi.getAll();

      if (result.success && result.data) {
        setLockers(result.data);
      } else {
        setError(result.error?.message || "Failed to fetch lockers");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Fetch lockers error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch lockers on mount
  useEffect(() => {
    fetchLockers();
  }, [fetchLockers]);

  const handleOpenCreateDialog = () => {
    setScannedRfid("");
    setLockerNumber("");
    setCreateError(null);
    setIsCreateDialogOpen(true);
  };

  const handleCloseCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setScannedRfid("");
    setLockerNumber("");
    setCreateError(null);
  };

  const handleRfidScan = useCallback((rfid: string) => {
    setScannedRfid(rfid);
    setCreateError(null);
  }, []);

  const handleCreateLocker = async () => {
    if (!scannedRfid.trim() || !lockerNumber.trim()) {
      setCreateError("Both RFID and locker number are required");
      return;
    }

    setIsCreating(true);
    setCreateError(null);

    try {
      const result = await lockerApi.create({
        rfid: scannedRfid,
        locker_number: lockerNumber,
      });

      if (result.success && result.data) {
        // Add to list
        setLockers((prev) => [result.data!, ...prev]);
        handleCloseCreateDialog();
      } else {
        setCreateError(result.error?.message || "Failed to create locker");
      }
    } catch (err) {
      setCreateError("An unexpected error occurred");
      console.error("Create locker error:", err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenEditDialog = (locker: Locker) => {
    setEditingLocker(locker);
    setEditLockerNumber(locker.locker_number || "");
    setUpdateError(null);
    setIsEditDialogOpen(true);
  };

  const handleCancelEdit = () => {
    setIsEditDialogOpen(false);
    setEditingLocker(null);
    setEditLockerNumber("");
    setUpdateError(null);
  };

  // Delete handlers
  const handleDeleteClick = (locker: Locker) => {
    setLockerToDelete(locker);
  };

  const handleDeleteConfirm = async () => {
    if (!lockerToDelete) return;

    setIsDeleting(true);
    try {
      await lockerApi.delete(lockerToDelete.id);
      // Remove from local state
      setLockers(lockers.filter((l) => l.id !== lockerToDelete.id));
      setLockerToDelete(null);
    } catch (err) {
      console.error("Failed to delete locker:", err);
      // Could add error toast here
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    if (!isDeleting) {
      setLockerToDelete(null);
    }
  };

  const handleUpdateLocker = async () => {
    if (!editingLocker || !editLockerNumber.trim()) {
      setUpdateError("Locker number is required");
      return;
    }

    setIsUpdating(true);
    setUpdateError(null);

    try {
      const result = await lockerApi.update({
        locker_id: editingLocker.id,
        locker_number: editLockerNumber,
      });

      if (result.success && result.data) {
        // Update in list
        setLockers((prev) =>
          prev.map((l) => (l.id === editingLocker.id ? result.data! : l)),
        );
        handleCancelEdit();
      } else {
        setUpdateError(result.error?.message || "Failed to update locker");
      }
    } catch (err) {
      setUpdateError("An unexpected error occurred");
      console.error("Update locker error:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const { isDevelopment } = useRFIDScanner({
    onScan: handleRfidScan,
    enabled: isCreateDialogOpen && !isCreating,
  });

  return (
    <Layout>
      <div className="min-h-screen p-8 bg-cream">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
            <div>
              <h1 className="text-6xl font-black uppercase tracking-tighter text-navy mb-3">
                Locker Management
              </h1>
              <div className="w-20 h-2 bg-navy mb-4" />
              <p className="text-xl text-navy/70 mt-3 font-medium">
                View and register lockers
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleOpenCreateDialog}
                variant="default"
                className="h-11 px-5 text-base font-semibold"
              >
                <Plus className="mr-2 h-5 w-5" />
                Add Locker
              </Button>
              <Button
                onClick={() => navigate("/admin/dashboard")}
                variant="outline"
                className="h-11 px-5 text-base font-semibold"
              >
                <Home className="mr-2 h-5 w-5" />
                Dashboard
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

          {/* Lockers Table */}
          <Card className="bg-white border-2 border-navy">
            <CardHeader className="pb-6">
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">
                Registered Lockers
              </CardTitle>
              <CardDescription className="text-base font-medium mt-2">
                {lockers.length} {lockers.length === 1 ? "locker" : "lockers"}{" "}
                registered
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center py-16">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                  <span className="ml-3 text-lg font-medium">
                    Loading lockers...
                  </span>
                </div>
              ) : lockers.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <p className="text-xl font-medium">No lockers registered</p>
                  <p className="text-base mt-2">
                    Click "Add Locker" to register a new locker
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-base font-bold">
                          ID
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Locker Number
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Registered At
                        </TableHead>
                        <TableHead className="text-base font-bold">
                          Status
                        </TableHead>
                        <TableHead className="text-right text-base font-bold">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lockers.map((locker) => (
                        <TableRow key={locker.id} className="hover:bg-muted/50">
                          <TableCell className="font-mono text-base">
                            {locker.id}
                          </TableCell>
                          <TableCell>
                            {locker.locker_number ? (
                              <Badge
                                variant="default"
                                className="text-sm font-semibold px-3 py-1"
                              >
                                {locker.locker_number}
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-sm font-semibold px-3 py-1"
                              >
                                Not Assigned
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-base">
                            {formatDateTime(locker.created_at)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className="text-sm font-semibold px-3 py-1"
                            >
                              Active
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenEditDialog(locker)}
                                className="h-9 px-4 text-sm font-semibold"
                              >
                                <Pencil className="mr-2 h-4 w-4" />
                                {locker.locker_number
                                  ? "Edit"
                                  : "Assign Number"}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteClick(locker)}
                                className="h-9 px-3"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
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

      {/* Create Locker Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              Register New Locker
            </DialogTitle>
            <DialogDescription className="text-base font-medium">
              Scan the locker's RFID tag and assign a unique locker number
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {createError && (
              <ScanFeedback type="error" title="Error" message={createError} />
            )}

            {/* RFID Input */}
            <div className="space-y-3">
              {isDevelopment ? (
                <div>
                  <Label
                    htmlFor="locker-rfid"
                    className="text-base font-semibold"
                  >
                    Locker RFID
                  </Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      id="locker-rfid"
                      type="password"
                      value={scannedRfid}
                      onChange={(e) => setScannedRfid(e.target.value)}
                      placeholder="Enter locker RFID..."
                      disabled={isCreating}
                      className="h-11 text-base"
                    />
                    {scannedRfid && (
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => setScannedRfid("")}
                        disabled={isCreating}
                        className="h-11 w-11"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    )}
                  </div>
                  {scannedRfid && (
                    <p className="text-sm text-muted-foreground mt-2">
                      RFID captured ({scannedRfid.length} characters)
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <Label>Locker RFID</Label>
                  {scannedRfid ? (
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="default" className="text-sm py-2 px-3">
                        RFID Scanned ✓
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setScannedRfid("")}
                        disabled={isCreating}
                      >
                        Clear
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-2 p-4 border-2 border-navy text-center">
                      <div className="space-y-2">
                        <Sell className="text-4xl text-bauhaus-yellow mx-auto" />
                        <p className="text-sm text-navy/60 font-bold uppercase tracking-widest">
                          Waiting for RFID scan...
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Locker Number Input */}
            <div className="space-y-3">
              <Label
                htmlFor="locker-number"
                className="text-base font-semibold"
              >
                Locker Number
              </Label>
              <Input
                id="locker-number"
                type="text"
                value={lockerNumber}
                onChange={(e) => setLockerNumber(e.target.value)}
                placeholder="e.g., A-101, B-202, C-303"
                disabled={isCreating}
                className="h-11 text-base"
              />
              <p className="text-sm text-muted-foreground">
                Must be unique for each locker
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCloseCreateDialog}
              disabled={isCreating}
              className="h-11 px-6 text-base font-semibold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateLocker}
              disabled={!scannedRfid || !lockerNumber || isCreating}
              className="h-11 px-6 text-base font-semibold"
            >
              {isCreating ? "Creating..." : "Create Locker"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Locker Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {editingLocker?.locker_number
                ? "Edit Locker Number"
                : "Assign Locker Number"}
            </DialogTitle>
            <DialogDescription className="text-base font-medium">
              Update the locker number for Locker ID: {editingLocker?.id}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {updateError && (
              <ScanFeedback type="error" title="Error" message={updateError} />
            )}

            {/* Locker Number Input */}
            <div className="space-y-3">
              <Label
                htmlFor="edit-locker-number"
                className="text-base font-semibold"
              >
                Locker Number
              </Label>
              <Input
                id="edit-locker-number"
                type="text"
                value={editLockerNumber}
                onChange={(e) => setEditLockerNumber(e.target.value)}
                placeholder="e.g., A-101, B-202, C-303"
                disabled={isUpdating}
                autoFocus
                className="h-11 text-base"
              />
              <p className="text-sm text-muted-foreground">
                Must be unique for each locker
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCancelEdit}
              disabled={isUpdating}
              className="h-11 px-6 text-base font-semibold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateLocker}
              disabled={!editLockerNumber.trim() || isUpdating}
              className="h-11 px-6 text-base font-semibold"
            >
              {isUpdating ? "Updating..." : "Update Locker"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={lockerToDelete !== null}
        onOpenChange={(open) => !open && handleDeleteCancel()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-bold">
              Delete Locker
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Are you sure you want to delete locker{" "}
              {lockerToDelete?.locker_number ? (
                <strong>#{lockerToDelete.locker_number}</strong>
              ) : (
                <strong>ID {lockerToDelete?.id}</strong>
              )}
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={handleDeleteCancel}
              disabled={isDeleting}
              className="h-11 px-6 text-base font-semibold"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 h-11 px-6 text-base font-semibold"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
