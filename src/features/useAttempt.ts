import { useEffect, useRef, useState, useCallback } from "react";
import { terminal, type Session, type Runtime } from "../engine/engine";
import { checkpoint } from "../lib/session";
import { ActiveClock } from "../lib/clock";
import { useMemo } from "react";
export function useAttempt<State extends Session<string, object>>(
  runtime: Runtime<State>,
  storageKey: string | null,
) {
  type Action = State["events"][number]["action"];
  const { initial, transition } = runtime;
  const { save, restore } = useMemo(
    () => checkpoint(runtime, storageKey ?? ""),
    [runtime, storageKey],
  );
  const current = useRef<State>(initial());
  const clock = useRef(new ActiveClock(runtime.duration));
  const [state, render] = useState(initial);
  const [notice, warn] = useState("");
  const [receipt, show] = useState({ ok: true, message: "" });
  const [recovered, recover] = useState(false);
  const commit = useCallback(
    (s: State) => {
      current.current = s;
      render(s);
      if (storageKey === null) return;
      try {
        save(sessionStorage, s.phase === "ready" ? null : s);
      } catch {
        warn(
          "Storage unavailable. Keep this tab open. Reloading can lose your progress.",
        );
      }
    },
    [save, storageKey],
  );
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
    [commit, transition],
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
    clock.current = new ActiveClock(runtime.duration);
    commit(initial());
    show({ ok: true, message: "" });
    recover(false);
    if (start) send("start");
  }
  useEffect(() => {
    function load() {
      if (storageKey === null) return;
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
  }, [advance, commit, send, restore, storageKey]);
  return { state, send, reset, receipt, notice, recovered };
}
