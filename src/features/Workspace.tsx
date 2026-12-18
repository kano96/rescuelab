import { useState } from "react";
import {
  Pause,
  Play,
  ScanLine,
  RadioTower,
  Radio,
  CheckCircle2,
  CircleDashed,
  RotateCcw,
  MessageSquare,
  History,
  ArrowRight,
  Timer,
  Headphones,
  MapPin,
} from "lucide-react";
import { Ridge } from "../components/Ridge";
import { Dialog } from "../components/Dialog";
import {
  evaluate,
  observed,
  version,
  visibleEvents,
  type State,
  type Action,
} from "../engine/radio";
import { ridge } from "../scenarios/ridge";
import type { useAttempt } from "./useAttempt";
type Props = ReturnType<typeof useAttempt<State>>;
const time = (t: number) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(t % 60).padStart(2, "0");
const questions = [
  ["status", "How is reception?"],
  ["channel", "Which channel is base on?"],
  ["unknown", "Any weather updates?"],
] as const;
function Timeline({
  state,
  reverse = false,
}: {
  state: State;
  reverse?: boolean;
}) {
  const list = visibleEvents(state);
  return (
    <section className="panel timeline">
      <h2>
        <History />
        Event timeline
      </h2>
      <ol tabIndex={0} aria-label="Session events">
        {(reverse ? list.reverse() : list).map((e) => {
          const question = questions.find(([id]) => id === e.action);
          return (
            <li key={e.key} id={"event-" + e.seq}>
              <time>{time(e.time)}</time>
              <div>
                {question && <strong>{question[1]} </strong>}
                {e.message}
              </div>
              <small>{e.signal === null ? "—" : e.signal + " pts"}</small>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function Lab({ state: s, send, receipt, recovered, reset }: Props) {
  const [confirm, ask] = useState<"end" | "abandon" | null>(null);
  const [resumeOnCancel, setResume] = useState(false);
  const paused = s.phase === "paused";
  const signal = observed(s);
  const good = s.band === "amber";
  const reply = [...s.events]
    .reverse()
    .find((e) => questions.some(([id]) => id === e.action));
  function promptEnd(action: "end" | "abandon") {
    setResume(!paused);
    if (!paused) send("pause");
    ask(action);
  }
  function cancel() {
    ask(null);
    if (resumeOnCancel && !document.hidden) send("resume");
  }
  const control = (action: Action) => () => send(action);
  return (
    <main className="wrap workspace">
      <div className="bar">
        <div>
          <div className="eyebrow">Simulation only · Non-clinical</div>
          <h1 tabIndex={-1}>Signal Ridge</h1>
        </div>
        <div className="controls">
          <b className="timer" aria-label="Time remaining">
            <Timer />
            {time(ridge.duration - s.time)}
          </b>
          <button onClick={control(paused ? "resume" : "pause")}>
            {paused ? <Play /> : <Pause />}
            {paused ? "Resume" : "Pause"}
          </button>
          <button onClick={() => promptEnd("end")}>End session</button>
        </div>
      </div>
      {paused && (
        <div className="pauseNotice" role="status">
          {recovered ? "Session restored. " : ""}Paused · The clock is frozen.
          <button onClick={() => promptEnd("abandon")}>Discard attempt</button>
        </div>
      )}
      <div className="grid">
        <section className="scene panel">
          <Ridge night active={good} />
          <span>
            <MapPin size={17} /> Ridge relay · Station 01
          </span>
        </section>
        <section className="panel monitor">
          <h2>
            <RadioTower />
            Relay monitor
          </h2>
          <div className="metric">
            {signal === null ? "—" : signal}
            <small> / 100 pts</small>
          </div>
          <div className="meter" aria-hidden="true">
            <div style={{ width: (signal ?? 0) + "%" }} />
          </div>
          <p>
            {!s.scanned
              ? "Not measured"
              : good
                ? s.signal >= 80
                  ? "Ready for test ping"
                  : "Signal rising"
                : s.signal === 10
                  ? "Signal at minimum"
                  : "Signal falling"}
          </p>
          <dl>
            <dt>Channel</dt>
            <dd>{s.band ?? (s.scanned ? "Offline" : "Unknown")}</dd>
            <dt>Ping target</dt>
            <dd>80 pts</dd>
          </dl>
        </section>
        <section className="panel decisions">
          <h2>
            <Radio />
            Relay controls
          </h2>
          <p>Restore the link and confirm it with a test ping.</p>
          <button disabled={paused || s.scanned} onClick={control("scan")}>
            <ScanLine />
            {s.scanned ? "Relay scanned" : "Scan relay"}
          </button>
          <div className="pair">
            {ridge.channels.map((b) => (
              <button
                key={b}
                aria-pressed={s.band === b}
                disabled={paused}
                onClick={control(b)}
              >
                {b === "blue" ? "Blue" : "Amber"}
              </button>
            ))}
          </div>
          <button
            className="primary"
            disabled={paused}
            onClick={control("verify")}
          >
            Send test ping <ArrowRight />
          </button>
          <div
            role="status"
            className={receipt.ok ? "response" : "response bad"}
          >
            {!receipt.ok && "Rejected · "}
            {receipt.message}
          </div>
        </section>
        <section className="panel interview">
          <h2>
            <Headphones />
            Radio operator <small>Scripted</small>
          </h2>
          <p>
            <MessageSquare size={17} />
            {reply?.message ?? "Base camp here. What do you need?"}
          </p>
          <div className="questions">
            {questions.map(([id, q]) => (
              <button key={id} disabled={paused} onClick={control(id)}>
                {q}
              </button>
            ))}
          </div>
        </section>
        <Timeline state={s} reverse />
      </div>
      {confirm && (
        <Dialog
          title={
            confirm === "end" ? "End this session?" : "Discard this attempt?"
          }
          close={cancel}
        >
          <p>
            {confirm === "end"
              ? "Your debrief will include only the actions recorded so far."
              : "Your progress will be cleared without a score."}
          </p>
          <div className="row">
            <button className="outline" onClick={cancel}>
              Cancel
            </button>
            <button
              className="primary"
              onClick={() => (confirm === "end" ? send("end") : reset())}
            >
              {confirm === "end" ? "End and review" : "Discard attempt"}
            </button>
          </div>
        </Dialog>
      )}
    </main>
  );
}

export function Debrief({
  state: s,
  reset,
  home,
  recovered,
}: Props & { home: () => void }) {
  const score = evaluate(s)!;
  const [retry, setRetry] = useState(false);
  return (
    <main className="wrap review">
      <div className="bar">
        <div>
          <div className="eyebrow">
            {recovered ? "Restored · " : ""}Signal Ridge · Session debrief
          </div>
          <h1 tabIndex={-1}>
            {s.reason === "verified"
              ? "Link restored"
              : s.reason === "timeout"
                ? "Time expired"
                : s.reason === "limit"
                  ? "Event limit reached"
                  : "Session ended"}
          </h1>
          <p>{time(s.time)} elapsed · Local practice result only</p>
        </div>
        <div className="row">
          <button className="outline" onClick={home}>
            Back to home
          </button>
          <button className="primary" onClick={() => setRetry(true)}>
            <RotateCcw />
            Retry scenario
          </button>
        </div>
      </div>
      {retry && (
        <Dialog title="Start a new attempt?" close={() => setRetry(false)}>
          <p>
            This will replace the current debrief and reset the relay and clock.
          </p>
          <div className="row">
            <button className="outline" onClick={() => setRetry(false)}>
              Cancel
            </button>
            <button className="primary" onClick={() => reset(true)}>
              Start again
            </button>
          </div>
        </Dialog>
      )}
      <div className="reviewGrid">
        <section className="panel">
          <div className="score">
            <b>{score.score}%</b>
            <h2>Mission objectives</h2>
          </div>
          {score.criteria.map((c) => (
            <div className="criterion" key={c.action}>
              {c.event ? <CheckCircle2 /> : <CircleDashed />}
              <div>
                <strong>{c.title}</strong>
                {c.event ? (
                  <a href={"#event-" + c.event.seq}>
                    Met at {time(c.event.time)} · Event #{c.event.seq}
                  </a>
                ) : (
                  <p>Missed · {c.note}</p>
                )}
              </div>
            </div>
          ))}
        </section>
        <Timeline state={s} />
      </div>
      <details>
        <summary>Scoring rules and source</summary>
        <p>
          Source: RescueLab Signal Ridge v{ridge.version}, fictional exercise.
          Rubric v{ridge.rubric} awards 25 points each for scanning, asking
          about the base channel, tuning to Amber and completing a successful
          ping. Repeats earn no extra points. A successful ping ends the attempt
          even if you skipped the interview.
        </p>
        <p>
          Engine v{version} · Fixed seed {ridge.seed} · No clinical scoring or
          certification.
        </p>
      </details>
    </main>
  );
}
