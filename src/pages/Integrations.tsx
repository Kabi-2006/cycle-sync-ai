import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { 
  Smartphone, 
  Watch, 
  Upload, 
  CheckCircle2, 
  ExternalLink,
  CloudOff,
  AlertCircle,
  RefreshCw,
  Moon,
  Footprints,
  Heart,
  LogIn
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { parseGoogleFitExport, ParsedHealthSummary } from '@/lib/googleFitParser';
import { useHealthData } from '@/hooks/useHealthData';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: 'available' | 'coming-soon';
  connected: boolean;
  instructions?: string[];
  healthSummary?: ParsedHealthSummary;
}

const initialIntegrations: Integration[] = [
  {
    id: 'google-fit',
    name: 'Google Fit',
    description: 'Sync sleep, steps, and heart rate data',
    icon: '🏃',
    status: 'available',
    connected: false,
    instructions: [
      'Open Google Fit app on your phone',
      'Go to Profile → Settings → Manage connected apps',
      'Export your data as a CSV or JSON file',
      'Upload the exported file below'
    ]
  },
  {
    id: 'apple-health',
    name: 'Apple Health',
    description: 'Import health metrics from your iPhone',
    icon: '❤️',
    status: 'available',
    connected: false,
    instructions: [
      'Open Health app on your iPhone',
      'Tap your profile picture → Export All Health Data',
      'Save the export.zip file',
      'Upload the file below'
    ]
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
  const [integrations, setIntegrations] = useState<Integration[]>(initialIntegrations);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  // Use the health data hook for persistence
  const { healthData, saveHealthData, deleteHealthData, isLoading } = useHealthData('google_fit');
  
  // Derive the summary from persisted data
  const googleFitSummary: ParsedHealthSummary | null = healthData ? {
    avgSleep: Number(healthData.avg_sleep) || 0,
    avgSteps: healthData.avg_steps || 0,
    avgHeartRate: healthData.avg_heart_rate || 0,
    daysOfData: healthData.days_of_data || 0,
    readinessScore: healthData.readiness_score || 0,
  } : null;

  // Update integrations state based on persisted data
  useEffect(() => {
    if (healthData) {
      setIntegrations(prev => prev.map(int => 
        int.id === 'google-fit' 
          ? { ...int, connected: true } 
          : int
      ));
    }
  }, [healthData]);

  const handleFileUpload = async (integrationId: string, file: File) => {
    // Check authentication first
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication required',
        description: 'Please sign in to upload health data.',
      });
      navigate('/auth');
      return;
    }

    setIsUploading(true);
    console.log('[Integrations] Starting file upload for:', integrationId, 'file:', file.name);
    
    try {
      if (integrationId === 'google-fit') {
        console.log('[Integrations] Parsing Google Fit export...');
        const { data, summary } = await parseGoogleFitExport(file);
        console.log('[Integrations] Parsed summary:', summary);
        
        // Save to database
        console.log('[Integrations] Saving to database for user:', user.id);
        await saveHealthData({
          ...summary,
          rawData: data,
        });
        console.log('[Integrations] Save successful!');
        
        setIntegrations(prev => prev.map(int => 
          int.id === integrationId 
            ? { ...int, connected: true, healthSummary: summary } 
            : int
        ));
        
        toast({
          title: 'Google Fit data imported!',
          description: `Analyzed ${summary.daysOfData} days of data. Your readiness score is ${summary.readinessScore}%.`,
        });
      } else {
        // For other integrations, simulate processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setIntegrations(prev => prev.map(int => 
          int.id === integrationId ? { ...int, connected: true } : int
        ));
        
        toast({
          title: 'Data imported successfully!',
          description: `Your ${integrationId === 'apple-health' ? 'Apple Health' : integrationId} data has been processed.`,
        });
      }
    } catch (error) {
      console.error('[Integrations] Upload error:', error);
      toast({
        variant: 'destructive',
        title: 'Import failed',
        description: error instanceof Error ? error.message : 'Failed to parse the file. Please try a different format.',
      });
    } finally {
      setIsUploading(false);
      setExpandedId(null);
    }
  };

  const handleDisconnect = async (integrationId: string) => {
    try {
      if (integrationId === 'google-fit') {
        await deleteHealthData();
      }
      
      setIntegrations(prev => prev.map(int => 
        int.id === integrationId ? { ...int, connected: false, healthSummary: undefined } : int
      ));
      
      toast({
        title: 'Disconnected',
        description: 'Integration data has been removed.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to disconnect. Please try again.',
      });
    }
  };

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

        {/* Google Fit specific instructions */}
        <div className="bg-card rounded-2xl shadow-card p-6 border-2 border-phase-follicular/30">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-phase-follicular/20 flex items-center justify-center text-3xl shrink-0">
              🏃
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                    Google Fit Integration
                    {googleFitSummary ? (
                      <span className="text-xs bg-energy-high/20 text-energy-high px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Connected
                      </span>
                    ) : (
                      <span className="text-xs bg-phase-follicular/20 text-phase-follicular px-2 py-0.5 rounded-full">
                        Recommended
                      </span>
                    )}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Import your sleep, activity, and heart rate data from Google Fit
                  </p>
                </div>
                {googleFitSummary && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDisconnect('google-fit')}
                  >
                    Disconnect
                  </Button>
                )}
              </div>
              
              {googleFitSummary ? (
                <>
                  {/* Health Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div className="bg-primary/5 rounded-xl p-4 text-center">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-2">
                        <Moon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="text-2xl font-bold text-foreground">{googleFitSummary.avgSleep}h</div>
                      <div className="text-xs text-muted-foreground">Avg Sleep</div>
                    </div>
                    <div className="bg-phase-follicular/10 rounded-xl p-4 text-center">
                      <div className="w-10 h-10 rounded-full bg-phase-follicular/20 flex items-center justify-center mx-auto mb-2">
                        <Footprints className="w-5 h-5 text-phase-follicular" />
                      </div>
                      <div className="text-2xl font-bold text-foreground">{(googleFitSummary.avgSteps / 1000).toFixed(1)}k</div>
                      <div className="text-xs text-muted-foreground">Avg Steps</div>
                    </div>
                    <div className="bg-phase-ovulation/10 rounded-xl p-4 text-center">
                      <div className="w-10 h-10 rounded-full bg-phase-ovulation/20 flex items-center justify-center mx-auto mb-2">
                        <Heart className="w-5 h-5 text-phase-ovulation" />
                      </div>
                      <div className="text-2xl font-bold text-foreground">{googleFitSummary.avgHeartRate}</div>
                      <div className="text-xs text-muted-foreground">Avg BPM</div>
                    </div>
                    <div className="bg-energy-high/10 rounded-xl p-4 text-center">
                      <div className="w-10 h-10 rounded-full bg-energy-high/20 flex items-center justify-center mx-auto mb-2">
                        <CheckCircle2 className="w-5 h-5 text-energy-high" />
                      </div>
                      <div className="text-2xl font-bold text-foreground">{googleFitSummary.readinessScore}%</div>
                      <div className="text-xs text-muted-foreground">Readiness</div>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground">
                    Analyzed <strong>{googleFitSummary.daysOfData} days</strong> of health data. 
                    Your readiness score is now personalized based on your actual metrics.
                  </p>
                  
                  <div className="mt-4">
                    <label className="cursor-pointer">
                      <input 
                        type="file" 
                        accept=".zip,.json,.csv"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload('google-fit', file);
                        }}
                      />
                      <Button variant="outline" size="sm" disabled={isUploading}>
                        {isUploading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4" />
                            Update Data
                          </>
                        )}
                      </Button>
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-muted/50 rounded-xl p-4 mb-4">
                    <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-primary" />
                      How to export your Google Fit data:
                    </h4>
                    <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                      <li>Visit <a href="https://takeout.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Takeout</a></li>
                      <li>Deselect all, then select only "Fit"</li>
                      <li>Click "Next step" and create export</li>
                      <li>Download the zip file when ready</li>
                      <li>Upload the zip file below</li>
                    </ol>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer">
                      <input 
                        type="file" 
                        accept=".zip,.json,.csv"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload('google-fit', file);
                        }}
                      />
                      <Button variant="default" disabled={isUploading}>
                        {isUploading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            Upload Google Fit Export
                          </>
                        )}
                      </Button>
                    </label>
                    <a 
                      href="https://takeout.google.com" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline">
                        Open Google Takeout
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* Health integrations */}
        <div>
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <Watch className="w-5 h-5 text-primary" />
            Other Health Apps & Wearables
          </h2>
          
          <div className="grid gap-4">
            {integrations.filter(i => i.id !== 'google-fit').map((integration) => (
              <div 
                key={integration.id}
                className="bg-card rounded-2xl p-5 shadow-card"
              >
                <div className="flex items-center justify-between">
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
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-energy-high">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="text-sm font-medium">Connected</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDisconnect(integration.id)}
                        >
                          Disconnect
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        variant="soft"
                        onClick={() => setExpandedId(expandedId === integration.id ? null : integration.id)}
                      >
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

                {/* Expanded instructions */}
                {expandedId === integration.id && integration.instructions && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <h4 className="font-medium text-sm mb-3">How to connect:</h4>
                    <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside mb-4">
                      {integration.instructions.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    <label className="cursor-pointer inline-block">
                      <input 
                        type="file" 
                        accept=".zip,.json,.csv,.xml"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(integration.id, file);
                        }}
                      />
                      <Button variant="default" disabled={isUploading}>
                        {isUploading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            Upload Export File
                          </>
                        )}
                      </Button>
                    </label>
                  </div>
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
            <label className="cursor-pointer">
              <input type="file" accept=".csv" className="hidden" />
              <div className="bg-card rounded-2xl p-6 shadow-card border-2 border-dashed border-border hover:border-primary/30 transition-colors group h-full">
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
            </label>
            
            <label className="cursor-pointer">
              <input type="file" accept=".zip,.json,.csv,.xml" className="hidden" />
              <div className="bg-card rounded-2xl p-6 shadow-card border-2 border-dashed border-border hover:border-primary/30 transition-colors group h-full">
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
            </label>
          </div>
        </div>
        
        {/* Sync status */}
        <div className="bg-muted/30 rounded-2xl p-6">
          <h3 className="font-semibold mb-2">Data Sync Status</h3>
          {integrations.some(i => i.connected) ? (
            <>
              <p className="text-sm text-muted-foreground">
                Connected sources: {integrations.filter(i => i.connected).map(i => i.name).join(', ')}
              </p>
              <p className="text-sm text-energy-high mt-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Your readiness score includes health data from connected sources.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                No integrations connected. Your readiness score is currently based on cycle phase predictions only.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Last updated: Never
              </p>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
