'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Shield,
  CalendarDays,
  UserX,
} from 'lucide-react';
import { LoadingCard } from '@/components/ui/loading-spinner';
import {
  useVisits,
  useDeleteVisit,
  useCancelVisit,
  type Visit,
  type VisitStatus,
} from '@/modules/visits/hooks/use-visits';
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
import { CreateVisitModal } from '@/modules/visits/components/create-visit-modal';
import { EditVisitModal } from '@/modules/visits/components/edit-visit-modal';

const VISIT_STATUSES = {
  scheduled: {
    label: 'Scheduled',
    variant: 'outline' as const,
    icon: Calendar,
  },
  confirmed: {
    label: 'Confirmed',
    variant: 'default' as const,
    icon: CheckCircle,
  },
  in_progress: {
    label: 'In Progress',
    variant: 'secondary' as const,
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    variant: 'default' as const,
    icon: CheckCircle,
  },
  cancelled: {
    label: 'Cancelled',
    variant: 'destructive' as const,
    icon: XCircle,
  },
  no_show: { label: 'No Show', variant: 'destructive' as const, icon: UserX },
};

const PRIORITY_LEVELS = {
  low: { label: 'Low', variant: 'outline' as const },
  medium: { label: 'Medium', variant: 'secondary' as const },
  high: { label: 'High', variant: 'default' as const },
  urgent: { label: 'Urgent', variant: 'destructive' as const },
};

