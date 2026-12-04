import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';

/** Stable mechanical day/night switch at the cover's upper-right edge. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const night = theme === 'dark';
  return (
    <div className="corner-toggle" data-night={night ? '' : undefined}>
      <Button variant="ghost" type="button" className="corner-capsule" onClick={toggle} role="switch" aria-checked={night} aria-label={night ? 'Switch to day theme' : 'Switch to night theme'}>
        <span className="corner-knob">{night ? <Moon className="size-4" /> : <Sun className="size-4" />}</span>
      </Button>
    </div>
  );
}
