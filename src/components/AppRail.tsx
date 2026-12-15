import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { BrandMark } from './BrandMark';

export interface RailItem {
  id: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
  onClick: () => void;
}

interface AppRailProps {
  items: RailItem[];
  onHome: () => void;
  /** Small icon buttons: top right on phones, above the account block on desktop. */
  tools?: ReactNode;
  /** Sign-in / player block, shown at the bottom of the rail. */
  account?: ReactNode;
  /** Hide the section tabs on phones (used during a game to keep the board high). */
  hideNavOnMobile?: boolean;
}

export const RAIL_ICON_BTN =
  'relative p-2 rounded-lg bg-muted/70 border border-border text-foreground hover:border-primary/60 hover:text-primary transition-colors cursor-pointer';

/** One slim navigation rail for every screen: a side column on desktop, a top bar on phones. */
export function AppRail({ items, onHome, tools, account, hideNavOnMobile = false }: AppRailProps) {
  return (
    <aside className="glass-bar z-30 shrink-0 border-b lg:border-b-0 lg:border-r px-3 sm:px-4 py-2.5 lg:py-5 lg:w-56 lg:h-screen lg:sticky lg:top-0 flex flex-wrap items-center gap-x-3 gap-y-2.5 lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-6">
      <button
        type="button"
        onClick={onHome}
        aria-label="pawnschess home"
        className="order-1 lg:order-none text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-lg shrink-0"
      >
        <BrandMark compact />
      </button>

      <nav
        aria-label="Sections"
        className={`order-3 basis-full gap-1 lg:order-none lg:basis-auto lg:flex lg:flex-col ${
          hideNavOnMobile ? 'hidden' : 'grid'
        }`}
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map(({ id, label, icon: Icon, active, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex items-center justify-center lg:justify-start gap-2.5 px-3 py-2 lg:py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'text-muted-foreground border-transparent hover:text-foreground hover:bg-muted'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </button>
        ))}
      </nav>

      <div className="order-2 ml-auto lg:order-none lg:ml-0 lg:mt-auto flex items-center gap-2 lg:flex-col lg:items-stretch lg:gap-3">
        {tools && <div className="relative flex items-center gap-1.5">{tools}</div>}
        {account}
      </div>
    </aside>
  );
}
