import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Bell, 
  Shield, 
  Download, 
  Trash2,
  Moon,
  Sun
} from 'lucide-react';

export default function Settings() {
  const [cycleLength, setCycleLength] = useState('28');
  const [workingHours, setWorkingHours] = useState('9-17');
  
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
        
        {/* Profile */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Profile
          </h2>
          
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input defaultValue="Sarah" className="mt-1.5 max-w-sm" />
            </div>
            
            <div>
              <Label>Email</Label>
              <Input type="email" defaultValue="sarah@example.com" className="mt-1.5 max-w-sm" />
            </div>
            
            <Button variant="soft">Save Changes</Button>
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
              <Input type="date" defaultValue="2026-01-10" className="mt-1.5 max-w-[180px]" />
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
            
            <Button variant="soft">Update Cycle Info</Button>
          </div>
        </div>
        
        {/* Notifications */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Daily Plan Reminder</p>
                <p className="text-sm text-muted-foreground">Get reminded to generate your daily plan</p>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Phase Change Alerts</p>
                <p className="text-sm text-muted-foreground">Notify when entering a new cycle phase</p>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Wellbeing Tips</p>
                <p className="text-sm text-muted-foreground">Daily wellness suggestions based on your phase</p>
              </div>
              <Switch />
            </div>
          </div>
        </div>
        
        {/* Privacy */}
        <div className="bg-card rounded-2xl p-6 shadow-card">
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Privacy & Data
          </h2>
          
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Your health data is encrypted and stored securely. We never share your personal information with third parties.
            </p>
            
            <div className="flex flex-wrap gap-3">
              <Button variant="outline">
                <Download className="w-4 h-4" />
                Export My Data
              </Button>
              <Button variant="outline" className="text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4" />
                Delete Account
              </Button>
            </div>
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
