'use client';

import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bug,
  Copy,
  ExternalLink,
  Github,
  Home,
  Mail,
  RefreshCw,
  RotateCcw
} from 'lucide-react';
import React, { Component, ErrorInfo, ReactNode, Suspense } from 'react';

// Enhanced error types for better categorization
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum ErrorCategory {
  NETWORK = 'network',
  PARSING = 'parsing',
  RENDERING = 'rendering',
  AUTHENTICATION = 'authentication',
  PERMISSION = 'permission',
  UNKNOWN = 'unknown'
}

interface EnhancedError extends Error {
  severity?: ErrorSeverity;
  category?: ErrorCategory;
  context?: Record<string, any>;
  timestamp?: Date;
  userId?: string;
  sessionId?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: EnhancedError | null;
  errorInfo: ErrorInfo | null;
  errorId: string | null;
  retryCount: number;
  isReporting: boolean;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: React.ComponentType<ErrorFallbackProps>;
  onError?: (error: EnhancedError, errorInfo: ErrorInfo) => void;
  enableReporting?: boolean;
  maxRetries?: number;
  resetOnPropsChange?: boolean;
  level?: 'page' | 'section' | 'component';
  name?: string;
  className?: string;
}

interface ErrorFallbackProps {
  error: EnhancedError | null;
  errorInfo: ErrorInfo | null;
  reset: () => void;
  retry: () => void;
  retryCount: number;
  reportError: () => Promise<void>;
  isReporting: boolean;
  level: 'page' | 'section' | 'component';
}

/**
 * Enterprise-grade Error Boundary with advanced error handling,
 * automatic retry mechanisms, error reporting, and user-friendly fallbacks
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryTimeoutId: NodeJS.Timeout | null = null;
  private errorReportingService: ErrorReportingService;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
      retryCount: 0,
      isReporting: false,
    };

    this.errorReportingService = new ErrorReportingService();
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    const enhancedError: EnhancedError = {
      ...error,
      severity: ErrorBoundary.categorizeErrorSeverity(error),
      category: ErrorBoundary.categorizeError(error),
      timestamp: new Date(),
      userId: 'harshx7x', // In production, get from auth context
      sessionId: ErrorBoundary.generateSessionId(),
    };

    return {
      hasError: true,
      error: enhancedError,
      errorId: ErrorBoundary.generateErrorId(),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const enhancedError: EnhancedError = {
      ...this.state.error!,
      context: {
        componentStack: errorInfo.componentStack,
        errorBoundary: this.props.name || 'Unknown',
        level: this.props.level || 'component',
        url: typeof window !== 'undefined' ? window.location.href : 'SSR',
        userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'Server',
        timestamp: new Date().toISOString(),
      },
    };

    this.setState({ 
      error: enhancedError, 
      errorInfo 
    });

    // Enhanced logging for development
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 Error Boundary Caught Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Enhanced Context:', enhancedError.context);
      console.groupEnd();
    }

    // Call custom error handler
    this.props.onError?.(enhancedError, errorInfo);

    // Auto-report critical errors in production
    if (
      process.env.NODE_ENV === 'production' && 
      this.props.enableReporting !== false &&
      enhancedError.severity === ErrorSeverity.CRITICAL
    ) {
      this.reportError();
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    const { resetOnPropsChange, children } = this.props;
    const { hasError } = this.state;

    // Reset error boundary when props change (useful for route changes)
    if (hasError && resetOnPropsChange && prevProps.children !== children) {
      this.resetError();
    }
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  // Error categorization methods
  private static categorizeError(error: Error): ErrorCategory {
    const message = error.message.toLowerCase();
    
    if (message.includes('network') || message.includes('fetch')) {
      return ErrorCategory.NETWORK;
    }
    if (message.includes('json') || message.includes('parse')) {
      return ErrorCategory.PARSING;
    }
    if (message.includes('render') || message.includes('component')) {
      return ErrorCategory.RENDERING;
    }
    if (message.includes('auth') || message.includes('unauthorized')) {
      return ErrorCategory.AUTHENTICATION;
    }
    if (message.includes('permission') || message.includes('forbidden')) {
      return ErrorCategory.PERMISSION;
    }
    
    return ErrorCategory.UNKNOWN;
  }

  private static categorizeErrorSeverity(error: Error): ErrorSeverity {
    const message = error.message.toLowerCase();
    
    if (message.includes('critical') || message.includes('fatal')) {
      return ErrorSeverity.CRITICAL;
    }
    if (message.includes('network') || message.includes('timeout')) {
      return ErrorSeverity.HIGH;
    }
    if (message.includes('warning') || message.includes('deprecated')) {
      return ErrorSeverity.LOW;
    }
    
    return ErrorSeverity.MEDIUM;
  }

  private static generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private static generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Error handling methods
  private resetError = (): void => {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }

    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
      retryCount: 0,
      isReporting: false,
    });
  };

  private retryOperation = (): void => {
    const { maxRetries = 3 } = this.props;
    const { retryCount } = this.state;

    if (retryCount >= maxRetries) {
      console.warn(`Max retry attempts (${maxRetries}) reached`);
      return;
    }

    this.setState({ retryCount: retryCount + 1 });

    // Exponential backoff for retries
    const retryDelay = Math.pow(2, retryCount) * 1000;
    
    this.retryTimeoutId = setTimeout(() => {
      this.resetError();
    }, retryDelay);
  };

  private reportError = async (): Promise<void> => {
    const { error, errorInfo } = this.state;
    
    if (!error || this.state.isReporting) return;

    this.setState({ isReporting: true });

    try {
      await this.errorReportingService.reportError(error, errorInfo);
      console.log('✅ Error reported successfully');
    } catch (reportingError) {
      console.error('❌ Failed to report error:', reportingError);
    } finally {
      this.setState({ isReporting: false });
    }
  };

  private copyErrorDetails = async (): Promise<void> => {
    const { error, errorId } = this.state;
    
    if (!error) return;

    const errorDetails = {
      errorId,
      message: error.message,
      stack: error.stack,
      timestamp: error.timestamp?.toISOString(),
      category: error.category,
      severity: error.severity,
      context: error.context,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2));
      // You could show a toast notification here
      console.log('📋 Error details copied to clipboard');
    } catch (err) {
      console.error('Failed to copy error details:', err);
    }
  };

  render() {
    const { hasError, error, errorInfo, retryCount, isReporting } = this.state;
    const { fallback: CustomFallback, level = 'component', className } = this.props;

    if (hasError) {
      // Use custom fallback if provided
      if (CustomFallback) {
        return (
          <CustomFallback
            error={error}
            errorInfo={errorInfo}
            reset={this.resetError}
            retry={this.retryOperation}
            retryCount={retryCount}
            reportError={this.reportError}
            isReporting={isReporting}
            level={level}
          />
        );
      }

      // Default fallback UI
      return (
        <ErrorFallbackUI
          error={error}
          errorInfo={errorInfo}
          reset={this.resetError}
          retry={this.retryOperation}
          retryCount={retryCount}
          reportError={this.reportError}
          isReporting={isReporting}
          level={level}
          copyErrorDetails={this.copyErrorDetails}
          className={className}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Enhanced Error Fallback UI Component
 */
