'use client';

import { useState } from 'react';
import {
  Clock,
  Users,
  CheckCircle,
  XCircle,
  Play,
  Timer,
  Phone,
  User,
  Activity,
  TrendingUp,
  Hourglass,
} from 'lucide-react';
import {
  useMyQueue,
  useMyActiveQueue,
  useMyQueueStats,
  useQueuesByUserType,
  useCompleteQueue,
  useCallNextInQueue,
  type Queue,
  type QueueStats,
} from '@/modules/queues/hooks/use-queue';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { LoadingCard } from '@/components/ui/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/common/hooks/use-toast';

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

const getQueueTypeIcon = (queueType: Queue['queueType']) => {
  switch (queueType) {
    case 'registration':
      return <User className="h-4 w-4" />;
    case 'optometrist':
      return <Activity className="h-4 w-4" />;
    case 'doctor':
      return <Clock className="h-4 w-4" />;
    case 'billing':
      return <Phone className="h-4 w-4" />;
    case 'pharmacy':
      return <CheckCircle className="h-4 w-4" />;
    default:
      return <Activity className="h-4 w-4" />;
  }
};

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function MyQueuePage() {
  const [activeTab, setActiveTab] = useState('active');

  const { data: myQueue = [], isLoading: isMyQueueLoading } = useMyQueue();
  const { data: myActiveQueue = [], isLoading: isActiveQueueLoading } =
    useMyActiveQueue();
  const { data: myStats, isLoading: isStatsLoading } = useMyQueueStats();
  const { data: relevantQueues = [], isLoading: isRelevantQueuesLoading } =
    useQueuesByUserType();

  const completeQueue = useCompleteQueue();
  const callNextInQueue = useCallNextInQueue();

  const _handleCallNext = async (queueType: Queue['queueType']) => {
    try {
      await callNextInQueue.mutateAsync({
        queueType,
        assignedUserId: '', // Will be filled by backend with current user
      });
      toast({
        title: 'Success',
        description: 'Next patient called successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to call next patient',
        variant: 'destructive',
      });
    }
  };

  const handleCompleteService = async (queueId: string) => {
    try {
      await completeQueue.mutateAsync(queueId);
      toast({
        title: 'Success',
        description: 'Service completed successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to complete service',
        variant: 'destructive',
      });
    }
  };

  const StatsCards = ({ stats }: { stats: QueueStats }) => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total</CardTitle>
          <Users className="text-muted-foreground h-4 w-4" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.total}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Waiting</CardTitle>
          <Hourglass className="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">
            {stats.waiting}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">In Progress</CardTitle>
          <Timer className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {stats.inProgress}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
          <CheckCircle className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">
            {stats.completed}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
          <XCircle className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">
            {stats.cancelled}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const QueueList = ({
    queues,
    showActions = false,
  }: {
    queues: Queue[];
    showActions?: boolean;
  }) => (
    <div className="space-y-4">
      {queues.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <Users className="text-muted-foreground mb-4 h-12 w-12" />
            <p className="text-muted-foreground text-center">No queues found</p>
          </CardContent>
        </Card>
      ) : (
        queues.map((queue) => (
          <Card key={queue.id} className="transition-shadow hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  {getQueueTypeIcon(queue.queueType)}
                  <div>
                    <CardTitle className="text-lg">
                      {queue.queueNumber}
                    </CardTitle>
                    <CardDescription>
                      {queue.patient.firstName} {queue.patient.lastName}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant="outline"
                    className={getPriorityColor(queue.priority)}
                  >
                    {queue.priority.toUpperCase()}
                  </Badge>
                  <Badge className={getStatusColor(queue.status)}>
                    {queue.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="text-muted-foreground flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4">
                  <span>Position: #{queue.positionInQueue}</span>
                  <span>Type: {queue.queueType}</span>
                  {queue.calledAt && (
                    <span>Called: {formatTime(queue.calledAt)}</span>
                  )}
                </div>
                <span>Created: {formatTime(queue.createdAt)}</span>
              </div>

              {queue.patient.phone && (
                <div className="flex items-center space-x-2 text-sm">
                  <Phone className="h-4 w-4" />
                  <span>{queue.patient.phone}</span>
                </div>
              )}

              {queue.notes && (
                <p className="text-muted-foreground rounded bg-gray-50 p-2 text-sm">
                  {queue.notes}
                </p>
              )}

              {showActions && queue.status === 'called' && (
                <div className="flex space-x-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => handleCompleteService(queue.id)}
                    disabled={completeQueue.isPending}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Complete Service
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );

  if (
    isMyQueueLoading ||
    isActiveQueueLoading ||
    isStatsLoading ||
    isRelevantQueuesLoading
  ) {
    return <LoadingCard text="Loading your queue..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Queue</h1>
          <p className="text-muted-foreground">
            Manage your assigned patients and queue
          </p>
        </div>
      </div>

      {myStats && <StatsCards stats={myStats} />}

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">
            Active Queue ({myActiveQueue.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All My Queues ({myQueue.length})
          </TabsTrigger>
          <TabsTrigger value="relevant">
            Relevant Queues ({relevantQueues.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Play className="h-5 w-5" />
                <span>Active Queue</span>
              </CardTitle>
              <CardDescription>
                Patients currently assigned to you and waiting for service
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QueueList queues={myActiveQueue} showActions={true} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>All My Queues</span>
              </CardTitle>
              <CardDescription>
                Complete history of patients assigned to you
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QueueList queues={myQueue} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="relevant" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Relevant Queues</span>
              </CardTitle>
              <CardDescription>
                Queues relevant to your role and department
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QueueList queues={relevantQueues} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
