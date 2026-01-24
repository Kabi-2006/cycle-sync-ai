import { useState, useMemo } from 'react';
import { Layout } from '@/components/Layout';
import { ReadinessScore } from '@/components/ReadinessScore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getCycleInfo, getReadinessScore, PHASE_INFO } from '@/lib/cycleUtils';
import { Sparkles, Clock, CheckCircle2, AlertTriangle, Droplets, Loader2, Activity, Link } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useHealthData } from '@/hooks/useHealthData';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Link as RouterLink } from 'react-router-dom';

interface PlanBlock {
  time: string;
  task: string;
  type: string;
  duration: string;
  note: string;
}

interface GeneratedPlan {
  summary: string;
  blocks: PlanBlock[];
  warnings: string[];
  wellbeing: string[];
}

export default function Plan() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [constraints, setConstraints] = useState('');
  const { toast } = useToast();
  
  const { profile, isLoading: profileLoading } = useProfile();
  const { healthData, isLoading: healthLoading } = useHealthData('google_fit');
  
  // Use profile data with fallbacks
  const lastPeriodStart = profile?.last_period_start 
    ? new Date(profile.last_period_start) 
    : new Date(Date.now() - 14 * 24 * 60 * 60 * 1000); // Default to 14 days ago
  const cycleLength = profile?.cycle_length || 28;
  const userName = profile?.name || undefined;
  
  const cycleInfo = useMemo(() => getCycleInfo(lastPeriodStart, cycleLength), [lastPeriodStart, cycleLength]);
  const readinessScore = useMemo(() => getReadinessScore(cycleInfo.energyLevel, cycleInfo.focusLevel), [cycleInfo]);
  const phaseInfo = PHASE_INFO[cycleInfo.phase];
  
  // Check if health data is connected
  const hasHealthData = !!healthData;
  
  const handleGenerate = async () => {
    setIsGenerating(true);
    
    try {
      const requestBody = {
        cyclePhase: cycleInfo.phase,
        cycleDay: cycleInfo.cycleDay,
        energyLevel: cycleInfo.energyLevel,
        focusLevel: cycleInfo.focusLevel,
        readinessScore,
        recommendedWorkload: cycleInfo.recommendedWorkload,
        constraints: constraints || undefined,
        userName,
        healthData: healthData ? {
          avgSleep: Number(healthData.avg_sleep) || 7,
          avgSteps: healthData.avg_steps || 6000,
          avgHeartRate: healthData.avg_heart_rate || 70,
          daysOfData: healthData.days_of_data || 0,
        } : undefined,
      };
      
      const { data, error } = await supabase.functions.invoke('generate-plan', {
        body: requestBody,
      });
      
      if (error) throw error;
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setPlan(data as GeneratedPlan);
      
      toast({
        title: 'Plan generated!',
        description: hasHealthData 
          ? 'Your plan is personalized using your health data.'
          : 'Connect Google Fit for more personalized plans.',
      });
    } catch (error) {
      console.error('Failed to generate plan:', error);
      toast({
        variant: 'destructive',
        title: 'Generation failed',
        description: error instanceof Error ? error.message : 'Failed to generate your plan. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'deep-work': return 'bg-phase-luteal/20 text-phase-luteal border-phase-luteal/30';
      case 'admin': return 'bg-muted text-muted-foreground border-border';
      case 'meeting': return 'bg-phase-ovulation/20 text-phase-ovulation border-phase-ovulation/30';
      case 'health': return 'bg-phase-follicular/20 text-phase-follicular border-phase-follicular/30';
      case 'creative': return 'bg-primary/20 text-primary border-primary/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };
  
  if (profileLoading || healthLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }
  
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
        
        {/* Health Data Status */}
        {!hasHealthData && (
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-sm">Connect Google Fit for personalized plans</p>
                <p className="text-xs text-muted-foreground">
                  Upload your health data to get plans tailored to your sleep, activity, and heart rate patterns.
                </p>
              </div>
            </div>
            <RouterLink to="/integrations">
              <Button variant="outline" size="sm">
                <Link className="w-4 h-4" />
                Connect
              </Button>
            </RouterLink>
          </div>
        )}
        
        {hasHealthData && (
          <div className="bg-energy-high/10 border border-energy-high/20 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-energy-high" />
            <div>
              <p className="font-medium text-sm text-energy-high">Health data connected</p>
              <p className="text-xs text-muted-foreground">
                Using {healthData.days_of_data} days of data • Avg sleep: {Number(healthData.avg_sleep).toFixed(1)}h • Avg steps: {healthData.avg_steps?.toLocaleString()}
              </p>
            </div>
          </div>
        )}
        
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
                  Generating your personalized plan...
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
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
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
