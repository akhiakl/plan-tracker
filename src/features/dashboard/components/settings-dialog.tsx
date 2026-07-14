"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { PROFILE } from "@/data/profile";
import { useApp } from "@/features/dashboard/state/app-provider";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

interface WeightStepperProps {
  label: string;
  value: number;
  onChange: (next: number) => void;
}

/** Tap-friendly ±0.5 kg stepper — no keyboard, no form. */
function WeightStepper({ label, value, onChange }: WeightStepperProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-secondary/50 px-4 py-3">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="size-11 rounded-xl"
          onClick={() => onChange(Math.round((value - 0.5) * 10) / 10)}
          aria-label={`Decrease ${label}`}
        >
          <Minus className="size-4" />
        </Button>
        <span className="w-20 text-center text-lg font-bold tabular-nums">
          {value.toFixed(1)}
          <span className="ml-0.5 text-xs font-medium text-muted-foreground">
            kg
          </span>
        </span>
        <Button
          variant="outline"
          size="icon"
          className="size-11 rounded-xl"
          onClick={() => onChange(Math.round((value + 0.5) * 10) / 10)}
          aria-label={`Increase ${label}`}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const { weight, setWeight } = useApp();
  const remaining = Math.max(0, weight.currentKg - weight.targetKg);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>⚖️ Weight</DialogTitle>
        <DialogDescription>
          Saved automatically. Height {PROFILE.heightCm} cm.
        </DialogDescription>

        <div className="mt-4 flex flex-col gap-3">
          <WeightStepper
            label="Current"
            value={weight.currentKg}
            onChange={(currentKg) => setWeight({ ...weight, currentKg })}
          />
          <WeightStepper
            label="Target"
            value={weight.targetKg}
            onChange={(targetKg) => setWeight({ ...weight, targetKg })}
          />

          <div className="rounded-2xl border border-border/60 bg-gradient-to-r from-emerald-400/10 to-transparent px-4 py-3 text-sm">
            {remaining > 0 ? (
              <>
                <span className="font-bold text-emerald-300">
                  {remaining.toFixed(1)} kg
                </span>{" "}
                <span className="text-muted-foreground">to goal weight</span>
              </>
            ) : (
              <span className="font-bold text-emerald-300">
                🎉 Goal weight reached!
              </span>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
