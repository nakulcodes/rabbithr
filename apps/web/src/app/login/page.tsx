'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Lock,
  Mail,
  Stethoscope,
  Heart,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { PageLoader } from '@/components/ui/loading-spinner';
import { BRAND } from '@/lib/constants';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const {
    login,
    isLoginPending,
    error,
    clearError,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (data: LoginFormData) => {
    clearError();
    try {
      await login(data);
      router.push('/');
    } catch {
      // Error is handled by the hook
    }
  };

  // Show loading while checking authentication
  if (isLoading) {
    return <PageLoader text="Checking authentication..." fullScreen />;
  }

  // Don't render login form if already authenticated (will redirect)
  if (isAuthenticated) {
    return <PageLoader text="Redirecting to dashboard..." fullScreen />;
  }

  return (
    <div className="min-h-screen w-full bg-white dark:bg-black">
      {/* Background pattern */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-20 dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)]" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left side - Branding */}
        <div
          className="hidden items-center justify-center p-12 lg:flex lg:w-1/2"
          style={{ backgroundColor: 'hsl(var(--primary))' }}
        >
          <div
            className="max-w-md space-y-6"
            style={{ color: 'hsl(var(--primary-foreground))' }}
          >
            <div className="space-y-2">
              <div className="mb-8 flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'hsl(var(--primary-foreground) / 0.1)',
                  }}
                >
                  <Eye className="h-7 w-7" />
                </div>
                <h1 className="text-3xl font-bold">{BRAND.shortName}</h1>
              </div>
              <h2 className="text-4xl leading-tight font-bold">{BRAND.name}</h2>
              <p
                className="text-lg"
                style={{ color: 'hsl(var(--primary-foreground) / 0.8)' }}
              >
                {BRAND.tagline}
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4 pt-8">
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'hsl(var(--primary-foreground) / 0.1)',
                  }}
                >
                  <Stethoscope className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold">Eye Care Excellence</h3>
                  <p
                    className="text-sm"
                    style={{ color: 'hsl(var(--primary-foreground) / 0.7)' }}
                  >
                    Comprehensive eye examination and treatment
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'hsl(var(--primary-foreground) / 0.1)',
                  }}
                >
                  <Heart className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold">Patient Records</h3>
                  <p
                    className="text-sm"
                    style={{ color: 'hsl(var(--primary-foreground) / 0.7)' }}
                  >
                    Complete eye health history and prescriptions
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'hsl(var(--primary-foreground) / 0.1)',
                  }}
                >
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold">Advanced Technology</h3>
                  <p
                    className="text-sm"
                    style={{ color: 'hsl(var(--primary-foreground) / 0.7)' }}
                  >
                    State-of-the-art diagnostic and treatment tools
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom pattern */}
            <div className="pt-12">
              <div className="grid grid-cols-8 gap-1">
                {[...Array(32)].map((_, i) => (
                  <div
                    key={i}
                    className="h-1 w-full rounded-full bg-white/10 dark:bg-black/10"
                    style={{
                      opacity: Math.random() * 0.5 + 0.1,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Login form */}
        <div className="flex w-full items-center justify-center p-4 lg:w-1/2">
          <Card className="w-full max-w-md border-gray-200 shadow-xl dark:border-gray-800">
            <CardHeader className="space-y-1 pb-6">
              <div className="mb-6 flex items-center justify-center lg:hidden">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full"
                    style={{ backgroundColor: 'hsl(var(--primary))' }}
                  >
                    <Eye
                      className="h-6 w-6"
                      style={{ color: 'hsl(var(--primary-foreground))' }}
                    />
                  </div>
                  <h1 className="text-2xl font-bold">{BRAND.shortName}</h1>
                </div>
              </div>

              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-semibold tracking-tight">
                  Welcome back
                </h2>
                <p className="text-muted-foreground text-sm">
                  Enter your credentials to access the dashboard
                </p>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="you@example.com"
                            disabled={isLoginPending}
                            className="h-11"
                            autoComplete="email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...field}
                              type={showPassword ? 'text' : 'password'}
                              placeholder="Enter your password"
                              disabled={isLoginPending}
                              className="h-11 pr-10"
                              autoComplete="current-password"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent"
                              onClick={() => setShowPassword(!showPassword)}
                              disabled={isLoginPending}
                            >
                              {showPassword ? (
                                <EyeOff className="text-muted-foreground h-4 w-4" />
                              ) : (
                                <Eye className="text-muted-foreground h-4 w-4" />
                              )}
                              <span className="sr-only">
                                {showPassword
                                  ? 'Hide password'
                                  : 'Show password'}
                              </span>
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="px-0 text-sm"
                      disabled={isLoginPending}
                    >
                      Forgot password?
                    </Button>
                  </div>

                  {error && (
                    <Alert
                      variant="destructive"
                      className="animate-in slide-in-from-top-1"
                    >
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    className="h-11 w-full font-medium"
                    style={{
                      backgroundColor: 'hsl(var(--primary))',
                      color: 'hsl(var(--primary-foreground))',
                    }}
                    disabled={isLoginPending}
                  >
                    {isLoginPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </Button>
                </form>
              </Form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-card text-muted-foreground px-2">OR</span>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full"
                  disabled={isLoginPending}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Continue with Email Link
                </Button>

                <div className="pt-2 text-center">
                  <p className="text-muted-foreground text-xs">
                    Don&apos;t have an account?{' '}
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto px-0 text-xs font-semibold"
                    >
                      Contact Administrator
                    </Button>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
