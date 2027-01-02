import * as React from 'react';
// The sibling projection, composed rather than re-typed - see ui-compose. Under a
// selective install of this skill alone the import dangles; the file is reference
// material and is never executed.
import { AukButton } from '../../ui-button/references/react-demo';

/**
 * Typed projection of the `auk-theme-toggle` DOM contract. The one-line script from the
 * reference still belongs in the document head, and reads the same storage key.
 */
export interface AukThemeToggleProps {
  /** Names the dark theme. The same in both states. */
  'aria-label': string;
  /** Where the choice is saved. `null` saves and reads nothing. */
  storageKey?: string | null;
  /** The element that receives `data-theme`. The document's root element when absent. */
  target?: React.RefObject<HTMLElement | null>;
  className?: string;
}

type Theme = 'light' | 'dark';

const valid = (theme: string | null): theme is Theme => theme === 'light' || theme === 'dark';

function cx(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(' ');
}

/** The same rules as `initThemeToggle`, with the pressed state owned by rendering. */
function useTheme(storageKey: string | null, targetRef?: React.RefObject<HTMLElement | null>) {
  // null until mounted: the server cannot know the device or the saved choice.
  const [dark, setDark] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const target = targetRef?.current ?? document.documentElement;
    const device = window.matchMedia('(prefers-color-scheme: dark)');

    const sync = () => {
      const theme = target.getAttribute('data-theme');
      setDark(valid(theme) ? theme === 'dark' : device.matches);
    };

    if (storageKey !== null && !valid(target.getAttribute('data-theme'))) {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (valid(saved)) target.setAttribute('data-theme', saved);
      } catch {
        // Storage is blocked, so there is no saved choice to restore.
      }
    }

    const observer = new MutationObserver(sync);
    observer.observe(target, { attributes: true, attributeFilter: ['data-theme'] });
    device.addEventListener('change', sync);
    sync();
    return () => {
      observer.disconnect();
      device.removeEventListener('change', sync);
    };
  }, [storageKey, targetRef]);

  const toggle = () => {
    // Read now rather than from the last render, which a fast second press can outrun.
    const target = targetRef?.current ?? document.documentElement;
    const current = target.getAttribute('data-theme');
    const isDark = valid(current)
      ? current === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme: Theme = isDark ? 'light' : 'dark';
    target.setAttribute('data-theme', theme);
    if (storageKey === null) return;
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Storage is blocked or full, so the choice lasts for this page only.
    }
  };

  return { dark, toggle };
}

/** An icon-only light and dark button. Hidden until it can work. */
export function AukThemeToggle({
  'aria-label': label,
  storageKey = 'theme',
  target,
  className,
}: AukThemeToggleProps) {
  const { dark, toggle } = useTheme(storageKey, target);

  return (
    <AukButton
      type="button"
      variant="secondary"
      iconOnly
      className={cx('auk-theme-toggle', className)}
      aria-label={label}
      aria-pressed={dark === true}
      hidden={dark === null}
      onClick={toggle}
    >
      <svg
        data-part="sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg data-part="moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
    </AukButton>
  );
}

/** Two buttons for the page, which stay in step, and one for a preview. */
export function AukThemeToggleDemo() {
  const preview = React.useRef<HTMLDivElement>(null);

  return (
    <div>
      <AukThemeToggle aria-label="Dark theme" />
      <AukThemeToggle aria-label="Dark theme" />
      <div ref={preview} data-theme="light">
        <AukThemeToggle aria-label="Dark preview" target={preview} storageKey={null} />
      </div>
    </div>
  );
}
