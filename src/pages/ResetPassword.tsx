import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff } from "lucide-react";

export default function ResetPassword() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [ready, setReady] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let mounted = true;

    const exchangeRecoveryTokens = async () => {
      // Supabase may place recovery tokens in the URL hash or query.
      const hash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash;
      const hashParams = new URLSearchParams(hash);
      const searchParams = new URLSearchParams(window.location.search);

      const access_token = hashParams.get("access_token") ?? searchParams.get("access_token");
      const refresh_token = hashParams.get("refresh_token") ?? searchParams.get("refresh_token");
      const type = hashParams.get("type") ?? searchParams.get("type");

      if (access_token && refresh_token && type === "recovery") {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (!mounted) return;
        if (error) {
          setLinkError(error.message);
          setVerifying(false);
          return;
        }
        setReady(true);
        setVerifying(false);
        // Clean tokens from URL so a refresh doesn't try to reuse them.
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        return;
      }

      // If there are no hash tokens, check whether we already have an active session.
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (data.session) {
        setReady(true);
      } else {
        setLinkError("This reset link is invalid or has expired. Please request a new one.");
      }
      setVerifying(false);
    };

    exchangeRecoveryTokens();

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" || !!newSession) {
        setReady(true);
        setVerifying(false);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ variant: "destructive", title: "Password too short", description: "Use at least 6 characters." });
      return;
    }
    if (password !== confirm) {
      toast({ variant: "destructive", title: "Passwords don't match", description: "Please enter the same password twice." });
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast({ variant: "destructive", title: "Could not update password", description: error.message });
      return;
    }
    setDone(true);
    toast({ title: "Password updated", description: "Your password has been reset. You're signed in." });
    setTimeout(() => navigate("/dashboard", { replace: true }), 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-10">
      <div className="absolute inset-0 opacity-40 -z-10" style={{ background: "var(--gradient-hero)" }} />
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-phase-luteal flex items-center justify-center">
            <span className="text-xl">🌸</span>
          </div>
          <span className="font-display text-xl font-semibold">MenoMate AI</span>
        </Link>

        <div className="bg-card rounded-2xl p-6 md:p-8 shadow-elevated">
          <h1 className="font-display text-2xl font-bold text-center">Set a new password</h1>
          <p className="text-sm text-muted-foreground text-center mt-1 mb-6">
            Choose a strong password for your account.
          </p>

          {verifying ? (
            <p className="text-sm text-muted-foreground text-center">
              Verifying reset link… If nothing happens, request a new link from the{" "}
              <Link to="/forgot-password" className="text-primary hover:underline">forgot password</Link> page.
            </p>
          ) : linkError ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-destructive">{linkError}</p>
              <Link to="/forgot-password">
                <Button variant="outline" className="w-full">Request new reset link</Button>
              </Link>
            </div>
          ) : done ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                Your password has been updated. Redirecting you to your dashboard…
              </p>
              <Link to="/dashboard">
                <Button variant="hero" className="w-full">Go to dashboard</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password">New password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <Label htmlFor="confirm">Confirm new password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="confirm"
                    type={showConfirm ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" variant="hero" className="w-full" disabled={busy}>
                {busy ? "Updating…" : "Update password"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

