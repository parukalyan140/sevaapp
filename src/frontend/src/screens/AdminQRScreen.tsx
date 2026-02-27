import { useApp } from "../context/AppContext";
import { useGetAdminStats } from "../hooks/useQueries";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp } from "lucide-react";

const ADMIN_QR_PATH = "/assets/uploads/8fe4ab53e3d54037f698f293820b6170-1.jpg";

export function AdminQRScreen() {
  const { setScreen } = useApp();
  const { data: stats } = useGetAdminStats();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div
        className="px-4 pt-10 pb-5 text-white"
        style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setScreen("profile")}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.2)" }}
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h2 className="font-display font-bold text-xl text-white">Admin QR</h2>
            <p className="text-white/80 text-sm">Commission Payment</p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 space-y-5 overflow-y-auto pb-24 animate-fade-in-up">
        {/* QR Info */}
        <div className="text-center space-y-2">
          <h3 className="font-display font-bold text-xl text-foreground">
            Ms Navuru Parvathi
          </h3>
          <p className="text-muted-foreground text-sm">Commission Payment - PhonePe</p>
        </div>

        {/* QR Code */}
        <div className="flex justify-center">
          <div className="bg-white rounded-2xl p-4 shadow-card border-2 border-primary/20">
            <img
              src={ADMIN_QR_PATH}
              alt="PhonePe QR Code - Ms Navuru Parvathi"
              className="w-64 h-64 object-contain rounded-xl"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = "none";
                const parent = target.parentElement;
                if (parent) {
                  parent.innerHTML = `
                    <div style="width:256px;height:256px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#f5f5f5;border-radius:12px;">
                      <span style="font-size:4rem;">📱</span>
                      <p style="text-align:center;font-size:0.875rem;color:#666;padding:0 16px;">QR Code<br/>Ms Navuru Parvathi</p>
                    </div>
                  `;
                }
              }}
            />
          </div>
        </div>

        {/* Instructions */}
        <div
          className="rounded-2xl p-4 text-white space-y-2"
          style={{ background: "linear-gradient(135deg, oklch(0.52 0.12 185), oklch(0.42 0.15 200))" }}
        >
          <p className="font-display font-bold text-base">📲 PhonePe ద్వారా Commission పంపండి</p>
          <ol className="space-y-1.5 text-sm text-white/90 list-decimal list-inside">
            <li>PhonePe app open చేయండి</li>
            <li>Scan QR option ఎంచుకోండి</li>
            <li>Commission amount enter చేయండి</li>
            <li>Payment confirm చేయండి</li>
          </ol>
        </div>

        {/* Admin Stats */}
        {stats && (
          <div className="bg-card rounded-2xl p-5 shadow-card border border-border">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h3 className="font-display font-bold text-base text-foreground">Admin Stats</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
                <p className="text-xs text-muted-foreground">Total Commission</p>
                <p className="font-display font-bold text-lg text-orange-600">
                  ₹{stats.totalCommission.toFixed(0)}
                </p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                <p className="text-xs text-muted-foreground">Total GST</p>
                <p className="font-display font-bold text-lg text-blue-600">
                  ₹{stats.totalGST.toFixed(0)}
                </p>
              </div>
            </div>
          </div>
        )}

        <Button
          className="w-full h-14 text-lg font-display font-bold rounded-xl"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
          onClick={() => setScreen("profile")}
        >
          ← Back to Profile
        </Button>
      </div>
    </div>
  );
}
