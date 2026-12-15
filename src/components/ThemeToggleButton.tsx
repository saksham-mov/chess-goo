import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../chess/types';

interface ThemeToggleButtonProps {
  themeMode: ThemeMode;
  onToggle: () => void;
  compact?: boolean;
}

export function ThemeToggleButton({
  themeMode,
  onToggle,
  compact = false,
}: ThemeToggleButtonProps) {
  const isDark = themeMode === 'dark';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact
          ? 'p-2 bg-muted/70 border-border text-foreground hover:border-primary/60 hover:text-primary'
          : 'px-3 py-2 text-xs font-medium bg-card border-input text-foreground hover:border-primary hover:text-foreground'
      }`}
    >
      {isDark ? (
        <Sun className={`w-3.5 h-3.5 ${compact ? '' : 'text-primary'}`} />
      ) : (
        <Moon className={`w-3.5 h-3.5 ${compact ? '' : 'text-primary'}`} />
      )}
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
