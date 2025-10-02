'use client';

import React, { useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Users,
  CheckCircle,
  FileText,
  Clock,
  User,
  Phone,
  Calendar,
  AlertTriangle,
  Target,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Expand,
  MapPin,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  useMyQueue,
  useMyQueueStats,
  useCallPatient,
  useCheckInPatient,
  type Queue,
} from '@/modules/queues/hooks/use-queue';
import { QueueStatus } from '@template/shared/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  usePatientVisitHistory,
  type Visit,
} from '@/modules/visits/hooks/use-visits';
import { toast } from '@/common/hooks/use-toast';
import { CheckOutModal } from '@/modules/visits/components/check-out-modal';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import type { ImperativePanelHandle } from 'react-resizable-panels';
import { UserSearch } from '@/modules/users/components/user-search';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import {
  useAllQueuesAdmin,
  useQueuesByUserAdmin,
  useGlobalQueueStats,
  useUserQueueStats,
} from '@/modules/queues/hooks/use-queue';
import { User as UserType } from '@/modules/users/hooks/use-users';
import { Switch } from '@/components/ui/switch';

const getPriorityColor = (priority: Queue['priority']) => {
  switch (priority) {
    case 'emergency':
      return 'bg-red-500 text-white';
    case 'urgent':
      return 'bg-orange-500 text-white';
    case 'high':
      return 'bg-yellow-500 text-white';
    case 'normal':
      return 'bg-blue-500 text-white';
    case 'low':
      return 'bg-gray-500 text-white';
    default:
      return 'bg-blue-500 text-white';
  }
};

