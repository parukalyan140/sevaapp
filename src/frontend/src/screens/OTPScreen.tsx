import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "../context/AppContext";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useActor } from "../hooks/useActor";

export function OTPScreen() {
  const { pendingPhone, setScreen, setCurrentUser } = useApp();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const { actor } = useActor();

  const handleVerify = async () => {
    if (otp.length !== 4) {
      toast.error("4-digit OTP enter చేయండి");
      return;
    }
    setLoading(true);
    // Simulate OTP verification - any 4 digits accepted
    await new Promise((r) => setTimeout(r, 700));

    try {
      // Check if user exists in backend
      if (actor) {
        const profile = await actor.getCallerUserProfile();
        if (profile) {
          setCurrentUser(profile);
          setScreen("home");
          toast.success(`Welcome back, ${profile.name}! 👋`);
        } else {
          // New user - go to registration
          setScreen("register");
        }
      } else {
        // No actor yet, go to register
        setScreen("register");
      }
    } catch {
      setScreen("register");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 pt-8">
        <button
          type="button"
          onClick={() => setScreen("welcome")}
          className="w-10 h-10 rounded-xl flex items-center justify-center bg-muted hover:bg-muted/80 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h2 className="font-display font-bold text-xl text-foreground">OTP Verify</h2>
          <p className="text-sm text-muted-foreground">నిర్ధారించండి</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8 animate-fade-in-up">
        {/* Icon */}
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.55 0.22 27))" }}>
          <ShieldCheck className="w-10 h-10 text-white" />
        </div>

        {/* Info */}
        <div className="text-center">
          <h3 className="font-display font-bold text-2xl text-foreground">OTP Enter చేయండి</h3>
          <p className="text-muted-foreground mt-1">
            {pendingPhone} కి OTP పంపబడింది
          </p>
          <p className="text-xs text-muted-foreground mt-1">(Demo: any 4-digit code works)</p>
        </div>

        {/* OTP Input */}
        <div className="w-full max-w-sm space-y-4">
          <div className="space-y-2">
            <Label className="font-display font-semibold text-base">OTP Code</Label>
            <Input
              type="number"
              maxLength={4}
              placeholder="• • • •"
              value={otp}
              onChange={(e) => setOtp(e.target.value.slice(0, 4))}
              className="h-16 text-3xl text-center tracking-[1.5rem] font-bold"
              inputMode="numeric"
            />
          </div>

          <Button
            className="w-full h-14 text-lg font-display font-bold rounded-xl"
            style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.55 0.22 27))" }}
            onClick={handleVerify}
            disabled={loading || otp.length !== 4}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Verifying...
              </span>
            ) : (
              "✓ Verify & Continue"
            )}
          </Button>

          <button
            type="button"
            className="w-full text-center text-sm text-primary font-semibold py-2"
            onClick={() => {
              toast.success("OTP resent! (demo mode)");
            }}
          >
            OTP మళ్ళీ పంపండి / Resend OTP
          </button>
        </div>
      </div>
    </div>
  );
}
