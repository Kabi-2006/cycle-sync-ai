import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  Calendar, 
  Brain, 
  Heart,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Zap
} from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Hero Section */}
      <section className="relative">
        {/* Background gradient */}
        <div 
          className="absolute inset-0 opacity-40"
          style={{ background: 'var(--gradient-hero)' }}
        />
        
        {/* Floating shapes */}
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-phase-follicular/20 blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-primary/15 blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/3 w-40 h-40 rounded-full bg-phase-luteal/20 blur-3xl animate-float" style={{ animationDelay: '4s' }} />
        
        {/* Header */}
        <header className="relative z-10 container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-phase-luteal flex items-center justify-center">
              <span className="text-xl">🌸</span>
            </div>
            <span className="font-display text-xl font-semibold">CycleSync AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button variant="hero">Get Started</Button>
            </Link>
          </div>
        </header>
        
        {/* Hero content */}
        <div className="relative z-10 container mx-auto px-4 pt-16 pb-24 md:pt-24 md:pb-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              AI-Powered Cycle-Aware Planning
            </div>
            
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight animate-fade-in" style={{ animationDelay: '0.1s' }}>
              Work <span className="gradient-text">with</span> your body,{' '}
              <br className="hidden md:block" />
              not against it
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
              CycleSync AI adapts your task scheduling to your biological cycle and energy patterns. 
              Get personalized daily plans that optimize productivity while honoring your natural rhythms.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <Link to="/auth?mode=signup">
                <Button variant="hero" size="xl" className="w-full sm:w-auto">
                  Start Free
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button variant="outline" size="xl" className="w-full sm:w-auto">
                See How It Works
              </Button>
            </div>
            
            {/* Trust badge */}
            <p className="mt-8 text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: '0.4s' }}>
              🔒 Your data stays private • No medical diagnosis • Science-backed approach
            </p>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Productivity that flows with you
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Stop fighting your energy patterns. CycleSync learns your rhythm and schedules 
              the right tasks at the right time.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Calendar,
                title: 'Cycle Tracking',
                description: 'Simple period logging or CSV import. We calculate your phases automatically.',
                color: 'bg-phase-menstrual/10 text-phase-menstrual',
              },
              {
                icon: Brain,
                title: 'Energy Prediction',
                description: 'AI predicts your daily energy and focus levels based on cycle patterns.',
                color: 'bg-phase-follicular/10 text-phase-follicular',
              },
              {
                icon: Zap,
                title: 'Smart Scheduling',
                description: 'Get AI-generated daily plans with optimal task timing and breaks.',
                color: 'bg-phase-ovulation/10 text-phase-ovulation',
              },
              {
                icon: BarChart3,
                title: 'Insights Dashboard',
                description: 'Track productivity patterns and see what works best for each phase.',
                color: 'bg-phase-luteal/10 text-phase-luteal',
              },
            ].map((feature, i) => (
              <div 
                key={feature.title}
                className="bg-card rounded-2xl p-6 shadow-card hover:shadow-elevated transition-all duration-300 hover:-translate-y-1 animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* How it works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              How CycleSync works
            </h2>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: '1',
                  title: 'Log your cycle',
                  description: 'Enter your last period date and average cycle length. Or upload your existing tracking data.',
                },
                {
                  step: '2',
                  title: 'Add your tasks',
                  description: 'Input your to-dos with deadlines and priorities. We categorize them by energy requirement.',
                },
                {
                  step: '3',
                  title: 'Get your plan',
                  description: 'AI generates a personalized daily schedule optimized for your current phase and energy.',
                },
              ].map((item, i) => (
                <div key={item.step} className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <span className="font-display text-2xl font-bold text-primary">{item.step}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Phase breakdown */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Every phase, optimized
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We align your workload with your natural energy cycles
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                emoji: '🌙',
                name: 'Menstrual',
                days: 'Days 1-5',
                energy: 'Low',
                best: ['Rest', 'Reflection', 'Light planning'],
                color: 'border-phase-menstrual',
                bg: 'bg-phase-menstrual/5',
              },
              {
                emoji: '🌱',
                name: 'Follicular',
                days: 'Days 6-13',
                energy: 'Rising',
                best: ['Learning', 'Brainstorming', 'New projects'],
                color: 'border-phase-follicular',
                bg: 'bg-phase-follicular/5',
              },
              {
                emoji: '☀️',
                name: 'Ovulation',
                days: 'Days 14-16',
                energy: 'Peak',
                best: ['Presentations', 'Meetings', 'Networking'],
                color: 'border-phase-ovulation',
                bg: 'bg-phase-ovulation/5',
              },
              {
                emoji: '🍂',
                name: 'Luteal',
                days: 'Days 17-28',
                energy: 'Variable',
                best: ['Execution', 'Detail work', 'Completing tasks'],
                color: 'border-phase-luteal',
                bg: 'bg-phase-luteal/5',
              },
            ].map((phase) => (
              <div 
                key={phase.name}
                className={`rounded-2xl p-6 border-2 ${phase.color} ${phase.bg}`}
              >
                <div className="text-3xl mb-3">{phase.emoji}</div>
                <h3 className="font-display text-lg font-semibold">{phase.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">{phase.days} • {phase.energy} energy</p>
                <ul className="space-y-1">
                  {phase.best.map(item => (
                    <li key={item} className="text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-3 h-3 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 mb-6">
              <Heart className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium text-primary">Start your cycle-aware journey</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
              Ready to work smarter, not harder?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join thousands of women who've transformed their productivity by 
              honoring their natural rhythms.
            </p>
            <Link to="/auth?mode=signup">
              <Button variant="hero" size="xl">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🌸</span>
              <span className="font-display font-semibold">CycleSync AI</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              ⚠️ Wellness planning tool only. Not intended for medical diagnosis or advice.
            </p>
            <p className="text-sm text-muted-foreground">
              © 2026 CycleSync AI
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
