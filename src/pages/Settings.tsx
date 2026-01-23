import { useEffect, useMemo, useState } from 'react';
import { Layout } from '@/components/Layout';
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
import { 
  User, 
  Moon,
  LogOut
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { useToast } from '@/hooks/use-toast';

export default function Settings() {
  const { user, signOut } = useAuth();
  const { profile, isLoading, updateProfile, isSaving } = useProfile();
  const { toast } = useToast();

  const defaultCycleLength = useMemo(() => {
    if (typeof profile?.cycle_length === 'number') return String(profile.cycle_length);
    return '28';
  }, [profile?.cycle_length]);

  const [name, setName] = useState('');
  const [cycleLength, setCycleLength] = useState('28');
  const [lastPeriodStart, setLastPeriodStart] = useState('');
  const [workingHours, setWorkingHours] = useState('9-17');
  const [workStyle, setWorkStyle] = useState('professional');

  useEffect(() => {
    setName(profile?.name ?? '');
    setCycleLength(defaultCycleLength);
    setLastPeriodStart(profile?.last_period_start ?? '');
    setWorkingHours(profile?.preferred_hours ?? '9-17');
    setWorkStyle(profile?.work_style ?? 'professional');
  }, [profile, defaultCycleLength]);

  const handleSaveProfile = async () => {
    try {
      await updateProfile({
        name: name.trim() || null,
      });
      toast({ title: 'Saved', description: 'Profile updated successfully.' });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Could not save',
        description: e?.message ?? 'Please try again.',
      });
    }
  };

  const handleSaveCycle = async () => {
    try {
      await updateProfile({
        cycle_length: Number(cycleLength),
        last_period_start: lastPeriodStart || null,
        preferred_hours: workingHours || null,
        work_style: workStyle || null,
      });
      toast({ title: 'Saved', description: 'Cycle settings updated successfully.' });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Could not save',
        description: e?.message ?? 'Please try again.',
      });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast({ title: 'Signed out', description: 'You have been successfully signed out.' });
  };
  
  return (
    <Layout>
      <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account and preferences
          </p>
        </div>

        {/* Account */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold">Account</h2>
              <p className="text-sm text-muted-foreground">
                {user?.email ?? '—'}
              </p>
            </div>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
              Sign out
            </Button>
          </div>
        </div>
        
        {/* Profile */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Profile
          </h2>
          
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 max-w-sm" disabled={isLoading} />
            </div>
            
            <div>
              <Label>Email</Label>
              <Input type="email" value={user?.email ?? ''} readOnly className="mt-1.5 max-w-sm" />
            </div>
            
            <Button variant="soft" onClick={handleSaveProfile} disabled={isSaving || isLoading}>
              Save Changes
            </Button>
          </div>
        </div>
        
        {/* Cycle Settings */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <Moon className="w-5 h-5 text-primary" />
            Cycle Settings
          </h2>
          
          <div className="space-y-4">
            <div>
              <Label>Average Cycle Length (days)</Label>
              <Select value={cycleLength} onValueChange={setCycleLength}>
                <SelectTrigger className="mt-1.5 max-w-[180px]">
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
            </div>
            
            <div>
              <Label>Last Period Start Date</Label>
              <Input type="date" value={lastPeriodStart} onChange={(e) => setLastPeriodStart(e.target.value)} className="mt-1.5 max-w-[180px]" />
            </div>
            
            <div>
              <Label>Preferred Working Hours</Label>
              <Select value={workingHours} onValueChange={setWorkingHours}>
                <SelectTrigger className="mt-1.5 max-w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="6-14">6 AM - 2 PM (Early)</SelectItem>
                  <SelectItem value="9-17">9 AM - 5 PM (Standard)</SelectItem>
                  <SelectItem value="10-18">10 AM - 6 PM (Late)</SelectItem>
                  <SelectItem value="flexible">Flexible</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Work Style</Label>
              <Select value={workStyle} onValueChange={setWorkStyle}>
                <SelectTrigger className="mt-1.5 max-w-[220px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="freelancer">Freelancer</SelectItem>
                  <SelectItem value="entrepreneur">Entrepreneur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button variant="soft" onClick={handleSaveCycle} disabled={isSaving || isLoading}>
              Update Cycle Info
            </Button>
          </div>
        </div>
        
        {/* Disclaimer */}
        <div className="bg-energy-low/10 border border-energy-low/20 rounded-2xl p-6">
          <h3 className="font-semibold mb-2">⚠️ Important Disclaimer</h3>
          <p className="text-sm text-muted-foreground">
            CycleSync AI is a wellness planning tool designed to help you optimize productivity based on 
            general cycle patterns. It is <strong>not</strong> intended to diagnose, treat, or provide medical 
            advice for any health condition including PMS, PMDD, or other menstrual disorders. 
            Always consult a healthcare professional for medical concerns.
          </p>
        </div>
      </div>
    </Layout>
  );
}
