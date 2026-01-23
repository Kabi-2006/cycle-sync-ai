import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { 
  Smartphone, 
  Watch, 
  Upload, 
  CheckCircle2, 
  ExternalLink,
  CloudOff
} from 'lucide-react';

const integrations = [
  {
    id: 'google-fit',
    name: 'Google Fit',
    description: 'Sync sleep, steps, and heart rate data',
    icon: '🏃',
    status: 'available',
    connected: false,
  },
  {
    id: 'apple-health',
    name: 'Apple Health',
    description: 'Import health metrics from your iPhone',
    icon: '❤️',
    status: 'available',
    connected: false,
  },
  {
    id: 'fitbit',
    name: 'Fitbit',
    description: 'Track sleep patterns and activity levels',
    icon: '⌚',
    status: 'coming-soon',
    connected: false,
  },
  {
    id: 'oura',
    name: 'Oura Ring',
    description: 'Advanced sleep and readiness tracking',
    icon: '💍',
    status: 'coming-soon',
    connected: false,
  },
];

export default function Integrations() {
  return (
    <Layout>
      <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Integrations</h1>
          <p className="text-muted-foreground mt-1">
            Connect health sources to improve energy predictions
          </p>
        </div>
        
        {/* Info card */}
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
          <h3 className="font-display text-lg font-semibold mb-2">Why connect health data?</h3>
          <p className="text-sm text-muted-foreground">
            When you connect your wearable or health app, CycleSync can use your real sleep, activity, 
            and heart rate data to calculate a more accurate daily Readiness Score. Without integrations, 
            we estimate your energy based on typical cycle patterns.
          </p>
        </div>
        
        {/* Health integrations */}
        <div>
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <Watch className="w-5 h-5 text-primary" />
            Health Apps & Wearables
          </h2>
          
          <div className="grid gap-4">
            {integrations.map((integration) => (
              <div 
                key={integration.id}
                className="bg-card rounded-2xl p-5 shadow-card flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-2xl">
                    {integration.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{integration.name}</h3>
                      {integration.status === 'coming-soon' && (
                        <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{integration.description}</p>
                  </div>
                </div>
                
                {integration.status === 'available' ? (
                  integration.connected ? (
                    <div className="flex items-center gap-2 text-energy-high">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">Connected</span>
                    </div>
                  ) : (
                    <Button variant="soft">
                      Connect
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )
                ) : (
                  <Button variant="outline" disabled>
                    <CloudOff className="w-4 h-4" />
                    Notify Me
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Manual upload */}
        <div>
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary" />
            Manual Data Upload
          </h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card rounded-2xl p-6 shadow-card border-2 border-dashed border-border hover:border-primary/30 transition-colors cursor-pointer group">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/10 transition-colors">
                  <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <h3 className="font-semibold mb-2">Upload Period Log CSV</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Import your cycle history from period tracking apps
                </p>
                <Button variant="outline" size="sm">
                  Select File
                </Button>
              </div>
            </div>
            
            <div className="bg-card rounded-2xl p-6 shadow-card border-2 border-dashed border-border hover:border-primary/30 transition-colors cursor-pointer group">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/10 transition-colors">
                  <Smartphone className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <h3 className="font-semibold mb-2">Upload Health Export</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Weekly/monthly export from Apple Health or Google Fit
                </p>
                <Button variant="outline" size="sm">
                  Select File
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sync status */}
        <div className="bg-muted/30 rounded-2xl p-6">
          <h3 className="font-semibold mb-2">Data Sync Status</h3>
          <p className="text-sm text-muted-foreground">
            No integrations connected. Your readiness score is currently based on cycle phase predictions only.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Last updated: Never
          </p>
        </div>
      </div>
    </Layout>
  );
}
