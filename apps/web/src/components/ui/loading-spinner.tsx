import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function LoadingSpinner({
  className,
  size = 'md',
}: LoadingSpinnerProps) {
  return (
    <Loader2
      className={cn('text-primary animate-spin', sizeClasses[size], className)}
    />
  );
}

export function LoadingCard({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 p-8">
      <LoadingSpinner size="lg" />
      <p className="text-muted-foreground text-sm">{text}</p>
    </div>
  );
}

export function PageLoader({
  text = 'Loading...',
  fullScreen = false,
}: {
  text?: string;
  fullScreen?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-center',
        fullScreen ? 'h-screen' : 'h-[calc(100vh-4rem)]',
      )}
    >
      <div className="flex flex-col items-center space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-muted-foreground text-sm">{text}</p>
      </div>
    </div>
  );
}
