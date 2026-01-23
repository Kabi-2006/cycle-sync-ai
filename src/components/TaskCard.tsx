import { Check, Clock, Flag, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type TaskType = 'deep-work' | 'admin' | 'meeting' | 'health';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  estimateMinutes: number;
  deadline?: Date;
  priority: TaskPriority;
  status: TaskStatus;
}

interface TaskCardProps {
  task: Task;
  onStatusChange?: (status: TaskStatus) => void;
  className?: string;
}

const typeConfig: Record<TaskType, { label: string; emoji: string; color: string }> = {
  'deep-work': { label: 'Deep Work', emoji: '🧠', color: 'bg-phase-luteal/20 text-phase-luteal' },
  'admin': { label: 'Admin', emoji: '📋', color: 'bg-muted text-muted-foreground' },
  'meeting': { label: 'Meeting', emoji: '👥', color: 'bg-phase-ovulation/20 text-phase-ovulation' },
  'health': { label: 'Health', emoji: '💚', color: 'bg-phase-follicular/20 text-phase-follicular' },
};

const priorityConfig: Record<TaskPriority, { color: string }> = {
  low: { color: 'text-muted-foreground' },
  medium: { color: 'text-energy-medium' },
  high: { color: 'text-energy-low' },
};

export function TaskCard({ task, onStatusChange, className }: TaskCardProps) {
  const typeInfo = typeConfig[task.type];
  const priorityInfo = priorityConfig[task.priority];
  
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };
  
  const isCompleted = task.status === 'done';
  
  return (
    <div className={cn(
      'group relative bg-card rounded-xl p-4 border border-border hover:shadow-card transition-all duration-200',
      isCompleted && 'opacity-60',
      className
    )}>
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onStatusChange?.(isCompleted ? 'todo' : 'done')}
          className={cn(
            'mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
            isCompleted 
              ? 'bg-primary border-primary' 
              : 'border-border hover:border-primary/50'
          )}
        >
          {isCompleted && <Check className="w-3 h-3 text-primary-foreground" />}
        </button>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className={cn(
            'font-medium text-sm mb-2',
            isCompleted && 'line-through'
          )}>
            {task.title}
          </h4>
          
          <div className="flex flex-wrap items-center gap-2">
            {/* Type badge */}
            <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', typeInfo.color)}>
              <span>{typeInfo.emoji}</span>
              {typeInfo.label}
            </span>
            
            {/* Duration */}
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              {formatDuration(task.estimateMinutes)}
            </span>
            
            {/* Priority */}
            <span className={cn('inline-flex items-center gap-1 text-xs', priorityInfo.color)}>
              <Flag className="w-3 h-3" />
              {task.priority}
            </span>
          </div>
        </div>
        
        {/* Actions */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
        >
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
