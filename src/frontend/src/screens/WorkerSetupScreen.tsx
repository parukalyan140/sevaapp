import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "../context/AppContext";
import { toast } from "sonner";
import { ServiceCategory } from "../backend.d";
import { useCreateWorkerProfile } from "../hooks/useQueries";
import { useActor } from "../hooks/useActor";
import { SERVICE_CATEGORIES } from "../utils/constants";

export function WorkerSetupScreen() {
  const { currentUser, setScreen } = useApp();
  const [category, setCategory] = useState<ServiceCategory>(ServiceCategory.acRepair);
  const [hourlyRate, setHourlyRate] = useState("");
  const { mutateAsync: createWorkerProfile, isPending } = useCreateWorkerProfile();
  const { actor } = useActor();

  const handleSubmit = async () => {
    if (!hourlyRate || Number(hourlyRate) < 10) {
      toast.error("Hourly rate minimum ₹10 ఉండాలి");
      return;
    }
    if (!currentUser) {
      toast.error("User not found");
      return;
    }

    try {
      if (actor) {
        await createWorkerProfile({
          name: currentUser.name,
          aadhar: currentUser.aadhar,
          phone: currentUser.phone,
          serviceCategory: category,
          hourlyRate: BigInt(Math.floor(Number(hourlyRate))),
        });
      }
      toast.success("Worker profile created! 🎉");
      setScreen("home");
    } catch (e) {
      toast.error("Setup failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="p-4 pt-8">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.55 0.22 27))" }}>
          <span className="text-3xl">👷</span>
        </div>
        <h2 className="font-display font-bold text-2xl text-foreground">Worker Setup</h2>
        <p className="text-muted-foreground">మీ service details add చేయండి</p>
      </div>

      <div className="flex-1 px-6 py-4 space-y-5 animate-fade-in-up">
        {/* Service Category */}
        <div className="space-y-2">
          <Label className="font-display font-semibold text-base">Service Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as ServiceCategory)}>
            <SelectTrigger className="h-13 text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SERVICE_CATEGORIES.map((sc) => (
                <SelectItem key={sc.value} value={sc.value}>
                  {sc.emoji} {sc.telugu} / {sc.english}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Hourly Rate */}
        <div className="space-y-2">
          <Label className="font-display font-semibold text-base">
            గంటకు రేటు / Hourly Rate (₹)
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">₹</span>
            <Input
              type="number"
              placeholder="100"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="pl-8 h-13 text-base"
              inputMode="numeric"
              min={10}
            />
          </div>
          <p className="text-xs text-muted-foreground">Customer నుండి గంటకు ఇంత charge అవుతుంది</p>
        </div>

        {/* Info card */}
        <div className="p-4 rounded-xl bg-accent/50 border border-primary/20 space-y-2">
          <p className="font-display font-semibold text-sm text-foreground">💰 Commission Structure</p>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>• 10% commission నుండి cut అవుతుంది</p>
            <p>• GST (18%) commission పై cut అవుతుంది</p>
            <p>• మిగతా మొత్తం మీకు చేరుతుంది</p>
          </div>
        </div>

        <Button
          className="w-full h-14 text-lg font-display font-bold rounded-xl"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.55 0.22 27))" }}
          onClick={handleSubmit}
          disabled={isPending || !hourlyRate}
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Setting up...
            </span>
          ) : (
            "Setup Complete → Home"
          )}
        </Button>
      </div>
    </div>
  );
}
