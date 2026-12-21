"use client";
import { availableNow } from "../../features/availability";
import type { Orientation } from "../../engine/ambulance";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import type { PracticeEntry } from "../../scenarios/practiceEntry";
import { catalog } from "../../scenarios/catalog";
import { useRef, Suspense, useEffect, useState, useMemo } from "react";
import {
  Activity,
  Ambulance,
  ArrowRight,
  Check,
  ChevronRight,
  ClipboardList,
  Clock3,
  MessageCircle,
  Moon,
  Maximize,
  Minimize,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scan,
  Square,
  Sun,
} from "lucide-react";
import {
  ambulance,
  available,
  notes,
  prompts,
  createOrientation,
  topicId,
  type InterviewDraft,
} from "../../engine/ambulance";
import { useAttempt } from "../../features/useAttempt";
import { Dialog } from "../../components/Dialog";
import Link from "next/link";
import "../medical.css";

import { DemoMonitor } from "../../features/DemoMonitor";
import { SessionReview } from "../../features/SessionReview";
import { clock, groupOf } from "../../features/reviewEvents";
import "./practice.css";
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
function Fullscreen() {
  const [mode, setMode] = useState<"hidden" | "window" | "full">("hidden");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () =>
      setMode(
        document.fullscreenEnabled
          ? document.fullscreenElement
            ? "full"
            : "window"
          : "hidden",
      );
    const initial = requestAnimationFrame(sync);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      cancelAnimationFrame(initial);
      document.removeEventListener("fullscreenchange", sync);
      if (document.fullscreenElement === root)
        void document.exitFullscreen().catch(() => {});
    };
  }, []);
  if (mode === "hidden") return null;
  const title = mode === "full" ? "Exit full screen" : "Full screen";
  return (
    <>
      <button
        className="immersiveButton"
        title={title}
        aria-label={title}
        onClick={async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
            setFailed(false);
          } catch {
            setFailed(true);
          }
        }}
      >
        {mode === "full" ? <Minimize size={18} /> : <Maximize size={18} />}
      </button>
      {failed && (
        <div role="alert" className="fullError">
          Full screen unavailable. Continue in this window.
        </div>
      )}
    </>
  );
}
export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="mbounds" role="status">
          Loading briefing…
        </main>
      }
    >
      <Selection />
    </Suspense>
  );
}
const LocalWorkshop =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("./LocalWorkshop"), { ssr: false })
    : null;
