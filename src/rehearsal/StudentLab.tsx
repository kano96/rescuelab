"use client";
import { useState, useEffect } from "react";
import {
  Activity,
  ArrowRight,
  Clock3,
  History,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { Workspace } from "../app/ambulance/Practice";
import { catalog } from "../scenarios/catalog";
import { availableNow } from "../features/availability";
import {
  createStudents,
  sessionMs,
  type Ticket,
  type Summary,
  type Student,
} from "./students";
import "./student.css";

const entry = catalog[0];
export default function StudentLab() {
  const [store] = useState(() => createStudents(entry));
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [run, setRun] = useState(false);
  const [dark, setDark] = useState(false);
  const [expired, setExpired] = useState(false);
  const [offline, setOffline] = useState(false);

  const [result, setResult] = useState<
    { rows: Summary[]; available: boolean } | "error" | null
  >(null);
  function change(name?: Student) {
    store.signOut();
    setResult(null);
    setRun(false);
    setExpired(false);
    setOffline(false);
    setTicket(name ? store.signIn(name) : null);
  }
  useEffect(() => {
    const clear = () => store.clear();
    window.addEventListener("pagehide", clear);
    return () => window.removeEventListener("pagehide", clear);
  }, [store]);
  useEffect(() => {
    if (!ticket) return;
    const expire = () => {
      store.signOut();
      setTicket(null);
      setRun(false);
      setExpired(true);
      setResult(null);
      setOffline(false);
    };
    const timer = setTimeout(expire, sessionMs);
    window.addEventListener("pagehide", expire);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", expire);
    };
  }, [ticket, store]);
  useEffect(() => {
    if (!ticket || run) return;
    let current = true;
    const wait = new Promise<void>((resolve, reject) =>
      setTimeout(() => (offline ? reject(Error("Offline")) : resolve()), 300),
    );
    void Promise.all([store.list(ticket, wait), availableNow(entry)]).then(
      ([rows, available]) => {
        if (current) setResult({ rows, available });
      },
      () => {
        if (current) setResult("error");
      },
    );
    return () => {
      current = false;
    };
  }, [ticket, run, store, offline]);
  useEffect(() => {
    if (!run) document.querySelector("h1")?.focus();
  }, [ticket, run]);
  if (ticket && run)
    return (
      <Workspace
        entry={entry}
        local={null}
        student={{
          leave: () => {
            setResult(null);
            setRun(false);
          },
          complete: (state) => {
            try {
              store.complete(ticket, state);
            } catch {
              change();
              setExpired(true);
            }
          },
        }}
      />
    );
  const other = ticket?.name === "Alex" ? "Sam" : "Alex";
  const start = (
    <button className="slPrimary" onClick={() => setRun(true)}>
      Start practice <ArrowRight size={18} />
    </button>
  );
  return (
    <div className={"studentLab" + (dark ? " slDark" : "")}>
      <div className="slBar">
        <div className="brand">
          <span className="logo">
            <Activity />
          </span>
          Rescue<span>Lab</span>
        </div>
        <button
          aria-label={dark ? "Light mode" : "Dark mode"}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        {ticket && (
          <button onClick={() => change()}>
            <LogOut size={16} />
            Sign out
          </button>
        )}
      </div>
      <main>
        <small>Student sandbox · Local only</small>
        <h1 tabIndex={-1}>
          {ticket ? ticket.name + "’s practice" : "Choose a practice profile"}
        </h1>
        <p>
          Fictional profiles. Summaries stay in memory until you reload or leave
          this page.
        </p>
        {expired && (
          <p role="status">Session expired. Choose a profile to continue.</p>
        )}
        {!ticket ? (
          <section>
            <h2>Simulated sign-in</h2>
            <div className="slActions">
              {(["Alex", "Sam"] as const).map((name) => (
                <button
                  className="slPrimary"
                  key={name}
                  onClick={() => change(name)}
                >
                  Continue as {name}
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            <div className="slActions">
              <button onClick={() => change(other)}>Switch to {other}</button>
              <button
                onClick={() => {
                  setResult(null);
                  setOffline(!offline);
                }}
              >
                {offline ? "Restore summaries" : "Simulate load error"}
              </button>
            </div>
            <section aria-busy={!result}>
              <h2>
                <History />
                Practice history
              </h2>
              {!result ? (
                <p role="status">Loading summaries…</p>
              ) : result === "error" ? (
                <>
                  <p role="alert">
                    Summaries unavailable. Guest practice is still available.
                  </p>
                  <button
                    onClick={() => {
                      setResult(null);
                      setOffline(false);
                    }}
                  >
                    Try again
                  </button>
                </>
              ) : (
                <>
                  {!result.rows.length && (
                    <p>
                      No completed practices yet. Finish the synthetic
                      orientation to see your first summary.
                    </p>
                  )}
                  {result.available ? (
                    start
                  ) : (
                    <p role="status">
                      Practice version unavailable. Refresh to check again.
                    </p>
                  )}
                  <ol>
                    {result.rows.map((row) => (
                      <li key={row.id}>
                        <div>
                          <strong>Patient orientation · v{row.version}</strong>
                          <time dateTime={row.completedAt}>
                            {row.completedAt.slice(0, 19).replace("T", " ")} UTC
                          </time>
                        </div>
                        <span>
                          <Clock3 size={16} />
                          {row.durationMs / 1000} s ·{" "}
                          {
                            {
                              manual: "Ended",
                              timeout: "Time elapsed",
                              limit: "Event limit",
                            }[row.reason]
                          }
                        </span>
                        <b>Unscored</b>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </section>
          </>
        )}
        <a href="/ambulance">
          Continue as guest <ArrowRight size={16} />
        </a>
      </main>
    </div>
  );
}
