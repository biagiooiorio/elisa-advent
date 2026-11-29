"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const OPEN_MS = 2400;

type EntrancePhase = "closed" | "opening" | "revealed";

export function EntranceDoors({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<EntrancePhase>("closed");
  const contentRef = useRef<HTMLDivElement>(null);
  const revealed = phase === "revealed";
  const opening = phase === "opening";

  useEffect(() => {
    if (revealed) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [revealed]);

  useEffect(() => {
    if (!opening) return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => setPhase("revealed"),
      reducedMotion ? 0 : OPEN_MS,
    );
    return () => window.clearTimeout(timer);
  }, [opening]);

  useEffect(() => {
    if (!revealed) return;

    const heading = contentRef.current?.querySelector("h1");
    if (!heading) return;

    const previousTabIndex = heading.getAttribute("tabindex");
    const restoreTabIndex = () => {
      if (previousTabIndex === null) heading.removeAttribute("tabindex");
      else heading.setAttribute("tabindex", previousTabIndex);
    };

    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.addEventListener("blur", restoreTabIndex, { once: true });
    return () => {
      heading.removeEventListener("blur", restoreTabIndex);
      restoreTabIndex();
    };
  }, [revealed]);

  function openDoors(): void {
    setPhase((current) => (current === "closed" ? "opening" : current));
  }

  return (
    <>
      <div
        ref={contentRef}
        className={opening ? "entrance-content is-entering" : "entrance-content"}
        inert={!revealed}
        aria-hidden={revealed ? undefined : true}
      >
        {children}
      </div>
      {!revealed ? (
        <button
          type="button"
          className={opening ? "entrance is-opening" : "entrance"}
          aria-label={
            opening
              ? "Le porte del calendario si stanno aprendo"
              : "Apri le porte del tuo calendario dell'Avvento"
          }
          autoFocus
          disabled={opening}
          onClick={openDoors}
        >
          <span className="entrance-camera" aria-hidden="true">
            <span className="entrance-snow" />
            <span className="entrance-heading">
              <span className="entrance-kicker">Per Elisa · 2026</span>
              <span className="entrance-title">
                Il Natale
                <br />
                ti aspetta.
              </span>
            </span>
            <span className="entrance-doorway">
              <span className="entrance-light" />
              <span className="entrance-door entrance-door-left">
                <span className="entrance-door-panel entrance-door-panel-top" />
                <span className="entrance-door-panel entrance-door-panel-bottom" />
                <span className="entrance-wreath" />
                <span className="entrance-handle" />
              </span>
              <span className="entrance-door entrance-door-right">
                <span className="entrance-door-panel entrance-door-panel-top" />
                <span className="entrance-door-panel entrance-door-panel-bottom" />
                <span className="entrance-wreath" />
                <span className="entrance-handle" />
              </span>
              <span className="entrance-frame" />
              <span className="entrance-doorstep" />
            </span>
            <span className="entrance-instruction">
              Clicca per aprire <span className="entrance-arrow">→</span>
            </span>
          </span>
        </button>
      ) : null}
    </>
  );
}
