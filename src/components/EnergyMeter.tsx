import { cn } from '@/lib/utils';

interface EnergyMeterProps {
  level: number; // 1-10
  label?: string;
  showValue?: boolean;
  className?: string;
}

export function EnergyMeter({ level, label, showValue = true, className }: EnergyMeterProps) {
  const percentage = (level / 10) * 100;
  
  const getColor = () => {
    if (level <= 4) return 'bg-energy-low';
    if (level <= 7) return 'bg-energy-medium';
    return 'bg-energy-high';
  };
  
  const getGradient = () => {
    if (level <= 4) return 'from-energy-low to-energy-low/70';
    if (level <= 7) return 'from-energy-medium to-energy-medium/70';
    return 'from-energy-high to-energy-high/70';
  };
  
  return (
    <div className={cn('space-y-2', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-sm">
          {label && <span className="text-muted-foreground">{label}</span>}
          {showValue && (
            <span className="font-semibold">{level}/10</span>
          )}
        </div>
      )}
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <div 
          className={cn(
            'h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r',
            getGradient()
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
