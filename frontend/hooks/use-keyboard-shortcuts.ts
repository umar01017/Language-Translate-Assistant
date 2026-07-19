"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface UseKeyboardShortcutsOptions {
  onTranslate?: () => void;
  onCopy?: () => void;
  onSwap?: () => void;
  onUndo?: () => void;
}

export function useKeyboardShortcuts({
  onTranslate,
  onCopy,
  onSwap,
  onUndo,
}: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key === "Enter" && onTranslate) {
        e.preventDefault();
        onTranslate();
      }
      if (mod && e.key === "c" && e.shiftKey && onCopy) {
        e.preventDefault();
        onCopy();
      }
      if (mod && e.key === "l" && onSwap) {
        e.preventDefault();
        onSwap();
      }
      if (mod && e.key === "z" && onUndo) {
        e.preventDefault();
        onUndo();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onTranslate, onCopy, onSwap, onUndo]);
}
