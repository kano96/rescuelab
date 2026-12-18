"use client";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  RadioTower,
  ChevronRight,
  Clock3,
  Signal,
  BookOpen,
  UserRound,
  Compass,
  Info,
  MapPin,
  Play,
  CircleHelp,
  ShieldCheck,
} from "lucide-react";
import { Ridge } from "../../components/Ridge";
import { Dialog } from "../../components/Dialog";
import { useAttempt } from "../../features/useAttempt";
import { Lab, Debrief } from "../../features/Workspace";
import { ridge } from "../../scenarios/ridge";

import { radio } from "../../engine/radio";
export default function RadioFixture() {
  const attempt = useAttempt(radio, "rescuelab:ridge");
  const { state, reset, notice } = attempt;
  const [modal, open] = useState<"brief" | "help" | null>(null);
  const inLab = state.phase === "paused" || state.phase === "running";
  const completed = state.phase === "complete";
  const home = !inLab && !completed;
  const view = inLab ? "lab" : completed ? "result" : "home";
  useEffect(() => {
    window.scrollTo(0, 0);
    document
      .querySelector<HTMLElement>("main h1")
      ?.focus({ preventScroll: true });
  }, [view]);
  const help = () => open("help");
  const brief = () => open("brief");
  const close = () => open(null);
  return (
    <div id="home" className={inLab ? "dark" : ""}>
      <header>
        <div className="wrap header">
          <div className="brand">
            <span className="logo">
              <Activity size={29} strokeWidth={2.6} />
            </span>
            Rescue<span>Lab</span>
          </div>
          {home && (
            <nav aria-label="Main">
              <a href="#home">Home</a>
              <a href="#scenarios">Scenarios</a>
              <button onClick={help}>How it works</button>
            </nav>
          )}
          <div className="guest">
            <UserRound size={18} /> Guest mode
          </div>
          {home && (
            <button
              aria-label="How it works"
              className="mobileHelp"
              onClick={help}
            >
              <CircleHelp />
            </button>
          )}
        </div>
      </header>
      {notice && (
        <div role="alert" className="warning">
          {notice}
        </div>
      )}
      {home ? (
        <main>
          <section className="hero">
            <div className="vista">
              <Ridge />
            </div>
            <div className="wrap heroContent">
              <div className="eyebrow">
                <span className="dash" />
                Field simulation lab
              </div>
              <h1 tabIndex={-1}>
                Practice under
                <br />
                <em>pressure.</em>
              </h1>
              <p>
                Step into a simulated rescue mission. Make decisions in real
                time and see how they shape the outcome.
              </p>
              <div className="row">
                <a className="primary" href="#scenarios">
                  Explore scenarios <ArrowRight size={20} />
                </a>
                <button className="textButton" onClick={help}>
                  <span className="play">
                    <Play size={13} fill="currentColor" />
                  </span>
                  How it works
                </button>
              </div>
              <div className="label">
                <ShieldCheck size={17} /> Educational simulation only
              </div>
              <div className="caption">
                <MapPin size={16} />
                Signal Ridge
                <span />
                Training zone 01
              </div>
            </div>
          </section>
          <section id="scenarios" className="wrap catalog">
            <div className="catalogHead">
              <h2>Training scenarios</h2>
              <span className="count">1 available</span>
            </div>
            <article className="scenario">
              <div className="thumb">
                <Ridge night />
              </div>
              <div className="summary">
                <div className="eyebrow">
                  <RadioTower size={16} /> Communications
                </div>
                <h3>Signal Ridge</h3>
                <p>
                  Restore the radio link between a mountain outpost and base
                  camp.
                </p>
                <div className="meta">
                  <span>
                    <Clock3 />3 min
                  </span>
                  <span>
                    <Signal />
                    Beginner
                  </span>
                  <span>
                    <UserRound />
                    Solo
                  </span>
                </div>
              </div>
              <button className="outline" onClick={brief}>
                View briefing <ChevronRight size={18} />
              </button>
            </article>
          </section>
        </main>
      ) : inLab ? (
        <Lab {...attempt} />
      ) : (
        <Debrief {...attempt} home={() => reset()} />
      )}
      {!inLab && (
        <footer className="wrap">
          <span>
            <Info size={15} /> Fictional training only. No clinical guidance.
          </span>
          <span>RescueLab · Local practice</span>
        </footer>
      )}
      {modal === "help" && (
        <Dialog title="How it works" close={close}>
          <ol className="guide">
            <li>
              <Compass />
              <div>
                <b>Choose a drill</b>
                <p>
                  Read the mission and check the equipment available to you.
                </p>
              </div>
            </li>
            <li>
              <RadioTower />
              <div>
                <b>Work the radio</b>
                <p>
                  Scan, talk to the operator and tune the link. Pause anytime.
                  Switching tabs pauses the clock.
                </p>
              </div>
            </li>
            <li>
              <BookOpen />
              <div>
                <b>Review and retry</b>
                <p>
                  Follow the event timeline to see which objectives you met. Try
                  a new approach with the same starting conditions.
                </p>
              </div>
            </li>
          </ol>
          <button className="primary" onClick={close}>
            Got it <ArrowRight />
          </button>
        </Dialog>
      )}
      {modal === "brief" && (
        <Dialog title="Signal Ridge" close={close}>
          <div className="meta">
            <span>
              <Clock3 />3 min
            </span>
            <span>
              <Signal />
              Beginner
            </span>
            <span>v{ridge.version}</span>
          </div>
          <h3>Your mission</h3>
          <p>
            A remote relay has lost contact with base camp. Recover the link and
            verify it with a test ping at 80 signal points or higher before time
            runs out.
          </p>
          <h3>Available equipment</h3>
          <p>
            Relay scanner, scripted radio operator, two channels and a ping
            transmitter. Signal points are fictional units.
          </p>
          <p className="note">
            Non-clinical practice only. No account required. Progress stays in
            this tab until reset or closed.
          </p>
          <button
            className="primary"
            onClick={() => {
              close();
              reset(true);
            }}
          >
            Start simulation <ArrowRight />
          </button>
        </Dialog>
      )}
    </div>
  );
}