function Selection() {
  const params = useSearchParams();
  const specified = params.has("case") || params.has("version");
  const entry =
    specified &&
    !params.has("draft") &&
    params.getAll("case").length === 1 &&
    params.getAll("version").length === 1
      ? catalog.find(
          (item) =>
            item.id === params.get("case") &&
            item.version === params.get("version"),
        )
      : undefined;
  if (specified && !entry)
    return (
      <main className="mbounds">
        <h1>Practice unavailable</h1>
        <p>This link does not match an available practice version.</p>
        <Link href="/ambulance">Return to orientation</Link>
      </main>
    );
  if (LocalWorkshop && params.get("draft") === "2") return <LocalWorkshop />;
  return (
    <Briefing
      key={
        entry
          ? entry.id + ":" + entry.version
          : "default:" + params.get("draft")
      }
      entry={entry}
    />
  );
}
function Briefing({ entry }: { entry?: PracticeEntry }) {
  const [local, setLocal] = useState<InterviewDraft | null | undefined>(
    process.env.NODE_ENV === "development" && !entry ? undefined : null,
  );
  const [selected, setSelected] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || entry) return;
    const controller = new AbortController();
    async function load() {
      let item: InterviewDraft | null = null;
      try {
        const response = await fetch("/api/local-interview", {
          method: "POST",
          headers: { "x-local-interview": "1" },
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.ok) item = await response.json();
      } catch {
        /* Keep the standard orientation available offline. */
      }
      if (!controller.signal.aborted) {
        setSelected(
          new URLSearchParams(window.location.search).get("draft") === "1",
        );
        setLocal(item);
      }
    }
    void load();
    return () => controller.abort();
  }, [entry]);
  if (local === undefined)
    return (
      <main className="mbounds" role="status">
        Loading briefing…
      </main>
    );
  if (selected && !local)
    return (
      <main className="mbounds">
        <h1>Local draft unavailable</h1>
        <Link href="/ambulance">Return to orientation</Link>
      </main>
    );
  return (
    <Workspace
      entry={entry}
      local={local}
      draft={selected && local ? local : undefined}
    />
  );
}
type PracticeProps = {
  student?: {
    leave: () => void;
    begin: () => Promise<string>;
    discard: (id: string) => void;
    complete: (id: string, state: Orientation) => Promise<void>;
  };
  entry?: PracticeEntry;
  local: InterviewDraft | null;
  draft?: InterviewDraft;
};
export function Workspace(props: PracticeProps) {
  const { entry, student } = props;
  const [access, setAccess] = useState<"checking" | "allowed" | "blocked">(
    entry ? "checking" : "allowed",
  );
  useEffect(() => {
    if (!entry) return;
    let current = true;
    const verify = async () => {
      const ok = await availableNow(entry);
      if (current)
        setAccess((previous) =>
          previous === "blocked" || !ok ? "blocked" : "allowed",
        );
    };
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) void verify();
    };
    const visible = () => {
      if (!document.hidden) void verify();
    };
    void verify();
    window.addEventListener("pageshow", restored);
    document.addEventListener("visibilitychange", visible);
    return () => {
      current = false;
      window.removeEventListener("pageshow", restored);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [entry]);

  useEffect(() => {
    if (access === "blocked") document.querySelector("h1")?.focus();
  }, [access]);
  if (access === "checking")
    return (
      <main role="status" className="mbounds">
        Checking availability…
      </main>
    );
  if (access === "blocked")
    return (
      <main className="mbounds">
        <h1 tabIndex={-1}>Practice unavailable</h1>
        <p>
          This version could not be confirmed. Refresh to check the latest
          catalog.
        </p>
        {student ? (
          <button onClick={student.leave}>Dashboard</button>
        ) : (
          <a href="/ambulance">Return to orientation</a>
        )}
      </main>
    );

  return <Attempt {...props} block={() => setAccess("blocked")} />;
}
function Attempt({
  student,
  entry,
  local,
  draft,
  block,
}: PracticeProps & { block: () => void }) {
  const runtime = useMemo(
    () =>
      entry
        ? createOrientation(undefined, entry)
        : draft
          ? createOrientation(draft)
          : ambulance,
    [draft, entry],
  );
  const { state, send, reset, notice, recovered, receipt } = useAttempt(
    runtime,
    student
      ? null
      : entry
        ? "rescuelab:practice:" + entry.id + ":" + entry.version
        : draft
          ? "rescuelab:local:" + draft.hash
          : "rescuelab:ambulance:1.1",
  );
  const { phase, seen } = state;
  const attemptId = useRef("");
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "failed" | "saved"
  >("idle");
  const [retrySave, setRetrySave] = useState(0);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  useEffect(() => {
    if (!student || phase !== "complete") return;
    let current = true;
    void student.complete(attemptId.current, state).then(
      () => {
        if (current) setSaveStatus("saved");
      },
      () => {
        if (current) setSaveStatus("failed");
      },
    );
    return () => {
      current = false;
    };
  }, [student, state, phase, retrySave]);
  const saving =
    !!student &&
    phase === "complete" &&
    (saveStatus === "idle" || saveStatus === "saving");

  const [dark, setDark] = useState(false);
  const themeAction = dark ? "Switch to light mode" : "Switch to dark mode";
  const [modal, open] = useState<"end" | "scene" | "reset" | null>(null);
  const [tab, select] = useState<"Interview" | "Observations">("Interview");
  const ready = phase === "ready",
    done = phase === "complete",
    paused = phase === "paused",
    live = phase === "running";
  const events = runtime.visibleEvents(state);
  const latestQuestion = events.findLast((e) => groupOf(e) === "Interview");
  const reply = prompts.find(([id]) => id === latestQuestion?.action)?.[2];
  const asked = events.filter((e) => groupOf(e) === "Interview").length;
  const recorded = events.filter((e) => groupOf(e) === "Notes").length;
  useEffect(() => {
    document.querySelector("h1")?.focus();
    window.scrollTo(0, 0);
  }, [ready, done]);

  // Only one pending transition may consume a catalog response.
  const pending = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      pending.current?.abort();
    },
    [],
  );
  async function gate(proceed: () => void) {
    if (!entry) {
      proceed();
      return;
    }
    if (pending.current) return;
    const request = new AbortController();
    pending.current = request;
    const ok = await availableNow(entry, request.signal);
    if (request.signal.aborted) return;
    pending.current = null;
    if (!ok) block();
    else if (!document.hidden) proceed();
  }
  function resume() {
    void gate(() => send("resume"));
  }
  function restart(start: boolean) {
    if (start) {
      void gate(async () => {
        if (student) {
          setStarting(true);
          setStartError("");
          try {
            attemptId.current = await student.begin();
          } catch (error) {
            setStartError(
              error instanceof Error && error.name === "CapacityError"
                ? "Practice limit reached. Return to the dashboard and delete a summary or sign out to release unfinished attempts."
                : "Practice could not start. Try again or return to the dashboard.",
            );
            return;
          } finally {
            setStarting(false);
          }
        }
        begin(true);
      });
      return;
    }
    pending.current?.abort();
    pending.current = null;
    begin(false);
  }
  function begin(start: boolean) {
    setSaveStatus("idle");
    setStartError("");
    setDark(false);
    open(null);
    select("Interview");
    reset(start);
  }
  function close() {
    if (modal === "end") resume();
    open(null);
  }
  const log = (
    <section id="history" tabIndex={-1} className="mlog">
      <h2>
        <ClipboardList />
        Session log
      </h2>
      <ol tabIndex={0} aria-label="Session log">
        {events
          .slice()
          .reverse()
          .map((e) => (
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
            student ? (
              <button
                className="mstatus"
                disabled={saving || starting}
                onClick={student.leave}
              >
                Dashboard
              </button>
            ) : (
              <Link href="/" className="mstatus">
                Home
              </Link>
            )
          ) : (
            <div className="mcontrols">
              <b>
                <Clock3 size={17} />
                {clock(state.time)}
              </b>
              <Fullscreen />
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
        {startError && <p role="alert">{startError}</p>}
        {!student && (local || catalog.length > 0) && ready && (
          <div
            className="scenarioSwitch"
            role="group"
            aria-label="Choose scenario"
          >
            <a
              href="/ambulance"
              aria-current={!draft && !entry ? "page" : undefined}
            >
              Patient orientation
            </a>
            {catalog.map((item) => (
              <a
                key={item.id}
                aria-current={item === entry ? "page" : undefined}
                href={
                  "/ambulance?case=" +
                  encodeURIComponent(item.id) +
                  "&version=" +
                  encodeURIComponent(item.version)
                }
              >
                Orientation · {item.id} · v{item.version}
              </a>
            ))}
            {local && (
              <a
                href="/ambulance?draft=1"
                aria-current={draft ? "page" : undefined}
              >
                {local.title} · Pending validation
              </a>
            )}
            {LocalWorkshop && (
              <a href="/ambulance?draft=2">
                Revisión local · Pendiente de validación
              </a>
            )}
          </div>
        )}
        {entry && (
          <div className="draftBanner">
            Synthetic orientation · {entry.id} · v{entry.version} · Unscored
          </div>
        )}
        {draft && (
          <div className="draftBanner">
            <b>Local clinical draft · Pending validation · v{draft.version}</b>
            <br />
            Source notes only. No patient findings, diagnosis, treatment or
            scoring. Never use for patient care.
          </div>
        )}
        {ready ? (
          <>
            <div className="mhero">
              <div>
                <div className="mkicker">
                  <Ambulance /> Prehospital simulation
                </div>
                <h1 tabIndex={-1}>
                  {draft ? (
                    draft.title
                  ) : (
                    <>
                      Inside the <em>ambulance</em>
                    </>
                  )}
                </h1>
                <p>
                  {draft
                    ? "Choose interview questions in any order. Explore the source notes and consider a follow-up question for each topic."
                    : "Meet a virtual patient, explore the monitor and record what you observe during a simulated ambulance ride."}
                </p>
                <button
                  className="mcta"
                  disabled={starting || saving}
                  onClick={() => restart(true)}
                >
                  Start simulation <ArrowRight size={20} />
                </button>
                <div className="mmeta">
                  <Clock3 size={17} /> Up to 5 min · Guest · Unscored
                </div>
              </div>
              <div className="mphoto">
                <Scene />
                <span>
                  {draft ? "02 / " + draft.title : "01 / Patient orientation"}
                </span>
              </div>
            </div>
            <section className="mguide">
              {(
                [
                  [
                    MessageCircle,
                    "Interview",
                    draft
                      ? "Explore six interview topics."
                      : "Ask about communication preferences.",
                  ],
                  [
                    Activity,
                    "Monitor",
                    "Connect virtual sensors and run signal tests.",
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
            <div className="mkicker">
              {draft?.title ?? "Patient orientation"} · Unscored ·{" "}
              {clock(state.time)}
            </div>
            <h1 tabIndex={-1}>Session debrief</h1>
            {student &&
              (saving ? (
                <p role="status">Saving summary…</p>
              ) : saveStatus === "failed" ? (
                <div role="alert">
                  Summary not confirmed.{" "}
                  <button
                    onClick={() => {
                      setSaveStatus("saving");
                      setRetrySave((n) => n + 1);
                    }}
                  >
                    Retry save
                  </button>
                </div>
              ) : (
                <p role="status">Summary saved.</p>
              ))}
            <p>
              {state.reason === "timeout"
                ? "Practice time elapsed. "
                : state.reason === "limit"
                  ? "Session limit reached. "
                  : ""}
              Select an event to see the equipment and notes at that moment. No
              clinical assessment was made.
            </p>
            <SessionReview state={state} runtime={runtime} draft={draft} />
            {draft && (
              <section>
                <h2>Reflection</h2>
                <p>{draft.reflection}</p>
                <p>{draft.context}</p>
                <a href={draft.reference} target="_blank" rel="noreferrer">
                  NHLBI · Diagnostic tests ↗
                </a>
              </section>
            )}
            <div className="mcontrols">
              <button
                className="mcta"
                disabled={starting || saving}
                onClick={() => restart(true)}
              >
                <RotateCcw size={18} />
                Try again
              </button>
              <button
                disabled={starting || saving}
                onClick={() => restart(false)}
              >
                Back to briefing
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mtitle">
              <h1 tabIndex={-1}>{draft?.title ?? "Patient orientation"}</h1>
              <span>Practice only · Clinical review pending</span>
            </div>
            <div className="practiceTime" aria-hidden="true">
              <div
                style={{ width: (state.time / runtime.duration) * 100 + "%" }}
              />
            </div>
            <div className="mgrid">
              <div className="station">
                <div className="mphoto" id="scene" tabIndex={-1}>
                  <Scene />
                  <span>
                    <Ambulance size={18} /> Unit 01
                  </span>
                  <button
                    aria-label="Expand scene"
                    onClick={() => open("scene")}
                  >
                    <Scan />
                  </button>
                  <div className="sceneCaption" aria-hidden="true">
                    <b>
                      {draft
                        ? "Interview workshop"
                        : reply
                          ? "Virtual patient · Scripted"
                          : "Virtual patient"}
                    </b>
                    <div>
                      {draft
                        ? (latestQuestion?.message.replace(
                            /^Interview • /,
                            "",
                          ) ?? "Choose a topic to explore the source notes.")
                        : (reply ?? "Start a conversation below.")}
                    </div>
                  </div>
                </div>
                <section id="conversation" tabIndex={-1} className="mwork">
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
                  <div className="actionSummary">
                    {tab === "Interview"
                      ? asked +
                        " of " +
                        (draft?.topics.length ?? prompts.length) +
                        " questions explored"
                      : recorded + " observations recorded"}
                  </div>
                  {tab === "Interview"
                    ? draft
                      ? draft.topics.map(
                          ([question, context, follow, source], i) => {
                            const id = topicId(i);
                            const asked = seen.includes(id);
                            return (
                              <div key={id}>
                                <button
                                  aria-disabled={asked || !live}
                                  onClick={() => live && !asked && send(id)}
                                >
                                  {question}
                                  {asked ? <Check /> : <ChevronRight />}
                                </button>
                                {asked && (
                                  <article className="sourceNote">
                                    <b>Source note</b>
                                    <p>{context}</p>
                                    <b>Follow-up question</b>
                                    <p>{follow}</p>
                                    <a
                                      href={draft.source}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      NHLBI · {source} ↗
                                    </a>
                                  </article>
                                )}
                              </div>
                            );
                          },
                        )
                      : prompts.map(([id, label, reply]) => (
                          <div key={id}>
                            <button
                              aria-disabled={!live || seen.includes(id)}
                              onClick={() =>
                                live && !seen.includes(id) && send(id)
                              }
                            >
                              {label}
                              {seen.includes(id) ? <Check /> : <ChevronRight />}
                            </button>
                            {seen.includes(id) && <p>“{reply}”</p>}
                          </div>
                        ))
                    : notes
                        .filter(([id]) => !draft || id !== "preference")
                        .map(([id, label, condition]) => {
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
                                  live &&
                                  enabled &&
                                  !seen.includes(id) &&
                                  send(id)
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
              </div>
              <div className="station">
                <DemoMonitor state={state} send={send} />
                {log}
              </div>
            </div>
            <div
              className="quickJump"
              role="group"
              aria-label="Practice shortcuts"
            >
              {(
                [
                  ["scene", "Scene", Ambulance],
                  ["conversation", "Interview", MessageCircle],
                  ["equipment", "Monitor", Activity],
                  ["history", "Log", ClipboardList],
                ] as const
              ).map(([id, title, Icon]) => (
                <button
                  key={id}
                  aria-label={"Jump to " + title}
                  onClick={() => {
                    if (id === "conversation") select("Interview");
                    const section = document.getElementById(id);
                    section?.focus({ preventScroll: true });
                    section?.scrollIntoView({ block: "start" });
                  }}
                >
                  <Icon size={18} />
                  {title}
                </button>
              ))}
            </div>
            <div role="status" aria-atomic="true" className="msr">
              {receipt.ok ? events.at(-1)?.message : receipt.message}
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
            <button
              className="mcta"
              onClick={() => {
                student?.discard(attemptId.current);
                restart(false);
              }}
            >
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
    if (!modal) void resume();
    else close();
  }
}
