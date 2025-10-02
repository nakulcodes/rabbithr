'use client';

import { useState } from 'react';
import {
  UserCheck,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  UserX,
  User,
  Shield,
  Phone,
  Mail,
  Calendar,
  MapPin,
} from 'lucide-react';
import {
  usePatients,
  useDeletePatient,
  useActivatePatient,
  useDeactivatePatient,
  type Patient,
} from '@/modules/patients';
import { LoadingCard } from '@/components/ui/loading-spinner';
import { useRbac } from '@/modules/auth/hooks/use-rbac';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { getInitials } from '@/lib/utils';
import { CreatePatientModal, EditPatientModal } from '@/modules/patients';

export default function PatientsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [genderFilter, setGenderFilter] = useState<string>('all');
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [patientToToggle, setPatientToToggle] = useState<Patient | null>(null);
  const [createPatientOpen, setCreatePatientOpen] = useState(false);
  const [patientToEdit, setPatientToEdit] = useState<Patient | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState<{ [key: string]: boolean }>(
    {},
  );

  const { hasPermission } = useRbac();
  const {
    data: patients,
    isLoading,
    error,
  } = usePatients({
    search,
    page,
    limit: 20,
    gender: genderFilter && genderFilter !== 'all' ? genderFilter : undefined,
  });

  const deletePatientMutation = useDeletePatient();
  const activatePatientMutation = useActivatePatient();
  const deactivatePatientMutation = useDeactivatePatient();

  const canCreatePatients = hasPermission('patients', 'create');
  const canUpdatePatients = hasPermission('patients', 'update');
  const canDeletePatients = hasPermission('patients', 'delete');

  const setDropdownOpenForPatient = (patientId: string, open: boolean) => {
    setDropdownOpen((prev) => ({ ...prev, [patientId]: open }));
  };

  const handleDropdownAction = (patientId: string, action: () => void) => {
    action();
    setDropdownOpenForPatient(patientId, false);
  };

  const handleDeletePatient = async () => {
    if (!patientToDelete) return;

    try {
      await deletePatientMutation.mutateAsync(patientToDelete.id);
      toast.success('Patient deleted successfully');
      setPatientToDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete patient');
    }
  };

  const handleTogglePatientStatus = async () => {
    if (!patientToToggle) return;

    try {
      if (patientToToggle.isActive) {
        await deactivatePatientMutation.mutateAsync(patientToToggle.id);
        toast.success('Patient deactivated successfully');
      } else {
        await activatePatientMutation.mutateAsync(patientToToggle.id);
        toast.success('Patient activated successfully');
      }
      setPatientToToggle(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update patient status');
    }
  };

  const formatAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  if (
    !hasPermission('patients', 'read') &&
    !hasPermission('patients', 'search')
  ) {
    return (
      <section className="container p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="py-12 text-center">
              <Shield className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <h2 className="mb-2 text-xl font-semibold">Access Denied</h2>
              <p className="text-muted-foreground">
                You don&apos;t have permission to view patients.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="container space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Patients</h1>
          <p className="text-muted-foreground">
            Manage patient records and information
          </p>
        </div>
        {canCreatePatients && (
          <Button onClick={() => setCreatePatientOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Patient
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                placeholder="Search patients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select onValueChange={setGenderFilter} value={genderFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Genders" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genders</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Patients List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            Patients ({patients?.pagination?.total || 0})
          </CardTitle>
          <CardDescription>
            All registered patients in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingCard text="Loading patients..." />
          ) : error ? (
            <div className="text-muted-foreground py-12 text-center">
              <p>Error loading patients: {error?.message || 'Unknown error'}</p>
            </div>
          ) : !patients?.data || patients.data.length === 0 ? (
            <div className="text-muted-foreground py-12 text-center">
              <p>No patients found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {patients?.data &&
                patients.data.length > 0 &&
                patients.data.map((patient: Patient) => (
                  <div
                    key={patient.id}
                    className="bg-card/50 hover:bg-card/80 flex items-center gap-4 rounded-lg border p-4 transition-colors"
                  >
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary/10">
                        {getInitials(
                          `${patient.firstName} ${patient.lastName}`,
                        )}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <p className="font-medium">
                          {patient.firstName} {patient.lastName}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {patient.patientId}
                        </Badge>
                        <Badge
                          variant={patient.isActive ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {patient.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {patient.gender}
                        </Badge>
                      </div>

                      <div className="text-muted-foreground flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Age: {formatAge(patient.dateOfBirth)} years
                        </div>
                        {patient.phoneNumber && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {patient.phoneNumber}
                          </div>
                        )}
                        {patient.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {patient.email}
                          </div>
                        )}
                      </div>

                      {patient.city && patient.state && (
                        <div className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
                          <MapPin className="h-3 w-3" />
                          {patient.city}, {patient.state}
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {patient.totalReferrals || 0} referrals
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {patient.referralPoints || 0} points
                      </p>
                      <p className="text-sm font-medium">Patient ID</p>
                      <p className="text-muted-foreground text-xs">
                        {patient.patientId}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Created:{' '}
                        {new Date(patient.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {(canUpdatePatients || canDeletePatients) && (
                      <DropdownMenu
                        open={dropdownOpen[patient.id] || false}
                        onOpenChange={(open) =>
                          setDropdownOpenForPatient(patient.id, open)
                        }
                      >
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />

                          {canUpdatePatients && (
                            <>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleDropdownAction(patient.id, () =>
                                    setPatientToEdit(patient),
                                  )
                                }
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Patient
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleDropdownAction(patient.id, () =>
                                    setPatientToToggle(patient),
                                  )
                                }
                              >
                                {patient.isActive ? (
                                  <>
                                    <UserX className="mr-2 h-4 w-4" />
                                    Deactivate
                                  </>
                                ) : (
                                  <>
                                    <User className="mr-2 h-4 w-4" />
                                    Activate
                                  </>
                                )}
                              </DropdownMenuItem>
                            </>
                          )}

                          {canDeletePatients && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() =>
                                  handleDropdownAction(patient.id, () =>
                                    setPatientToDelete(patient),
                                  )
                                }
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Patient
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                ))}

              {(!patients?.data || patients.data.length === 0) && (
                <div className="text-muted-foreground py-12 text-center">
                  <UserCheck className="mx-auto mb-4 h-12 w-12" />
                  <p>No patients found</p>
                  {canCreatePatients && (
                    <Button
                      className="mt-4"
                      onClick={() => setCreatePatientOpen(true)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add First Patient
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Pagination */}
          {patients &&
            patients.pagination?.total &&
            patients.pagination.total > 20 && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-muted-foreground text-sm">
                  Showing{' '}
                  {Math.min((page - 1) * 20 + 1, patients.pagination.total)} to{' '}
                  {Math.min(page * 20, patients.pagination.total)} of{' '}
                  {patients.pagination.total} patients
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page * 20 >= patients.pagination.total}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!patientToDelete}
        onOpenChange={() => setPatientToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Patient</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {patientToDelete?.firstName}{' '}
              {patientToDelete?.lastName}? This action cannot be undone and will
              remove all associated medical records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPatientToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeletePatient}
              disabled={deletePatientMutation.isPending}
            >
              {deletePatientMutation.isPending
                ? 'Deleting...'
                : 'Delete Patient'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toggle Status Confirmation Dialog */}
      <Dialog
        open={!!patientToToggle}
        onOpenChange={() => setPatientToToggle(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {patientToToggle?.isActive ? 'Deactivate' : 'Activate'} Patient
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to{' '}
              {patientToToggle?.isActive ? 'deactivate' : 'activate'}{' '}
              {patientToToggle?.firstName} {patientToToggle?.lastName}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPatientToToggle(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleTogglePatientStatus}
              disabled={
                activatePatientMutation.isPending ||
                deactivatePatientMutation.isPending
              }
            >
              {activatePatientMutation.isPending ||
              deactivatePatientMutation.isPending
                ? 'Updating...'
                : patientToToggle?.isActive
                  ? 'Deactivate'
                  : 'Activate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Patient Modal */}
      <CreatePatientModal
        open={createPatientOpen}
        onOpenChange={setCreatePatientOpen}
      />

      {/* Edit Patient Modal */}
      <EditPatientModal
        patient={patientToEdit}
        open={!!patientToEdit}
        onOpenChange={(open) => {
          if (!open) {
            setPatientToEdit(null);
          }
        }}
      />
    </section>
  );
}
