import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowRight, ArrowLeft, Upload, Sparkles } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useToast } from '@/hooks/use-toast';

type Step = 1 | 2 | 3 | 4;

export default function Onboarding() {
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState({
    name: '',
    cycleLength: '28',
    lastPeriodDate: '',
    workStyle: 'professional',
    workingHours: '9-17',
  });
  const navigate = useNavigate();
  const { updateProfile, isSaving } = useProfile();
  const { toast } = useToast();
  
  const updateForm = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };
  
  const nextStep = async () => {
    if (step < 4) {
      setStep((step + 1) as Step);
      return;
    }

    // Persist onboarding details into the user's profile.
    try {
      await updateProfile({
        name: formData.name.trim() || null,
        cycle_length: Number(formData.cycleLength),
        last_period_start: formData.lastPeriodDate || null,
        work_style: formData.workStyle || null,
        preferred_hours: formData.workingHours || null,
      });
      navigate('/dashboard');
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Could not save',
        description: e?.message ?? 'Please try again.',
      });
    }
  };
  
  const prevStep = () => {
    if (step > 1) setStep((step - 1) as Step);
  };
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-phase-luteal flex items-center justify-center">
            <span className="text-xl">🌸</span>
          </div>
          <span className="font-display text-xl font-semibold">CycleSync AI</span>
        </div>
        <div className="text-sm text-muted-foreground">
          Step {step} of 4
        </div>
      </header>
      
      {/* Progress bar */}
      <div className="px-6">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-500 rounded-full"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Step 1: Name */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center mb-8">
                <h1 className="font-display text-3xl font-bold mb-2">Welcome! 👋</h1>
                <p className="text-muted-foreground">Let's personalize your experience</p>
              </div>
              
              <div>
                <Label>What should we call you?</Label>
                <Input 
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                  className="mt-2 text-lg"
                />
              </div>
            </div>
          )}
          
          {/* Step 2: Cycle info */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center mb-8">
                <h1 className="font-display text-3xl font-bold mb-2">Your Cycle 🌙</h1>
                <p className="text-muted-foreground">This helps us predict your energy patterns</p>
              </div>
              
              <div>
                <Label>Average cycle length</Label>
                <Select 
                  value={formData.cycleLength} 
                  onValueChange={(v) => updateForm('cycleLength', v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 15 }, (_, i) => i + 21).map(days => (
                      <SelectItem key={days} value={days.toString()}>
                        {days} days
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-2">
                  Not sure? 28 days is a common average
                </p>
              </div>
              
              <div>
                <Label>When did your last period start?</Label>
                <Input 
                  type="date"
                  value={formData.lastPeriodDate}
                  onChange={(e) => updateForm('lastPeriodDate', e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>
          )}
          
          {/* Step 3: Work style */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center mb-8">
                <h1 className="font-display text-3xl font-bold mb-2">Your Work Style 💼</h1>
                <p className="text-muted-foreground">Help us tailor recommendations to your lifestyle</p>
              </div>
              
              <div>
                <Label>What best describes you?</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {[
                    { value: 'student', label: '📚 Student' },
                    { value: 'professional', label: '💼 Professional' },
                    { value: 'freelancer', label: '🏠 Freelancer' },
                    { value: 'entrepreneur', label: '🚀 Entrepreneur' },
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => updateForm('workStyle', option.value)}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        formData.workStyle === option.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/30'
                      }`}
                    >
                      <span className="text-lg">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <Label>Preferred working hours</Label>
                <Select 
                  value={formData.workingHours} 
                  onValueChange={(v) => updateForm('workingHours', v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="6-14">6 AM - 2 PM (Early bird)</SelectItem>
                    <SelectItem value="9-17">9 AM - 5 PM (Standard)</SelectItem>
                    <SelectItem value="10-18">10 AM - 6 PM (Late starter)</SelectItem>
                    <SelectItem value="flexible">Flexible schedule</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          
          {/* Step 4: Data import */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center mb-8">
                <h1 className="font-display text-3xl font-bold mb-2">Import Data (Optional) 📊</h1>
                <p className="text-muted-foreground">Upload your existing tracking data for better predictions</p>
              </div>
              
              <div className="bg-card rounded-2xl p-6 border-2 border-dashed border-border hover:border-primary/30 transition-colors cursor-pointer group">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/10 transition-colors">
                    <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h3 className="font-semibold mb-2">Upload Period Log CSV</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Import from Clue, Flo, or other period tracking apps
                  </p>
                  <Button variant="outline" size="sm">
                    Select File
                  </Button>
                </div>
              </div>
              
              <p className="text-sm text-center text-muted-foreground">
                You can skip this and add data later in Settings
              </p>
            </div>
          )}
          
          {/* Navigation */}
          <div className="flex gap-3 mt-8">
            {step > 1 && (
              <Button variant="outline" onClick={prevStep} className="flex-1">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            )}
            <Button 
              variant="hero" 
              onClick={nextStep} 
              className="flex-1"
              disabled={(step === 1 && !formData.name.trim()) || isSaving}
            >
              {step === 4 ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  Start Planning
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
