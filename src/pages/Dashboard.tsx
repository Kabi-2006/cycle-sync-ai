import { useState, useMemo } from 'react';
import { Layout } from '@/components/Layout';
import { PhaseIndicator } from '@/components/PhaseIndicator';
import { EnergyMeter } from '@/components/EnergyMeter';
import { ReadinessScore } from '@/components/ReadinessScore';
import { CycleCalendar } from '@/components/CycleCalendar';
import { TaskCard, Task } from '@/components/TaskCard';
import { Button } from '@/components/ui/button';
import { getCycleInfo, getReadinessScore, PHASE_INFO } from '@/lib/cycleUtils';
import { Sparkles, Plus, TrendingUp, Coffee, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';

const DEMO_TASKS: Task[] = [
  { id: '1', title: 'Review Q1 marketing strategy', type: 'deep-work', estimateMinutes: 90, priority: 'high', status: 'todo' },
  { id: '2', title: 'Team standup meeting', type: 'meeting', estimateMinutes: 30, priority: 'medium', status: 'doing' },
  { id: '3', title: 'Reply to client emails', type: 'admin', estimateMinutes: 45, priority: 'medium', status: 'todo' },
  { id: '4', title: '10-min walk break', type: 'health', estimateMinutes: 10, priority: 'low', status: 'done' },
];

// Get time-based greeting
function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>(DEMO_TASKS);
  const { profile, isLoading } = useProfile();
  
  // Use profile data or fallback to defaults
  const lastPeriodStart = profile?.last_period_start 
    ? new Date(profile.last_period_start) 
    : new Date('2026-01-10');
  const cycleLength = profile?.cycle_length ?? 28;
  const userName = profile?.name || 'there';
  
  const cycleInfo = useMemo(() => getCycleInfo(lastPeriodStart, cycleLength), [lastPeriodStart, cycleLength]);
  const readinessScore = useMemo(() => getReadinessScore(cycleInfo.energyLevel, cycleInfo.focusLevel), [cycleInfo]);
  const phaseInfo = PHASE_INFO[cycleInfo.phase];
  
  const todayTasks = tasks.filter(t => t.status !== 'done');
  const completedTasks = tasks.filter(t => t.status === 'done');
  
  const getWorkloadColor = () => {
    switch (cycleInfo.recommendedWorkload) {
      case 'high': return 'bg-energy-high/10 text-energy-high border-energy-high/30';
      case 'medium': return 'bg-energy-medium/10 text-energy-medium border-energy-medium/30';
      default: return 'bg-energy-low/10 text-energy-low border-energy-low/30';
    }
  };
  
  const handleStatusChange = (taskId: string, status: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold">
              {getGreeting()}, {userName} 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's your cycle-optimized day at a glance
            </p>
          </div>
          <Link to="/plan">
            <Button variant="hero" size="lg">
              <Sparkles className="w-4 h-4" />
              Generate Today's Plan
            </Button>
          </Link>
        </div>
        
        {/* Main stats row */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Current phase card */}
          <div className="bg-card rounded-2xl p-6 shadow-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current Phase</p>
                <PhaseIndicator phase={cycleInfo.phase} size="lg" />
              </div>
              <div className="text-right">
                <p className="text-3xl font-display font-bold">Day {cycleInfo.cycleDay}</p>
                <p className="text-sm text-muted-foreground">of {cycleLength}</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              {phaseInfo.description} • {cycleInfo.daysUntilNextPhase} days until {PHASE_INFO[cycleInfo.nextPhase].name}
            </p>
          </div>
          
          {/* Readiness score */}
          <div className="bg-card rounded-2xl p-6 shadow-card flex items-center gap-6">
            <ReadinessScore score={readinessScore} size="lg" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-2">Readiness Score</p>
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border ${getWorkloadColor()}`}>
                <TrendingUp className="w-4 h-4" />
                {cycleInfo.recommendedWorkload.charAt(0).toUpperCase() + cycleInfo.recommendedWorkload.slice(1)} Workload
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Based on your cycle phase and patterns
              </p>
            </div>
          </div>
          
          {/* Energy & Focus */}
          <div className="bg-card rounded-2xl p-6 shadow-card space-y-4">
            <EnergyMeter level={cycleInfo.energyLevel} label="Predicted Energy" />
            <EnergyMeter level={cycleInfo.focusLevel} label="Predicted Focus" />
          </div>
        </div>
        
        {/* Phase recommendations */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            {phaseInfo.emoji} {phaseInfo.name} Phase Recommendations
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-energy-high mb-2 flex items-center gap-2">
                <Coffee className="w-4 h-4" />
                Best for today
              </p>
              <ul className="space-y-2">
                {phaseInfo.recommendations.map(rec => (
                  <li key={rec} className="text-sm text-muted-foreground flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-energy-high" />
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-energy-low mb-2 flex items-center gap-2">
                <Moon className="w-4 h-4" />
                Consider avoiding
              </p>
              <ul className="space-y-2">
                {phaseInfo.avoid.map(item => (
                  <li key={item} className="text-sm text-muted-foreground flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-energy-low" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        
        {/* Content grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Tasks */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Today's Tasks</h2>
              <Link to="/tasks">
                <Button variant="soft" size="sm">
                  <Plus className="w-4 h-4" />
                  Add Task
                </Button>
              </Link>
            </div>
            
            <div className="space-y-3">
              {todayTasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  onStatusChange={(status) => handleStatusChange(task.id, status)}
                />
              ))}
              {todayTasks.length === 0 && (
                <div className="bg-card rounded-xl p-8 text-center border border-dashed border-border">
                  <p className="text-muted-foreground">No pending tasks. Great job! 🎉</p>
                </div>
              )}
            </div>
            
            {completedTasks.length > 0 && (
              <>
                <h3 className="font-medium text-muted-foreground mt-6">Completed</h3>
                <div className="space-y-2">
                  {completedTasks.map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task}
                      onStatusChange={(status) => handleStatusChange(task.id, status)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          
          {/* Calendar */}
          <div>
            <CycleCalendar 
              lastPeriodStart={lastPeriodStart}
              cycleLength={cycleLength}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}
