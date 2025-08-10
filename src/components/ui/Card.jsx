import { cn } from '@/lib/utils';

const Card = ({ className, ...props }) => (
  <div
    className={cn(
      'rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow text-black',
      className
    )}
    {...props}
  />
);

const CardHeader = ({ className, ...props }) => (
  <div
    className={cn('flex flex-col space-y-1.5 p-6 text-black', className)}
    {...props}
  />
);

const CardTitle = ({ className, ...props }) => (
  <h3
    className={cn(
      'text-2xl font-semibold leading-none tracking-tight text-black',
      className
    )}
    {...props}
  />
);

const CardDescription = ({ className, ...props }) => (
  <p className={cn('text-sm text-gray-600', className)} {...props} />
);

const CardContent = ({ className, ...props }) => (
  <div className={cn('p-6 pt-0 text-black', className)} {...props} />
);

const CardFooter = ({ className, ...props }) => (
  <div
    className={cn('flex items-center p-6 pt-0 text-black', className)}
    {...props}
  />
);

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};
