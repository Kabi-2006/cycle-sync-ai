import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  CheckSquare, 
  Sparkles, 
  Calendar, 
  Link as LinkIcon, 
  Settings,
  Menu,
  X,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: Home },
  { path: '/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/plan', label: 'AI Planner', icon: Sparkles },
  { path: '/insights', label: 'Insights', icon: Calendar },
  { path: '/integrations', label: 'Integrations', icon: LinkIcon },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Navigation() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  
  const handleSignOut = async () => {
    await signOut();
    toast({
      title: 'Signed out',
      description: 'You have been successfully signed out.',
    });
  };
  
  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-sidebar border-r border-sidebar-border flex-col p-4">
        <Link to="/" className="flex items-center gap-3 px-3 py-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-phase-luteal flex items-center justify-center">
            <span className="text-xl">🌸</span>
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold">CycleSync</h1>
            <span className="text-xs text-muted-foreground">AI Planner</span>
          </div>
        </Link>
        
        <div className="flex-1 space-y-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  isActive 
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground' 
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
        
        <div className="pt-4 border-t border-sidebar-border space-y-3">
          {user && (
            <div className="px-3 py-2">
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              <button 
                onClick={handleSignOut}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mt-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
          <div className="px-3 py-2 text-xs text-muted-foreground">
            <p>💡 Wellness planning tool</p>
            <p className="mt-1">Not medical advice</p>
          </div>
        </div>
      </nav>
      
      {/* Mobile Navigation */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-phase-luteal flex items-center justify-center">
              <span className="text-lg">🌸</span>
            </div>
            <span className="font-display font-semibold">CycleSync</span>
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
        
        {mobileOpen && (
          <div className="absolute top-full left-0 right-0 bg-background border-b border-border p-4 space-y-1 animate-fade-in">
            {navItems.map(item => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive 
                      ? 'bg-accent text-accent-foreground' 
                      : 'text-foreground hover:bg-accent/50'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
            {user && (
              <button 
                onClick={() => {
                  handleSignOut();
                  setMobileOpen(false);
                }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground w-full"
              >
                <LogOut className="w-5 h-5" />
                Sign out
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