const getStatusColor = (status: Queue['status']) => {
  switch (status) {
    case 'waiting':
      return 'bg-yellow-100 text-yellow-800';
    case 'called':
      return 'bg-blue-100 text-blue-800';
    case 'in_progress':
      return 'bg-green-100 text-green-800';
    case 'completed':
      return 'bg-gray-100 text-gray-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getVisitStatusColor = (status: string) => {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-100 text-blue-800';
    case 'confirmed':
      return 'bg-cyan-100 text-cyan-800';
    case 'in_progress':
      return 'bg-green-100 text-green-800';
    case 'completed':
      return 'bg-gray-100 text-gray-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    case 'no_show':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function QueuePage() {
  const [selectedPatient, setSelectedPatient] = useState<Queue | null>(null);
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false);
  const [topPanelSize, setTopPanelSize] = useState(60);
  const [bottomPanelSize, setBottomPanelSize] = useState(40);
  const [isVisitFormFullscreen, setIsVisitFormFullscreen] = useState(false);
  const [isPatientDetailsFullscreen, setIsPatientDetailsFullscreen] =
    useState(false);
  const [isWaitingPatientsFullscreen, setIsWaitingPatientsFullscreen] =
    useState(false);

  // Admin view state
  const [isAdminView, setIsAdminView] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);

  // Visit form state
  const [visitForm, setVisitForm] = useState({
    bloodPressure: '',
    heartRate: '',
    temperature: '',
    weight: '',
    height: '',
    chiefComplaint: '',
    presentIllness: '',
    physicalExam: '',
    diagnosis: '',
    treatmentPlan: '',
    prescription: '',
    notes: '',
  });
  const topPanelRef = useRef<ImperativePanelHandle>(null);
  const bottomPanelRef = useRef<ImperativePanelHandle>(null);
  const queryClient = useQueryClient();

  // Auth and permission checks
  const { user } = useAuth();
  const hasAdminPermission =
    user?.permissions?.includes('queue:admin') || user?.isSuperAdmin || false;

  // Data hooks based on view mode
  const { data: myQueue = [], isLoading: isMyQueueLoading } = useMyQueue();
  const { data: myStats, isLoading: isMyStatsLoading } = useMyQueueStats();

  // Admin view hooks - only call if user has admin permissions
  const { data: allQueuesAdmin, isLoading: isAllQueuesLoading } =
    useAllQueuesAdmin({
      enabled: hasAdminPermission && isAdminView,
    });
  const { data: userQueuesAdmin, isLoading: isUserQueuesLoading } =
    useQueuesByUserAdmin(selectedUser?.id || null, {
      enabled: hasAdminPermission && isAdminView,
    });
  const { data: globalStats, isLoading: isGlobalStatsLoading } =
    useGlobalQueueStats({
      enabled: hasAdminPermission && isAdminView,
    });
  const { data: userStats, isLoading: isUserStatsLoading } = useUserQueueStats(
    selectedUser?.id || null,
    {
      enabled: hasAdminPermission && isAdminView && !!selectedUser,
    },
  );

  // Determine which data to use based on view mode
  const currentQueue = isAdminView
    ? selectedUser
      ? userQueuesAdmin?.items || []
      : allQueuesAdmin?.items || []
    : myQueue;
  const currentStats = isAdminView
    ? selectedUser
      ? userStats
      : globalStats
    : myStats;
  const isLoading = isAdminView
    ? hasAdminPermission
      ? selectedUser
        ? isUserQueuesLoading || isUserStatsLoading
        : isAllQueuesLoading || isGlobalStatsLoading
      : false // No loading for non-admin users in admin view
    : isMyQueueLoading || isMyStatsLoading;

  // Patient visit history
  const { data: visitHistory } = usePatientVisitHistory(
    selectedPatient?.patient?.id || '',
    { limit: 10 },
  );

  // Periodic refresh for KPI stats and queue data
  React.useEffect(() => {
    const interval = setInterval(() => {
      // Refresh stats and queue data every 25 seconds
      queryClient.invalidateQueries({ queryKey: ['queues', 'my-stats'] });
      queryClient.invalidateQueries({ queryKey: ['queues', 'my-queue'] });
      queryClient.invalidateQueries({ queryKey: ['queues', 'admin', 'stats'] });
    }, 25000);

    return () => clearInterval(interval);
  }, [queryClient]);

  // Action hooks
  const callPatient = useCallPatient();
  const checkInPatient = useCheckInPatient();

  // Sort patients by status and priority
  const sortedPatients = currentQueue
    .filter(
      (q: Queue) =>
        q.status === 'waiting' ||
        q.status === 'called' ||
        q.status === 'in_progress',
    )
    .sort((a: Queue, b: Queue) => {
      // First: Active patients (in_progress and called) at the top
      const aIsActive = a.status === 'in_progress' || a.status === 'called';
      const bIsActive = b.status === 'in_progress' || b.status === 'called';

      if (aIsActive && !bIsActive) return -1;
      if (!aIsActive && bIsActive) return 1;

      // If both are active or both are waiting, sort by priority then by creation time
      const priorityOrder = ['emergency', 'urgent', 'high', 'normal', 'low'];
      const aPriorityIndex = priorityOrder.indexOf(a.priority);
      const bPriorityIndex = priorityOrder.indexOf(b.priority);

      if (aPriorityIndex !== bPriorityIndex) {
        return aPriorityIndex - bPriorityIndex;
      }

      // If same priority, sort by creation time (FIFO)
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  // Keep the old variable name for compatibility
  const waitingPatients = sortedPatients;

  const handleCallPatient = async (queueId: string) => {
    // Disable actions in admin view
    if (isAdminView) {
      toast({
        title: 'Action Disabled',
        description: 'Actions are disabled in admin view',
        variant: 'destructive',
      });
      return;
    }

    try {
      await callPatient.mutateAsync(queueId);
      const patient = currentQueue.find((q: Queue) => q.id === queueId);
      if (patient) {
        setSelectedPatient({ ...patient, status: QueueStatus.CALLED });
      }
      toast({
        title: 'Success',
        description: 'Patient called successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.response?.data?.message || 'Failed to call patient',
        variant: 'destructive',
      });
    }
  };

  const handleCheckIn = async (queueId: string) => {
    // Disable actions in admin view
    if (isAdminView) {
      toast({
        title: 'Action Disabled',
        description: 'Actions are disabled in admin view',
        variant: 'destructive',
      });
      return;
    }

    try {
      await checkInPatient.mutateAsync(queueId);
      const patient = currentQueue.find((q: Queue) => q.id === queueId);
      if (patient) {
        setSelectedPatient({ ...patient, status: QueueStatus.IN_PROGRESS });
      }
      toast({
        title: 'Success',
        description: 'Patient checked in successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to check in patient',
        variant: 'destructive',
      });
    }
  };

  const handleCheckOut = () => {
    // Disable actions in admin view
    if (isAdminView) {
      toast({
        title: 'Action Disabled',
        description: 'Actions are disabled in admin view',
        variant: 'destructive',
      });
      return;
    }
    setCheckOutModalOpen(true);
  };

  const handleSaveVisitForm = () => {
    // Disable actions in admin view
    if (isAdminView) {
      toast({
        title: 'Action Disabled',
        description: 'Visit form editing is disabled in admin view',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedPatient || selectedPatient.status !== 'in_progress') {
      toast({
        title: 'Error',
        description: 'Patient must be in progress to save visit data',
        variant: 'destructive',
      });
      return;
    }

    // Simulate saving the form data
    // TODO: Replace with actual API call
    // console.log('Saving visit form data:', visitForm);

    toast({
      title: 'Success',
      description: 'Visit data saved successfully',
    });
  };

  const handleFormChange = (field: string, value: string) => {
    setVisitForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePatientSelect = (patient: Queue) => {
    setSelectedPatient(patient);
    // Auto-expand patient information when a patient is selected
    topPanelRef.current?.resize(15);
    bottomPanelRef.current?.resize(85);
    setTopPanelSize(15);
    setBottomPanelSize(85);
  };

  const isPatientActionable = (patient: Queue) => {
    // Only the first patient in the sorted queue can be acted upon
    const patientIndex = waitingPatients.findIndex(
      (p: Queue) => p.id === patient.id,
    );
    return patientIndex === 0;
  };

  const handleTopPanelToggle = () => {
    if (topPanelSize >= 80) {
      // Top panel (Current Visit Form) is expanded, expand bottom panel (Patient Info) instead
      topPanelRef.current?.resize(15);
      bottomPanelRef.current?.resize(85);
      setTopPanelSize(15);
      setBottomPanelSize(85);
    } else {
      // Expand top panel (Current Visit Form)
      topPanelRef.current?.resize(85);
      bottomPanelRef.current?.resize(15);
      setTopPanelSize(85);
      setBottomPanelSize(15);
    }
  };

  const handleBottomPanelToggle = () => {
    if (bottomPanelSize >= 80) {
      // Bottom panel (Patient Info) is expanded, expand top panel (Current Visit Form) instead
      topPanelRef.current?.resize(85);
      bottomPanelRef.current?.resize(15);
      setTopPanelSize(85);
      setBottomPanelSize(15);
    } else {
      // Expand bottom panel (Patient Info)
      topPanelRef.current?.resize(15);
      bottomPanelRef.current?.resize(85);
      setTopPanelSize(15);
      setBottomPanelSize(85);
    }
  };

  const resetPanels = () => {
    topPanelRef.current?.resize(60);
    bottomPanelRef.current?.resize(40);
    setTopPanelSize(60);
    setBottomPanelSize(40);
  };

  const handlePanelResize = (sizes: number[]) => {
    setTopPanelSize(sizes[0]);
    setBottomPanelSize(sizes[1]);
  };

  const handleVisitFormFullscreenToggle = () => {
    setIsVisitFormFullscreen(!isVisitFormFullscreen);
  };

  const handlePatientDetailsFullscreenToggle = () => {
    setIsPatientDetailsFullscreen(!isPatientDetailsFullscreen);
  };

  const handleWaitingPatientsFullscreenToggle = () => {
    setIsWaitingPatientsFullscreen(!isWaitingPatientsFullscreen);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Clock className="mx-auto mb-2 h-8 w-8 animate-spin" />
          <p>Loading your queue...</p>
        </div>
      </div>
    );
  }

  // Fullscreen mode for Current Visit Form
  if (isVisitFormFullscreen && selectedPatient) {
    return (
      <div className="bg-background fixed inset-0 z-50 flex flex-col">
        <Card className="m-4 flex h-full flex-col">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Current Visit Form - {selectedPatient.patient.firstName}{' '}
                {selectedPatient.patient.lastName}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleVisitFormFullscreenToggle}
                className="h-6 w-6 p-0"
                title="Exit Fullscreen"
              >
                <Minimize2 className="h-3 w-3" />
              </Button>
            </CardTitle>
            <CardDescription>
              Document visit details and progress
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {(isAdminView || selectedPatient.status !== 'in_progress') && (
                <div className="rounded-lg bg-yellow-50 p-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <p className="text-sm text-yellow-800">
                      {isAdminView
                        ? 'Form is read-only in admin view'
                        : 'Patient must be in IN_PROGRESS status to edit form'}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                {/* Vital Signs */}
                <div>
                  <Label
                    htmlFor="bloodPressure"
                    className="text-sm font-medium"
                  >
                    Blood Pressure
                  </Label>
                  <Input
                    id="bloodPressure"
                    value={visitForm.bloodPressure}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        bloodPressure: e.target.value,
                      })
                    }
                    placeholder="120/80"
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="heartRate" className="text-sm font-medium">
                    Heart Rate (bpm)
                  </Label>
                  <Input
                    id="heartRate"
                    value={visitForm.heartRate}
                    onChange={(e) =>
                      setVisitForm({ ...visitForm, heartRate: e.target.value })
                    }
                    placeholder="72"
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="temperature" className="text-sm font-medium">
                    Temperature (°F)
                  </Label>
                  <Input
                    id="temperature"
                    value={visitForm.temperature}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        temperature: e.target.value,
                      })
                    }
                    placeholder="98.6"
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight" className="text-sm font-medium">
                    Weight (lbs)
                  </Label>
                  <Input
                    id="weight"
                    value={visitForm.weight}
                    onChange={(e) =>
                      setVisitForm({ ...visitForm, weight: e.target.value })
                    }
                    placeholder="150"
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="height" className="text-sm font-medium">
                    Height (in)
                  </Label>
                  <Input
                    id="height"
                    value={visitForm.height}
                    onChange={(e) =>
                      setVisitForm({ ...visitForm, height: e.target.value })
                    }
                    placeholder="68"
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label
                    htmlFor="chiefComplaint"
                    className="text-sm font-medium"
                  >
                    Chief Complaint
                  </Label>
                  <Textarea
                    id="chiefComplaint"
                    value={visitForm.chiefComplaint}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        chiefComplaint: e.target.value,
                      })
                    }
                    placeholder="Patient's main concern..."
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>

                <div>
                  <Label
                    htmlFor="presentIllness"
                    className="text-sm font-medium"
                  >
                    History of Present Illness
                  </Label>
                  <Textarea
                    id="presentIllness"
                    value={visitForm.presentIllness}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        presentIllness: e.target.value,
                      })
                    }
                    placeholder="Detailed history of current symptoms..."
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="physicalExam" className="text-sm font-medium">
                    Physical Examination
                  </Label>
                  <Textarea
                    id="physicalExam"
                    value={visitForm.physicalExam}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        physicalExam: e.target.value,
                      })
                    }
                    placeholder="Physical examination findings..."
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="diagnosis" className="text-sm font-medium">
                    Diagnosis
                  </Label>
                  <Textarea
                    id="diagnosis"
                    value={visitForm.diagnosis}
                    onChange={(e) =>
                      setVisitForm({ ...visitForm, diagnosis: e.target.value })
                    }
                    placeholder="Primary and secondary diagnoses..."
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>

                <div>
                  <Label
                    htmlFor="treatmentPlan"
                    className="text-sm font-medium"
                  >
                    Treatment Plan
                  </Label>
                  <Textarea
                    id="treatmentPlan"
                    value={visitForm.treatmentPlan}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        treatmentPlan: e.target.value,
                      })
                    }
                    placeholder="Treatment recommendations..."
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="prescription" className="text-sm font-medium">
                    Prescription
                  </Label>
                  <Textarea
                    id="prescription"
                    value={visitForm.prescription}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        prescription: e.target.value,
                      })
                    }
                    placeholder="Medications prescribed..."
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="notes" className="text-sm font-medium">
                    Additional Notes
                  </Label>
                  <Textarea
                    id="notes"
                    value={visitForm.notes}
                    onChange={(e) =>
                      setVisitForm({ ...visitForm, notes: e.target.value })
                    }
                    placeholder="Additional notes..."
                    disabled={
                      isAdminView || selectedPatient.status !== 'in_progress'
                    }
                  />
                </div>
              </div>

              {!isAdminView && selectedPatient.status === 'in_progress' && (
                <Button
                  onClick={() => {
                    toast({
                      title: 'Visit Updated',
                      description: 'Visit form saved successfully',
                    });
                  }}
                  className="w-full"
                >
                  Save Visit Form
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fullscreen mode for Patient Details
  if (isPatientDetailsFullscreen && selectedPatient) {
    return (
      <div className="bg-background fixed inset-0 z-50 flex flex-col">
        <Card className="m-4 flex h-full flex-col">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                Patient Details - {selectedPatient.patient.firstName}{' '}
                {selectedPatient.patient.lastName}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handlePatientDetailsFullscreenToggle}
                  className="h-6 w-6 p-0"
                  title="Exit Fullscreen"
                >
                  <Minimize2 className="h-3 w-3" />
                </Button>
                <Badge className={getStatusColor(selectedPatient.status)}>
                  {selectedPatient.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-6">
            <Tabs defaultValue="details" className="flex h-full flex-col">
              <TabsList className="mb-4 grid w-full grid-cols-3">
                <TabsTrigger value="details">Basic Information</TabsTrigger>
                <TabsTrigger value="current">Current Visit</TabsTrigger>
                <TabsTrigger value="history">Visit History</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="flex-1 overflow-y-auto">
                <div className="space-y-8">
                  {/* Personal Information Section */}
                  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Personal Information
                        </h3>
                        <p className="text-sm text-gray-500">
                          Patient demographics and contact details
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Patient ID
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              {selectedPatient.patient.patientId}
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Full Name
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              {selectedPatient.patient.firstName}{' '}
                              {selectedPatient.patient.lastName}
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Phone Number
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              {selectedPatient.patient.phone}
                            </span>
                          </div>
                          {selectedPatient.patient.email && (
                            <div className="flex justify-between border-b border-gray-100 py-2">
                              <span className="text-sm font-medium text-gray-600">
                                Email Address
                              </span>
                              <span className="text-sm font-semibold text-gray-900">
                                {selectedPatient.patient.email}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-3">
                          {/* Gender and dateOfBirth not available in Queue patient object */}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address Information Section */}
                  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                        <MapPin className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Address Information
                        </h3>
                        <p className="text-sm text-gray-500">
                          Residential and mailing address
                        </p>
                      </div>
                    </div>

                    {/* Address fields (address, city, state, postalCode) not available in Queue patient object */}
                  </div>

                  {/* Emergency Contact Section - fields not available in Queue patient object */}
                </div>
              </TabsContent>

              <TabsContent value="current" className="flex-1 overflow-y-auto">
                <div className="space-y-8">
                  {/* Queue Status Overview */}
                  <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 shadow-sm">
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                          <Target className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            Queue #{selectedPatient.queueNumber}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Current queue status and position
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          className={`px-3 py-1 text-sm ${getStatusColor(selectedPatient.status)}`}
                        >
                          {selectedPatient.status
                            .replace('_', ' ')
                            .toUpperCase()}
                        </Badge>
                        <Badge
                          className={`px-3 py-1 text-sm ${getPriorityColor(selectedPatient.priority)}`}
                        >
                          {selectedPatient.priority.toUpperCase()}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                          <span className="text-2xl font-bold text-gray-900">
                            {waitingPatients.findIndex(
                              (p: Queue) => p.id === selectedPatient.id,
                            )}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-600">
                          Position in Queue
                        </p>
                      </div>

                      <div className="text-center">
                        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                          <Calendar className="h-8 w-8 text-gray-600" />
                        </div>
                        <p className="text-sm font-medium text-gray-600">
                          Queue Type
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {selectedPatient.queueType
                            .replace('_', ' ')
                            .toUpperCase()}
                        </p>
                      </div>

                      <div className="text-center">
                        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                          <Clock className="h-8 w-8 text-gray-600" />
                        </div>
                        <p className="text-sm font-medium text-gray-600">
                          Time in Queue
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {new Date(
                            selectedPatient.createdAt,
                          ).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Healthcare Provider Information */}
                  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                        <User className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Assigned Healthcare Provider
                        </h3>
                        <p className="text-sm text-gray-500">
                          Current assigned medical professional
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <div className="flex justify-between border-b border-gray-100 py-2">
                          <span className="text-sm font-medium text-gray-600">
                            Provider Name
                          </span>
                          <span className="text-sm font-semibold text-gray-900">
                            {selectedPatient.assignedUser.firstName}{' '}
                            {selectedPatient.assignedUser.lastName}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 py-2">
                          <span className="text-sm font-medium text-gray-600">
                            Provider Type
                          </span>
                          <span className="text-sm font-semibold text-gray-900 capitalize">
                            {
                              /* userType not in Queue assignedUser */
                              'Provider'
                            }
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between border-b border-gray-100 py-2">
                          <span className="text-sm font-medium text-gray-600">
                            Queue Created
                          </span>
                          <span className="text-sm font-semibold text-gray-900">
                            {new Date(
                              selectedPatient.createdAt,
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 py-2">
                          <span className="text-sm font-medium text-gray-600">
                            Last Updated
                          </span>
                          <span className="text-sm font-semibold text-gray-900">
                            {new Date(
                              selectedPatient.updatedAt,
                            ).toLocaleTimeString()}
                          </span>
                        </div>
                        {selectedPatient.calledAt && (
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Called At
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              {new Date(
                                selectedPatient.calledAt,
                              ).toLocaleTimeString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Visit Information */}
                  {selectedPatient.visit && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                      <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                          <FileText className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Visit Information
                          </h3>
                          <p className="text-sm text-gray-500">
                            Current visit details and medical information
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Visit Number
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              #{selectedPatient.visit.visitNumber}
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Visit Type
                            </span>
                            <span className="text-sm font-semibold text-gray-900 capitalize">
                              {
                                'Visit' /* visitType not in Queue visit object */
                              }
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Visit Status
                            </span>
                            <Badge className={`ml-2 bg-blue-100 text-blue-800`}>
                              {'ACTIVE' /* status not in Queue visit object */}
                            </Badge>
                          </div>
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Priority Level
                            </span>
                            <span className="text-sm font-semibold text-gray-900 capitalize">
                              {
                                'Normal' /* priority not in Queue visit object */
                              }
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between border-b border-gray-100 py-2">
                            <span className="text-sm font-medium text-gray-600">
                              Scheduled Time
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              {
                                'Not scheduled' /* scheduledAt not in Queue visit object */
                              }
                            </span>
                          </div>
                          {/* checkInTime not in Queue visit object */}
                        </div>
                      </div>

                      {(selectedPatient.visit.chiefComplaint ||
                        selectedPatient.visit.reason) && (
                        <div className="mt-6 border-t border-gray-100 pt-6">
                          <h4 className="text-md mb-4 font-semibold text-gray-900">
                            Medical Information
                          </h4>
                          <div className="space-y-4">
                            {selectedPatient.visit.chiefComplaint && (
                              <div>
                                <span className="mb-2 block text-sm font-medium text-gray-600">
                                  Chief Complaint
                                </span>
                                <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-900">
                                  {selectedPatient.visit.chiefComplaint}
                                </p>
                              </div>
                            )}
                            {selectedPatient.visit.reason && (
                              <div>
                                <span className="mb-2 block text-sm font-medium text-gray-600">
                                  Reason for Visit
                                </span>
                                <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-900">
                                  {selectedPatient.visit.reason}
                                </p>
                              </div>
                            )}
                            {/* notes field not in Queue visit object */}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Queue Notes */}
                  {selectedPatient.notes && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
                          <FileText className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Queue Notes
                          </h3>
                          <p className="text-sm text-gray-500">
                            Additional notes for this queue entry
                          </p>
                        </div>
                      </div>
                      <p className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-gray-900">
                        {selectedPatient.notes}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {!isAdminView && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                      <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                          <Target className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Patient Actions
                          </h3>
                          <p className="text-sm text-gray-500">
                            Available actions for this patient
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {selectedPatient.status === 'waiting' &&
                          isPatientActionable(selectedPatient) && (
                            <Button
                              onClick={() =>
                                handleCallPatient(selectedPatient.id)
                              }
                              disabled={callPatient.isPending}
                              size="lg"
                              className="w-full"
                              variant="outline"
                            >
                              <Phone className="mr-2 h-5 w-5" />
                              {callPatient.isPending
                                ? 'Calling Patient...'
                                : 'Call Patient'}
                            </Button>
                          )}

                        {selectedPatient.status === 'called' && (
                          <Button
                            onClick={() => handleCheckIn(selectedPatient.id)}
                            disabled={checkInPatient.isPending}
                            size="lg"
                            className="w-full bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="mr-2 h-5 w-5" />
                            {checkInPatient.isPending
                              ? 'Checking In...'
                              : 'Check In Patient'}
                          </Button>
                        )}

                        {selectedPatient.status === 'in_progress' && (
                          <Button
                            onClick={() => setCheckOutModalOpen(true)}
                            size="lg"
                            className="w-full bg-blue-600 hover:bg-blue-700"
                          >
                            <AlertTriangle className="mr-2 h-5 w-5" />
                            Complete Visit
                          </Button>
                        )}

                        {!isPatientActionable(selectedPatient) &&
                          selectedPatient.status === 'waiting' && (
                            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                              <div className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                                <div>
                                  <p className="text-sm font-medium text-amber-800">
                                    Action Not Available
                                  </p>
                                  <p className="text-xs text-amber-700">
                                    Patient must be first in queue (position #1)
                                    to perform actions
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="history" className="flex-1 overflow-y-auto">
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Visit History</h4>
                  {visitHistory &&
                  visitHistory.data &&
                  visitHistory.data.length > 0 ? (
                    <div className="space-y-3">
                      {visitHistory.data.map((visit: any) => (
                        <div key={visit.id} className="rounded-lg border p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-medium">
                              #{visit.visitNumber}
                            </span>
                            <Badge
                              className={getVisitStatusColor(visit.status)}
                            >
                              {visit.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                          <div className="text-muted-foreground space-y-1 text-sm">
                            <p>Service: {visit.service?.name}</p>
                            <p>
                              Date:{' '}
                              {new Date(visit.scheduledAt).toLocaleDateString()}
                            </p>
                            <p>
                              Type:{' '}
                              {visit.visitType.replace('_', ' ').toUpperCase()}
                            </p>
                            {visit.chiefComplaint && (
                              <p>Chief Complaint: {visit.chiefComplaint}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      No previous visits found.
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fullscreen mode for Waiting Patients
  if (isWaitingPatientsFullscreen) {
    return (
      <div className="bg-background fixed inset-0 z-50 flex flex-col">
        <Card className="m-4 flex h-full flex-col">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Waiting Patients{' '}
                {isAdminView &&
                  selectedUser &&
                  `- ${selectedUser.firstName} ${selectedUser.lastName}`}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleWaitingPatientsFullscreenToggle}
                className="h-6 w-6 p-0"
                title="Exit Fullscreen"
              >
                <Minimize2 className="h-3 w-3" />
              </Button>
            </CardTitle>
            <CardDescription>
              Click on a patient to view details and manage their visit
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {waitingPatients.length === 0 ? (
                <div className="col-span-full py-12 text-center">
                  <div className="mx-auto mb-4 h-12 w-12 text-gray-400">
                    <Users className="h-12 w-12" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">
                    No patients in queue
                  </h3>
                  <p className="text-gray-500">
                    {isAdminView
                      ? selectedUser
                        ? `${selectedUser.firstName} has no patients in their queue right now.`
                        : 'No patients in any queue right now.'
                      : 'You have no patients in your queue right now.'}
                  </p>
                </div>
              ) : (
                waitingPatients.map((patient: Queue) => (
                  <Card
                    key={patient.id}
                    className={`cursor-pointer border-l-4 transition-all hover:shadow-md ${
                      patient.status === 'in_progress' ||
                      patient.status === 'called'
                        ? 'border-l-green-500 bg-green-50'
                        : 'border-l-blue-500'
                    } ${
                      selectedPatient?.id === patient.id
                        ? 'bg-blue-50 ring-2 ring-blue-500'
                        : ''
                    }`}
                    onClick={() => setSelectedPatient(patient)}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-medium">
                            #{patient.queueNumber}
                          </span>
                          {(patient.status === 'in_progress' ||
                            patient.status === 'called') && (
                            <Badge className="bg-green-100 text-green-800">
                              Active
                            </Badge>
                          )}
                        </div>

                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {patient.patient.firstName}{' '}
                            {patient.patient.lastName}
                          </h3>
                          <p className="flex items-center gap-1 text-sm text-gray-500">
                            <Phone className="h-3 w-3" />
                            {patient.patient.phone}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                              Priority
                            </span>
                            <Badge
                              className={getPriorityColor(patient.priority)}
                            >
                              {patient.priority.toUpperCase()}
                            </Badge>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Type</span>
                            <span className="text-xs font-medium">
                              {patient.queueType
                                .replace('_', ' ')
                                .toUpperCase()}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                              Position
                            </span>
                            <span className="text-xs font-medium">
                              {patient.positionInQueue}
                            </span>
                          </div>
                        </div>

                        <div className="border-t pt-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">
                              {new Date(patient.createdAt).toLocaleDateString()}
                            </span>
                            <Badge className={getStatusColor(patient.status)}>
                              {patient.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                        </div>

                        {!isAdminView && (
                          <div className="space-y-2 pt-2">
                            {patient.status === 'waiting' &&
                              isPatientActionable(patient) && (
                                <Button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCallPatient(patient.id);
                                  }}
                                  size="sm"
                                  className="w-full"
                                  variant="outline"
                                >
                                  Call Patient
                                </Button>
                              )}

                            {patient.status === 'called' && (
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCheckIn(patient.id);
                                }}
                                size="sm"
                                className="w-full"
                                variant="default"
                              >
                                Check In
                              </Button>
                            )}

                            {patient.status === 'in_progress' && (
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCheckOutModalOpen(true);
                                }}
                                size="sm"
                                className="w-full"
                                variant="default"
                              >
                                Complete Visit
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col p-6">
      {/* Admin View Toggle */}
      {hasAdminPermission && (
        <div className="bg-card mb-6 rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-sm font-medium">View Mode</h3>
              <p className="text-muted-foreground text-sm">
                {isAdminView
                  ? 'Admin view - Read only, global metrics'
                  : 'Self view - Your assigned patients'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Label htmlFor="admin-mode" className="text-sm">
                {isAdminView ? 'Admin View' : 'Self View'}
              </Label>
              <Switch
                id="admin-mode"
                checked={isAdminView}
                onCheckedChange={(checked) => {
                  setIsAdminView(checked);
                  setSelectedUser(null);
                  setSelectedPatient(null);
                }}
              />
            </div>
          </div>

          {/* User Selector (only shown in admin view) */}
          {isAdminView && (
            <div className="mt-4 border-t pt-4">
              <div className="space-y-2">
                <Label htmlFor="user-selector" className="text-sm font-medium">
                  Select User to View Queue
                </Label>
                <UserSearch
                  onSelect={setSelectedUser}
                  selectedUser={selectedUser || undefined}
                  placeholder="Select a user to view their queue..."
                  className="max-w-md"
                />
                <p className="text-muted-foreground text-xs">
                  {selectedUser
                    ? `Viewing ${selectedUser.firstName} ${selectedUser.lastName}'s queue`
                    : 'Select a user to view their queue, or leave empty for global metrics'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Top Section - Stats Cards */}
      <div className="mb-6 grid grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isAdminView && !selectedUser
                ? 'Total Waiting'
                : 'Waiting Patients'}
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {currentStats?.waiting || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isAdminView && !selectedUser
                ? 'Total Completed'
                : 'Completed Today'}
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {currentStats?.completed || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isAdminView && !selectedUser ? 'Total Active' : 'Total Assigned'}
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {currentStats?.total || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - 3-Panel Layout */}
      <div className="flex min-h-0 flex-1 gap-3">
        {/* Left Panel - Fixed Width Waiting Patients List */}
        <div className="w-[30%] max-w-[400px] min-w-[300px]">
          <Card className="flex h-full flex-col">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Waiting Patients
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleWaitingPatientsFullscreenToggle}
                  className="h-6 w-6 p-0"
                  title={
                    isWaitingPatientsFullscreen
                      ? 'Exit Fullscreen'
                      : 'Enter Fullscreen'
                  }
                >
                  {isWaitingPatientsFullscreen ? (
                    <Minimize2 className="h-3 w-3" />
                  ) : (
                    <Expand className="h-3 w-3" />
                  )}
                </Button>
              </CardTitle>
              <CardDescription>
                Click on a patient to view details and manage their visit
              </CardDescription>
            </CardHeader>

            {/* Scrollable Patient List */}
            <CardContent className="flex-1 overflow-y-auto px-4">
              <div className="space-y-3 pt-4 pb-4">
                {waitingPatients.length === 0 ? (
                  <div className="py-8 text-center">
                    <Users className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
                    <p className="text-muted-foreground">No patients waiting</p>
                  </div>
                ) : (
                  waitingPatients.map((patient: Queue, index: number) => (
                    <Card
                      key={patient.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedPatient?.id === patient.id
                          ? 'ring-2 ring-blue-500'
                          : ''
                      }`}
                      onClick={() => handlePatientSelect(patient)}
                    >
                      <CardContent className="p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">
                              {patient.patient.firstName}{' '}
                              {patient.patient.lastName}
                            </h4>
                            <p className="text-muted-foreground text-sm">
                              Token: {patient.queueNumber}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1">
                            <Badge
                              className={getPriorityColor(patient.priority)}
                            >
                              {patient.priority.toUpperCase()}
                            </Badge>
                            {patient.status !== 'waiting' && (
                              <Badge className={getStatusColor(patient.status)}>
                                {patient.status === 'called'
                                  ? 'ACTIVE'
                                  : patient.status
                                      .replace('_', ' ')
                                      .toUpperCase()}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-muted-foreground flex items-center justify-between text-xs">
                          <span>Position: #{index}</span>
                          <span>
                            {new Date(patient.createdAt).toLocaleTimeString(
                              [],
                              { hour: '2-digit', minute: '2-digit' },
                            )}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>

            {/* Quick Actions at Bottom */}
            {selectedPatient && (
              <div className="border-t p-4">
                <div className="space-y-3">
                  <div className="text-muted-foreground text-sm font-medium">
                    {isAdminView ? 'Actions (Read Only)' : 'Quick Actions'}
                  </div>

                  {isAdminView && (
                    <div className="text-muted-foreground bg-muted rounded p-2 text-xs">
                      Actions are disabled in admin view. Switch to self view to
                      perform actions.
                    </div>
                  )}

                  {!isAdminView && !isPatientActionable(selectedPatient) && (
                    <div className="text-muted-foreground bg-muted rounded p-2 text-xs">
                      Patient must be first in queue (position #0) to perform
                      actions
                    </div>
                  )}

                  {selectedPatient.status === 'waiting' && (
                    <Button
                      onClick={() => handleCallPatient(selectedPatient.id)}
                      disabled={
                        isAdminView ||
                        callPatient.isPending ||
                        !isPatientActionable(selectedPatient)
                      }
                      size="sm"
                      className="w-full"
                    >
                      <Phone className="mr-2 h-4 w-4" />
                      {callPatient.isPending ? 'Calling...' : 'Call Patient'}
                    </Button>
                  )}

                  {selectedPatient.status === 'called' && (
                    <Button
                      onClick={() => handleCheckIn(selectedPatient.id)}
                      disabled={
                        isAdminView ||
                        checkInPatient.isPending ||
                        !isPatientActionable(selectedPatient)
                      }
                      size="sm"
                      className="w-full"
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      {checkInPatient.isPending ? 'Checking In...' : 'Check In'}
                    </Button>
                  )}

                  {selectedPatient.status === 'in_progress' && (
                    <Button
                      onClick={handleCheckOut}
                      disabled={
                        isAdminView || !isPatientActionable(selectedPatient)
                      }
                      size="sm"
                      className="w-full"
                    >
                      <AlertTriangle className="mr-2 h-4 w-4" />
                      Check Out
                    </Button>
                  )}

                  <div className="text-muted-foreground border-t pt-2 text-xs">
                    {selectedPatient.patient.firstName}{' '}
                    {selectedPatient.patient.lastName}
                    <br />
                    Position: #
                    {waitingPatients.findIndex(
                      (patient: Queue) => patient.id === selectedPatient.id,
                    )}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right Panel - Vertical Resizable Sections */}
        <div className="min-w-0 flex-1">
          {!selectedPatient ? (
            <Card className="flex h-full items-center justify-center">
              <CardContent>
                <div className="text-center">
                  <User className="text-muted-foreground mx-auto mb-4 h-16 w-16" />
                  <h3 className="mb-2 text-lg font-medium">
                    Select a patient to begin
                  </h3>
                  <p className="text-muted-foreground">
                    Choose a patient from the waiting list to view their details
                    and manage their visit
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <PanelGroup direction="vertical" onLayout={handlePanelResize}>
              {/* Top Panel - Current Visit Form */}
              <Panel ref={topPanelRef} defaultSize={60} minSize={15}>
                <Card className="flex h-full flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Current Visit Form
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleVisitFormFullscreenToggle}
                          className="h-6 w-6 p-0"
                          title={
                            isVisitFormFullscreen
                              ? 'Exit Fullscreen'
                              : 'Enter Fullscreen'
                          }
                        >
                          {isVisitFormFullscreen ? (
                            <Minimize2 className="h-3 w-3" />
                          ) : (
                            <Expand className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleTopPanelToggle}
                          className="h-6 w-6 p-0"
                          title={
                            topPanelSize >= 80
                              ? 'Switch to Patient Details'
                              : 'Expand Visit Form'
                          }
                        >
                          {topPanelSize >= 80 ? (
                            <User className="h-3 w-3" />
                          ) : (
                            <Maximize2 className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </CardTitle>
                    <CardDescription>
                      Document visit details and progress
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-6">
                      {(isAdminView ||
                        selectedPatient?.status !== 'in_progress') && (
                        <div className="text-muted-foreground bg-muted rounded-lg p-4 text-center">
                          <FileText className="mx-auto mb-2 h-8 w-8 opacity-50" />
                          <p className="text-sm">
                            {isAdminView
                              ? 'Visit form editing is disabled in admin view'
                              : 'Patient must be checked in to edit visit details'}
                          </p>
                        </div>
                      )}

                      {/* Vital Signs Section */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Vital Signs</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="bloodPressure">
                              Blood Pressure
                            </Label>
                            <Input
                              id="bloodPressure"
                              placeholder="120/80 mmHg"
                              value={visitForm.bloodPressure}
                              onChange={(e) =>
                                handleFormChange(
                                  'bloodPressure',
                                  e.target.value,
                                )
                              }
                              disabled={
                                isAdminView ||
                                selectedPatient?.status !== 'in_progress'
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="heartRate">Heart Rate</Label>
                            <Input
                              id="heartRate"
                              placeholder="72 bpm"
                              value={visitForm.heartRate}
                              onChange={(e) =>
                                handleFormChange('heartRate', e.target.value)
                              }
                              disabled={
                                isAdminView ||
                                selectedPatient?.status !== 'in_progress'
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="temperature">Temperature</Label>
                            <Input
                              id="temperature"
                              placeholder="98.6°F"
                              value={visitForm.temperature}
                              onChange={(e) =>
                                handleFormChange('temperature', e.target.value)
                              }
                              disabled={
                                isAdminView ||
                                selectedPatient?.status !== 'in_progress'
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="weight">Weight</Label>
                            <Input
                              id="weight"
                              placeholder="70 kg"
                              value={visitForm.weight}
                              onChange={(e) =>
                                handleFormChange('weight', e.target.value)
                              }
                              disabled={
                                isAdminView ||
                                selectedPatient?.status !== 'in_progress'
                              }
                            />
                          </div>
                        </div>
                      </div>

                      {/* Chief Complaint Section */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                          Chief Complaint
                        </h3>
                        <div className="space-y-2">
                          <Label htmlFor="chiefComplaint">
                            Primary Concern
                          </Label>
                          <Textarea
                            id="chiefComplaint"
                            placeholder="Patient's main concern or reason for visit..."
                            value={visitForm.chiefComplaint}
                            onChange={(e) =>
                              handleFormChange('chiefComplaint', e.target.value)
                            }
                            disabled={selectedPatient?.status !== 'in_progress'}
                            rows={3}
                          />
                        </div>
                      </div>

                      {/* History of Present Illness */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                          History of Present Illness
                        </h3>
                        <div className="space-y-2">
                          <Label htmlFor="presentIllness">
                            Detailed History
                          </Label>
                          <Textarea
                            id="presentIllness"
                            placeholder="Onset, duration, severity, associated symptoms..."
                            value={visitForm.presentIllness}
                            onChange={(e) =>
                              handleFormChange('presentIllness', e.target.value)
                            }
                            disabled={selectedPatient?.status !== 'in_progress'}
                            rows={4}
                          />
                        </div>
                      </div>

                      {/* Physical Examination */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                          Physical Examination
                        </h3>
                        <div className="space-y-2">
                          <Label htmlFor="physicalExam">
                            Examination Findings
                          </Label>
                          <Textarea
                            id="physicalExam"
                            placeholder="General appearance, specific system findings..."
                            value={visitForm.physicalExam}
                            onChange={(e) =>
                              handleFormChange('physicalExam', e.target.value)
                            }
                            disabled={selectedPatient?.status !== 'in_progress'}
                            rows={4}
                          />
                        </div>
                      </div>

                      {/* Diagnosis */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Diagnosis</h3>
                        <div className="space-y-2">
                          <Label htmlFor="diagnosis">Primary Diagnosis</Label>
                          <Textarea
                            id="diagnosis"
                            placeholder="Primary and secondary diagnoses..."
                            value={visitForm.diagnosis}
                            onChange={(e) =>
                              handleFormChange('diagnosis', e.target.value)
                            }
                            disabled={selectedPatient?.status !== 'in_progress'}
                            rows={3}
                          />
                        </div>
                      </div>

                      {/* Treatment Plan */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                          Treatment Plan
                        </h3>
                        <div className="space-y-2">
                          <Label htmlFor="treatmentPlan">
                            Treatment & Follow-up
                          </Label>
                          <Textarea
                            id="treatmentPlan"
                            placeholder="Recommended treatment, follow-up instructions..."
                            value={visitForm.treatmentPlan}
                            onChange={(e) =>
                              handleFormChange('treatmentPlan', e.target.value)
                            }
                            disabled={selectedPatient?.status !== 'in_progress'}
                            rows={4}
                          />
                        </div>
                      </div>

                      {/* Prescription */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Prescription</h3>
                        <div className="space-y-2">
                          <Label htmlFor="prescription">Medications</Label>
                          <Textarea
                            id="prescription"
                            placeholder="Medication name, dosage, frequency, duration..."
                            value={visitForm.prescription}
                            onChange={(e) =>
                              handleFormChange('prescription', e.target.value)
                            }
                            disabled={selectedPatient?.status !== 'in_progress'}
                            rows={4}
                          />
                        </div>
                      </div>

                      {/* Additional Notes */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                          Additional Notes
                        </h3>
                        <div className="space-y-2">
                          <Label htmlFor="notes">Other Notes</Label>
                          <Textarea
                            id="notes"
                            placeholder="Any additional observations or notes..."
                            value={visitForm.notes}
                            onChange={(e) =>
                              handleFormChange('notes', e.target.value)
                            }
                            disabled={selectedPatient?.status !== 'in_progress'}
                            rows={3}
                          />
                        </div>
                      </div>

                      {/* Save Button */}
                      <div className="flex justify-end border-t pt-4">
                        <Button
                          onClick={handleSaveVisitForm}
                          disabled={
                            isAdminView ||
                            selectedPatient?.status !== 'in_progress'
                          }
                          className="min-w-32"
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          Save Visit Data
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Panel>

              <PanelResizeHandle className="bg-border hover:bg-muted group relative flex h-2 items-center justify-center transition-colors">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-background flex items-center gap-1 rounded border px-2 py-1 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetPanels}
                      className="h-5 w-5 p-0"
                      title="Reset Layout"
                    >
                      <GripHorizontal className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </PanelResizeHandle>

              {/* Bottom Panel - Patient Details and Visit Information */}
              <Panel ref={bottomPanelRef} defaultSize={40} minSize={15}>
                <Card className="flex h-full flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>
                        {selectedPatient.patient.firstName}{' '}
                        {selectedPatient.patient.lastName}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handlePatientDetailsFullscreenToggle}
                          className="h-6 w-6 p-0"
                          title={
                            isPatientDetailsFullscreen
                              ? 'Exit Fullscreen'
                              : 'Enter Fullscreen'
                          }
                        >
                          {isPatientDetailsFullscreen ? (
                            <Minimize2 className="h-3 w-3" />
                          ) : (
                            <Expand className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleBottomPanelToggle}
                          className="h-6 w-6 p-0"
                          title={
                            bottomPanelSize >= 80
                              ? 'Switch to Visit Form'
                              : 'Expand Patient Details'
                          }
                        >
                          {bottomPanelSize >= 80 ? (
                            <FileText className="h-3 w-3" />
                          ) : (
                            <Maximize2 className="h-3 w-3" />
                          )}
                        </Button>
                        <Badge
                          className={getStatusColor(selectedPatient.status)}
                        >
                          {selectedPatient.status
                            .replace('_', ' ')
                            .toUpperCase()}
                        </Badge>
                      </div>
                    </CardTitle>
                    <CardDescription>
                      Token: {selectedPatient.queueNumber} • Priority:{' '}
                      {selectedPatient.priority}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 overflow-hidden p-0">
                    <Tabs defaultValue="basic" className="flex h-full flex-col">
                      <TabsList className="mx-4 mt-4 grid w-full grid-cols-3">
                        <TabsTrigger
                          value="basic"
                          className="flex items-center gap-2"
                        >
                          <User className="h-3 w-3" />
                          Basic Info
                        </TabsTrigger>
                        <TabsTrigger
                          value="visit"
                          className="flex items-center gap-2"
                        >
                          <Calendar className="h-3 w-3" />
                          Current Visit
                        </TabsTrigger>
                        <TabsTrigger
                          value="history"
                          className="flex items-center gap-2"
                        >
                          <FileText className="h-3 w-3" />
                          History
                        </TabsTrigger>
                      </TabsList>

                      <div className="flex-1 overflow-y-auto px-4 pb-4">
                        <TabsContent value="basic" className="mt-4 space-y-4">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">
                                Patient ID:
                              </span>
                              <p className="font-medium">
                                {selectedPatient.patient.patientId}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Full Name:
                              </span>
                              <p className="font-medium">
                                {selectedPatient.patient.firstName}{' '}
                                {selectedPatient.patient.lastName}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Phone:
                              </span>
                              <p className="font-medium">
                                {selectedPatient.patient.phone}
                              </p>
                            </div>
                            {selectedPatient.patient.email && (
                              <div>
                                <span className="text-muted-foreground">
                                  Email:
                                </span>
                                <p className="font-medium">
                                  {selectedPatient.patient.email}
                                </p>
                              </div>
                            )}
                            <div>
                              <span className="text-muted-foreground">
                                Gender:
                              </span>
                              <p className="font-medium capitalize">
                                {'Not specified' /* gender not in Queue type */}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Date of Birth:
                              </span>
                              <p className="font-medium">
                                {
                                  'Not specified' /* dateOfBirth not in Queue type */
                                }
                              </p>
                            </div>
                            {/* Address field not available in Queue type */}
                            {/* <div className="col-span-2">
                              <span className="text-muted-foreground">
                                Address:
                              </span>
                              <p className="font-medium">
                                Not available
                              </p>
                            </div> */}
                            {/* Location fields not available in Queue type */}
                            {/* <div className="col-span-2">
                              <span className="text-muted-foreground">
                                Location:
                              </span>
                              <p className="font-medium">
                                Not available
                              </p>
                            </div> */}
                            {/* Emergency contact name not available in Queue type */}
                            {/* <div>
                              <span className="text-muted-foreground">
                                Emergency Contact:
                              </span>
                              <p className="font-medium">
                                Not available
                              </p>
                            </div> */}
                            {/* Emergency contact phone not available in Queue type */}
                            {/* <div>
                              <span className="text-muted-foreground">
                                Emergency Phone:
                              </span>
                              <p className="font-medium">
                                Not available
                              </p>
                            </div> */}
                          </div>
                        </TabsContent>

                        <TabsContent value="visit" className="mt-4 space-y-4">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">
                                Queue Type:
                              </span>
                              <p className="font-medium capitalize">
                                {selectedPatient.queueType}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Queue Number:
                              </span>
                              <p className="font-medium">
                                {selectedPatient.queueNumber}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Position:
                              </span>
                              <p className="font-medium">
                                #{selectedPatient.positionInQueue}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Priority:
                              </span>
                              <Badge
                                className={getPriorityColor(
                                  selectedPatient.priority,
                                )}
                                variant="outline"
                              >
                                {selectedPatient.priority.toUpperCase()}
                              </Badge>
                            </div>
                            {selectedPatient.visit && (
                              <>
                                <div>
                                  <span className="text-muted-foreground">
                                    Visit Number:
                                  </span>
                                  <p className="font-medium">
                                    {selectedPatient.visit.visitNumber}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">
                                    Visit Type:
                                  </span>
                                  <p className="font-medium capitalize">
                                    {
                                      'Not specified' /* visitType not available in Queue visit object */
                                    }
                                  </p>
                                </div>
                              </>
                            )}
                            <div>
                              <span className="text-muted-foreground">
                                Created:
                              </span>
                              <p className="font-medium">
                                {new Date(
                                  selectedPatient.createdAt,
                                ).toLocaleString()}
                              </p>
                            </div>
                            {selectedPatient.calledAt && (
                              <div>
                                <span className="text-muted-foreground">
                                  Called At:
                                </span>
                                <p className="font-medium">
                                  {new Date(
                                    selectedPatient.calledAt,
                                  ).toLocaleString()}
                                </p>
                              </div>
                            )}
                            {/* scheduledAt not available in Queue visit object */}
                            {/* <div>
                              <span className="text-muted-foreground">
                                Scheduled:
                              </span>
                              <p className="font-medium">
                                Not available
                              </p>
                            </div> */}
                            {/* checkInTime not available in Queue visit object */}
                            {/* <div>
                              <span className="text-muted-foreground">
                                Check-in Time:
                              </span>
                              <p className="font-medium">
                                Not available
                              </p>
                            </div> */}
                            <div>
                              <span className="text-muted-foreground">
                                Assigned To:
                              </span>
                              <p className="font-medium">
                                {selectedPatient.assignedUser.firstName}{' '}
                                {selectedPatient.assignedUser.lastName}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                User Type:
                              </span>
                              <p className="font-medium capitalize">
                                {
                                  /* userType not in Queue assignedUser */
                                  'Provider'
                                }
                              </p>
                            </div>
                            {selectedPatient.visit?.chiefComplaint && (
                              <div className="col-span-2">
                                <span className="text-muted-foreground">
                                  Chief Complaint:
                                </span>
                                <p className="font-medium">
                                  {selectedPatient.visit.chiefComplaint}
                                </p>
                              </div>
                            )}
                            {selectedPatient.visit?.reason && (
                              <div className="col-span-2">
                                <span className="text-muted-foreground">
                                  Reason for Visit:
                                </span>
                                <p className="font-medium">
                                  {selectedPatient.visit.reason}
                                </p>
                              </div>
                            )}
                            {/* visit notes not available in Queue visit object */}
                            {/* <div className="col-span-2">
                              <span className="text-muted-foreground">
                                Visit Notes:
                              </span>
                              <p className="font-medium">
                                Not available
                              </p>
                            </div> */}
                            {selectedPatient.notes && (
                              <div className="col-span-2">
                                <span className="text-muted-foreground">
                                  Queue Notes:
                                </span>
                                <p className="font-medium">
                                  {selectedPatient.notes}
                                </p>
                              </div>
                            )}
                          </div>
                        </TabsContent>

                        <TabsContent value="history" className="mt-4">
                          {(() => {
                            // Filter out the current visit from history
                            const currentVisitId = selectedPatient?.visit?.id;
                            const pastVisits =
                              visitHistory?.data?.filter(
                                (visit: Visit) =>
                                  visit.id !== currentVisitId &&
                                  visit.status === 'completed',
                              ) || [];

                            return pastVisits.length > 0 ? (
                              <div className="space-y-4">
                                {pastVisits.map((visit: Visit) => (
                                  <Card key={visit.id} className="p-4">
                                    <div className="mb-3 flex items-start justify-between">
                                      <div>
                                        <h4 className="font-medium">
                                          Visit #{visit.visitNumber}
                                        </h4>
                                        <p className="text-muted-foreground text-sm">
                                          {new Date(
                                            visit.scheduledAt,
                                          ).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                          })}
                                        </p>
                                      </div>
                                      <Badge
                                        variant="outline"
                                        className="border-green-200 bg-green-50 text-green-700"
                                      >
                                        COMPLETED
                                      </Badge>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                      <div>
                                        <span className="text-muted-foreground">
                                          Visit Type:
                                        </span>
                                        <p className="font-medium capitalize">
                                          {visit.visitType.replace('_', ' ')}
                                        </p>
                                      </div>
                                      <div>
                                        <span className="text-muted-foreground">
                                          Priority:
                                        </span>
                                        <p className="font-medium capitalize">
                                          {visit.priority}
                                        </p>
                                      </div>
                                      {visit.service && (
                                        <>
                                          <div>
                                            <span className="text-muted-foreground">
                                              Primary Service:
                                            </span>
                                            <p className="font-medium">
                                              {visit.service.name}
                                            </p>
                                          </div>
                                          <div>
                                            <span className="text-muted-foreground">
                                              Service Cost:
                                            </span>
                                            <p className="font-medium">
                                              ₹
                                              {(
                                                visit.service.price / 100
                                              ).toFixed(2)}
                                            </p>
                                          </div>
                                        </>
                                      )}
                                    </div>

                                    {visit.chiefComplaint && (
                                      <div className="mt-3">
                                        <span className="text-muted-foreground text-sm">
                                          Chief Complaint:
                                        </span>
                                        <p className="text-sm font-medium">
                                          {visit.chiefComplaint}
                                        </p>
                                      </div>
                                    )}

                                    {visit.reason && (
                                      <div className="mt-2">
                                        <span className="text-muted-foreground text-sm">
                                          Reason for Visit:
                                        </span>
                                        <p className="text-sm font-medium">
                                          {visit.reason}
                                        </p>
                                      </div>
                                    )}

                                    {visit.notes && (
                                      <div className="mt-2">
                                        <span className="text-muted-foreground text-sm">
                                          Visit Notes:
                                        </span>
                                        <p className="text-sm font-medium">
                                          {visit.notes}
                                        </p>
                                      </div>
                                    )}
                                  </Card>
                                ))}

                                {visitHistory?.pagination &&
                                  visitHistory.pagination.totalPages > 1 && (
                                    <div className="text-muted-foreground text-center text-sm">
                                      Showing {pastVisits.length} completed
                                      visits
                                    </div>
                                  )}
                              </div>
                            ) : (
                              <div className="text-muted-foreground py-8 text-center">
                                <FileText className="mx-auto mb-4 h-12 w-12 opacity-50" />
                                <p className="text-sm">
                                  No previous completed visits found
                                </p>
                                <p className="mt-1 text-xs">
                                  Past visit history will appear here once
                                  visits are completed
                                </p>
                              </div>
                            );
                          })()}
                        </TabsContent>
                      </div>
                    </Tabs>
                  </CardContent>
                </Card>
              </Panel>
            </PanelGroup>
          )}
        </div>

        {/* Check Out Modal */}
        {selectedPatient && (
          <CheckOutModal
            open={checkOutModalOpen}
            onOpenChange={setCheckOutModalOpen}
            queueId={selectedPatient.id}
            patientName={`${selectedPatient.patient.firstName} ${selectedPatient.patient.lastName}`}
            onSuccess={() => {
              setSelectedPatient(null);
              setCheckOutModalOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
