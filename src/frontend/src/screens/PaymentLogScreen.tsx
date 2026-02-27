import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "../context/AppContext";
import { useUpdateBooking } from "../hooks/useQueries";
import { Variant_active_cancelled_pending_completed } from "../backend.d";
import { toast } from "sonner";
import { ArrowLeft, Calculator, IndianRupee, TrendingDown } from "lucide-react";
import { calculatePayment, formatCurrency } from "../utils/constants";

const DEFAULT_HOURLY_RATE = 150;

export function PaymentLogScreen() {
  const { selectedBookingId, setScreen } = useApp();
  const [hours, setHours] = useState("");
  const [hourlyRate, setHourlyRate] = useState(DEFAULT_HOURLY_RATE.toString());
  const { mutateAsync: updateBooking, isPending } = useUpdateBooking();

  const hoursNum = parseFloat(hours) || 0;
  const rateNum = parseFloat(hourlyRate) || DEFAULT_HOURLY_RATE;
  const calc = calculatePayment(hoursNum, rateNum);

  const handleConfirm = async () => {
    if (hoursNum <= 0) {
      toast.error("Hours enter చేయండి");
      return;
    }
    if (!selectedBookingId) {
      toast.error("Booking not found");
      return;
    }

    try {
      await updateBooking({
        id: selectedBookingId,
        status: Variant_active_cancelled_pending_completed.completed,
        hoursWorked: BigInt(Math.ceil(hoursNum)),
        grossAmount: calc.gross,
        commissionAmount: calc.commission,
        gstAmount: calc.gst,
        workerNetPay: calc.workerNet,
      });
      toast.success("Payment logged! ✅ Worker కి payment చేయండి");
      setScreen("adminQR");
    } catch {
      toast.error("Failed to log payment. Try again.");
    }
  };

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
            onClick={() => setScreen("bookings")}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.2)" }}
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h2 className="font-display font-bold text-xl text-white">Payment Log</h2>
            <p className="text-white/80 text-sm">Payment లాగ్ చేయండి</p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto pb-10 animate-fade-in-up">
        {/* Input Section */}
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border space-y-4">
          <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            Payment Calculate చేయండి
          </h3>

          <div className="space-y-2">
            <Label className="font-display font-semibold text-base">Hourly Rate (₹/hr)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">₹</span>
              <Input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="pl-8 h-13 text-base"
                inputMode="decimal"
                min={10}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-display font-semibold text-base">పని చేసిన గంటలు / Hours Worked</Label>
            <Input
              type="number"
              placeholder="2.5"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="h-13 text-base"
              inputMode="decimal"
              step="0.5"
              min={0.5}
            />
          </div>
        </div>

        {/* Breakdown - shown when hours > 0 */}
        {hoursNum > 0 && (
          <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden animate-scale-in">
            <div className="p-4"
              style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}>
              <p className="font-display font-bold text-white text-base">💰 Payment Breakdown</p>
              <p className="text-white/80 text-xs">{hoursNum} hrs × ₹{rateNum}/hr</p>
            </div>

            <div className="p-4 space-y-3">
              {/* Gross */}
              <div className="flex items-center justify-between py-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-foreground" />
                  <span className="font-body text-sm text-foreground">Gross Amount</span>
                </div>
                <span className="font-display font-bold text-base text-foreground">
                  {formatCurrency(calc.gross)}
                </span>
              </div>

              {/* Commission */}
              <div className="flex items-center justify-between py-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-500" />
                  <div>
                    <span className="font-body text-sm text-foreground">Commission</span>
                    <span className="ml-1.5 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">10%</span>
                  </div>
                </div>
                <span className="font-display font-bold text-sm text-red-600">
                  -{formatCurrency(calc.commission)}
                </span>
              </div>

              {/* GST */}
              <div className="flex items-center justify-between py-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-orange-500" />
                  <div>
                    <span className="font-body text-sm text-foreground">GST on Commission</span>
                    <span className="ml-1.5 text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">18%</span>
                  </div>
                </div>
                <span className="font-display font-bold text-sm text-orange-600">
                  -{formatCurrency(calc.gst)}
                </span>
              </div>

              {/* Worker Net Pay */}
              <div className="flex items-center justify-between py-3 bg-green-50 rounded-xl px-3 border border-green-200">
                <div>
                  <span className="font-display font-bold text-sm text-green-800">Worker Net Pay</span>
                  <p className="text-xs text-green-600">వర్కర్ కి ఇవ్వాల్సిన మొత్తం</p>
                </div>
                <span className="font-display font-bold text-2xl text-green-700">
                  {formatCurrency(calc.workerNet)}
                </span>
              </div>

              {/* Admin Commission */}
              <div className="flex items-center justify-between py-3 bg-orange-50 rounded-xl px-3 border border-orange-200">
                <div>
                  <span className="font-display font-bold text-sm text-orange-800">Admin Commission</span>
                  <p className="text-xs text-orange-600">PhonePe QR ద్వారా పంపండి</p>
                </div>
                <span className="font-display font-bold text-xl text-orange-700">
                  {formatCurrency(calc.adminCommission)}
                </span>
              </div>
            </div>
          </div>
        )}

        <Button
          className="w-full h-14 text-lg font-display font-bold rounded-xl"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
          onClick={handleConfirm}
          disabled={isPending || hoursNum <= 0}
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Saving...
            </span>
          ) : (
            "✓ Payment నిర్ధారించండి"
          )}
        </Button>
      </div>
    </div>
  );
}
