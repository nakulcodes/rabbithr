'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  usePatientJourney,
  usePatientCurrentStatus,
} from '@/modules/queues/hooks/use-queue';
import { useVisit } from '@/modules/visits/hooks/use-visits';
import { UnifiedPatientJourney } from '@/modules/visits/components/unified-patient-journey';
import { Button } from '@/components/ui/button';
import { SendToOptometristModal } from '@/modules/visits/components/send-to-optometrist-modal';
import { PageLoader } from '@/components/ui/loading-spinner';
import { toast } from '@/common/hooks/use-toast';
import { useState } from 'react';

export default function PatientJourneyPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = params.patientId as string;
  const visitId = searchParams.get('visitId');

  const [sendToOptometristOpen, setSendToOptometristOpen] = useState(false);

  const { data: journey = [], isLoading: isJourneyLoading } =
    usePatientJourney(patientId);
  const { data: currentStatus, isLoading: isStatusLoading } =
    usePatientCurrentStatus(patientId);
  const { data: visit, isLoading: isVisitLoading } = useVisit(visitId || '');

  const handleSendToQueue = async (queueType: string) => {
    if (queueType === 'optometrist' && visit) {
      setSendToOptometristOpen(true);
    } else {
      toast({
        title: 'Action Required',
        description: `Send patient to ${queueType} queue functionality to be implemented`,
      });
    }
  };

  const handleBack = () => {
    // If we came from visits page (have visitId), go back to visits
    if (visitId) {
      router.push('/visits');
    } else {
      router.back();
    }
  };

  if (isJourneyLoading || isStatusLoading || (visitId && isVisitLoading)) {
    return <PageLoader text="Loading patient journey..." />;
  }

  return (
    <div className="container space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {visitId ? 'Back to Visits' : 'Back'}
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Patient Journey</h1>
          <p className="text-muted-foreground">
            Complete journey tracking and progress monitoring
          </p>
        </div>
      </div>

      {/* Unified Patient Journey Component */}
      <UnifiedPatientJourney
        journey={journey as never}
        currentStatus={currentStatus as never}
        visit={visit as never}
        onSendToQueue={handleSendToQueue}
        showServiceDetails={!!visit}
        showProgressBar={true}
        showTimeline={true}
      />

      {/* Send to Optometrist Modal - only show if we have a visit */}
      {visit && (
        <SendToOptometristModal
          visit={visit as never}
          open={sendToOptometristOpen}
          onOpenChange={setSendToOptometristOpen}
        />
      )}
    </div>
  );
}
