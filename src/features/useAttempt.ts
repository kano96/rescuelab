import { useEffect, useRef, useState, useCallback } from "react";
import {
  initial,
  transition,
  terminal,
  type Action,
  type State,
} from "../engine/engine";
import { storageKey, save, restore } from "../lib/session";
import { ActiveClock } from "../lib/clock";

export function useAttempt() {
  const current = useRef<State>(initial());
  const clock = useRef(new ActiveClock());
  const [state, render] = useState(initial);
  const [notice, warn] = useState("");
  const [receipt, show] = useState({ ok: true, message: "" });
  const [recovered, recover] = useState(false);
  const commit = useCallback((s: State) => {
    current.current = s;
    render(s);
    try {
      save(sessionStorage, s.phase === "ready" ? null : s);
    } catch {
      warn(
        "Storage unavailable. Keep this tab open. Reloading can lose your progress.",
      );
    }
  }, []);
  const issue = useCallback(
    (action: Action, seconds?: number) => {
      const s = current.current;
      const result = transition(s, {
        key: "event-" + s.events.length,
        action,
        seconds,
      });
      if (result.ok) commit(result.state);
      if (action !== "tick" || !result.ok)
        show({ ok: result.ok, message: result.message });
      if (result.state.phase !== "running") clock.current.stop();
      return result.state;
    },
    [commit],
  );
  const advance = useCallback(() => {
    const seconds = clock.current.read(performance.now());
    if (seconds) issue("tick", seconds);
  }, [issue]);
  const send = useCallback(
    (action: Action) => {
      const now = performance.now();
      if (current.current.phase === "running") advance();
      if (terminal(current.current) && action !== "start") return;
      const updated = issue(action);
      if (
        (action === "start" || action === "resume") &&
        updated.phase === "running"
      )
        clock.current.start(now);
      recover(false);
    },
    [advance, issue],
  );
  function reset(start = false) {
    clock.current = new ActiveClock();
    commit(initial());
    show({ ok: true, message: "" });
    recover(false);
    if (start) send("start");
  }
  useEffect(() => {
    function load() {
      try {
        const raw = sessionStorage.getItem(storageKey);
        if (raw) {
          try {
            commit(restore(raw));
            recover(true);
          } catch {
            warn(
              "The saved session is incompatible or damaged. Start a new drill.",
            );
            sessionStorage.removeItem(storageKey);
          }
        }
      } catch {
        warn("Storage unavailable. Refreshing will reset the session.");
      }
    }
    load();
    const pause = () => {
      if (current.current.phase === "running") send("pause");
    };
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    const timer = setInterval(() => {
      if (current.current.phase === "running") advance();
    }, 200);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", pause);
    };
  }, [advance, commit, send]);
  return { state, send, reset, receipt, notice, recovered };
}
