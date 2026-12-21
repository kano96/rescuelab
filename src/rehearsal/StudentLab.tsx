"use client";
import { useState, useEffect, useRef, useCallback } from "react";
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
import { createOrientation } from "../engine/ambulance";
import { catalog } from "../scenarios/catalog";
import { availableNow } from "../features/availability";
import { sessionMs, type Summary, type Student } from "./students";
import "./student.css";

const entry = catalog[0];

type Ticket = { name: Student; token: string; lab: string };
class SessionExpired extends Error {}
async function post<T>(payload: object, keepalive = false): Promise<T> {
  const response = await fetch("/api/student", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    keepalive,
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 401) throw new SessionExpired();
  if (response.status === 429)
    throw new DOMException("Rehearsal full", "CapacityError");
  if (!response.ok) throw Error("Request failed");
  return response.json();
}
export default function StudentLab() {
  const lab = useRef<string | null>(null);
  const active = useRef<Ticket | null>(null);
  const discarded = useRef<string | null>(null);
  const changeId = useRef(0);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [run, setRun] = useState(false);
  const [dark, setDark] = useState(false);
  const [expired, setExpired] = useState(false);
  const [offline, setOffline] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const [result, setResult] = useState<
    { rows: Summary[]; available: boolean } | "error" | null
  >(null);

  const reset = useCallback(() => {
    active.current = null;
    discarded.current = null;
    setTicket(null);
    setRun(false);
    setResult(null);
    setOffline(false);
    setProblem("");
    setDeleting(null);
    setExpired(false);
  }, []);
  const expire = useCallback(() => {
    changeId.current++;
    lab.current = null;
    reset();
    setExpired(true);
  }, [reset]);
  async function change(name?: Student) {
    const current = ++changeId.current;
    const old = active.current;
    reset();
    setBusy(true);
    try {
      if (name) {
        const session = await post<{ lab: string; token: string }>({
          op: "login",
          lab: lab.current,
          name,
        });
        if (current !== changeId.current) {
          void post({ op: "clear", lab: session.lab }, true).catch(() => {});
          return;
        }
        lab.current = session.lab;
        active.current = { ...session, name };
        setTicket(active.current);
      } else if (old)
        await post({ op: "logout", lab: old.lab, token: old.token });
    } catch (error) {
      if (error instanceof SessionExpired) expire();
      else if (error instanceof Error && error.name === "CapacityError")
        setProblem(
          "All rehearsal spaces are in use. Try later or continue as a guest.",
        );
      else
        setProblem(
          "Profile service unavailable. Try again or continue as a guest.",
        );
    } finally {
      setBusy(false);
    }
  }
  const request = useCallback(
    async function request<T>(
      session: Ticket,
      op: string,
      fields: object = {},
    ) {
      try {
        const result = await post<T>({
          op,
          lab: session.lab,
          token: session.token,
          ...fields,
        });
        if (active.current !== session) throw Error("Profile changed");
        return result;
      } catch (error) {
        if (error instanceof SessionExpired && active.current === session)
          expire();
        throw error;
      }
    },
    [expire],
  );
  useEffect(() => {
    const clear = () => {
      if (lab.current)
        void post({ op: "clear", lab: lab.current }, true).catch(() => {});
      expire();
    };
    window.addEventListener("pagehide", clear);
    return () => window.removeEventListener("pagehide", clear);
  }, [expire]);
  useEffect(() => {
    if (!ticket) return;
    const timer = setTimeout(() => {
      if (active.current !== ticket) return;
      void post({ op: "clear", lab: ticket.lab }).catch(() => {});
      expire();
    }, sessionMs);
    return () => clearTimeout(timer);
  }, [ticket, expire]);
  useEffect(() => {
    if (!ticket || run) return;
    let current = true;
    const timer = setTimeout(() => {
      if (offline) {
        setResult("error");
        return;
      }
      void Promise.all([
        request<Summary[]>(ticket, "list"),
        availableNow(entry),
      ]).then(
        ([rows, available]) => {
          if (current && active.current === ticket)
            setResult({ rows, available });
        },
        () => {
          if (current && active.current === ticket) setResult("error");
        },
      );
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [ticket, run, offline, request, refresh]);
  async function remove(session: Ticket, id: string) {
    setBusy(true);
    setProblem("");
    try {
      await request(session, "delete", { id });
      if (active.current === session) {
        setResult((previous) =>
          previous && previous !== "error"
            ? {
                ...previous,
                rows: previous.rows.filter((row) => row.id !== id),
              }
            : previous,
        );
        setDeleting(null);
      }
    } catch {
      if (active.current === session) {
        setProblem("Deletion not confirmed. Check the refreshed history.");
        setResult(null);
        setDeleting(null);
        setRefresh((value) => value + 1);
      }
    } finally {
      setBusy(false);
    }
  }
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

          discard: (id) => {
            discarded.current = id;
            void request(ticket, "discard", { id })
              .then(() => {
                if (discarded.current === id) discarded.current = null;
              })
              .catch(() => {
                /* Retry before reserving another slot. */
              });
          },
          begin: async () => {
            if (discarded.current) {
              await request(ticket, "discard", { id: discarded.current });
              discarded.current = null;
            }
            return (await request<{ id: string }>(ticket, "begin")).id;
          },
          complete: async (id, state) => {
            if (!(await availableNow(entry)))
              throw Error("Version unavailable");
            await request(ticket, "finish", {
              id,
              snapshot: createOrientation(undefined, entry).snapshot(state),
            });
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
          Fictional profiles only. The local service replays your actions and
          keeps unscored summaries in memory. Delete them below. Reloading or
          leaving clears access. This rehearsal expires after 15 minutes.
        </p>
        {problem && <p role="alert">{problem}</p>}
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
                  disabled={busy}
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
                        {deleting === row.id ? (
                          <div className="slActions">
                            <button
                              disabled={busy}
                              onClick={() => remove(ticket, row.id)}
                            >
                              Confirm deletion
                            </button>
                            <button
                              disabled={busy}
                              onClick={() => setDeleting(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            disabled={busy}
                            onClick={() => setDeleting(row.id)}
                          >
                            Delete summary
                          </button>
                        )}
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
