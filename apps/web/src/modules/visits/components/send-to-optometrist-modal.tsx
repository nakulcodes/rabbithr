'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Eye } from 'lucide-react';
import { useSendToQueue } from '@/modules/queues/hooks/use-queue';
import { useUsers, UserType } from '@/modules/users/hooks/use-users';
import { Button } from '@/components/ui/button';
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
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { type Visit } from '@/modules/visits/hooks/use-visits';

const sendToOptometristSchema = z.object({
  assignedUserId: z.string().min(1, 'Please select an optometrist'),
  priority: z.enum(['low', 'normal', 'high', 'urgent', 'emergency']),
  notes: z.string().optional(),
});

type SendToOptometristFormData = z.infer<typeof sendToOptometristSchema>;

interface SendToOptometristModalProps {
  visit: Visit | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SendToOptometristModal({
  visit,
  open,
  onOpenChange,
}: SendToOptometristModalProps) {
  const sendToQueueMutation = useSendToQueue();
  const { data: users } = useUsers({
    userType: 'optometrist' as any, // Cast to UserType enum from shared
    isActive: true,
    limit: 100,
  });

  const form = useForm<SendToOptometristFormData>({
    resolver: zodResolver(sendToOptometristSchema),
    defaultValues: {
      assignedUserId: '',
      priority: 'normal',
      notes: '',
    },
  });

  const onSubmit = async (data: SendToOptometristFormData) => {
    if (!visit) return;

    try {
      await sendToQueueMutation.mutateAsync({
        visitId: visit.id,
        patientId: visit.patientId,
        queueType: 'optometrist',
        assignedUserId: data.assignedUserId,
        priority: data.priority,
        notes: data.notes || undefined,
      });

      toast.success('Patient sent to optometrist queue successfully');
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || 'Failed to send to optometrist queue',
      );
    }
  };

  // Reset form when modal closes
  React.useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  const optometrists =
    users?.data?.filter((user) => user.userType === UserType.OPTOMETRIST) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Send to Optometrist Queue
          </DialogTitle>
          <DialogDescription>
            Select an optometrist and set priority for{' '}
            {visit?.patient?.firstName} {visit?.patient?.lastName} (
            {visit?.patient?.patientId}).
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="assignedUserId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Optometrist</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose an optometrist" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {optometrists.map((optometrist) => (
                        <SelectItem key={optometrist.id} value={optometrist.id}>
                          Dr. {optometrist.firstName} {optometrist.lastName}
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
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority Level</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any special instructions or notes for the optometrist..."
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
              <Button type="submit" disabled={sendToQueueMutation.isPending}>
                {sendToQueueMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Send to Queue
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
