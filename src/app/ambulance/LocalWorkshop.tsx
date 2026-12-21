"use client";
import { useEffect, useState, useMemo } from "react";
import {
  Activity,
  ArrowRight,
  Clock3,
  Pause,
  Moon,
  Sun,
  RotateCcw,
  MessageCircle,
  Radio,
  UserRound,
  Check,
} from "lucide-react";
import {
  workshopRuntime,
  validWorkshop,
  type Workshop,
} from "../../engine/workshop";
import { useAttempt } from "../../features/useAttempt";
import { Dialog } from "../../components/Dialog";
import "./workshop.css";

type Bundle = { data: Workshop; revision: string };
const clock = (s: number) =>
  String(Math.floor(s / 60)).padStart(2, "0") +
  ":" +
  String(s % 60).padStart(2, "0");
export default function LocalWorkshop() {
  const [bundle, load] = useState<Bundle | null>();
  const [profile, select] = useState<number | null>(null);
  const [dark, toggle] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch("/api/local-interview", {
          method: "POST",
          headers: { "x-local-interview": "1", "x-review-mode": "workshop" },
          cache: "no-store",
          signal: abort.signal,
        });
        if (!response.ok) throw Error();
        const v = await response.json();
        if (
          !validWorkshop(v?.data) ||
          typeof v.revision !== "string" ||
          !/^[a-f0-9]{64}$/.test(v.revision)
        )
          throw Error();
        if (!abort.signal.aborted) load(v);
      } catch {
        if (!abort.signal.aborted) load(null);
      }
    })();
    return () => abort.abort();
  }, []);
  if (!bundle)
    return (
      <main className="mbounds" lang="es">
        {bundle === null ? (
          <>
            <h1>Borrador no disponible</h1>
            <a href="/ambulance">Volver a la orientación</a>
          </>
        ) : (
          <p role="status">Preparando revisión…</p>
        )}
      </main>
    );
  const { data } = bundle;
  return (
    <div lang="es" className={"workshop" + (dark ? " wkNight" : "")}>
      <div className="wkNav">
        <div className="brand">
          <span className="logo">
            <Activity />
          </span>
          Rescue<span>Lab</span>
        </div>
        <b>Privado · v{data.version} · Pendiente de validación</b>
        <button
          onClick={() => toggle(!dark)}
          aria-label={dark ? "Modo claro" : "Modo oscuro"}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
      </div>
      <main>
        {profile === null ? (
          <section className="wkIntro">
            <small>Ambulancia · Simulación de {clock(data.duration)} min</small>
            <h1>{data.title}</h1>
            <p>{data.objective}</p>
            <p>{data.context}</p>
            <h2>Elige tu perfil de práctica</h2>
            <div className="wkProfiles">
              {data.profiles.map((p, i) => (
                <button key={p.name} onClick={() => select(i)}>
                  <strong>
                    {p.name}
                    <ArrowRight />
                  </strong>
                  <b>{p.level}</b>
                  <span>{p.scope}</span>
                </button>
              ))}
            </div>
            <aside>
              {data.limits} Los tiempos son didácticos. El estado basal es fijo.
              La revisión utiliza acciones registradas y no califica el
              razonamiento verbal.
            </aside>
            <a href="/ambulance">Volver a la orientación</a>
          </section>
        ) : (
          <Session {...bundle} profile={profile} leave={() => select(null)} />
        )}
        <p className="wkNotice">
          Propuesta preliminar sin aprobación clínica. Uso educativo interno. No
          utilizar para atender pacientes.
        </p>
      </main>
    </div>
  );
}
function Session({
  data,
  revision,
  profile,
  leave,
}: Bundle & { profile: number; leave: () => void }) {
  const runtime = useMemo(
    () => workshopRuntime(data, profile, revision),
    [data, profile, revision],
  );
  const { state, send, reset, receipt } = useAttempt(runtime, null);
  const [tab, choose] = useState(0);
  const [ending, end] = useState(false);
  const { phase, events, seen, time } = state;
  const role = data.profiles[profile];
  const groups = [...new Set(data.actions.map((a) => a.group))];
  const log = events.filter((e) =>
    e.action === "tick"
      ? e.late && !events[e.seq - 2]?.late
      : !["start", "end", "pause", "resume"].includes(e.action),
  );
  const latest = log.at(-1);
  const history = (
    <section className="wkCard">
      <h2>Registro de acciones</h2>
      {!log.length ? (
        <p>Aún no hay acciones.</p>
      ) : (
        <ol className="wkLog" tabIndex={0} aria-label="Registro de acciones">
          {[...log].reverse().map((e) => {
            const item = runtime.describe(e.action);
            return (
              <li key={e.key}>
                <small>
                  #{e.seq} · {clock(e.time)} · {item.source}
                </small>
                <strong>{item.label}</strong>
                {e.action === "tick" ? data.warning : e.message}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
  useEffect(() => {
    if (phase !== "paused" && phase !== "running") {
      document.querySelector<HTMLElement>(".workshop h1")?.focus();
      window.scrollTo(0, 0);
    }
  }, [phase]);
  function start() {
    choose(0);
    end(false);
    reset(true);
    window.scrollTo(0, 0);
  }
  if (phase === "ready")
    return (
      <section className="wkIntro">
        <small>{role.name} · Briefing</small>
        <h1 tabIndex={-1}>{data.title}</h1>
        <p>{data.opening}</p>
        <aside>
          {role.scope} {role.target} {role.limit}
        </aside>
        <p>
          Las preguntas se habilitan hasta{" "}
          {clock(
            data.actions.find((a) => a.group === data.interview)?.until ??
              data.duration,
          )}
          . Puedes actuar en paralelo. Las cifras aparecen solo al registrar
          cada medición. Recargar descarta la sesión.
        </p>
        <div className="wkRow">
          <button className="wkPrimary" onClick={start}>
            Iniciar simulación <ArrowRight />
          </button>
          <button onClick={leave}>Cambiar perfil</button>
        </div>
      </section>
    );
  if (phase === "complete") {
    const review = runtime.review(state);
    const historyTaken = log.filter((e) =>
      data.actions.some((a) => a.group === data.interview && a.id === e.action),
    );
    return (
      <>
        <div className="wkTitle">
          <div>
            <small>
              {role.name} · {clock(time)} ·{" "}
              {state.reason === "timeout"
                ? "Tiempo agotado"
                : state.reason === "limit"
                  ? "Límite de eventos"
                  : "Cierre manual"}
            </small>
            <h1 tabIndex={-1}>Revisión del intento</h1>
          </div>
          <div className="wkRow">
            <button onClick={leave}>Cambiar perfil</button>
            <button className="wkPrimary" onClick={start}>
              <RotateCcw /> Repetir
            </button>
          </div>
        </div>
        <aside>
          Guía cualitativa provisional. Sin puntuación clínica. {role.target}{" "}
          {role.prompt}
        </aside>
        {review.critical && <aside className="wkWarn">{data.safety}</aside>}
        {state.late && <aside className="wkWarn">{data.warning}</aside>}
        <div className="wkGrid">
          <section className="wkCard">
            <h2>Evidencia del intento</h2>
            {review.criteria.map((c) => (
              <div className="wkEvidence" key={c.label}>
                <strong>{c.label}</strong>
                <b>{c.status}</b>
                <p>
                  {c.evidence
                    .map(
                      (e) =>
                        "#" +
                        e.seq +
                        " · " +
                        clock(e.time) +
                        " " +
                        runtime.describe(e.action).label,
                    )
                    .join(" / ") || "Sin registro"}
                </p>
              </div>
            ))}
            <p>
              Historia dirigida · {historyTaken.length} preguntas registradas.
              Pertinencia pendiente de revisión docente.
            </p>
          </section>
          {history}
        </div>
        <section className="wkCard">
          <h2>Reflexión</h2>
          <p>{data.reflection}</p>
          <details>
            <summary>
              Revisión docente · recorridos y fuentes propuestas
            </summary>
            {[...data.paths, ...data.notes, ...data.sources].map((x) => (
              <p key={x}>{x}</p>
            ))}
          </details>
        </section>
      </>
    );
  }
  return (
    <>
      <div className="wkTitle">
        <div>
          <small>En práctica · {role.name}</small>
          <h1>{data.title}</h1>
        </div>
        <div className="wkRow">
          <strong>
            <Clock3 />
            {clock(data.duration - time)}
          </strong>
          <button onClick={() => send("pause")}>
            <Pause />
            Pausar
          </button>
          <button
            className="wkPrimary"
            onClick={() => {
              send("pause");
              end(true);
            }}
          >
            Cerrar y revisar
          </button>
        </div>
      </div>
      {state.late && (
        <aside role="alert" className="wkWarn">
          {data.warning}
        </aside>
      )}
      <div className="wkGrid">
        <div>
          <section className="wkCard">
            <h2>
              <UserRound />
              Paciente virtual
            </h2>
            <p>{data.opening}</p>
            <p>{data.scene}</p>
            <div className="wkReply" role="status" aria-atomic="true">
              <MessageCircle />
              <div>
                {!receipt.ok ? (
                  "Acción no disponible."
                ) : latest ? (
                  <>
                    <b>
                      {runtime.describe(latest.action).source} ·{" "}
                      {clock(latest.time)}
                    </b>
                    {latest.action === "tick" ? data.warning : latest.message}
                  </>
                ) : (
                  "Selecciona una acción para comenzar."
                )}
              </div>
            </div>
          </section>
          <section className="wkCard">
            <div className="wkTabs">
              {groups.map((g, i) => (
                <button
                  aria-pressed={tab === i}
                  key={g}
                  onClick={() => choose(i)}
                >
                  {g}
                </button>
              ))}
            </div>
            {groups[tab] === data.interview && (
              <p>
                El relato inicial ya está registrado. Las repreguntas aparecen
                después de la respuesta correspondiente.
              </p>
            )}
            {data.actions
              .filter(
                (a) =>
                  a.group === groups[tab] &&
                  (!a.after || seen.includes(a.after)),
              )
              .map((a) => {
                const asked = seen.includes(a.id);
                return (
                  <button
                    key={a.id}
                    className="wkAction"
                    onClick={() => send(a.id)}
                    disabled={
                      time > a.until || (asked && a.group === data.interview)
                    }
                  >
                    {a.label}
                    {time > a.until ? (
                      " · Plazo cerrado"
                    ) : asked ? (
                      <Check aria-label="Registrado" />
                    ) : (
                      <ArrowRight />
                    )}
                  </button>
                );
              })}
          </section>
        </div>
        <div>
          <section className="wkCard">
            <h2>
              <Radio />
              Monitor multiparamétrico
            </h2>
            <p>Valores simulados · Estado basal fijo</p>
            {data.channels.map((c) => {
              const value = state.readings[c.id];
              return (
                <div className="wkSensor" key={c.id}>
                  <div>
                    <b>{c.short}</b>
                    <strong>
                      {value === "lost"
                        ? "— Sin señal"
                        : (value ?? "No medido")}
                    </strong>
                  </div>
                  <span>{c.label}</span>
                  <div>
                    <button onClick={() => send(c.id)}>{c.method}</button>
                    {data.manual === c.id && (
                      <button onClick={() => send("pulse")}>
                        {data.pulseLabel}
                      </button>
                    )}
                    {value && value !== "lost" && (
                      <button
                        onClick={() => send("lost-" + c.id)}
                        aria-label={"Perder señal " + c.short}
                      >
                        Perder señal
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
          {history}
        </div>
      </div>
      {phase === "paused" && (
        <Dialog
          title={ending ? "¿Cerrar el intento?" : "Práctica en pausa"}
          close={() => {
            end(false);
            send("resume");
          }}
        >
          <p>El reloj está detenido.</p>
          <div className="wkRow">
            <button
              className="wkPrimary"
              onClick={() => {
                end(false);
                send("resume");
              }}
            >
              Continuar
            </button>
            <button onClick={() => send("end")}>Ver revisión</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
