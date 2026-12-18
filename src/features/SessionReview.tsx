import { useMemo, useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  ClipboardList,
  Timer,
  Activity,
} from "lucide-react";
import {
  channels,
  notes,
  type Orientation,
  type ambulance,
  type InterviewDraft,
  topicId,
} from "../engine/ambulance";
import { clock, groupOf, groups, stateAt, type Group } from "./reviewEvents";
import { sensorLabels } from "./monitorDisplay";
const icons = {
  Interview: MessageCircle,
  Equipment: Activity,
  Notes: ClipboardList,
  Session: Timer,
};
type Props = {
  runtime: typeof ambulance;
  state: Orientation;
  draft?: InterviewDraft;
};
export function SessionReview({ state, runtime, draft }: Props) {
  const all = useMemo(() => runtime.visibleEvents(state), [runtime, state]);
  const [group, filter] = useState<Group>("All");
  const [index, choose] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const entries =
    group === "All" ? all : all.filter((e) => groupOf(e) === group);
  const current = entries[index];
  const snapshot = useMemo(
    () => stateAt(runtime, state, current.seq),
    [runtime, state, current.seq],
  );
  const selected = groupOf(current);
  const Icon = icons[selected];
  const topic = draft?.topics.find((_, i) => topicId(i) === current.action);
  const taken = notes.filter(([id]) => snapshot.seen.includes(id));
  useEffect(() => {
    const panel = list.current;
    const row = panel?.children[index];
    if (!panel || !row) return;
    const box = panel.getBoundingClientRect(),
      item = row.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom)
      panel.scrollTop += item.top - box.top;
  }, [index, group]);
  return (
    <div className="reviewBoard">
      <div
        className="reviewFilters"
        role="group"
        aria-label="Filter session events"
      >
        {groups.map((g) => {
          const count =
            g === "All"
              ? all.length
              : all.filter((e) => groupOf(e) === g).length;
          return (
            <button
              key={g}
              aria-pressed={group === g}
              aria-label={"Filter " + g}
              disabled={!count}
              onClick={() => {
                filter(g);
                choose(0);
              }}
            >
              {g} <span>{count}</span>
            </button>
          );
        })}
      </div>
      <div className="reviewColumns">
        <section className="reviewList">
          <h2>Timeline</h2>
          <small id="timelineHelp">
            Use ↑ and ↓ to explore events. Home and End jump to the first and
            last.
          </small>
          <ol
            ref={list}
            aria-label="Session timeline"
            aria-describedby="timelineHelp"
          >
            {entries.map((e, i) => {
              const EntryIcon = icons[groupOf(e)];
              return (
                <li key={e.key}>
                  <button
                    tabIndex={i === index ? 0 : -1}
                    aria-describedby="timelineHelp"
                    onKeyDown={(event) => {
                      const target =
                        event.key === "ArrowUp"
                          ? Math.max(0, i - 1)
                          : event.key === "ArrowDown"
                            ? Math.min(entries.length - 1, i + 1)
                            : event.key === "Home"
                              ? 0
                              : event.key === "End"
                                ? entries.length - 1
                                : null;
                      if (target === null) return;
                      event.preventDefault();
                      choose(target);
                      list.current?.children[target]
                        ?.querySelector("button")
                        ?.focus();
                    }}
                    aria-current={i === index ? "step" : undefined}
                    onClick={() => choose(i)}
                  >
                    <time>{clock(e.time)}</time>
                    <EntryIcon size={18} />
                    <span>{e.message}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
        <section className="reviewDetail">
          <div className="reviewStep">
            <button
              aria-label="Previous event"
              aria-disabled={index === 0}
              onClick={() => index > 0 && choose(index - 1)}
            >
              <ArrowLeft size={20} />
            </button>
            <label htmlFor="reviewPosition">
              Event {index + 1} of {entries.length}
            </label>
            <button
              aria-label="Next event"
              aria-disabled={index === entries.length - 1}
              onClick={() => index < entries.length - 1 && choose(index + 1)}
            >
              <ArrowRight size={20} />
            </button>
          </div>
          <input
            type="range"
            id="reviewPosition"
            min={1}
            max={entries.length}
            value={index + 1}
            disabled={entries.length === 1}
            aria-valuetext={
              clock(current.time) + " " + selected + " #" + current.seq
            }
            onChange={(e) => choose(Number(e.target.value) - 1)}
          />
          <div className="reviewMoment" role="status" aria-atomic="true">
            <b>
              <Icon size={17} />
              {selected} · {clock(current.time)} · #{current.seq}
            </b>
            <p>{current.message}</p>
          </div>
          {topic && draft && (
            <article className="sourceNote">
              <b>Source note</b>
              <p>{topic[1]}</p>
              <b>Follow-up question</b>
              <p>{topic[2]}</p>
              <a href={draft.source} target="_blank" rel="noreferrer">
                NHLBI · {topic[3]} ↗
              </a>
            </article>
          )}
          <h2>Equipment at this point</h2>
          <dl>
            {channels.map(([id, label]) => (
              <div key={id}>
                <dt>{label}</dt>
                <dd>{sensorLabels[snapshot.sensors[id]]}</dd>
              </div>
            ))}
          </dl>
          <small>Simulated equipment only · No patient readings</small>
          <h2>Notes at this point</h2>
          {taken.length ? (
            taken.map(([id, text]) => <p key={id}>{text}</p>)
          ) : (
            <p>No observations recorded yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
