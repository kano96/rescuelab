import { useRef } from "react";
import {
  Activity,
  Check,
  ChevronRight,
  Droplets,
  Gauge,
  HeartPulse,
  Plug,
  Unplug,
  Play,
  RadioTower,
  Thermometer,
  Wind,
} from "lucide-react";
import { channels, testSeconds, type Orientation } from "../engine/ambulance";
import { projectDemoChannel, sensorLabels as labels } from "./monitorDisplay";
const icons = [HeartPulse, Droplets, Wind, Gauge, Thermometer];
type Props = {
  state: Orientation;
  send: (action: Orientation["events"][number]["action"]) => void;
};

export function DemoMonitor({ state, send }: Props) {
  const connection = useRef<HTMLButtonElement>(null);
  const { selected, sensors, remaining, seen } = state;
  const live = state.phase === "running";
  const status = sensors[selected];
  const connected = status !== "offline" && status !== "lost";
  const testing = status === "testing";
  const current = channels.find(([id]) => id === selected)!;
  return (
    <section
      id="equipment"
      tabIndex={-1}
      className="mmonitor"
      aria-label="Demo monitor"
    >
      <h2>
        <Activity />
        Patient monitor <span>Equipment demo</span>
      </h2>
      {channels.map(([id, label, unit], i) => {
        const { equipment, observation } = projectDemoChannel(state, id);
        const Icon = icons[i];
        const active = selected === id;
        const locked = !live || testing || (active && seen.includes(id));
        return (
          <button
            key={id}
            aria-label={"Inspect " + label}
            aria-pressed={active}
            aria-disabled={locked}
            aria-describedby={id + "-reading " + id + "-unit"}
            onClick={() => !locked && send(id)}
          >
            <Icon size={20} />
            <span>
              {label}
              <small id={id + "-reading"}>
                {labels[equipment]} · {observation.label}
              </small>
            </span>
            <strong>{observation.display}</strong>
            <small id={id + "-unit"}>{unit}</small>
            {active ? (
              <ChevronRight size={18} />
            ) : seen.includes(id) ? (
              <Check size={18} />
            ) : null}
          </button>
        );
      })}
      <div className="equipment">
        <div className="equipmentTitle">
          <b>{current[1]}</b>
          <span>
            {testing ? "Testing… " + remaining + " s" : labels[status]}
          </span>
        </div>
        <div
          className="testScope"
          data-active={connected}
          data-running={testing && live}
        >
          {connected ? (
            <svg
              viewBox="0 0 320 48"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <g fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M0 24 Q20 -10 40 24 T80 24 T120 24 T160 24 T200 24 T240 24 T280 24 T320 24 T360 24 T400 24 T440 24 T480 24 T520 24 T560 24 T600 24 T640 24" />
                <path
                  opacity=".45"
                  d="M0 32 l40 -16 40 16 40 -16 40 16 40 -16 40 16 40 -16 40 16 40 -16 40 16 40 -16 40 16 40 -16 40 16 40 -16 40 16"
                />
              </g>
            </svg>
          ) : (
            <span>
              {status === "lost"
                ? "Signal lost · Reconnect to retry"
                : "Connect a virtual sensor to begin"}
            </span>
          )}
          {testing && (
            <progress
              aria-label="Measurement test progress"
              max={testSeconds}
              value={testSeconds - remaining}
            />
          )}
        </div>
        <small>Test patterns only · No patient readings</small>
        <div className="equipmentActions">
          <button
            ref={connection}
            disabled={!live}
            onClick={() => send(connected ? "disconnect" : "connect")}
          >
            {connected ? <Unplug size={16} /> : <Plug size={16} />}
            {connected
              ? "Disconnect"
              : status === "lost"
                ? "Reconnect"
                : "Connect sensor"}
          </button>
          <button
            aria-disabled={!live || !connected || testing}
            onClick={() => live && connected && !testing && send("measure")}
          >
            <Play size={15} />
            {testing
              ? "Testing…"
              : status === "complete"
                ? "Repeat test"
                : "Test measurement"}
          </button>
        </div>
        {connected && (
          <button
            className="signalLoss"
            disabled={!live}
            onClick={() => {
              send("lose-signal");
              connection.current?.focus();
            }}
          >
            <RadioTower size={16} /> Simulate signal loss
          </button>
        )}
      </div>
    </section>
  );
}
