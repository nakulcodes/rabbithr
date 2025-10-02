'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Stethoscope } from 'lucide-react';
import {
  useUpdateService,
  type Service,
} from '@/modules/services/hooks/use-services';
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
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';

const serviceEditSchema = z.object({
  code: z.string().min(1, 'Service code is required'),
  name: z.string().min(1, 'Service name is required'),
  description: z.string().optional(),
  category: z.enum([
    'consultation',
    'examination',
    'procedure',
    'surgery',
    'diagnostic',
    'other',
  ]),
  price: z
    .string()
    .min(1, 'Price is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Price must be a valid positive number',
    ),
  duration: z
    .string()
    .optional()
    .refine(
      (val) => !val || (!isNaN(Number(val)) && Number(val) > 0),
      'Duration must be a valid positive number',
    ),
  requiresAppointment: z.boolean(),
  isActive: z.boolean(),
});

type ServiceEditFormData = z.infer<typeof serviceEditSchema>;

const SERVICE_CATEGORIES = {
  consultation: 'Consultation',
  examination: 'Examination',
  procedure: 'Procedure',
  surgery: 'Surgery',
  diagnostic: 'Diagnostic',
  other: 'Other',
};

interface EditServiceModalProps {
  service: Service | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditServiceModal({
  service,
  open,
  onOpenChange,
}: EditServiceModalProps) {
  const updateServiceMutation = useUpdateService();

  const form = useForm<ServiceEditFormData>({
    resolver: zodResolver(serviceEditSchema),
    defaultValues: {
      code: '',
      name: '',
      description: '',
      category: 'consultation',
      price: '',
      duration: '',
      requiresAppointment: true,
      isActive: true,
    },
  });

  // Update form when service changes
  useEffect(() => {
    if (service) {
      form.reset({
        code: service.code || '',
        name: service.name || '',
        description: service.description || '',
        category: service.category || 'consultation',
        price: (service.price / 100).toFixed(2), // Convert from paise to rupees
        duration: service.duration ? service.duration.toString() : '',
        requiresAppointment:
          service.requiresAppointment !== undefined
            ? service.requiresAppointment
            : true,
        isActive: service.isActive !== undefined ? service.isActive : true,
      });
    }
  }, [service, form]);

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  const onSubmit = async (data: ServiceEditFormData) => {
    if (!service) return;

    try {
      const updateData = {
        code: data.code,
        name: data.name,
        description: data.description || undefined,
        category: data.category as any, // Cast to ServiceCategory enum from shared
        price: Math.round(Number(data.price) * 100), // Convert to paise
        duration: data.duration ? Number(data.duration) : undefined,
        requiresAppointment: data.requiresAppointment,
        isActive: data.isActive,
      };

      await updateServiceMutation.mutateAsync({
        id: service.id,
        ...updateData,
      });
      toast.success('Service updated successfully');
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to update service');
    }
  };

  if (!service) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Edit Service
          </DialogTitle>
          <DialogDescription>
            Update service information, pricing, and status.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Service Code</FormLabel>
                    <FormControl>
                      <Input placeholder="CONS-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(SERVICE_CATEGORIES).map(
                          ([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Eye Examination" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Detailed description of the service..."
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (₹)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="150.00"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (minutes)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="30"
                        type="number"
                        min="1"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="requiresAppointment"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-y-0 space-x-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Requires Appointment</FormLabel>
                      <p className="text-muted-foreground text-sm">
                        Check if this service requires scheduling an appointment
                      </p>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={(value) =>
                        field.onChange(value === 'true')
                      }
                      value={field.value ? 'true' : 'false'}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">Active</SelectItem>
                        <SelectItem value="false">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateServiceMutation.isPending}>
                {updateServiceMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update Service
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
