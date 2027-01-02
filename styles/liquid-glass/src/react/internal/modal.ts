import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import { quiet, unseen } from "./lens.js";
import { rehearsing } from "./refraction.js";

/**
 * A sheet's or dialog's first opening is drawn ahead, as a first lift is (see
 * segments.tsx): while the page is idle its glass comes into view once, empty
 * and where it can't be seen or reached, so a browser has what it takes to
 * draw it before it's asked for. Returns whether that's under way, and what
 * to call once it's drawn. `shown` is whether the real one is in the page,
 * and `from` marks the place it's written in.
 */
export function useAhead(from: RefObject<HTMLElement | null>, shown: boolean, name: string, className = ""): [boolean, () => void] {
  const [ahead, setAhead] = useState(false);
  const done = useRef<((drew?: boolean) => void) | null>(null);
  const busy = useRef(shown);
  busy.current = shown;
  const looks = useRef(className);
  looks.current = className;

  useEffect(
    () =>
      rehearsing(
        (finish) => {
          const parent = from.current!.parentElement;
          if (quiet() || busy.current || !parent || unseen(parent)) return finish();
          done.current = finish;
          setAhead(true);
        },
        () => {
          done.current = null;
          setAhead(false);
        },
        () => `${name}|${looks.current}|${from.current!.closest<HTMLElement>("[data-theme]")?.dataset.theme ?? ""}`,
        from.current?.parentElement,
      ),
    [from, name],
  );

  // Opened while it's being drawn ahead, the real one takes its place.
  useEffect(() => {
    if (!shown || !done.current) return;
    done.current();
    done.current = null;
    setAhead(false);
  }, [shown]);

  const drawn = useCallback(() => {
    setAhead(false);
    done.current?.(true);
    done.current = null;
  }, []);

  return [ahead && !shown, drawn];
}

/** How many frames a first opening takes when it's drawn ahead. */
export const AHEAD = 20;

/** Shows a closed dialog where it can't be seen or reached, until the function it returns is called. */
export function hide(root: HTMLDialogElement): () => void {
  root.dataset.ahead = "";
  root.inert = true;
  root.setAttribute("aria-hidden", "true");
  return () => {
    delete root.dataset.ahead;
    root.inert = false;
    root.removeAttribute("aria-hidden");
  };
}
