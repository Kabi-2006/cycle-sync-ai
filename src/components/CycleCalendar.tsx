import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { determinePhase, PHASE_INFO, type CyclePhase } from '@/lib/cycleUtils';
import { cn } from '@/lib/utils';

interface CycleCalendarProps {
  lastPeriodStart: Date;
  cycleLength: number;
  className?: string;
}

export function CycleCalendar({ lastPeriodStart, cycleLength, className }: CycleCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  
  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  
  const goToPrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };
  
  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };
  
  const getCycleDayForDate = (date: Date): number => {
    const diffTime = date.getTime() - lastPeriodStart.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;
  };
  
  const getPhaseColor = (phase: CyclePhase) => {
    switch (phase) {
      case 'menstrual': return 'bg-phase-menstrual/20 border-phase-menstrual/40';
      case 'follicular': return 'bg-phase-follicular/20 border-phase-follicular/40';
      case 'ovulation': return 'bg-phase-ovulation/20 border-phase-ovulation/40';
      case 'luteal': return 'bg-phase-luteal/20 border-phase-luteal/40';
    }
  };
  
  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && 
           currentMonth.getMonth() === today.getMonth() && 
           currentMonth.getFullYear() === today.getFullYear();
  };
  
  const days = [];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Empty cells for days before the first day of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-10" />);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const cycleDay = getCycleDayForDate(date);
    const phase = determinePhase(cycleDay, cycleLength);
    
    days.push(
      <div
        key={day}
        className={cn(
          'h-10 flex items-center justify-center rounded-lg border text-sm font-medium transition-all',
          getPhaseColor(phase),
          isToday(day) && 'ring-2 ring-primary ring-offset-2'
        )}
      >
        {day}
      </div>
    );
  }
  
  return (
    <div className={cn('bg-card rounded-2xl p-6 shadow-card', className)}>
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="icon" onClick={goToPrevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="font-display text-lg font-semibold">{monthName}</h3>
        <Button variant="ghost" size="icon" onClick={goToNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekdays.map(day => (
          <div key={day} className="h-8 flex items-center justify-center text-xs text-muted-foreground font-medium">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3 justify-center">
        {Object.entries(PHASE_INFO).map(([key, info]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs">
            <div className={cn('w-3 h-3 rounded-full', `bg-phase-${key}`)} />
            <span className="text-muted-foreground">{info.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
