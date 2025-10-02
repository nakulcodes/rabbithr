'use client';

import React, { useState } from 'react';
import {
  Clock,
  User,
  CheckCircle,
  Activity,
  ArrowRight,
  MapPin,
  Timer,
  Calendar,
  AlertCircle,
  Eye,
  Stethoscope,
  CreditCard,
  Pill,
  Building2,
  Microscope,
  Siren,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Queue {
  id: string;
  queueNumber: string;
  status: 'waiting' | 'called' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'normal' | 'high' | 'urgent' | 'emergency';
  queueType:
    | 'registration'
    | 'optometrist'
    | 'doctor'
    | 'billing'
    | 'pharmacy'
    | 'investigation'
    | 'emergency';
  calledAt?: string;
  patientId: string;
  patient: {
    id: string;
    patientId: string;
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
  };
  visitId?: string;
  assignedUserId: string;
  assignedUser: {
    id: string;
    firstName: string;
    lastName: string;
    userType: string;
  };
  positionInQueue: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface PatientJourneyStatus {
  currentQueue?: Queue;
  journeyStage: number;
  totalStages: number;
  nextQueue?:
    | 'registration'
    | 'optometrist'
    | 'doctor'
    | 'billing'
    | 'pharmacy';
  isComplete: boolean;
}

interface Visit {
  id: string;
  visitNumber: string;
  status: string;
  priority: string;
  chiefComplaint: string;
  reason?: string;
  notes?: string;
  patient?: {
    firstName: string;
    lastName: string;
    patientId: string;
    phone: string;
  };
  service?: {
    name: string;
    code: string;
    price?: number;
    duration?: number;
  };
  createdAt: string;
}

interface UnifiedPatientJourneyProps {
  journey?: Queue[];
  currentStatus?: PatientJourneyStatus;
  visit?: Visit;
  onSendToQueue?: (queueType: string) => void;
  showServiceDetails?: boolean;
  showProgressBar?: boolean;
  showTimeline?: boolean;
  className?: string;
}

const QUEUE_TYPES = {
  registration: {
    label: 'Registration',
    icon: Building2,
    color: 'bg-blue-500 text-white',
    lightColor: 'bg-blue-100 text-blue-800',
    description: 'Initial patient registration and check-in',
  },
  optometrist: {
    label: 'Optometrist',
    icon: Eye,
    color: 'bg-green-500 text-white',
    lightColor: 'bg-green-100 text-green-800',
    description: 'Eye examination and vision assessment',
  },
  doctor: {
    label: 'Doctor',
    icon: Stethoscope,
    color: 'bg-purple-500 text-white',
    lightColor: 'bg-purple-100 text-purple-800',
    description: 'Medical consultation and diagnosis',
  },
  billing: {
    label: 'Billing',
    icon: CreditCard,
    color: 'bg-orange-500 text-white',
    lightColor: 'bg-orange-100 text-orange-800',
    description: 'Payment processing and insurance',
  },
  pharmacy: {
    label: 'Pharmacy',
    icon: Pill,
    color: 'bg-red-500 text-white',
    lightColor: 'bg-red-100 text-red-800',
    description: 'Medication dispensing',
  },
  investigation: {
    label: 'Investigation',
    icon: Microscope,
    color: 'bg-indigo-500 text-white',
    lightColor: 'bg-indigo-100 text-indigo-800',
    description: 'Lab tests and investigations',
  },
  emergency: {
    label: 'Emergency',
    icon: Siren,
    color: 'bg-red-600 text-white',
    lightColor: 'bg-red-100 text-red-800',
    description: 'Emergency care',
  },
};

const QUEUE_STATUS = {
  waiting: {
    label: 'Waiting',
    color: 'bg-yellow-500',
    lightColor: 'bg-yellow-100 text-yellow-800',
    icon: Clock,
  },
  called: {
    label: 'Called',
    color: 'bg-blue-500',
    lightColor: 'bg-blue-100 text-blue-800',
    icon: AlertCircle,
  },
  in_progress: {
    label: 'In Progress',
    color: 'bg-green-500',
    lightColor: 'bg-green-100 text-green-800',
    icon: Timer,
  },
  completed: {
    label: 'Completed',
    color: 'bg-gray-500',
    lightColor: 'bg-gray-100 text-gray-800',
    icon: CheckCircle,
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-red-500',
    lightColor: 'bg-red-100 text-red-800',
    icon: AlertCircle,
  },
};

const getPriorityColor = (priority: string) => {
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

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const _formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString();
};

const formatPrice = (priceInCents: number) => {
  return `₹${(priceInCents / 100).toFixed(2)}`;
};

export function UnifiedPatientJourney({
  journey = [],
  currentStatus,
  visit,
  onSendToQueue,
  showServiceDetails = true,
  showProgressBar = true,
  showTimeline = true,
  className,
}: UnifiedPatientJourneyProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const patient =
    journey.length > 0
      ? journey[0].patient
      : currentStatus?.currentQueue?.patient || visit?.patient;

  const progressPercentage = currentStatus
    ? (currentStatus.journeyStage / currentStatus.totalStages) * 100
    : 0;

  const currentQueues = journey || [];
  const completedQueues = currentQueues.filter((q) => q.status === 'completed');
  const activeQueue = currentQueues.find((q) =>
    ['waiting', 'called', 'in_progress'].includes(q.status),
  );

  // Determine which queues have been visited
  const queueProgress = Object.keys(QUEUE_TYPES).reduce(
    (acc, queueType) => {
      const queue = currentQueues.find((q) => q.queueType === queueType);
      acc[queueType] = {
        visited: !!queue,
        status: queue?.status || 'not_started',
        queue,
      };
      return acc;
    },
    {} as Record<string, { visited: boolean; status: string; queue?: Queue }>,
  );

  return (
    <div className={cn('space-y-6', className)}>
      {/* Patient Info Header */}
      {patient && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">
                  {patient.firstName} {patient.lastName}
                </CardTitle>
                <CardDescription>
                  Patient ID: {patient.patientId} • Phone: {patient.phone}
                </CardDescription>
              </div>
              {visit && (
                <Badge variant="outline" className="text-sm">
                  Visit #{visit.visitNumber}
                </Badge>
              )}
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Progress Overview */}
      {showProgressBar && currentStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="h-5 w-5" />
              <span>Journey Progress</span>
            </CardTitle>
            <CardDescription>
              Overall progress through the healthcare journey
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-muted-foreground flex items-center justify-between text-sm">
              <span>
                Stage {currentStatus.journeyStage} of{' '}
                {currentStatus.totalStages}
              </span>
              <span>{Math.round(progressPercentage)}% Complete</span>
            </div>
            <Progress value={progressPercentage} className="h-3" />

            <div className="grid gap-4 md:grid-cols-3">
              {currentStatus.currentQueue && (
                <div className="space-y-2">
                  <h4 className="flex items-center space-x-2 font-medium">
                    <Timer className="h-4 w-4" />
                    <span>Current Stage</span>
                  </h4>
                  <div className="flex items-center space-x-2">
                    {React.createElement(
                      QUEUE_TYPES[currentStatus.currentQueue.queueType].icon,
                      { className: 'h-4 w-4' },
                    )}
                    <span>
                      {QUEUE_TYPES[currentStatus.currentQueue.queueType].label}
                    </span>
                  </div>
                  <Badge
                    className={
                      QUEUE_STATUS[
                        currentStatus.currentQueue
                          .status as keyof typeof QUEUE_STATUS
                      ]?.lightColor
                    }
                  >
                    {
                      QUEUE_STATUS[
                        currentStatus.currentQueue
                          .status as keyof typeof QUEUE_STATUS
                      ]?.label
                    }
                  </Badge>
                </div>
              )}

              {currentStatus.nextQueue && (
                <div className="space-y-2">
                  <h4 className="flex items-center space-x-2 font-medium">
                    <ArrowRight className="h-4 w-4" />
                    <span>Next Stage</span>
                  </h4>
                  <div className="flex items-center space-x-2">
                    {React.createElement(
                      QUEUE_TYPES[currentStatus.nextQueue].icon,
                      { className: 'h-4 w-4' },
                    )}
                    <span>{QUEUE_TYPES[currentStatus.nextQueue].label}</span>
                  </div>
                  {onSendToQueue && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onSendToQueue(currentStatus.nextQueue!)}
                    >
                      Send to {QUEUE_TYPES[currentStatus.nextQueue].label}
                    </Button>
                  )}
                </div>
              )}

              {currentStatus.isComplete && (
                <div className="space-y-2">
                  <h4 className="flex items-center space-x-2 font-medium">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Journey Status</span>
                  </h4>
                  <p className="text-sm font-medium text-green-600">
                    Journey Completed
                  </p>
                  <p className="text-muted-foreground text-xs">
                    All required stages finished
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Journey Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              {showServiceDetails && visit && (
                <TabsTrigger value="service">Service</TabsTrigger>
              )}
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              {showTimeline && (
                <div className="space-y-4">
                  <h3 className="font-medium">Queue Progress</h3>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                    {Object.entries(QUEUE_TYPES)
                      .slice(0, 5)
                      .map(([queueType, config], index) => {
                        const progress = queueProgress[queueType];
                        const Icon = config.icon;
                        const isCompleted = progress?.status === 'completed';
                        const isActive =
                          progress?.visited &&
                          ['waiting', 'called', 'in_progress'].includes(
                            progress.status,
                          );

                        return (
                          <div key={queueType} className="text-center">
                            <div className="relative">
                              <div
                                className={cn(
                                  'mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full transition-colors',
                                  isCompleted && 'bg-green-500 text-white',
                                  isActive &&
                                    'animate-pulse bg-blue-500 text-white',
                                  !progress?.visited &&
                                    'bg-gray-200 text-gray-500',
                                )}
                              >
                                <Icon className="h-6 w-6" />
                              </div>
                              {progress?.visited &&
                                progress.status in QUEUE_STATUS && (
                                  <div className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-gray-200 bg-white">
                                    {React.createElement(
                                      QUEUE_STATUS[
                                        progress.status as keyof typeof QUEUE_STATUS
                                      ].icon,
                                      { className: 'h-3 w-3' },
                                    )}
                                  </div>
                                )}
                              {index < 4 && (
                                <div
                                  className={cn(
                                    'absolute top-8 left-full hidden h-0.5 w-full -translate-y-1/2 md:block',
                                    isCompleted
                                      ? 'bg-green-500'
                                      : 'bg-gray-300',
                                  )}
                                />
                              )}
                            </div>
                            <h4 className="text-sm font-medium">
                              {config.label}
                            </h4>
                            <p className="text-muted-foreground mt-1 text-xs">
                              {progress?.visited &&
                              progress.status in QUEUE_STATUS
                                ? QUEUE_STATUS[
                                    progress.status as keyof typeof QUEUE_STATUS
                                  ].label
                                : 'Not Started'}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Current Active Queue Card */}
              {activeQueue && (
                <div className="rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4">
                  <h3 className="mb-3 flex items-center space-x-2 font-semibold">
                    <Activity className="h-5 w-5" />
                    <span>Currently Active</span>
                  </h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="font-medium">Department:</span>{' '}
                        {QUEUE_TYPES[activeQueue.queueType].label}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Queue Number:</span>{' '}
                        {activeQueue.queueNumber}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Position:</span> #
                        {activeQueue.positionInQueue}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="font-medium">Status:</span>{' '}
                        <Badge
                          variant="outline"
                          className={
                            QUEUE_STATUS[
                              activeQueue.status as keyof typeof QUEUE_STATUS
                            ]?.lightColor
                          }
                        >
                          {
                            QUEUE_STATUS[
                              activeQueue.status as keyof typeof QUEUE_STATUS
                            ]?.label
                          }
                        </Badge>
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Priority:</span>{' '}
                        <Badge
                          variant="outline"
                          className={getPriorityColor(activeQueue.priority)}
                        >
                          {activeQueue.priority.toUpperCase()}
                        </Badge>
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Assigned to:</span>{' '}
                        {activeQueue.assignedUser.firstName}{' '}
                        {activeQueue.assignedUser.lastName}
                      </p>
                    </div>
                  </div>
                  {activeQueue.notes && (
                    <div className="mt-3 rounded bg-white p-2">
                      <p className="text-sm">
                        <strong>Notes:</strong> {activeQueue.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Summary Stats */}
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">{journey.length}</div>
                    <p className="text-muted-foreground text-xs">
                      Total Queues
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-green-600">
                      {completedQueues.length}
                    </div>
                    <p className="text-muted-foreground text-xs">Completed</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-blue-600">
                      {activeQueue ? 1 : 0}
                    </div>
                    <p className="text-muted-foreground text-xs">In Progress</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-yellow-600">
                      {journey.filter((q) => q.status === 'waiting').length}
                    </div>
                    <p className="text-muted-foreground text-xs">Waiting</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Timeline Tab */}
            <TabsContent value="timeline" className="space-y-4">
              <div className="space-y-4">
                {journey.length === 0 ? (
                  <div className="py-8 text-center">
                    <AlertCircle className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
                    <p className="text-muted-foreground">
                      No queue history available
                    </p>
                  </div>
                ) : (
                  journey
                    .sort(
                      (a, b) =>
                        new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime(),
                    )
                    .map((queue, index) => {
                      const queueConfig = QUEUE_TYPES[queue.queueType];
                      const statusConfig =
                        QUEUE_STATUS[queue.status as keyof typeof QUEUE_STATUS];
                      const Icon = queueConfig.icon;

                      return (
                        <div key={queue.id} className="relative">
                          {index < journey.length - 1 && (
                            <div className="absolute top-12 bottom-0 left-6 w-0.5 bg-gray-200" />
                          )}

                          <div className="flex gap-4">
                            <div
                              className={cn(
                                'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full',
                                queue.status === 'completed'
                                  ? queueConfig.color
                                  : statusConfig.lightColor,
                              )}
                            >
                              <Icon className="h-5 w-5" />
                            </div>

                            <Card className="flex-1">
                              <CardContent className="p-4">
                                <div className="mb-2 flex items-start justify-between">
                                  <div>
                                    <h4 className="text-lg font-medium">
                                      {queueConfig.label}
                                    </h4>
                                    <p className="text-muted-foreground text-sm">
                                      Queue #{queue.queueNumber} • Position #
                                      {queue.positionInQueue}
                                    </p>
                                  </div>
                                  <div className="flex gap-2">
                                    <Badge className={statusConfig.lightColor}>
                                      {statusConfig.label}
                                    </Badge>
                                    <Badge
                                      variant="outline"
                                      className={getPriorityColor(
                                        queue.priority,
                                      )}
                                    >
                                      {queue.priority.toUpperCase()}
                                    </Badge>
                                  </div>
                                </div>

                                <div className="text-muted-foreground grid gap-2 text-sm md:grid-cols-2">
                                  <div className="flex items-center space-x-2">
                                    <Calendar className="h-4 w-4" />
                                    <span>
                                      Created: {formatDateTime(queue.createdAt)}
                                    </span>
                                  </div>
                                  {queue.calledAt && (
                                    <div className="flex items-center space-x-2">
                                      <Clock className="h-4 w-4" />
                                      <span>
                                        Called: {formatTime(queue.calledAt)}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex items-center space-x-2">
                                    <User className="h-4 w-4" />
                                    <span>
                                      Assigned to:{' '}
                                      {queue.assignedUser.firstName}{' '}
                                      {queue.assignedUser.lastName}
                                    </span>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {queue.assignedUser.userType}
                                    </Badge>
                                  </div>
                                </div>

                                {queue.notes && (
                                  <div className="mt-3 rounded bg-gray-50 p-3 text-sm">
                                    <strong>Notes:</strong> {queue.notes}
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </TabsContent>

            {/* Service Tab */}
            {showServiceDetails && visit && (
              <TabsContent value="service" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Visit Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        Visit Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">
                          Visit Number:
                        </span>
                        <span className="font-medium">{visit.visitNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">
                          Status:
                        </span>
                        <Badge variant="outline">{visit.status}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">
                          Priority:
                        </span>
                        <Badge variant="secondary">{visit.priority}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">
                          Created:
                        </span>
                        <span className="text-sm">
                          {formatDateTime(visit.createdAt)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Service Details */}
                  {visit.service && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">
                          Service Details
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">
                            {visit.service.name}
                          </span>
                          <Badge variant="outline">{visit.service.code}</Badge>
                        </div>
                        {visit.service.price && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground text-sm">
                              Price:
                            </span>
                            <span className="font-medium text-green-600">
                              {formatPrice(visit.service.price)}
                            </span>
                          </div>
                        )}
                        {visit.service.duration && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground text-sm">
                              Duration:
                            </span>
                            <span>{visit.service.duration} mins</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Chief Complaint */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Chief Complaint</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border-l-4 border-blue-500 bg-blue-50 p-4">
                      {visit.chiefComplaint}
                    </div>
                  </CardContent>
                </Card>

                {/* Additional Details */}
                <div className="grid gap-4 md:grid-cols-2">
                  {visit.reason && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">
                          Reason for Visit
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">{visit.reason}</p>
                      </CardContent>
                    </Card>
                  )}

                  {visit.notes && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Visit Notes</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">{visit.notes}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
