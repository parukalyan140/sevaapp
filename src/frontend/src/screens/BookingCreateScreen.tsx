import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useApp } from "../context/AppContext";
import { useCreateBooking } from "../hooks/useQueries";
import { useActor } from "../hooks/useActor";
import { toast } from "sonner";
import { ArrowLeft, Star, Clock, FileText } from "lucide-react";
import { SERVICE_CATEGORIES } from "../utils/constants";

export function BookingCreateScreen() {
  const { selectedWorker, selectedCategory, currentUser, setScreen } = useApp();
  const [notes, setNotes] = useState("");
  const { mutateAsync: createBooking, isPending } = useCreateBooking();
  const { actor } = useActor();

  const categoryInfo = SERVICE_CATEGORIES.find((c) => c.value === selectedCategory);

  const handleConfirm = async () => {
    if (!currentUser || !selectedWorker || !selectedCategory) {
      toast.error("Missing booking details");
      return;
    }

    try {
      if (actor) {
        await createBooking({
          customerId: currentUser.id,
          workerId: selectedWorker.id,
          serviceCategory: selectedCategory,
          notes: notes.trim(),
        });
      }
      toast.success("Booking confirmed! 🎉 Worker ని contact చేస్తారు");
      setScreen("bookings");
    } catch {
      toast.error("Booking failed. Please try again.");
    }
  };

  if (!selectedWorker) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-muted-foreground">No worker selected</p>
        <Button onClick={() => setScreen("home")} className="mt-4">Home కి వెళ్ళండి</Button>
      </div>
    );
  }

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
            onClick={() => setScreen("workerList")}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.2)" }}
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h2 className="font-display font-bold text-xl text-white">Booking Confirm</h2>
            <p className="text-white/80 text-sm">నిర్ధారించండి</p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto pb-10 animate-fade-in-up">
        {/* Worker Card */}
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-display font-bold text-xl"
              style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
            >
              {selectedWorker.name.charAt(0)}
            </div>
            <div className="flex-1">
              <p className="font-display font-bold text-lg text-foreground">{selectedWorker.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                <span className="text-xs text-muted-foreground">4.8 rating</span>
              </div>
            </div>
            <Badge className="bg-green-100 text-green-700 border-green-200">Available</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted rounded-xl p-3">
              <p className="text-xs text-muted-foreground font-body">Category</p>
              <p className="font-display font-bold text-sm text-foreground mt-1">
                {categoryInfo?.emoji} {categoryInfo?.telugu}
              </p>
            </div>
            <div className="bg-muted rounded-xl p-3">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-primary" />
                <p className="text-xs text-muted-foreground font-body">Hourly Rate</p>
              </div>
              <p className="font-display font-bold text-lg text-primary mt-1">
                ₹{selectedWorker.hourlyRate.toString()}/hr
              </p>
            </div>
          </div>
        </div>

        {/* Commission Info */}
        <div className="bg-accent/40 rounded-2xl p-4 border border-primary/20">
          <p className="font-display font-bold text-sm text-foreground mb-2">💰 Payment Structure</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Commission</span>
              <span className="font-semibold">10%</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>GST on Commission</span>
              <span className="font-semibold">18%</span>
            </div>
            <div className="flex justify-between text-foreground font-bold">
              <span>Worker Net Pay</span>
              <span className="text-green-600">Remaining</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label className="font-display font-semibold text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" /> Notes / వివరాలు
          </Label>
          <Textarea
            placeholder="మీకు ఏం కావాలో వివరించండి... (e.g., AC service, location details)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[100px] resize-none text-base"
          />
        </div>

        {/* Phone number shown */}
        <div className="bg-muted rounded-xl p-3 flex items-center gap-3">
          <span className="text-xl">📱</span>
          <div>
            <p className="text-xs text-muted-foreground">Worker Contact</p>
            <p className="font-semibold text-sm">{selectedWorker.phone}</p>
          </div>
        </div>

        <Button
          className="w-full h-14 text-lg font-display font-bold rounded-xl"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
          onClick={handleConfirm}
          disabled={isPending}
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Booking...
            </span>
          ) : (
            "✓ Book చేయండి / Confirm Booking"
          )}
        </Button>
      </div>
    </div>
  );
}
