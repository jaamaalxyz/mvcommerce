import { cn } from '@/lib/utils';

const Input = ({ className, type = 'text', error, ...props }) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-black placeholder:text-gray-500 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 disabled:cursor-not-allowed disabled:opacity-50',
        error && 'border-red-500',
        className
      )}
      {...props}
    />
  );
};

export default Input;
