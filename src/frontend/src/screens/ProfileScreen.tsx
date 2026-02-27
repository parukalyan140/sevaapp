import { useState } from "react";
import { useApp } from "../context/AppContext";
import { useGetAllWorkers } from "../hooks/useQueries";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Variant_customer_worker } from "../backend.d";
import { SERVICE_CATEGORIES, maskAadhar } from "../utils/constants";
import { LogOut, QrCode, User, Shield, Phone, Briefcase } from "lucide-react";
import { toast } from "sonner";

export function ProfileScreen() {
  const { currentUser, logout, setScreen } = useApp();
  const isWorker = currentUser?.role === Variant_customer_worker.worker;
  const [available, setAvailable] = useState(true);
  const { data: allWorkers } = useGetAllWorkers();

  // Find worker profile
  const workerProfile = allWorkers?.find((w) => w.phone === currentUser?.phone);
  const categoryInfo = workerProfile
    ? SERVICE_CATEGORIES.find((c) => c.value === workerProfile.serviceCategory)
    : null;

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div
        className="px-5 pt-10 pb-8 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
      >
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-20"
          style={{ background: "oklch(0.85 0.1 60)" }} />
        <div className="flex items-center gap-4 relative z-10">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-display font-bold text-2xl shadow-card"
            style={{ background: "rgba(255,255,255,0.25)" }}
          >
            {currentUser?.name?.charAt(0) ?? "?"}
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl text-white">{currentUser?.name ?? "User"}</h2>
            <p className="text-white/80 text-sm">{currentUser?.phone}</p>
            <Badge className="mt-1 text-xs font-bold"
              style={{ background: "rgba(255,255,255,0.25)", color: "white", border: "none" }}>
              {isWorker ? "👷 Worker" : "🛒 Customer"}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 space-y-4 overflow-y-auto pb-24 animate-fade-in-up">
        {/* Personal Info */}
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border space-y-4">
          <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
            <User className="w-4 h-4 text-primary" /> Personal Details
          </h3>

          <div className="space-y-3">
            <div className="flex items-center gap-3 py-2 border-b border-border">
              <Phone className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-semibold text-sm">{currentUser?.phone ?? "-"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-2 border-b border-border">
              <Shield className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Aadhaar</p>
                <p className="font-semibold text-sm">{maskAadhar(currentUser?.aadhar ?? "")}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-2">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Role</p>
                <p className="font-semibold text-sm capitalize">{currentUser?.role ?? "customer"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Worker Details */}
        {isWorker && workerProfile && (
          <div className="bg-card rounded-2xl p-5 shadow-card border border-border space-y-4">
            <h3 className="font-display font-bold text-base text-foreground">Worker Details</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted rounded-xl p-3">
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="font-display font-bold text-sm text-foreground mt-1">
                  {categoryInfo?.emoji} {categoryInfo?.telugu}
                </p>
              </div>
              <div className="bg-muted rounded-xl p-3">
                <p className="text-xs text-muted-foreground">Hourly Rate</p>
                <p className="font-display font-bold text-lg text-primary mt-1">
                  ₹{workerProfile.hourlyRate.toString()}/hr
                </p>
              </div>
              <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                <p className="text-xs text-muted-foreground">Total Earned</p>
                <p className="font-display font-bold text-sm text-green-600 mt-1">
                  ₹{workerProfile.totalEarned.toFixed(0)}
                </p>
              </div>
              <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
                <p className="text-xs text-muted-foreground">Commission Paid</p>
                <p className="font-display font-bold text-sm text-orange-600 mt-1">
                  ₹{workerProfile.totalCommissionPaid.toFixed(0)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted rounded-xl">
              <div>
                <Label className="font-display font-semibold text-sm">Availability</Label>
                <p className="text-xs text-muted-foreground">{available ? "Available for bookings" : "Not available"}</p>
              </div>
              <Switch
                checked={available}
                onCheckedChange={setAvailable}
              />
            </div>
          </div>
        )}

        {/* Referral Code */}
        <div className="bg-accent/40 rounded-2xl p-4 border border-primary/20">
          <p className="font-display font-bold text-sm text-foreground">🎁 Your Referral Code</p>
          <p className="font-display font-bold text-xl text-primary tracking-widest mt-1">
            {currentUser?.referralCode ?? "SEVA0000"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Share this to earn ₹30 per referral</p>
        </div>

        {/* Admin QR Button */}
        <Button
          variant="outline"
          className="w-full h-13 font-display font-bold rounded-xl border-2 border-primary/30 text-primary hover:bg-primary/10"
          onClick={() => setScreen("adminQR")}
        >
          <QrCode className="w-5 h-5 mr-2" />
          Admin QR చూడండి / View Admin QR
        </Button>

        {/* Logout */}
        <Button
          variant="outline"
          className="w-full h-13 font-display font-bold rounded-xl border-2 border-destructive/30 text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-2" />
          Logout / లాగ్ అవుట్
        </Button>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground py-4">
          © 2026. Built with ❤️ using{" "}
          <a href="https://caffeine.ai" className="text-primary font-semibold">caffeine.ai</a>
        </p>
      </div>
    </div>
  );
}
