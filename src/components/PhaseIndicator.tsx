import { CyclePhase, PHASE_INFO } from '@/lib/cycleUtils';
import { cn } from '@/lib/utils';

interface PhaseIndicatorProps {
  phase: CyclePhase;
  showDescription?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PhaseIndicator({ 
  phase, 
  showDescription = false,
  size = 'md',
  className 
}: PhaseIndicatorProps) {
  const info = PHASE_INFO[phase];
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };
  
  return (
    <div className={cn('inline-flex flex-col gap-1', className)}>
      <span className={cn(
        'phase-indicator',
        `phase-${phase}`,
        sizeClasses[size]
      )}>
        <span>{info.emoji}</span>
        <span className="font-semibold">{info.name}</span>
      </span>
      {showDescription && (
        <span className="text-xs text-muted-foreground">{info.description}</span>
      )}
    </div>
  );
}
