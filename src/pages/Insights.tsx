import { useMemo } from 'react';
import { Layout } from '@/components/Layout';
import { CycleCalendar } from '@/components/CycleCalendar';
import { PhaseIndicator } from '@/components/PhaseIndicator';
import { getCycleInfo, PHASE_INFO, type CyclePhase } from '@/lib/cycleUtils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts';
import { TrendingUp, Calendar, Target, Zap } from 'lucide-react';

const DEMO_USER = {
  lastPeriodStart: new Date('2026-01-10'),
  cycleLength: 28,
};

// Mock data for charts
const energyData = [
  { day: 1, energy: 4, focus: 5, phase: 'Menstrual' },
  { day: 3, energy: 3, focus: 4, phase: 'Menstrual' },
  { day: 5, energy: 5, focus: 5, phase: 'Menstrual' },
  { day: 7, energy: 6, focus: 7, phase: 'Follicular' },
  { day: 9, energy: 7, focus: 8, phase: 'Follicular' },
  { day: 11, energy: 8, focus: 8, phase: 'Follicular' },
  { day: 13, energy: 9, focus: 9, phase: 'Ovulation' },
  { day: 14, energy: 9, focus: 9, phase: 'Ovulation' },
  { day: 15, energy: 8, focus: 8, phase: 'Ovulation' },
  { day: 17, energy: 7, focus: 7, phase: 'Luteal' },
  { day: 19, energy: 6, focus: 7, phase: 'Luteal' },
  { day: 21, energy: 6, focus: 6, phase: 'Luteal' },
  { day: 23, energy: 5, focus: 6, phase: 'Luteal' },
  { day: 25, energy: 5, focus: 5, phase: 'Luteal' },
  { day: 27, energy: 4, focus: 5, phase: 'Luteal' },
];

const productivityData = [
  { week: 'Week 1', tasksCompleted: 18, focusHours: 22 },
  { week: 'Week 2', tasksCompleted: 24, focusHours: 28 },
  { week: 'Week 3', tasksCompleted: 28, focusHours: 32 },
  { week: 'Week 4', tasksCompleted: 20, focusHours: 24 },
];

const phaseProductivity = [
  { phase: 'Menstrual', avgTasks: 4.2, avgFocus: 5.1 },
  { phase: 'Follicular', avgTasks: 6.8, avgFocus: 7.4 },
  { phase: 'Ovulation', avgTasks: 7.5, avgFocus: 8.2 },
  { phase: 'Luteal', avgTasks: 5.4, avgFocus: 6.3 },
];

const next7Days = [
  { date: 'Today', phase: 'luteal' as CyclePhase, energy: 6, recommendation: 'Detail work & reviews' },
  { date: 'Tomorrow', phase: 'luteal' as CyclePhase, energy: 5, recommendation: 'Complete pending tasks' },
  { date: 'Sat', phase: 'luteal' as CyclePhase, energy: 5, recommendation: 'Light work, rest more' },
  { date: 'Sun', phase: 'menstrual' as CyclePhase, energy: 4, recommendation: 'Rest & reflection day' },
  { date: 'Mon', phase: 'menstrual' as CyclePhase, energy: 4, recommendation: 'Gentle start, planning' },
  { date: 'Tue', phase: 'menstrual' as CyclePhase, energy: 5, recommendation: 'Light admin tasks' },
  { date: 'Wed', phase: 'follicular' as CyclePhase, energy: 6, recommendation: 'Energy rising - start new projects' },
];

export default function Insights() {
  const cycleInfo = useMemo(() => getCycleInfo(DEMO_USER.lastPeriodStart, DEMO_USER.cycleLength), []);
  
  return (
    <Layout>
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Cycle Insights</h1>
          <p className="text-muted-foreground mt-1">
            Track your patterns and optimize your productivity
          </p>
        </div>
        
        {/* Stats overview */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Calendar, label: 'Current Cycle Day', value: cycleInfo.cycleDay, suffix: `of ${DEMO_USER.cycleLength}` },
            { icon: Zap, label: 'Avg Energy This Cycle', value: '6.2', suffix: '/10' },
            { icon: Target, label: 'Tasks Completed', value: '47', suffix: 'this cycle' },
            { icon: TrendingUp, label: 'Focus Hours', value: '52', suffix: 'this cycle' },
          ].map((stat, i) => (
            <div key={i} className="bg-card rounded-2xl p-5 shadow-card">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-2xl font-display font-bold">{stat.value} <span className="text-sm font-sans text-muted-foreground font-normal">{stat.suffix}</span></p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
        
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <CycleCalendar 
            lastPeriodStart={DEMO_USER.lastPeriodStart}
            cycleLength={DEMO_USER.cycleLength}
          />
          
          {/* Energy prediction chart */}
          <div className="lg:col-span-2 bg-card rounded-2xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold mb-4">Energy & Focus Across Cycle</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={energyData}>
                  <defs>
                    <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--phase-ovulation))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--phase-ovulation))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--phase-follicular))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--phase-follicular))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="day" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis domain={[0, 10]} className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.75rem',
                    }}
                  />
                  <Area type="monotone" dataKey="energy" stroke="hsl(var(--phase-ovulation))" fill="url(#energyGradient)" strokeWidth={2} />
                  <Area type="monotone" dataKey="focus" stroke="hsl(var(--phase-follicular))" fill="url(#focusGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-phase-ovulation" />
                <span className="text-muted-foreground">Energy</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-phase-follicular" />
                <span className="text-muted-foreground">Focus</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Next 7 days */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold mb-4">Next 7 Days Forecast</h3>
          <div className="grid grid-cols-7 gap-2">
            {next7Days.map((day, i) => (
              <div 
                key={i}
                className={`p-3 rounded-xl text-center ${i === 0 ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                style={{ backgroundColor: `hsl(var(--phase-${day.phase}) / 0.1)` }}
              >
                <p className="text-xs font-medium mb-1">{day.date}</p>
                <p className="text-lg font-bold mb-1">{day.energy}</p>
                <p className="text-xs text-muted-foreground">energy</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {next7Days.map((day, i) => (
              <div key={i} className="text-center">
                <p className="text-xs text-muted-foreground line-clamp-2">{day.recommendation}</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Phase comparison */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold mb-4">Productivity by Phase</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={phaseProductivity}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="phase" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.75rem',
                    }}
                  />
                  <Bar dataKey="avgTasks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Avg Tasks/Day" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-card rounded-2xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold mb-4">Weekly Trends</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={productivityData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="week" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.75rem',
                    }}
                  />
                  <Line type="monotone" dataKey="tasksCompleted" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
                  <Line type="monotone" dataKey="focusHours" stroke="hsl(var(--phase-follicular))" strokeWidth={2} dot={{ fill: 'hsl(var(--phase-follicular))' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-muted-foreground">Tasks Completed</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-phase-follicular" />
                <span className="text-muted-foreground">Focus Hours</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
