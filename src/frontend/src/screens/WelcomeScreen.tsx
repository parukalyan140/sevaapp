import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "../context/AppContext";
import { toast } from "sonner";
import { Phone, Zap } from "lucide-react";

export function WelcomeScreen() {
  const { setPendingPhone, setScreen } = useApp();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length !== 10) {
      toast.error("దయచేసి valid 10-digit number enter చేయండి");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setPendingPhone("+91" + cleaned);
    setLoading(false);
    setScreen("otp");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-between bg-background px-6 py-10">
      {/* Hero section */}
      <div className="flex-1 flex flex-col items-center justify-center w-full gap-8 animate-fade-in-up">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-24 h-24 rounded-2xl flex items-center justify-center shadow-card"
            style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.55 0.22 27))" }}>
            <span className="text-5xl">🙏</span>
          </div>
          <div className="text-center">
            <h1 className="font-display text-4xl font-bold text-primary">సేవాApp</h1>
            <p className="font-display text-xl font-semibold text-primary/80">SevaApp</p>
          </div>
        </div>

        {/* Tagline */}
        <div className="text-center space-y-1">
          <p className="font-display text-xl font-semibold text-foreground">మీ సేవలు మీ చేతిలో</p>
          <p className="text-muted-foreground text-sm font-body">Your services in your hands</p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 justify-center">
          {["AC రిపేర్", "ఫుడ్ డెలివరీ", "క్లీనింగ్", "డ్రైవర్స్"].map((f) => (
            <span key={f} className="px-3 py-1 rounded-full text-xs font-semibold bg-accent text-accent-foreground border border-primary/20">
              {f}
            </span>
          ))}
        </div>

        {/* Login form */}
        <div className="w-full max-w-sm space-y-4 bg-card rounded-2xl p-6 shadow-card border border-border">
          <div className="space-y-2">
            <Label htmlFor="phone" className="font-display font-semibold text-foreground text-base">
              📱 Phone Number / ఫోన్ నంబర్
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-sm select-none">
                +91
              </div>
              <Input
                id="phone"
                type="tel"
                maxLength={10}
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="pl-12 h-14 text-lg font-semibold tracking-widest bg-background"
                inputMode="numeric"
              />
            </div>
          </div>

          <Button
            className="w-full h-14 text-lg font-display font-bold rounded-xl"
            style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.55 0.22 27))" }}
            onClick={handleSendOTP}
            disabled={loading || phone.replace(/\D/g, "").length !== 10}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Sending...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Phone className="w-5 h-5" />
                OTP పంపండి / Send OTP
              </span>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Login చేయడం ద్వారా మీరు మా terms కి agree అవుతున్నారు
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-6">
        <Zap className="w-3 h-3 text-primary" />
        <span>© 2026. Built with love using </span>
        <a href="https://caffeine.ai" className="text-primary font-semibold hover:underline">caffeine.ai</a>
      </div>
    </div>
  );
}
