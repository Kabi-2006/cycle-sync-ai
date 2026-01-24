import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Moon, ArrowLeft, Mail, Lock, Eye, EyeOff, Loader2, CheckCircle, User, AlertCircle, RefreshCw, KeyRound, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');
const nameSchema = z.string().min(2, 'Name must be at least 2 characters');

type AuthMode = 'login' | 'signup' | 'forgot-password' | 'reset-sent' | 'update-password' | 'verify-email' | 'reset-password-landing' | 'link-error';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');

  const initialMode = useMemo<AuthMode>(() => {
    if (modeParam === 'forgot-password') return 'forgot-password';
    if (modeParam === 'signup') return 'signup';
    if (modeParam === 'update-password') return 'update-password';
    if (modeParam === 'verify-email') return 'verify-email';
    return 'login';
  }, [modeParam]);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isProcessingLink, setIsProcessingLink] = useState(false);
  const [linkError, setLinkError] = useState<{ title: string; description: string } | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; confirmPassword?: string }>({});
  
  const { signIn, signUp, resetPassword, updatePassword, resendVerificationEmail, user, loading, isEmailVerified } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Handle email links (verification + password recovery) across both styles:
    // - PKCE: ?code=...
    // - Implicit hash: #type=recovery ...
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    const hash = url.hash || '';
    const isRecovery = hash.includes('type=recovery') || url.searchParams.get('type') === 'recovery';

    // Show dedicated landing screen while processing recovery links
    if (isRecovery && code) {
      setMode('reset-password-landing');
      setIsProcessingLink(true);
    } else if (isRecovery) {
      setMode('update-password');
    }

    if (!code) return;

    let cancelled = false;
    (async () => {
      setIsProcessingLink(true);
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (cancelled) return;
      setIsProcessingLink(false);

      if (error) {
        // Parse common error types for clearer messages
        let errorTitle = 'Link expired or invalid';
        let errorDescription = error.message;
        
        if (error.message.includes('expired') || error.message.includes('invalid')) {
          errorTitle = 'Reset link expired';
          errorDescription = 'This password reset link has expired or has already been used. Please request a new one.';
        } else if (error.message.includes('already been used') || error.message.includes('consumed')) {
          errorTitle = 'Link already used';
          errorDescription = 'This reset link has already been used. Each link can only be used once.';
        } else if (error.message.includes('not found')) {
          errorTitle = 'Invalid link';
          errorDescription = 'This reset link is invalid or malformed. Please request a new one.';
        }
        
        setLinkError({ title: errorTitle, description: errorDescription });
        setMode('link-error');
        return;
      }

      // Remove the one-time code from the URL to avoid reprocessing.
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('code');
      nextUrl.searchParams.delete('type');
      window.history.replaceState({}, '', nextUrl.toString());

      // If this was a recovery link, transition to password update form
      if (isRecovery) {
        setMode('update-password');
        toast({
          title: 'Link verified!',
          description: 'You can now set your new password.',
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [toast]);

  useEffect(() => {
    if (loading || !user) return;

    // Never redirect away while the user is completing email verification or password reset.
    if (mode === 'update-password') return;
    if (!isEmailVerified) {
      setMode('verify-email');
      return;
    }

    navigate('/dashboard');
  }, [user, loading, navigate, mode, isEmailVerified]);

  useEffect(() => {
    // Keep mode in sync with URL (helps forgot/update-password deep links).
    setMode(initialMode);
  }, [initialMode]);

  const validateForm = () => {
    const newErrors: { name?: string; email?: string; password?: string; confirmPassword?: string } = {};

    if (mode === 'signup') {
      const nameResult = nameSchema.safeParse(name.trim());
      if (!nameResult.success) {
        newErrors.name = nameResult.error.errors[0].message;
      }
    }
    
    if (mode !== 'update-password') {
      const emailResult = emailSchema.safeParse(email);
      if (!emailResult.success) {
        newErrors.email = emailResult.error.errors[0].message;
      }
    }

    if (mode !== 'forgot-password' && mode !== 'reset-sent') {
      const passwordResult = passwordSchema.safeParse(password);
      if (!passwordResult.success) {
        newErrors.password = passwordResult.error.errors[0].message;
      }
    }

    if ((mode === 'signup' || mode === 'update-password') && password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast({
              variant: 'destructive',
              title: 'Login failed',
              description: 'Invalid email or password. Please try again.',
            });
          } else {
            toast({
              variant: 'destructive',
              title: 'Login failed',
              description: error.message,
            });
          }
        } else {
          toast({
            title: 'Welcome back!',
            description: 'You have successfully logged in.',
          });
          navigate('/dashboard');
        }
      } else if (mode === 'signup') {
        const { error } = await signUp(email, password, name);
        if (error) {
          if (error.message.includes('already registered')) {
            toast({
              variant: 'destructive',
              title: 'Signup failed',
              description: 'An account with this email already exists. Please login instead.',
            });
          } else {
            toast({
              variant: 'destructive',
              title: 'Signup failed',
              description: error.message,
            });
          }
        } else {
          // Show verification email sent screen
          setMode('verify-email');
        }
      } else if (mode === 'forgot-password') {
        const { error } = await resetPassword(email);
        if (error) {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: error.message,
          });
        } else {
          setMode('reset-sent');
        }
      } else if (mode === 'update-password') {
        const { error } = await updatePassword(password);
        if (error) {
          toast({
            variant: 'destructive',
            title: 'Error updating password',
            description: error.message,
          });
        } else {
          toast({
            title: 'Password updated!',
            description: 'Your password has been successfully changed.',
          });
          navigate('/dashboard');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-phase-follicular/10 to-phase-luteal/10 flex flex-col">
      {/* Header */}
      <header className="p-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to home</span>
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                <Moon className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                CycleSync AI
              </span>
            </div>
            <h1 className="font-display text-xl font-semibold">
              {mode === 'login' && 'Welcome back'}
              {mode === 'signup' && 'Create your account'}
              {mode === 'forgot-password' && 'Reset your password'}
              {mode === 'reset-sent' && 'Check your email'}
              {mode === 'update-password' && 'Set new password'}
              {mode === 'verify-email' && 'Verify your email'}
              {mode === 'reset-password-landing' && 'Resetting your password'}
              {mode === 'link-error' && 'Something went wrong'}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {mode === 'login' && 'Sign in to continue your journey'}
              {mode === 'signup' && 'Start optimizing your productivity'}
              {mode === 'forgot-password' && "Enter your email and we'll send you a reset link"}
              {mode === 'reset-sent' && 'Click the link in your email to reset your password'}
              {mode === 'update-password' && 'Enter your new password below'}
              {mode === 'verify-email' && 'We sent you a verification link'}
              {mode === 'reset-password-landing' && 'Please wait while we verify your link'}
              {mode === 'link-error' && 'We couldn\'t process your request'}
            </p>
          </div>

          {/* Email verification status banner for logged-in users */}
          {user && !isEmailVerified && mode === 'login' && (
            <Alert className="mb-4 border-warning/50 bg-warning/10">
              <AlertCircle className="h-4 w-4 text-warning" />
              <AlertDescription className="text-warning-foreground flex items-center justify-between gap-2">
                <span>Your email is not verified.</span>
                <button
                  onClick={async () => {
                    if (!user?.email) return;
                    setIsResending(true);
                    const { error } = await resendVerificationEmail(user.email);
                    setIsResending(false);
                    if (error) {
                      toast({ variant: 'destructive', title: 'Error', description: error.message });
                    } else {
                      toast({ title: 'Verification email sent!', description: 'Check your inbox.' });
                    }
                  }}
                  disabled={isResending}
                  className="text-sm font-medium underline hover:no-underline flex items-center gap-1"
                >
                  {isResending ? <RefreshCw className="w-3 h-3 animate-spin" /> : null}
                  Resend
                </button>
              </AlertDescription>
            </Alert>
          )}

          {/* Form */}
          <div className="bg-card rounded-3xl shadow-card p-6 md:p-8">
            {/* Reset Password Landing - Processing Link */}
            {mode === 'reset-password-landing' ? (
              <div className="text-center py-8">
                <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                  {isProcessingLink ? (
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                  ) : (
                    <KeyRound className="w-10 h-10 text-primary" />
                  )}
                </div>
                <h3 className="font-semibold text-lg mb-2">Verifying your reset link</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Please wait while we verify your password reset link...
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>This should only take a moment</span>
                </div>
              </div>
            ) : mode === 'link-error' ? (
              /* Link Error Screen */
              <div className="text-center py-6">
                <div className="w-20 h-20 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-6">
                  <XCircle className="w-10 h-10 text-destructive" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{linkError?.title || 'Link Error'}</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  {linkError?.description || 'There was a problem with your reset link.'}
                </p>
                <div className="space-y-3">
                  <Button
                    onClick={() => {
                      setLinkError(null);
                      setMode('forgot-password');
                    }}
                    className="w-full"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Request New Reset Link
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => {
                      setLinkError(null);
                      setMode('login');
                    }}
                    className="w-full"
                  >
                    Back to Login
                  </Button>
                </div>
              </div>
            ) : mode === 'verify-email' ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Check your inbox</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  We've sent a verification link to <strong>{email}</strong>. 
                  Click the link in your email to verify your account.
                </p>
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    onClick={async () => {
                      if (!email) return;
                      setIsResending(true);
                      const { error } = await resendVerificationEmail(email);
                      setIsResending(false);
                      if (error) {
                        toast({ variant: 'destructive', title: 'Error', description: error.message });
                      } else {
                        toast({ title: 'Verification email sent!', description: 'Check your inbox.' });
                      }
                    }}
                    disabled={isResending}
                    className="w-full"
                  >
                    {isResending ? (
                      <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Mail className="w-4 h-4 mr-2" />
                    )}
                    Resend Verification Email
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setMode('login')}
                    className="w-full"
                  >
                    Back to Login
                  </Button>
                </div>
              </div>
            ) : mode === 'reset-sent' ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-energy-high/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-energy-high" />
                </div>
                <h3 className="font-semibold mb-2">Email sent!</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  We've sent a password reset link to <strong>{email}</strong>. 
                  Check your inbox and click the link to set a new password.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => setMode('login')}
                  className="w-full"
                >
                  Back to Login
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name (signup only) */}
                {mode === 'signup' && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={`pl-10 ${errors.name ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-sm text-destructive">{errors.name}</p>
                    )}
                  </div>
                )}

                {/* Email (not shown for update-password) */}
                {mode !== 'update-password' && (
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`pl-10 ${errors.email ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email}</p>
                    )}
                  </div>
                )}

                {/* Password (not shown for forgot-password) */}
                {mode !== 'forgot-password' && (
                  <div className="space-y-2">
                    <Label htmlFor="password">
                      {mode === 'update-password' ? 'New Password' : 'Password'}
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`pl-10 pr-10 ${errors.password ? 'border-destructive' : ''}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password}</p>
                    )}
                  </div>
                )}

                {/* Confirm Password (for signup and update-password) */}
                {(mode === 'signup' || mode === 'update-password') && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`pl-10 ${errors.confirmPassword ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-sm text-destructive">{errors.confirmPassword}</p>
                    )}
                  </div>
                )}

                {/* Forgot password link (only for login) */}
                {mode === 'login' && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setMode('forgot-password')}
                      className="text-sm text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {/* Submit button */}
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      {mode === 'login' && 'Sign In'}
                      {mode === 'signup' && 'Create Account'}
                      {mode === 'forgot-password' && 'Send Reset Link'}
                      {mode === 'update-password' && 'Update Password'}
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* Toggle mode */}
            {mode !== 'reset-sent' && mode !== 'verify-email' && mode !== 'reset-password-landing' && mode !== 'link-error' && (
              <div className="mt-6 text-center text-sm">
                {mode === 'login' && (
                  <p className="text-muted-foreground">
                    Don't have an account?{' '}
                    <button
                      onClick={() => setMode('signup')}
                      className="text-primary font-medium hover:underline"
                    >
                      Sign up
                    </button>
                  </p>
                )}
                {mode === 'signup' && (
                  <p className="text-muted-foreground">
                    Already have an account?{' '}
                    <button
                      onClick={() => setMode('login')}
                      className="text-primary font-medium hover:underline"
                    >
                      Sign in
                    </button>
                  </p>
                )}
                {mode === 'forgot-password' && (
                  <p className="text-muted-foreground">
                    Remember your password?{' '}
                    <button
                      onClick={() => setMode('login')}
                      className="text-primary font-medium hover:underline"
                    >
                      Sign in
                    </button>
                  </p>
                )}
                {mode === 'update-password' && (
                  <p className="text-muted-foreground">
                    Changed your mind?{' '}
                    <button
                      onClick={() => navigate('/dashboard')}
                      className="text-primary font-medium hover:underline"
                    >
                      Go to dashboard
                    </button>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-center text-muted-foreground mt-6 px-4">
            By continuing, you agree to CycleSync AI's Terms of Service and acknowledge our Privacy Policy. 
            This is a wellness tool, not medical advice.
          </p>
        </div>
      </main>
    </div>
  );
}