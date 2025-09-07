'use client';

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'white' | 'gray';
  className?: string;
  fullScreen?: boolean;
  text?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6', 
  lg: 'w-8 h-8',
  xl: 'w-12 h-12'
};

const colorClasses = {
  primary: 'text-emerald-600',
  secondary: 'text-blue-600',
  white: 'text-white',
  gray: 'text-gray-600'
};

export default function LoadingSpinner({
  size = 'md',
  color = 'primary',
  className = '',
  fullScreen = false,
  text = 'Loading...'
}: LoadingSpinnerProps) {
  const spinnerElement = (
    <div className="flex flex-col items-center gap-3">
      {/* Animated Spinner */}
      <div 
        className={cn(
          'animate-spin rounded-full border-2 border-transparent',
          sizeClasses[size],
          colorClasses[color],
          className
        )}
        style={{
          borderTopColor: 'currentColor',
          borderRightColor: 'currentColor',
        }}
        role="status"
        aria-label={text}
      />
      
      {/* Loading text */}
      {text && (
        <span className={cn(
          'text-sm font-medium',
          colorClasses[color]
        )}>
          {text}
        </span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        {spinnerElement}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      {spinnerElement}
    </div>
  );
}

// Alternative CSS-only spinner (more performant)
export function SimpleSpinner({ 
  className = '',
  size = 'md' 
}: { 
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <div 
      className={cn(
        'animate-spin rounded-full border-2 border-gray-300 border-t-emerald-600',
        sizeClasses[size],
        className
      )}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}

// Skeleton loader for news cards
export function NewsSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
      <div className="h-48 bg-gray-300"></div>
      <div className="p-4">
        <div className="h-4 bg-gray-300 rounded mb-2"></div>
        <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-300 rounded w-1/2"></div>
      </div>
    </div>
  );
}