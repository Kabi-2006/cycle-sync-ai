import { useState, useMemo } from 'react';
import { Layout } from '@/components/Layout';
import { PhaseIndicator } from '@/components/PhaseIndicator';
import { EnergyMeter } from '@/components/EnergyMeter';
import { ReadinessScore } from '@/components/ReadinessScore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getCycleInfo, getReadinessScore, PHASE_INFO } from '@/lib/cycleUtils';
import { Sparkles, Clock, CheckCircle2, AlertTriangle, Droplets, Loader2 } from 'lucide-react';

const DEMO_USER = {
  lastPeriodStart: new Date('2026-01-10'),
  cycleLength: 28,
};

const SAMPLE_PLAN = {
  summary: "Today is a moderate energy day in your Luteal phase. Focus on completing detail-oriented tasks and avoid starting new projects. Schedule your most challenging work for late morning when focus peaks.",
  blocks: [
    { time: '9:00 AM', task: 'Reply to client emails', type: 'admin', duration: '45 min', note: 'Start with lighter admin work to ease into the day' },
    { time: '10:00 AM', task: 'Review Q1 marketing strategy', type: 'deep-work', duration: '90 min', note: 'Your focus is highest mid-morning' },
    { time: '11:30 AM', task: 'Short break - hydration & stretch', type: 'health', duration: '10 min', note: 'Essential for maintaining focus' },
    { time: '12:00 PM', task: 'Lunch break', type: 'health', duration: '60 min', note: 'Don\'t skip meals during luteal phase' },
    { time: '1:00 PM', task: 'Team standup meeting', type: 'meeting', duration: '30 min', note: 'Good timing for collaborative work' },
    { time: '2:00 PM', task: 'Expense report', type: 'admin', duration: '30 min', note: 'Detail work suits your current phase' },
    { time: '3:00 PM', task: 'Walk break', type: 'health', duration: '15 min', note: 'Combat afternoon energy dip' },
    { time: '3:30 PM', task: 'Prepare presentation slides', type: 'deep-work', duration: '60 min', note: 'Focus on execution, not new ideas' },
  ],
  warnings: [
    'Energy typically dips after 4 PM during luteal phase - avoid scheduling demanding work',
    'You may feel more irritable today - build in extra buffer time between tasks',
  ],
  wellbeing: [
    '💧 Stay hydrated - aim for 8 glasses of water',
    '🍫 You may crave sweets - keep healthy snacks nearby',
    '🧘 Evening yoga or gentle stretching recommended',
    '😴 Prioritize 8 hours of sleep tonight',
  ],
};

export default function Plan() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<typeof SAMPLE_PLAN | null>(null);
  const [constraints, setConstraints] = useState('');
  
  const cycleInfo = useMemo(() => getCycleInfo(DEMO_USER.lastPeriodStart, DEMO_USER.cycleLength), []);
  const readinessScore = useMemo(() => getReadinessScore(cycleInfo.energyLevel, cycleInfo.focusLevel), [cycleInfo]);
  const phaseInfo = PHASE_INFO[cycleInfo.phase];
  
  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      setPlan(SAMPLE_PLAN);
      setIsGenerating(false);
    }, 2000);
  };
  
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'deep-work': return 'bg-phase-luteal/20 text-phase-luteal border-phase-luteal/30';
      case 'admin': return 'bg-muted text-muted-foreground border-border';
      case 'meeting': return 'bg-phase-ovulation/20 text-phase-ovulation border-phase-ovulation/30';
      case 'health': return 'bg-phase-follicular/20 text-phase-follicular border-phase-follicular/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };
  
  return (
    <Layout>
      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">AI Planner</h1>
          <p className="text-muted-foreground mt-1">
            Generate a cycle-optimized daily schedule
          </p>
        </div>
        
        {/* Current state */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-card rounded-2xl p-5 shadow-card flex items-center gap-4">
            <div className="text-3xl">{phaseInfo.emoji}</div>
            <div>
              <p className="text-sm text-muted-foreground">Current Phase</p>
              <p className="font-semibold">{phaseInfo.name} (Day {cycleInfo.cycleDay})</p>
            </div>
          </div>
          
          <div className="bg-card rounded-2xl p-5 shadow-card flex items-center gap-4">
            <ReadinessScore score={readinessScore} size="sm" />
            <div>
              <p className="text-sm text-muted-foreground">Readiness</p>
              <p className="font-semibold">{readinessScore}% - {cycleInfo.recommendedWorkload} workload</p>
            </div>
          </div>
          
          <div className="bg-card rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Energy</span>
              <span className="font-semibold">{cycleInfo.energyLevel}/10</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Focus</span>
              <span className="font-semibold">{cycleInfo.focusLevel}/10</span>
            </div>
          </div>
        </div>
        
        {/* Generator */}
        {!plan && (
          <div className="bg-card rounded-2xl p-6 shadow-card space-y-4">
            <h2 className="font-display text-lg font-semibold">Today's Constraints (optional)</h2>
            <Textarea 
              placeholder="E.g., I have a doctor's appointment at 2 PM, need to pick up kids at 4 PM, have an important deadline tomorrow..."
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              rows={3}
            />
            <Button 
              variant="hero" 
              size="lg" 
              className="w-full" 
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating your plan...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Today's Plan
                </>
              )}
            </Button>
          </div>
        )}
        
        {/* Generated Plan */}
        {plan && (
          <div className="space-y-6 animate-fade-in">
            {/* Summary */}
            <div className="bg-card rounded-2xl p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                AI Summary
              </h2>
              <p className="text-muted-foreground">{plan.summary}</p>
            </div>
            
            {/* Schedule */}
            <div className="bg-card rounded-2xl p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Today's Schedule
              </h2>
              
              <div className="space-y-3">
                {plan.blocks.map((block, i) => (
                  <div 
                    key={i}
                    className="flex items-start gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="text-sm font-medium text-muted-foreground w-20 shrink-0">
                      {block.time}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-medium">{block.task}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${getTypeColor(block.type)}`}>
                          {block.type}
                        </span>
                        <span className="text-xs text-muted-foreground">{block.duration}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{block.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Warnings & Wellbeing */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-energy-low/10 rounded-2xl p-6 border border-energy-low/20">
                <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2 text-energy-low">
                  <AlertTriangle className="w-5 h-5" />
                  Things to Watch
                </h3>
                <ul className="space-y-2">
                  {plan.warnings.map((warning, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-energy-low mt-2 shrink-0" />
                      {warning}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-phase-follicular/10 rounded-2xl p-6 border border-phase-follicular/20">
                <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2 text-phase-follicular">
                  <Droplets className="w-5 h-5" />
                  Wellbeing Tips
                </h3>
                <ul className="space-y-2">
                  {plan.wellbeing.map((tip, i) => (
                    <li key={i} className="text-sm">{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex gap-4">
              <Button variant="hero" className="flex-1">
                <CheckCircle2 className="w-4 h-4" />
                Save This Plan
              </Button>
              <Button variant="outline" onClick={() => setPlan(null)}>
                Generate New
              </Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
