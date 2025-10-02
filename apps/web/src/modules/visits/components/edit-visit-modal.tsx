'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, CalendarDays } from 'lucide-react';
import { useUpdateVisit, type Visit } from '@/modules/visits/hooks/use-visits';
import { usePatients } from '@/modules/patients/hooks/use-patients';
import { useServices } from '@/modules/services/hooks/use-services';
import { useUsers } from '@/modules/users/hooks/use-users';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { toast } from 'sonner';

const visitEditSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  serviceId: z.string().min(1, 'Service is required'),
  scheduledAt: z.string().min(1, 'Scheduled date and time is required'),
  status: z.enum([
    'scheduled',
    'confirmed',
    'in_progress',
    'completed',
    'cancelled',
    'no_show',
  ]),
  notes: z.string().optional(),
  reason: z.string().optional(),
  chiefComplaint: z.string().min(1, 'Chief complaint is required'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
});

type VisitEditFormData = z.infer<typeof visitEditSchema>;

interface EditVisitModalProps {
  visit: Visit | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditVisitModal({
  visit,
  open,
  onOpenChange,
}: EditVisitModalProps) {
  const updateVisitMutation = useUpdateVisit();
  const { data: patients } = usePatients({ isActive: true, limit: 100 });
  const { data: services } = useServices({ isActive: true, limit: 100 });
  const { data: _doctors } = useUsers({
    role: 'doctor,optometrist',
    isActive: true,
    limit: 100,
  });

  const form = useForm<VisitEditFormData>({
    resolver: zodResolver(visitEditSchema),
    defaultValues: {
      patientId: '',
      serviceId: '',
      scheduledAt: '',
      status: 'scheduled',
      notes: '',
      reason: '',
      chiefComplaint: '',
      priority: 'medium',
    },
  });

  // Update form when visit changes
  useEffect(() => {
    if (visit) {
      form.reset({
        patientId: visit.patientId || '',
        serviceId: visit.serviceId || '',
        scheduledAt: visit.scheduledAt
          ? new Date(visit.scheduledAt).toISOString().slice(0, 16)
          : '',
        status: visit.status || 'scheduled',
        notes: visit.notes || '',
        reason: visit.reason || '',
        chiefComplaint: visit.chiefComplaint || '',
        priority: visit.priority || 'medium',
      });
    }
  }, [visit, form]);

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  const onSubmit = async (data: VisitEditFormData) => {
    if (!visit) return;

    try {
      const updateData = {
        patientId: data.patientId,
        serviceId: data.serviceId,
        scheduledAt: data.scheduledAt,
        status: data.status as any, // Cast to VisitStatus enum from shared
        notes: data.notes || undefined,
        reason: data.reason || undefined,
        chiefComplaint: data.chiefComplaint,
        priority: data.priority as any, // Cast to VisitPriority enum from shared
      };

      await updateVisitMutation.mutateAsync({ id: visit.id, ...updateData });
      toast.success('Visit updated successfully');
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to update visit');
    }
  };

  if (!visit) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Edit Visit
          </DialogTitle>
          <DialogDescription>
            Update visit details, schedule, and status.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="patientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select patient" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {patients?.data?.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>
                            {patient.firstName} {patient.lastName} (
                            {patient.patientId})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="serviceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Service</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select service" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {services?.data?.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name} - ₹{(service.price / 100).toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="no_show">No Show</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="scheduledAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Scheduled Date & Time</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="chiefComplaint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chief Complaint</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Main health concern or symptom..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Visit</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Brief reason for the visit..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any additional notes or special instructions..."
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateVisitMutation.isPending}>
                {updateVisitMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update Visit
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
