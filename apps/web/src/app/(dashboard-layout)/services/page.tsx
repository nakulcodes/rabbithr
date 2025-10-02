'use client';

import { useState } from 'react';
import {
  Stethoscope,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Shield,
  Clock,
  Tag,
} from 'lucide-react';
import {
  useServices,
  useDeleteService,
  useActivateService,
  useDeactivateService,
  type Service,
  type ServiceCategory,
} from '@/modules/services/hooks/use-services';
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
import { CreateServiceModal } from '@/modules/services/components/create-service-modal';
import { EditServiceModal } from '@/modules/services/components/edit-service-modal';

const SERVICE_CATEGORIES = {
  consultation: 'Consultation',
  examination: 'Examination',
  procedure: 'Procedure',
  surgery: 'Surgery',
  diagnostic: 'Diagnostic',
  other: 'Other',
};

export default function ServicesPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
  const [serviceToToggle, setServiceToToggle] = useState<Service | null>(null);
  const [createServiceOpen, setCreateServiceOpen] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState<Service | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState<{ [key: string]: boolean }>(
    {},
  );

  const { hasPermission } = useRbac();
  const {
    data: services,
    isLoading,
    error,
  } = useServices({
    search,
    page,
    limit: 20,
    category:
      categoryFilter && categoryFilter !== 'all'
        ? (categoryFilter as ServiceCategory)
        : undefined,
  });

  const deleteServiceMutation = useDeleteService();
  const activateServiceMutation = useActivateService();
  const deactivateServiceMutation = useDeactivateService();

  const canCreateServices = hasPermission('services', 'create');
  const canUpdateServices = hasPermission('services', 'update');
  const canDeleteServices = hasPermission('services', 'delete');

  const setDropdownOpenForService = (serviceId: string, open: boolean) => {
    setDropdownOpen((prev) => ({ ...prev, [serviceId]: open }));
  };

  const handleDropdownAction = (serviceId: string, action: () => void) => {
    action();
    setDropdownOpenForService(serviceId, false);
  };

  const handleDeleteService = async () => {
    if (!serviceToDelete) return;

    try {
      await deleteServiceMutation.mutateAsync(serviceToDelete.id);
      toast.success('Service deleted successfully');
      setServiceToDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete service');
    }
  };

  const handleToggleServiceStatus = async () => {
    if (!serviceToToggle) return;

    try {
      if (serviceToToggle.isActive) {
        await deactivateServiceMutation.mutateAsync(serviceToToggle.id);
        toast.success('Service deactivated successfully');
      } else {
        await activateServiceMutation.mutateAsync(serviceToToggle.id);
        toast.success('Service activated successfully');
      }
      setServiceToToggle(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update service status');
    }
  };

  const formatPrice = (priceInCents: number) => {
    return `₹${(priceInCents / 100).toFixed(2)}`;
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'Not specified';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${mins}m`;
  };

  if (
    !hasPermission('services', 'read') &&
    !hasPermission('services', 'search')
  ) {
    return (
      <section className="container p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="py-12 text-center">
              <Shield className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <h2 className="mb-2 text-xl font-semibold">Access Denied</h2>
              <p className="text-muted-foreground">
                You don&apos;t have permission to view services.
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
          <h1 className="text-3xl font-bold tracking-tight">Services</h1>
          <p className="text-muted-foreground">
            Manage medical services and pricing
          </p>
        </div>
        {canCreateServices && (
          <Button onClick={() => setCreateServiceOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Service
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
                placeholder="Search services..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select onValueChange={setCategoryFilter} value={categoryFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.entries(SERVICE_CATEGORIES).map(([key, label]) => (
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

      {/* Services List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Services ({services?.pagination?.total || 0})
          </CardTitle>
          <CardDescription>
            All medical services and their pricing information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingCard text="Loading services..." />
          ) : error ? (
            <div className="text-muted-foreground py-12 text-center">
              <p>Error loading services</p>
            </div>
          ) : !services || !services.data ? (
            <LoadingCard text="Loading services..." />
          ) : (
            <div className="space-y-4">
              {services?.data &&
                services.data.length > 0 &&
                services.data.map((service: Service) => (
                  <div
                    key={service.id}
                    className="bg-card/50 hover:bg-card/80 flex items-center gap-4 rounded-lg border p-4 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <h3 className="font-semibold">{service.name}</h3>
                        <Badge variant="outline" className="text-xs">
                          {service.code}
                        </Badge>
                        <Badge
                          variant={service.isActive ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {service.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {
                            SERVICE_CATEGORIES[
                              service.category as keyof typeof SERVICE_CATEGORIES
                            ]
                          }
                        </Badge>
                        {service.requiresAppointment && (
                          <Badge variant="secondary" className="text-xs">
                            Appointment Required
                          </Badge>
                        )}
                      </div>

                      {service.description && (
                        <p className="text-muted-foreground mb-2 text-sm">
                          {service.description}
                        </p>
                      )}

                      <div className="text-muted-foreground flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <span className="text-foreground font-medium">
                            {formatPrice(service.price)}
                          </span>
                        </div>
                        {service.duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(service.duration)}
                          </div>
                        )}
                        {service.category && (
                          <div className="flex items-center gap-1">
                            <Tag className="h-3 w-3" />
                            {service.category}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-muted-foreground text-xs">
                        Created{' '}
                        {new Date(service.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Updated{' '}
                        {new Date(service.updatedAt).toLocaleDateString()}
                      </p>
                    </div>

                    {(canUpdateServices || canDeleteServices) && (
                      <DropdownMenu
                        open={dropdownOpen[service.id] || false}
                        onOpenChange={(open) =>
                          setDropdownOpenForService(service.id, open)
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

                          {canUpdateServices && (
                            <>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleDropdownAction(service.id, () =>
                                    setServiceToEdit(service),
                                  )
                                }
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Service
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleDropdownAction(service.id, () =>
                                    setServiceToToggle(service),
                                  )
                                }
                              >
                                {service.isActive ? (
                                  <>
                                    <EyeOff className="mr-2 h-4 w-4" />
                                    Deactivate
                                  </>
                                ) : (
                                  <>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Activate
                                  </>
                                )}
                              </DropdownMenuItem>
                            </>
                          )}

                          {canDeleteServices && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() =>
                                  handleDropdownAction(service.id, () =>
                                    setServiceToDelete(service),
                                  )
                                }
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Service
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                ))}

              {(!services?.data || services.data.length === 0) && (
                <div className="text-muted-foreground py-12 text-center">
                  <Stethoscope className="mx-auto mb-4 h-12 w-12" />
                  <p>No services found</p>
                  {canCreateServices && (
                    <Button
                      className="mt-4"
                      onClick={() => setCreateServiceOpen(true)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add First Service
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Pagination */}
          {services &&
            services.pagination?.total &&
            services.pagination.total > 20 && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-muted-foreground text-sm">
                  Showing{' '}
                  {Math.min((page - 1) * 20 + 1, services.pagination.total)} to{' '}
                  {Math.min(page * 20, services.pagination.total)} of{' '}
                  {services.pagination.total} services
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
                    disabled={page * 20 >= services.pagination.total}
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
        open={!!serviceToDelete}
        onOpenChange={() => setServiceToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Service</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{serviceToDelete?.name}
              &quot;? This action cannot be undone and will affect any
              appointments using this service.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setServiceToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteService}
              disabled={deleteServiceMutation.isPending}
            >
              {deleteServiceMutation.isPending
                ? 'Deleting...'
                : 'Delete Service'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toggle Status Confirmation Dialog */}
      <Dialog
        open={!!serviceToToggle}
        onOpenChange={() => setServiceToToggle(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {serviceToToggle?.isActive ? 'Deactivate' : 'Activate'} Service
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to{' '}
              {serviceToToggle?.isActive ? 'deactivate' : 'activate'} &quot;
              {serviceToToggle?.name}&quot;?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setServiceToToggle(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleToggleServiceStatus}
              disabled={
                activateServiceMutation.isPending ||
                deactivateServiceMutation.isPending
              }
            >
              {activateServiceMutation.isPending ||
              deactivateServiceMutation.isPending
                ? 'Updating...'
                : serviceToToggle?.isActive
                  ? 'Deactivate'
                  : 'Activate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Service Modal */}
      <CreateServiceModal
        open={createServiceOpen}
        onOpenChange={setCreateServiceOpen}
      />

      {/* Edit Service Modal */}
      <EditServiceModal
        service={serviceToEdit}
        open={!!serviceToEdit}
        onOpenChange={(open) => {
          if (!open) {
            setServiceToEdit(null);
          }
        }}
      />
    </section>
  );
}
