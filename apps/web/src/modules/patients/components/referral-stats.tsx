'use client';

import { Users, Award, TrendingUp, UserCheck, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { usePatientReferralStats } from '@/modules/patients/hooks/use-patients';

interface ReferralStatsProps {
  patientId: string;
  className?: string;
}

export function ReferralStats({ patientId, className }: ReferralStatsProps) {
  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = usePatientReferralStats(patientId);

  if (isLoading) {
    return (
      <div className={className}>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
            <Skeleton className="h-32" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <p className="text-muted-foreground mb-4 text-sm">
              {error instanceof Error
                ? error.message
                : 'Failed to load referral statistics'}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stats?.data) {
    return null;
  }

  const { data } = stats;

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Referral Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-muted-foreground text-sm">
                    Total Referrals
                  </p>
                  <p className="text-2xl font-bold">{data.totalReferrals}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-muted-foreground text-sm">Points Earned</p>
                  <p className="text-2xl font-bold text-green-600">
                    {data.referralPoints}
                  </p>
                </div>
                <Award className="h-8 w-8 text-green-500" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-muted-foreground text-sm">
                    Points per Referral
                  </p>
                  <p className="text-2xl font-bold">{data.pointsPerReferral}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-500" />
              </CardContent>
            </Card>
          </div>

          {/* Referred By Section */}
          {data.referredBy && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 font-semibold">
                <UserCheck className="h-4 w-4" />
                This Patient Was Referred By
              </h4>
              <Card className="bg-muted/50">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                      <Users className="text-primary h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        Referral ID: {data.referredBy.id}
                      </p>
                      <p className="text-muted-foreground flex items-center gap-1 text-xs">
                        <Calendar className="h-3 w-3" />
                        {new Date(
                          data.referredBy.createdAt,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">
                    +{data.referredBy.pointsAwarded} pts
                  </Badge>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Referral History */}
          {data.referralHistory.length > 0 && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 font-semibold">
                <Users className="h-4 w-4" />
                Referral History ({data.referralHistory.length})
              </h4>
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {data.referralHistory.map((referral) => (
                  <Card
                    key={referral.id}
                    className="border-l-4 border-l-green-500"
                  >
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                          <UserCheck className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            Patient: {referral.referredPatientId}
                          </p>
                          <p className="text-muted-foreground flex items-center gap-1 text-xs">
                            <Calendar className="h-3 w-3" />
                            {new Date(referral.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="border-green-200 text-green-600"
                      >
                        +{referral.pointsAwarded} pts
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* No Referrals State */}
          {data.totalReferrals === 0 && !data.referredBy && (
            <div className="py-8 text-center">
              <Users className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <h4 className="mb-2 text-lg font-semibold">
                No Referral Activity
              </h4>
              <p className="text-muted-foreground text-sm">
                This patient hasn&apos;t made any referrals yet and wasn&apos;t
                referred by anyone.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
