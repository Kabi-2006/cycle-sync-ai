import { cn } from '@/lib/utils';

interface ReadinessScoreProps {
  score: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ReadinessScore({ score, size = 'md', className }: ReadinessScoreProps) {
  const radius = size === 'sm' ? 40 : size === 'md' ? 56 : 72;
  const strokeWidth = size === 'sm' ? 6 : size === 'md' ? 8 : 10;
  const circumference = 2 * Math.PI * (radius - strokeWidth);
  const progress = ((100 - score) / 100) * circumference;
  
  const getColor = () => {
    if (score >= 70) return 'stroke-energy-high';
    if (score >= 40) return 'stroke-energy-medium';
    return 'stroke-energy-low';
  };
  
  const getLabel = () => {
    if (score >= 70) return 'High';
    if (score >= 40) return 'Medium';
    return 'Low';
  };
  
  const sizeClasses = {
    sm: 'w-20 h-20',
    md: 'w-28 h-28',
    lg: 'w-36 h-36',
  };
  
  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };
  
  return (
    <div className={cn('relative inline-flex items-center justify-center', sizeClasses[size], className)}>
      <svg className="transform -rotate-90 w-full h-full">
        {/* Background circle */}
        <circle
          cx="50%"
          cy="50%"
          r={radius - strokeWidth}
          fill="none"
          className="stroke-muted"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx="50%"
          cy="50%"
          r={radius - strokeWidth}
          fill="none"
          className={cn('transition-all duration-1000 ease-out', getColor())}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-bold', textSizes[size])}>{score}</span>
        <span className="text-xs text-muted-foreground">{getLabel()}</span>
      </div>
    </div>
  );
}
