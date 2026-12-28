import { useEffect, useRef, useState } from 'react';

const COPIED_MS = 1500;

/** Copies through the Clipboard API, or a hidden textarea where that is blocked. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Missing (insecure context) or refused: try the older way
  }
  const focused = document.activeElement;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  area.style.position = 'fixed'; // In view, so focusing it cannot scroll the page
  area.style.top = '0';
  area.style.left = '0';
  area.style.opacity = '0';
  area.style.pointerEvents = 'none';
  document.body.append(area);
  try {
    area.select();
    area.setSelectionRange(0, text.length); // iOS ignores select() alone
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  }
}

interface CopyButtonProps {
  label: string; // "FEN" or "PGN"
  disabled: boolean;
  text: () => string;
  onResult: (copied: boolean) => void;
}

/** A small text button that reads "Copied" for a moment after it copies. */
export function CopyButton({ label, disabled, text, onResult }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    const ok = await copyText(text());
    onResult(ok);
    if (!ok) return;
    setCopied(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setCopied(false);
    }, COPIED_MS);
  };

  // A constant name: the live region says when it has copied. From 24px (44px for touch);
  // the caller's negative margin keeps its row at the label's height.
  return (
    <button type="button" disabled={disabled} onClick={() => void copy()} aria-label={`Copy ${label}`}
      className="min-h-6 min-w-[4.75rem] pointer-coarse:min-h-11 rounded-full border border-[#1f3c5c]/40 px-2.5 py-0.5 text-xs leading-4 text-[#1f3c5c] hover:bg-[#1f3c5c]/5 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]">
      {copied ? 'Copied' : `Copy ${label}`}
    </button>
  );
}
