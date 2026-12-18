"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Activity,
  Ambulance,
  ArrowRight,
  Check,
  ChevronRight,
  ClipboardList,
  Clock3,
  Droplets,
  Gauge,
  HeartPulse,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scan,
  Square,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";
import {
  ambulance,
  available,
  channels,
  notes,
  prompts,
} from "../../engine/ambulance";
import { useAttempt } from "../../features/useAttempt";
import { Dialog } from "../../components/Dialog";
import Link from "next/link";
import "../medical.css";

const icons = [HeartPulse, Droplets, Wind, Gauge, Thermometer];
const clock = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
function Scene() {
  return (
    <Image
      src="/ambulance.png"
      priority
      fill
      sizes="(max-width: 800px) 100vw, 60vw"
      alt="Fictional adult patient on a stretcher inside an ambulance"
    />
  );
}
export default function Home() {
  const { state, send, reset, notice, recovered, receipt } = useAttempt(
    ambulance,
    "rescuelab:ambulance",
  );
  const { phase, seen } = state;
  const [dark, setDark] = useState(false);
  const themeAction = dark ? "Switch to light mode" : "Switch to dark mode";
  const [modal, open] = useState<"end" | "scene" | "reset" | null>(null);
  const [tab, select] = useState<"Interview" | "Observations">("Interview");
  const ready = phase === "ready",
    done = phase === "complete",
    paused = phase === "paused",
    live = phase === "running";
  const events = ambulance.visibleEvents(state);
  useEffect(() => {
    document.querySelector("h1")?.focus();
    window.scrollTo(0, 0);
  }, [ready, done]);
  function restart(start: boolean) {
    setDark(false);
    open(null);
    select("Interview");
    reset(start);
  }
  function close() {
    if (modal === "end") send("resume");
    open(null);
  }
  const log = (
    <section className="mlog">
      <h2>
        <ClipboardList />
        Session log
      </h2>
      <ol tabIndex={0} aria-label="Session log">
        {(done ? events : events.slice().reverse()).map((e) => (
          <li key={e.key}>
            <time>{clock(e.time)}</time>
            {e.message}
          </li>
        ))}
      </ol>
    </section>
  );
  return (
    <div
      className={
        ready || done
          ? "med lightmed"
          : dark
            ? "med labmed night"
            : "med labmed"
      }
    >
      <div className="mbar">
        <div className="mbounds">
          <div className="brand">
            <span className="logo">
              <Activity />
            </span>
            Rescue<span>Lab</span>
          </div>
          {ready || done ? (
            <Link href="/" className="mstatus">
              Home
            </Link>
          ) : (
            <div className="mcontrols">
              <b>
                <Clock3 size={17} />
                {clock(state.time)}
              </b>
              <button
                title={themeAction}
                aria-label={themeAction}
                onClick={() => setDark((value) => !value)}
              >
                {dark ? <Sun size={18} /> : <Moon size={18} />}
                <span>{dark ? "Light mode" : "Dark mode"}</span>
              </button>
              <button
                onClick={() => send("pause")}
                aria-label="Pause simulation"
              >
                <Pause size={17} />
                <span>Pause</span>
              </button>
              <button
                onClick={() => {
                  send("pause");
                  open("end");
                }}
              >
                <Square size={14} />
                End
              </button>
            </div>
          )}
        </div>
      </div>
      <main className="mbounds">
        {notice && <div role="alert">{notice}</div>}
        {ready ? (
          <>
            <div className="mhero">
              <div>
                <div className="mkicker">
                  <Ambulance /> Prehospital simulation
                </div>
                <h1 tabIndex={-1}>
                  Inside the <em>ambulance</em>
                </h1>
                <p>
                  Meet a virtual patient, explore the monitor and record what
                  you observe during a simulated ambulance ride.
                </p>
                <button className="mcta" onClick={() => restart(true)}>
                  Start simulation <ArrowRight size={20} />
                </button>
                <div className="mmeta">
                  <Clock3 size={17} /> Up to 5 min · Guest · Unscored
                </div>
              </div>
              <div className="mphoto">
                <Scene />
                <span>01 &nbsp; / &nbsp; Patient orientation</span>
              </div>
            </div>
            <section className="mguide">
              {(
                [
                  [
                    MessageCircle,
                    "Interview",
                    "Ask about communication preferences.",
                  ],
                  [
                    Activity,
                    "Monitor",
                    "Inspect five channels and their units.",
                  ],
                  [
                    ClipboardList,
                    "Debrief",
                    "Review your notes and actions in order.",
                  ],
                ] as const
              ).map(([Icon, title, desc]) => (
                <div key={String(title)}>
                  <Icon />
                  <div>
                    <h2>{String(title)}</h2>
                    <p>{String(desc)}</p>
                  </div>
                </div>
              ))}
            </section>
          </>
        ) : done ? (
          <div className="mreview">
            <div className="mkicker">Unscored · {clock(state.time)}</div>
            <h1 tabIndex={-1}>Session debrief</h1>
            <p>
              {state.reason === "timeout"
                ? "Practice time elapsed. "
                : state.reason === "limit"
                  ? "Session limit reached. "
                  : ""}
              Review your interactions in chronological order. No clinical
              assessment was made.
            </p>
            {log}
            <div className="mcontrols">
              <button className="mcta" onClick={() => restart(true)}>
                <RotateCcw size={18} />
                Try again
              </button>
              <button onClick={() => restart(false)}>Back to briefing</button>
            </div>
          </div>
        ) : (
          <>
            <div className="mtitle">
              <h1 tabIndex={-1}>Patient orientation</h1>
              <span>Practice only · Clinical review pending</span>
            </div>
            <div className="mgrid">
              <div className="mphoto">
                <Scene />
                <span>
                  <Ambulance size={18} /> Unit 01
                </span>
                <button aria-label="Expand scene" onClick={() => open("scene")}>
                  <Scan />
                </button>
              </div>
              <section className="mmonitor">
                <h2>
                  <Activity />
                  Patient monitor
                </h2>
                {channels.map(([id, label, unit], i) => {
                  const Icon = icons[i];
                  const checked = seen.includes(id);
                  return (
                    <button
                      key={id}
                      aria-disabled={!live || checked}
                      aria-label={"Inspect " + label}
                      aria-describedby={id + "-reading " + id + "-unit"}
                      onClick={() => live && !checked && send(id)}
                    >
                      <Icon size={20} />
                      <span>
                        {label}
                        <small id={id + "-reading"}>Not measured</small>
                      </span>
                      <strong>—</strong>
                      <small id={id + "-unit"}>{unit}</small>
                      {checked ? (
                        <Check size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>
                  );
                })}
              </section>
              <section className="mwork">
                <div className="mtabs">
                  {(["Interview", "Observations"] as const).map((t) => (
                    <button
                      key={t}
                      aria-pressed={tab === t}
                      onClick={() => select(t)}
                    >
                      {t === "Interview" ? (
                        <MessageCircle size={18} />
                      ) : (
                        <ClipboardList size={18} />
                      )}
                      {t}
                    </button>
                  ))}
                </div>
                {tab === "Interview"
                  ? prompts.map(([id, label, reply]) => (
                      <div key={id}>
                        <button
                          aria-disabled={!live || seen.includes(id)}
                          onClick={() => live && !seen.includes(id) && send(id)}
                        >
                          {label}
                          {seen.includes(id) ? <Check /> : <ChevronRight />}
                        </button>
                        {seen.includes(id) && <p>“{reply}”</p>}
                      </div>
                    ))
                  : notes.map(([id, label, condition]) => {
                      const enabled = available(seen, condition);
                      return (
                        <div key={id}>
                          <button
                            aria-disabled={
                              !live || seen.includes(id) || !enabled
                            }
                            aria-describedby={
                              enabled ? undefined : id + "-hint"
                            }
                            onClick={() =>
                              live && enabled && !seen.includes(id) && send(id)
                            }
                          >
                            {label}
                            {seen.includes(id) ? <Check /> : <Plus />}
                          </button>
                          {!enabled && (
                            <small id={id + "-hint"}>
                              {condition === "inspect"
                                ? "Inspect a monitor channel first."
                                : "Ask about explanations first."}
                            </small>
                          )}
                        </div>
                      );
                    })}
              </section>
              {log}
            </div>
            <div role="status" className="msr">
              {receipt.message}
            </div>
          </>
        )}
        <p className="mdisclaimer">
          Educational prototype only. Clinical review pending. Vital signs,
          symptoms and treatment decisions are unavailable.
        </p>
      </main>
      {!done && (modal || paused) && (
        <Dialog
          title={
            modal === "scene"
              ? "Inside the ambulance"
              : modal === "end"
                ? "End simulation?"
                : modal === "reset"
                  ? "Discard session?"
                  : recovered
                    ? "Session recovered"
                    : "Simulation paused"
          }
          close={closePaused}
        >
          {modal === "scene" ? (
            <div className="mzoom">
              <Scene />
            </div>
          ) : modal === "end" ? (
            <>
              <p>Finish this attempt and review your session log.</p>
              <button
                className="mcta"
                onClick={() => {
                  send("end");
                  open(null);
                }}
              >
                View debrief
              </button>
            </>
          ) : modal === "reset" ? (
            <button className="mcta" onClick={() => restart(false)}>
              Discard and exit
            </button>
          ) : (
            <div className="mcontrols">
              <button className="mcta" onClick={closePaused}>
                <Play size={18} />
                Resume
              </button>
              <button onClick={() => open("reset")}>Discard session</button>
            </div>
          )}
        </Dialog>
      )}
    </div>
  );
  function closePaused() {
    if (!modal) send("resume");
    else close();
  }
}
