import { useState, type FormEvent } from 'react';
import { GraduationCap, X } from 'lucide-react';
import { COACH_TIERS, TIME_CONTROLS, type CoachTier, type CoachTierId } from '../chess/types';

interface CoachSetupModalProps {
  open: boolean;
  initialTierId?: CoachTierId;
  onClose: () => void;
  onStartCoachMatch: (config: {
    tier: CoachTier;
    side: 'w' | 'b' | 'random';
    timeControlId: string;
  }) => void;
}

export function CoachSetupModal({
  open,
  initialTierId = 'intermediate',
  onClose,
  onStartCoachMatch,
}: CoachSetupModalProps) {
  const [tierId, setTierId] = useState<CoachTierId>(initialTierId);
  const [side, setSide] = useState<'w' | 'b' | 'random'>('w');
  const [timeControlId, setTimeControlId] = useState('untimed');

  if (!open) return null;

  const selectedTier = COACH_TIERS.find((t) => t.id === tierId) || COACH_TIERS[1]!;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onStartCoachMatch({
      tier: selectedTier,
      side,
      timeControlId,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-scrim/30 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coach-setup-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg glass-solid border rounded-2xl overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/40 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h2 id="coach-setup-title" className="font-display text-lg font-bold text-foreground">
                Set Up Your Coach
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Live move feedback, helpful hints, takebacks, and those all-important
                &ldquo;aha!&rdquo; moments.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Coach Setup"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-foreground">Choose Your Level</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COACH_TIERS.map((tier) => {
                const active = tier.id === tierId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setTierId(tier.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary/15 border-primary text-foreground'
                        : 'bg-muted/60 border-border text-foreground hover:border-input'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">{tier.name}</span>
                      <span className="font-mono text-xs font-bold text-primary tabular-nums">
                        {tier.rating}
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-muted-foreground mt-0.5">
                      {tier.subtitle}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-snug">
                      {tier.guidanceNote}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-muted-foreground">
                Choose Your Side
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-muted border border-border">
                {(
                  [
                    { id: 'w', label: 'White' },
                    { id: 'random', label: 'Random' },
                    { id: 'b', label: 'Black' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSide(opt.id)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      side === opt.id
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="coach-tc" className="block text-xs font-semibold text-muted-foreground">
                Pick a Time Control
              </label>
              <select
                id="coach-tc"
                value={timeControlId}
                onChange={(e) => setTimeControlId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-xs text-foreground focus:outline-hidden focus:border-primary"
              >
                {TIME_CONTROLS.map((tc) => (
                  <option key={tc.id} value={tc.id}>
                    {tc.label} ({tc.category})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-border bg-muted/60 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl btn-primary text-xs font-bold cursor-pointer"
          >
            Start Coaching
          </button>
        </div>
      </form>
    </div>
  );
}
