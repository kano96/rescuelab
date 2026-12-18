import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowDown,
  Clock3,
  Ambulance,
} from "lucide-react";
import "./landing.css";
export const metadata = { title: "RescueLab — Prehospital practice" };
export default function Landing() {
  return (
    <div className="landing">
      <header>
        <div className="brand">
          <span className="logo">
            <Activity />
          </span>
          Rescue<span>Lab</span>
        </div>
        <a href="#practice">
          How it works <ArrowDown size={16} />
        </a>
      </header>
      <main>
        <section className="horizon">
          <div className="intro">
            <strong>Prehospital simulation</strong>
            <h1>
              Practice before <em>the call.</em>
            </h1>
            <p>
              Rehearse a patient encounter, revisit your decisions and try
              again. Built for emergency care students.
            </p>
            <Link href="/ambulance">
              Try a scenario <ArrowRight size={20} />
            </Link>
            <small>Free local preview · No account required</small>
          </div>
        </section>
        <section id="practice">
          <div>
            <strong>How it works</strong>
            <h2>From first contact to debrief</h2>
            <ol>
              {[
                [
                  "Get oriented",
                  "Read the briefing and explore your surroundings.",
                ],
                [
                  "Talk to your patient",
                  "Ask questions, inspect the monitor and record observations.",
                ],
                [
                  "Replay your choices",
                  "Review your timeline and decide what to try next.",
                ],
              ].map(([title, body]) => (
                <li key={title}>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside>
            <Ambulance size={42} />
            <strong>Featured exercise</strong>
            <h2>Inside the ambulance</h2>
            <p>
              Meet a fictional patient and practice your interview in the back
              of an ambulance.
            </p>
            <span>
              <Clock3 size={17} /> 5 minutes · Unscored
            </span>
            <Link href="/ambulance">
              View briefing <ArrowRight size={18} />
            </Link>
          </aside>
        </section>
      </main>
      <footer>
        Educational prototype only. Clinical review pending. Never use RescueLab
        for real patient care.
      </footer>
    </div>
  );
}
