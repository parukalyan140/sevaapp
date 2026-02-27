import { useApp } from "../context/AppContext";
import { useGetReferralsByCode } from "../hooks/useQueries";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Copy, Gift, TrendingUp } from "lucide-react";

const MOCK_TRANSACTIONS = [
  { id: 1, type: "credit", label: "Referral Bonus - Suresh", amount: 30, date: "2026-02-25" },
  { id: 2, type: "credit", label: "Referral Bonus - Priya", amount: 30, date: "2026-02-20" },
  { id: 3, type: "debit", label: "Service Booking", amount: -50, date: "2026-02-18" },
];

export function WalletScreen() {
  const { currentUser } = useApp();
  const referralCode = currentUser?.referralCode ?? "SEVA0000";
  const { data: referralCount } = useGetReferralsByCode(referralCode);
  const referralNum = referralCount ? Number(referralCount) : 0;
  const referralEarned = referralNum * 30;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode).then(() => {
      toast.success("Referral code copied! 📋");
    }).catch(() => {
      toast.error("Copy failed");
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "SevaApp",
        text: `SevaApp join చేయండి! నా referral code: ${referralCode} - ₹30 bonus పొందండి! 🎁`,
        url: window.location.href,
      }).catch(() => undefined);
    } else {
      handleCopy();
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div
        className="px-5 pt-10 pb-8 text-white text-center relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, oklch(0.52 0.12 185), oklch(0.42 0.15 200))" }}
      >
        <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-20"
          style={{ background: "oklch(0.85 0.05 185)" }} />
        <p className="text-white/80 text-sm font-body relative z-10">Wallet Balance</p>
        <h1 className="font-display font-bold text-5xl text-white mt-1 relative z-10">
          ₹{(currentUser?.walletBalance ?? 0).toFixed(0)}
        </h1>
        <p className="text-white/70 text-sm mt-1 relative z-10">మీ wallet balance</p>
      </div>

      <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto pb-24 animate-fade-in-up">
        {/* Referral Section */}
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Gift className="w-5 h-5 text-primary" />
            <h3 className="font-display font-bold text-base text-foreground">మీ రెఫరల్ కోడ్</h3>
          </div>

          {/* Referral Code */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 bg-muted rounded-xl px-4 py-3 border-2 border-dashed border-primary/30">
              <p className="font-display font-bold text-xl text-primary tracking-widest text-center">
                {referralCode}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="w-12 h-12 rounded-xl flex items-center justify-center border-2 border-primary/30 hover:bg-primary/10 transition-colors"
            >
              <Copy className="w-5 h-5 text-primary" />
            </button>
          </div>

          {/* Referral Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-muted rounded-xl p-3 text-center">
              <p className="font-display font-bold text-2xl text-primary">{referralNum}</p>
              <p className="text-xs text-muted-foreground">Total Referrals</p>
            </div>
            <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
              <p className="font-display font-bold text-2xl text-green-600">₹{referralEarned}</p>
              <p className="text-xs text-muted-foreground">Total Earned</p>
            </div>
          </div>

          <div className="bg-accent/40 rounded-xl p-3 mb-4 border border-primary/15">
            <p className="text-sm text-foreground font-body">
              🎁 ప్రతి రెఫరల్ కి <strong>₹30</strong> మీ wallet లో add అవుతుంది!
            </p>
            <p className="text-xs text-muted-foreground mt-1">₹30 per referral to your wallet</p>
          </div>

          <Button
            className="w-full h-12 font-display font-bold rounded-xl"
            style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
            onClick={handleShare}
          >
            🔗 Share & Earn ₹30
          </Button>
        </div>

        {/* Transaction History */}
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h3 className="font-display font-bold text-base text-foreground">Transactions</h3>
          </div>

          {MOCK_TRANSACTIONS.length === 0 ? (
            <div className="text-center py-8">
              <span className="text-4xl">💸</span>
              <p className="text-muted-foreground mt-2 text-sm">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {MOCK_TRANSACTIONS.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-3 border-b border-border last:border-0"
                >
                  <div>
                    <p className="font-body font-semibold text-sm text-foreground">{tx.label}</p>
                    <p className="text-xs text-muted-foreground">{tx.date}</p>
                  </div>
                  <span
                    className={`font-display font-bold text-base ${
                      tx.amount > 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {tx.amount > 0 ? "+" : ""}₹{Math.abs(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