export default function VisitsPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [visitToDelete, setVisitToDelete] = useState<Visit | null>(null);
  const [visitToCancel, setVisitToCancel] = useState<Visit | null>(null);
  const [createVisitOpen, setCreateVisitOpen] = useState(false);
  const [visitToEdit, setVisitToEdit] = useState<Visit | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState<{ [key: string]: boolean }>(
    {},
  );

  const { hasPermission } = useRbac();
  const {
    data: visits,
    isLoading,
    error,
  } = useVisits({
    search,
    page,
    limit: 20,
    status:
      statusFilter && statusFilter !== 'all'
        ? (statusFilter as VisitStatus)
        : undefined,
  });

  const deleteVisitMutation = useDeleteVisit();
  const cancelVisitMutation = useCancelVisit();

  const canCreateVisits = hasPermission('visits', 'create');
  const canUpdateVisits = hasPermission('visits', 'update');
  const canDeleteVisits = hasPermission('visits', 'delete');

  // Helper functions to manage dropdown state
  const setDropdownOpenForVisit = (visitId: string, open: boolean) => {
    setDropdownOpen((prev) => ({ ...prev, [visitId]: open }));
  };

  const handleDropdownAction = (visitId: string, action: () => void) => {
    action();
    setDropdownOpenForVisit(visitId, false);
  };

  const handleDeleteVisit = async () => {
    if (!visitToDelete) return;

    try {
      await deleteVisitMutation.mutateAsync(visitToDelete.id);
      toast.success('Visit deleted successfully');
      setVisitToDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete visit');
    }
  };

  const handleCancelVisit = async () => {
    if (!visitToCancel) return;

    try {
      await cancelVisitMutation.mutateAsync(visitToCancel.id);
      toast.success('Visit cancelled successfully');
      setVisitToCancel(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to cancel visit');
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatPrice = (priceInCents: number) => {
    return `₹${(priceInCents / 100).toFixed(2)}`;
  };

  if (!hasPermission('visits', 'read') && !hasPermission('visits', 'search')) {
    return (
      <section className="container p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="py-12 text-center">
              <Shield className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <h2 className="mb-2 text-xl font-semibold">Access Denied</h2>
              <p className="text-muted-foreground">
                You don&apos;t have permission to view visits.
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
          <h1 className="text-3xl font-bold tracking-tight">Visits</h1>
          <p className="text-muted-foreground">
            Manage patient visits and track their journey through the queue
            system
          </p>
        </div>
        {canCreateVisits && (
          <Button onClick={() => setCreateVisitOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create a Visit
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
                placeholder="Search visits..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select onValueChange={setStatusFilter} value={statusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.entries(VISIT_STATUSES).map(([key, { label }]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Appointments List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Visits ({visits?.pagination?.total || 0})
          </CardTitle>
          <CardDescription>
            All active visits and their queue progression through the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingCard text="Loading visits..." />
          ) : error ? (
            <div className="text-muted-foreground py-12 text-center">
              <p>Error loading visits</p>
            </div>
          ) : !visits || !visits.data ? (
            <LoadingCard text="Loading visits..." />
          ) : (
            <div className="space-y-4">
              {visits?.data &&
                visits.data.length > 0 &&
                visits.data.map((visit) => {
                  const statusConfig = VISIT_STATUSES[visit.status];
                  const priorityConfig = PRIORITY_LEVELS[visit.priority];
                  const StatusIcon = statusConfig.icon;

                  return (
                    <div
                      key={visit.id}
                      className="bg-card/50 hover:bg-card/80 flex items-center gap-4 rounded-lg border p-4 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <h3 className="font-semibold">{visit.visitNumber}</h3>
                          <Badge
                            variant={statusConfig.variant}
                            className="text-xs"
                          >
                            <StatusIcon className="mr-1 h-3 w-3" />
                            {statusConfig.label}
                          </Badge>
                          <Badge
                            variant={priorityConfig.variant}
                            className="text-xs"
                          >
                            {priorityConfig.label}
                          </Badge>
                        </div>

                        <div className="text-muted-foreground mb-2 grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            <span className="text-foreground font-medium">
                              {visit.patient?.firstName}{' '}
                              {visit.patient?.lastName}
                            </span>
                            <span>({visit.patient?.patientId})</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Visit Created: {formatDateTime(visit.createdAt)}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {visit.service?.name}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {visit.service?.code}
                            </Badge>
                            {visit.service?.price && (
                              <span className="text-sm font-medium text-green-600">
                                {formatPrice(visit.service.price)}
                              </span>
                            )}
                          </div>

                          <p className="text-muted-foreground text-sm">
                            <span className="font-medium">
                              Chief Complaint:
                            </span>{' '}
                            {visit.chiefComplaint}
                          </p>

                          <div className="text-muted-foreground text-xs">
                            Status:{' '}
                            <span className="font-medium">
                              Registration Complete
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* <div className="text-right text-xs text-muted-foreground">
                      <p>Created {new Date(visit.createdAt).toLocaleDateString()}</p>
                      <p>Updated {new Date(visit.updatedAt).toLocaleDateString()}</p>
                    </div> */}

                      {(canUpdateVisits || canDeleteVisits) && (
                        <DropdownMenu
                          open={dropdownOpen[visit.id] || false}
                          onOpenChange={(open) =>
                            setDropdownOpenForVisit(visit.id, open)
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

                            <DropdownMenuItem
                              onClick={() => {
                                router.push(
                                  `/visits/patient-journey/${visit.patient?.id || visit.patientId}?visitId=${visit.id}`,
                                );
                                setDropdownOpenForVisit(visit.id, false);
                              }}
                            >
                              <User className="mr-2 h-4 w-4" />
                              View Journey
                            </DropdownMenuItem>

                            {canUpdateVisits && (
                              <>
                                {/* <DropdownMenuItem
                                onClick={() => handleDropdownAction(visit.id, () => setVisitToSendToOptometrist(visit))}
                              >
                                <User className="mr-2 h-4 w-4" />
                                Send to Optometrist
                              </DropdownMenuItem> */}

                                <DropdownMenuItem
                                  onClick={() =>
                                    handleDropdownAction(visit.id, () =>
                                      setVisitToEdit(visit),
                                    )
                                  }
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Visit
                                </DropdownMenuItem>

                                {visit.status !== 'cancelled' &&
                                  visit.status !== 'completed' && (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleDropdownAction(visit.id, () =>
                                          setVisitToCancel(visit),
                                        )
                                      }
                                      className="text-orange-600"
                                    >
                                      <XCircle className="mr-2 h-4 w-4" />
                                      Cancel
                                    </DropdownMenuItem>
                                  )}
                              </>
                            )}

                            {canDeleteVisits && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() =>
                                    handleDropdownAction(visit.id, () =>
                                      setVisitToDelete(visit),
                                    )
                                  }
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Visit
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  );
                })}

              {(!visits?.data || visits.data.length === 0) && (
                <div className="text-muted-foreground py-12 text-center">
                  <CalendarDays className="mx-auto mb-4 h-12 w-12" />
                  <p>No visits found</p>
                  {canCreateVisits && (
                    <Button
                      className="mt-4"
                      onClick={() => setCreateVisitOpen(true)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create First Visit
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Pagination */}
          {visits &&
            visits.pagination?.total &&
            visits.pagination.total > 20 && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-muted-foreground text-sm">
                  Showing{' '}
                  {Math.min((page - 1) * 20 + 1, visits.pagination.total)} to{' '}
                  {Math.min(page * 20, visits.pagination.total)} of{' '}
                  {visits.pagination.total} visits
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
                    disabled={page * 20 >= visits.pagination.total}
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
        open={!!visitToDelete}
        onOpenChange={() => setVisitToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Visit</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete visit &quot;
              {visitToDelete?.visitNumber}&quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVisitToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteVisit}
              disabled={deleteVisitMutation.isPending}
            >
              {deleteVisitMutation.isPending ? 'Deleting...' : 'Delete Visit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={!!visitToCancel}
        onOpenChange={() => setVisitToCancel(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Visit</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel visit &quot;
              {visitToCancel?.visitNumber}&quot; for{' '}
              {visitToCancel?.patient?.firstName}{' '}
              {visitToCancel?.patient?.lastName}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVisitToCancel(null)}>
              Keep Visit
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelVisit}
              disabled={cancelVisitMutation.isPending}
            >
              {cancelVisitMutation.isPending ? 'Cancelling...' : 'Cancel Visit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Visit Modal */}
      <CreateVisitModal
        open={createVisitOpen}
        onOpenChange={setCreateVisitOpen}
      />

      {/* Edit Visit Modal */}
      <EditVisitModal
        visit={visitToEdit}
        open={!!visitToEdit}
        onOpenChange={(open) => {
          if (!open) {
            setVisitToEdit(null);
          }
        }}
      />

      {/* Send to Optometrist Modal
      <SendToOptometristModal
        visit={visitToSendToOptometrist}
        open={!!visitToSendToOptometrist}
        onOpenChange={(open) => {
          if (!open) {
            setVisitToSendToOptometrist(null);
          }
        }}
      /> */}
    </section>
  );
}
