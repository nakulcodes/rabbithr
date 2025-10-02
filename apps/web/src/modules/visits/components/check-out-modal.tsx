'use client';

import { useState, useEffect } from 'react';
import { useCheckOutPatient } from '@/modules/queues/hooks/use-queue';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/common/hooks/use-toast';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { UserSearch } from '@/modules/users/components/user-search';
import type { User } from '@/modules/users/hooks/use-users';

interface CheckOutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  queueId: string;
  patientName: string;
  onSuccess?: () => void;
}

export function CheckOutModal({
  open,
  onOpenChange,
  queueId,
  patientName,
  onSuccess,
}: CheckOutModalProps) {
  const [action, setAction] = useState<'complete' | 'transfer'>('complete');
  const [selectedUser, setSelectedUser] = useState<User | undefined>(undefined);
  const [notes, setNotes] = useState('');

  const checkOutPatient = useCheckOutPatient();

  useEffect(() => {
    if (open) {
      setAction('complete');
      setSelectedUser(undefined);
      setNotes('');
    } else {
      // Reset state when modal closes
      setAction('complete');
      setSelectedUser(undefined);
      setNotes('');
    }
  }, [open]);

  const handleCheckOut = async () => {
    if (action === 'transfer' && !selectedUser) {
      toast({
        title: 'Error',
        description: 'Please select a user to transfer to',
        variant: 'destructive',
      });
      return;
    }

    try {
      await checkOutPatient.mutateAsync({
        queueId,
        action,
        transferToUserId: action === 'transfer' ? selectedUser?.id : undefined,
        notes,
      });

      toast({
        title: 'Success',
        description:
          action === 'complete'
            ? 'Patient service completed successfully'
            : 'Patient transferred successfully',
      });

      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to checkout patient',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Check Out Patient
          </DialogTitle>
          <DialogDescription>
            Choose how to complete the service for{' '}
            <strong>{patientName}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Action Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Choose Action</Label>
            <div className="space-y-3">
              <Card
                className={`hover:bg-muted cursor-pointer transition-colors ${action === 'complete' ? 'ring-primary ring-2' : ''}`}
                onClick={() => setAction('complete')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`h-4 w-4 rounded-full border-2 ${action === 'complete' ? 'bg-primary border-primary' : 'border-border'}`}
                    >
                      {action === 'complete' && (
                        <div className="bg-primary-foreground m-0.5 h-2 w-2 rounded-full" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="font-medium">Mark as Completed</span>
                      </div>
                      <p className="text-muted-foreground mt-1 text-sm">
                        Service is finished for this patient
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                className={`hover:bg-muted cursor-pointer transition-colors ${action === 'transfer' ? 'ring-primary ring-2' : ''}`}
                onClick={() => setAction('transfer')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`h-4 w-4 rounded-full border-2 ${action === 'transfer' ? 'bg-primary border-primary' : 'border-border'}`}
                    >
                      {action === 'transfer' && (
                        <div className="bg-primary-foreground m-0.5 h-2 w-2 rounded-full" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <ArrowRight className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">
                          Transfer to Another User
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1 text-sm">
                        Send patient to another department or specialist
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* User Selection (only shown when transfer is selected) */}
          {action === 'transfer' && (
            <div className="space-y-2">
              <Label htmlFor="user">Select User to Transfer To</Label>
              <UserSearch
                onSelect={(user) => setSelectedUser(user || undefined)}
                selectedUser={selectedUser}
                placeholder="Search for a user to transfer to..."
                className="w-full"
              />
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">
              Notes {action === 'transfer' ? '(Transfer Reason)' : '(Optional)'}
            </Label>
            <Textarea
              id="notes"
              placeholder={
                action === 'transfer'
                  ? 'Reason for transfer or special instructions...'
                  : 'Any additional notes about the service...'
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={checkOutPatient.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCheckOut}
            disabled={
              checkOutPatient.isPending ||
              (action === 'transfer' && !selectedUser)
            }
          >
            {checkOutPatient.isPending
              ? action === 'complete'
                ? 'Completing...'
                : 'Transferring...'
              : action === 'complete'
                ? 'Complete Service'
                : 'Transfer Patient'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
