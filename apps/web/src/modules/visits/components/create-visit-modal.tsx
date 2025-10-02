'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, CalendarDays } from 'lucide-react';
import { useCreateWalkInVisit } from '@/modules/visits/hooks/use-visits';
import { PatientSearch } from '@/modules/patients/components/patient-search';
import { ServiceSearch } from '@/modules/services/components/service-search';
import { UserSearch } from '@/modules/users/components/user-search';
import type { Patient } from '@/modules/patients/hooks/use-patients';
import type { Service } from '@/modules/services/hooks/use-services';
import type { User } from '@/modules/users/hooks/use-users';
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

const visitSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  serviceId: z.string().min(1, 'Service is required'),
  assignedUserId: z.string().min(1, 'Assigned user is required'),
  chiefComplaint: z.string().min(1, 'Chief complaint is required'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

type VisitFormData = z.infer<typeof visitSchema>;

interface CreateVisitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateVisitModal({
  open,
  onOpenChange,
}: CreateVisitModalProps) {
  const createVisitMutation = useCreateWalkInVisit();
  const [selectedPatient, setSelectedPatient] = useState<Patient | undefined>();
  const [selectedService, setSelectedService] = useState<Service | undefined>();
  const [selectedUser, setSelectedUser] = useState<User | undefined>();

  const form = useForm<VisitFormData>({
    resolver: zodResolver(visitSchema),
    defaultValues: {
      patientId: '',
      serviceId: '',
      assignedUserId: '',
      notes: '',
      reason: '',
      chiefComplaint: '',
      priority: 'low',
    },
  });

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSelectedPatient(undefined);
      setSelectedService(undefined);
      setSelectedUser(undefined);
    }
  }, [open, form]);

  const onSubmit = async (data: VisitFormData) => {
    try {
      const visitData = {
        patientId: data.patientId,
        serviceId: data.serviceId,
        assignedUserId: data.assignedUserId,
        notes: data.notes || undefined,
        reason: data.reason || undefined,
        chiefComplaint: data.chiefComplaint,
        priority: data.priority as any, // Cast to VisitPriority enum from shared
      };

      await createVisitMutation.mutateAsync(visitData);
      toast.success('Visit scheduled successfully');
      onOpenChange(false);
      form.reset();
      setSelectedPatient(undefined);
      setSelectedService(undefined);
      setSelectedUser(undefined);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to schedule visit');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Create New Visit
          </DialogTitle>
          <DialogDescription>
            Create a new visit for a patient. The visit will begin immediately
            and be added to the queue system.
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
                    <FormControl>
                      <PatientSearch
                        onSelect={(patient) => {
                          if (patient && patient.id) {
                            setSelectedPatient(patient);
                            field.onChange(patient.id);
                          } else {
                            setSelectedPatient(undefined);
                            field.onChange('');
                          }
                        }}
                        selectedPatient={selectedPatient}
                        placeholder="Search for patient..."
                        className="w-full"
                      />
                    </FormControl>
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
                    <FormControl>
                      <ServiceSearch
                        onSelect={(service) => {
                          if (service && service.id) {
                            setSelectedService(service);
                            field.onChange(service.id);
                          } else {
                            setSelectedService(undefined);
                            field.onChange('');
                          }
                        }}
                        selectedService={selectedService}
                        placeholder="Search for service..."
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="assignedUserId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assigned User</FormLabel>
                  <FormControl>
                    <UserSearch
                      onSelect={(user) => {
                        if (user && user.id) {
                          setSelectedUser(user);
                          field.onChange(user.id);
                        } else {
                          setSelectedUser(undefined);
                          field.onChange('');
                        }
                      }}
                      selectedUser={selectedUser}
                      placeholder="Search for assigned user..."
                      className="w-full"
                    />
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

            <FormField
              control={form.control}
              name="chiefComplaint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chief Complaint</FormLabel>
                  <FormControl>
                    <Input placeholder="Main reason for visit" {...field} />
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
                    <Input placeholder="Additional reason details" {...field} />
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
                      placeholder="Any additional notes or instructions"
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
              <Button type="submit" disabled={createVisitMutation.isPending}>
                {createVisitMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create Visit
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