interface ErrorFallbackUIProps extends ErrorFallbackProps {
  copyErrorDetails: () => Promise<void>;
  className?: string;
}

const ErrorFallbackUI: React.FC<ErrorFallbackUIProps> = ({
  error,
  errorInfo,
  reset,
  retry,
  retryCount,
  reportError,
  isReporting,
  level,
  copyErrorDetails,
  className,
}) => {
  const maxRetries = 3;
  const canRetry = retryCount < maxRetries;
  
  // Get error styling based on severity
  const getSeverityStyles = (severity?: ErrorSeverity) => {
    switch (severity) {
      case ErrorSeverity.CRITICAL:
        return 'border-red-500 bg-red-50';
      case ErrorSeverity.HIGH:
        return 'border-orange-500 bg-orange-50';
      case ErrorSeverity.MEDIUM:
        return 'border-yellow-500 bg-yellow-50';
      case ErrorSeverity.LOW:
        return 'border-blue-500 bg-blue-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  // Different layouts based on error boundary level
  const getLayoutClasses = () => {
    switch (level) {
      case 'page':
        return 'min-h-screen flex items-center justify-center p-4';
      case 'section':
        return 'min-h-96 flex items-center justify-center p-6';
      case 'component':
        return 'min-h-32 flex items-center justify-center p-4';
      default:
        return 'min-h-64 flex items-center justify-center p-4';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.3, ease: "easeOut" }
    },
    exit: { 
      opacity: 0, 
      scale: 0.95,
      transition: { duration: 0.2 }
    }
  };

  const buttonVariants = {
    hover: { scale: 1.02 },
    tap: { scale: 0.98 }
  };

  return (
    <div className={cn('bg-gray-50', getLayoutClasses(), className)}>
      <AnimatePresence mode="wait">
        <motion.div
          key="error-fallback"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={cn(
            'max-w-2xl w-full bg-white rounded-xl shadow-lg border-2 overflow-hidden',
            getSeverityStyles(error?.severity)
          )}
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <div className={cn(
                'w-12 h-12 rounded-full flex items-center justify-center',
                error?.severity === ErrorSeverity.CRITICAL ? 'bg-red-100' :
                error?.severity === ErrorSeverity.HIGH ? 'bg-orange-100' :
                'bg-gray-100'
              )}>
                <AlertTriangle className={cn(
                  'w-6 h-6',
                  error?.severity === ErrorSeverity.CRITICAL ? 'text-red-600' :
                  error?.severity === ErrorSeverity.HIGH ? 'text-orange-600' :
                  'text-gray-600'
                )} />
              </div>
              
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  {level === 'page' ? 'Page Error' : 
                   level === 'section' ? 'Section Error' : 
                   'Component Error'}
                </h2>
                <p className="text-gray-600 text-sm">
                  {error?.category === ErrorCategory.NETWORK ? 
                    'Network connection issue detected' :
                   error?.category === ErrorCategory.PARSING ? 
                    'Data parsing error occurred' :
                   'An unexpected error occurred'}
                </p>
              </div>

              {error?.severity && (
                <div className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider',
                  error.severity === ErrorSeverity.CRITICAL ? 'bg-red-100 text-red-800' :
                  error.severity === ErrorSeverity.HIGH ? 'bg-orange-100 text-orange-800' :
                  error.severity === ErrorSeverity.MEDIUM ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                )}>
                  {error.severity}
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Error Message */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Error Details</h3>
              <div className="bg-gray-50 rounded-lg p-4 border">
                <code className="text-sm text-gray-800 font-mono break-words">
                  {error?.message || 'Unknown error occurred'}
                </code>
              </div>
            </div>

            {/* Error Context (Development) */}
            {process.env.NODE_ENV === 'development' && error?.context && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Debug Information</h3>
                <div className="bg-gray-900 text-gray-100 rounded-lg p-4 text-xs font-mono max-h-32 overflow-y-auto">
                  <pre>{JSON.stringify(error.context, null, 2)}</pre>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 mb-4">
              {/* Primary Actions */}
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                onClick={reset}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                <Home size={16} />
                Reset
              </motion.button>

              {canRetry && (
                <motion.button
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                  onClick={retry}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  <RotateCcw size={16} />
                  Retry ({maxRetries - retryCount} left)
                </motion.button>
              )}

              {/* Secondary Actions */}
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                onClick={copyErrorDetails}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                <Copy size={16} />
                Copy Details
              </motion.button>

              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                onClick={reportError}
                disabled={isReporting}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isReporting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Bug size={16} />
                )}
                {isReporting ? 'Reporting...' : 'Report Issue'}
              </motion.button>
            </div>

            {/* Help Links */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <a
                href="https://github.com/harshx7x/harshx7x.github.io/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-gray-900 transition-colors"
              >
                <Github size={14} />
                GitHub Issues
                <ExternalLink size={12} />
              </a>
              
              <a
                href="mailto:harshx7x@gmail.com?subject=News App Error Report"
                className="inline-flex items-center gap-1 hover:text-gray-900 transition-colors"
              >
                <Mail size={14} />
                Email Support
              </a>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Error ID: {error?.context?.errorId || 'unknown'}</span>
              <span>
                {error?.timestamp?.toLocaleString() || new Date().toLocaleString()}
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/**
 * Error Reporting Service
 */
class ErrorReportingService {
  async reportError(error: EnhancedError, errorInfo: ErrorInfo | null): Promise<void> {
    // In production, you would send this to your error reporting service
    // (e.g., Sentry, LogRocket, Bugsnag, etc.)
    
    const errorReport = {
      message: error.message,
      stack: error.stack,
      severity: error.severity,
      category: error.category,
      context: error.context,
      errorInfo: errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : 'SSR',
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'Server',
    };

    // For now, just log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 Error Report:', errorReport);
      return;
    }

    // In production, send to error reporting service
    try {
      const response = await fetch('/api/error-reporting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorReport),
      });

      if (!response.ok) {
        throw new Error(`Error reporting failed: ${response.statusText}`);
      }
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError);
      throw reportingError;
    }
  }
}

// Specialized Error Boundaries for different use cases

/**
 * Route-level Error Boundary
 */
export const RouteErrorBoundary: React.FC<{ children: ReactNode }> = ({ children }) => (
  <ErrorBoundary
    level="page"
    name="RouteErrorBoundary"
    enableReporting={true}
    maxRetries={3}
    resetOnPropsChange={true}
  >
    {children}
  </ErrorBoundary>
);

/**
 * Component-level Error Boundary
 */
export const ComponentErrorBoundary: React.FC<{ 
  children: ReactNode; 
  name?: string;
  className?: string;
}> = ({ children, name, className }) => (
  <ErrorBoundary
    level="component"
    name={name}
    className={className}
    enableReporting={false}
    maxRetries={1}
  >
    {children}
  </ErrorBoundary>
);

/**
 * Async Component Error Boundary
 */
export const AsyncErrorBoundary: React.FC<{ 
  children: ReactNode;
  fallback?: ReactNode;
}> = ({ children, fallback }) => (
  <ErrorBoundary level="section" maxRetries={2}>
    <Suspense fallback={fallback || <div>Loading...</div>}>
      {children}
    </Suspense>
  </ErrorBoundary>
);

export default ErrorBoundary;