"use client";

import { useEffect, useRef } from "react";

let activeScrollLockCount = 0;
let savedBodyOverflow = "";

export interface UseDrawerBehaviorOptions {
  /** Temporarily suppress Escape handling when a child modal is stacked on top. */
  disableEscape?: boolean;
}

/**
 * Coordinates Escape-key dismissal and reference-counted body scroll locking
 * across drawers and nested modals so stacked overlays never unlock body scroll
 * prematurely.
 */
export function useDrawerBehavior(
  isOpen: boolean,
  onClose: () => void,
  options?: UseDrawerBehaviorOptions
) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const disableEscape = options?.disableEscape ?? false;

  // Reference-counted body scroll lock
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") {
      return;
    }

    if (activeScrollLockCount === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    activeScrollLockCount += 1;

    return () => {
      activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);
      if (activeScrollLockCount === 0 && typeof document !== "undefined") {
        document.body.style.overflow = savedBodyOverflow;
      }
    };
  }, [isOpen]);

  // Escape key dismissal
  useEffect(() => {
    if (!isOpen || disableEscape || typeof window === "undefined") {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, disableEscape]);
}
