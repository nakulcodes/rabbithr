import { cn } from '@/lib/utils';

import { buttonVariants } from '@/components/ui/button';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-sidebar-border border-t">
      <div className="container flex items-center justify-between p-4 md:px-6">
        <p className="text-muted-foreground text-xs md:text-sm">
          © {currentYear}{' '}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'link' }), 'inline p-0')}
          >
            Saraswati Eye Care Centre Pvt. Ltd.
          </a>
          .
        </p>
        <p className="text-muted-foreground text-xs md:text-sm">
          Designed & Developed by{' '}
          <a
            href="https://aikya.in"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'link' }), 'inline p-0')}
          >
            Aikya
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
