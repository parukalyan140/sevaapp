import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "../context/AppContext";
import { toast } from "sonner";
import { ArrowLeft, User, Briefcase, Gift } from "lucide-react";
import { Variant_customer_worker } from "../backend.d";
import { useCreateUserProfile } from "../hooks/useQueries";
import { useActor } from "../hooks/useActor";

function generateReferralCode(phone: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const seed = phone.slice(-6);
  let code = "SEVA";
  for (let i = 0; i < 4; i++) {
    code += chars[parseInt(seed[i] || "0") % chars.length];
  }
  return code;
}

export function RegisterScreen() {
  const { pendingPhone, setScreen, setCurrentUser } = useApp();
  const [name, setName] = useState("");
  const [aadhar, setAadhar] = useState("");
  const [role, setRole] = useState<Variant_customer_worker>(Variant_customer_worker.customer);
  const [referralCode, setReferralCode] = useState("");
  const [showReferralBonus, setShowReferralBonus] = useState(false);
  const { mutateAsync: createUserProfile, isPending } = useCreateUserProfile();
  const { actor } = useActor();

  const handleReferralChange = (val: string) => {
    setReferralCode(val.toUpperCase());
    setShowReferralBonus(val.length >= 8);
  };

  const handleRegister = async () => {
    if (!name.trim()) { toast.error("పేరు enter చేయండి"); return; }
    if (aadhar.replace(/\D/g, "").length !== 12) { toast.error("12-digit Aadhaar number enter చేయండి"); return; }

    try {
      const myReferralCode = generateReferralCode(pendingPhone + Date.now());
      let userId: bigint;

      if (actor) {
        userId = await createUserProfile({
          name: name.trim(),
          aadhar: aadhar.replace(/\D/g, ""),
          role,
          phone: pendingPhone,
          referralCode: myReferralCode,
          referredBy: referralCode.trim() || null,
        });
      } else {
        userId = BigInt(Date.now());
      }

      const newUser = {
        id: userId,
        name: name.trim(),
        phone: pendingPhone,
        aadhar: aadhar.replace(/\D/g, ""),
        role,
        walletBalance: referralCode.trim() ? 30 : 0,
        referralCode: myReferralCode,
        referredBy: referralCode.trim() || undefined,
      };

      setCurrentUser(newUser);

      if (role === Variant_customer_worker.worker) {
        setScreen("workerSetup");
      } else {
        toast.success("Registration successful! 🎉");
        setScreen("home");
      }
    } catch (e) {
      toast.error("Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 pt-8">
        <button
          type="button"
          onClick={() => setScreen("otp")}
          className="w-10 h-10 rounded-xl flex items-center justify-center bg-muted hover:bg-muted/80 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h2 className="font-display font-bold text-xl text-foreground">Registration</h2>
          <p className="text-sm text-muted-foreground">నమోదు చేయండి</p>
        </div>
      </div>

      <div className="flex-1 px-6 py-4 space-y-5 animate-fade-in-up overflow-y-auto pb-10">
        {/* Name */}
        <div className="space-y-2">
          <Label className="font-display font-semibold text-base flex items-center gap-2">
            <User className="w-4 h-4 text-primary" /> పేరు / Full Name
          </Label>
          <Input
            placeholder="మీ పేరు"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-13 text-base"
          />
        </div>

        {/* Aadhaar */}
        <div className="space-y-2">
          <Label className="font-display font-semibold text-base flex items-center gap-2">
            🪪 Aadhaar Number
          </Label>
          <Input
            placeholder="xxxx xxxx xxxx"
            value={aadhar}
            onChange={(e) => setAadhar(e.target.value.replace(/\D/g, "").slice(0, 12))}
            className="h-13 text-base tracking-widest"
            inputMode="numeric"
            maxLength={12}
          />
          <p className="text-xs text-muted-foreground">12-digit Aadhaar number</p>
        </div>

        {/* Role Selection */}
        <div className="space-y-3">
          <Label className="font-display font-semibold text-base">Role ఎంచుకోండి</Label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole(Variant_customer_worker.customer)}
              className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                role === Variant_customer_worker.customer
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card"
              }`}
            >
              <span className="text-3xl">🛒</span>
              <span className="font-display font-bold text-sm">కస్టమర్</span>
              <span className="text-xs text-muted-foreground">Customer</span>
            </button>
            <button
              type="button"
              onClick={() => setRole(Variant_customer_worker.worker)}
              className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                role === Variant_customer_worker.worker
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card"
              }`}
            >
              <span className="text-3xl">👷</span>
              <span className="font-display font-bold text-sm">వర్కర్</span>
              <span className="text-xs text-muted-foreground">Worker</span>
            </button>
          </div>
        </div>

        {/* Referral Code */}
        <div className="space-y-2">
          <Label className="font-display font-semibold text-base flex items-center gap-2">
            <Gift className="w-4 h-4 text-primary" /> రెఫరల్ కోడ్ (Optional)
          </Label>
          <Input
            placeholder="SEVA1234 (optional)"
            value={referralCode}
            onChange={(e) => handleReferralChange(e.target.value)}
            className="h-13 text-base uppercase"
            maxLength={12}
          />
          {showReferralBonus && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200 animate-fade-in-up">
              <span className="text-green-600 font-bold text-sm">🎁 Referral code valid! ₹30 bonus referrer కి add అవుతుంది!</span>
            </div>
          )}
        </div>

        <Button
          className="w-full h-14 text-lg font-display font-bold rounded-xl mt-4"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.55 0.22 27))" }}
          onClick={handleRegister}
          disabled={isPending || !name.trim() || aadhar.length !== 12}
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Registering...
            </span>
          ) : (
            "Register చేయండి →"
          )}
        </Button>
      </div>
    </div>
  );
}
