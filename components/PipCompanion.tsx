"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import type { Stop } from "./Wayfinder";
import voice from "@/data/pipVoice.json";

type Action = "dance" | "jump" | "voice";
export type PerformanceState = {
  audio: HTMLAudioElement | null;
  action: Action | null;
  token: number;
  envelope: string;
  reduced: boolean;
  suspended: boolean;
  small: boolean;
  size: number;
  look: number;
  moving: boolean;
};
function Glyph({
  name,
}: {
  name: Action | "guide" | "mute" | "sound" | "stop";
}) {
  const paths = {
    jump: "M6 17c-4-1-3 5 6 5s10-6 6-5M12 16V3m-6 6 6-6 6 6",
    dance:
      "M9 17V6L21 3v11M9 10l12-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0m12-3a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0",
    voice: "M3 9v6m4-10v14m5-17v20m5-16v12m4-9v6",
    guide:
      "M4 17a9 9 0 1 1 5 3.5L3 22ZM9 9a3 3 0 1 1 4.5 2.6C12 12.5 12 13 12 14m0 3h.01",
    mute: "M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5",
    sound: "M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12",
    stop: "M6 6H18V18H6Z",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill={name === "stop" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
const actions = [
  ["voice", "Parla"],
  ["dance", "Balla"],
  ["jump", "Salta"],
] as const;
export function PipCompanion({
  section,
  open,
  guide,
}: {
  section: Stop;
  open: boolean;
  guide: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null),
    screen = useRef<HTMLCanvasElement>(null);
  const state = useRef<PerformanceState>({
    audio: null,
    action: null,
    token: 0,
    envelope: "",
    size: 320,
    small: false,
    reduced: false,
    suspended: false,
    look: 0,
    moving: false,
  });
  const [active, setActive] = useState<Action | null>(null);
  const [phrase, setPhrase] = useState("");
  const [muted, setMuted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [error, setError] = useState(false);
  const timer = useRef(0);

  function stop() {
    const data = state.current;
    data.token++;
    data.action = null;
    if (data.audio) {
      data.audio.onended = null;
      data.audio.pause();
      data.audio = null;
    }
    clearTimeout(timer.current);
    setActive(null);
    setPhrase("");
  }
  function perform(kind: Action) {
    const cancel = active === kind && kind !== "jump";
    stop();
    if (cancel) return;
    setError(false);
    const data = state.current;
    const clip = voice[section];
    data.action = kind;
    data.envelope = kind === "voice" ? clip.envelope : "";
    if (kind === "voice") setPhrase(clip.text);
    setActive(kind);
    const key = data.token;
    const name =
      kind === "voice" ? section : kind === "dance" ? "groove" : "hop";
    const sound = new Audio(asset("/pip/" + name + ".mp3"));
    data.audio = sound;
    sound.muted = muted;
    sound.volume = kind === "voice" ? 1 : 0.62;
    sound.onended = () => {
      if (kind !== "jump" && key === data.token) stop();
    };
    if (kind === "jump") timer.current = window.setTimeout(stop, 1320);
    sound.play().catch(() => {
      if (key !== data.token) return;
      setError(true);
      if (kind !== "jump")
        timer.current = window.setTimeout(stop, kind === "dance" ? 8000 : 4500);
    });
  }
  useEffect(() => {
    const holder = stage.current!,
      canvas = screen.current!,
      data = state.current;
    const marker = document.querySelector<HTMLElement>(".jumper")!;
    const slot = holder.querySelector<HTMLElement>(".pip-slot")!;
    const actor = holder.querySelector<HTMLElement>(".pip-actor")!;
    const pad = holder.querySelector<HTMLElement>(".pip-pad")!;
    const caption = holder.querySelector<HTMLElement>(".pip-words")!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let player: ReturnType<typeof import("./pipMotion").pipMotion> | undefined;
    let disposed = false,
      frame = 0,
      idle = 0,
      docked = false,
      dirty = true;
    let source = { x: 0, y: 0, size: 0 },
      target = { x: 0, y: 0, size: 0 };
    const update = () => {
      frame = 0;
      if (dirty) {
        dirty = false;
        const a = marker.getBoundingClientRect(),
          b = slot.getBoundingClientRect();
        source = {
          x: a.left + a.width / 2,
          y: a.top + scrollY + a.height * 0.446,
          size: a.width * 1.12,
        };
        target = {
          x: b.left + b.width / 2,
          y: b.height / 2,
          size: b.height * 1.12,
        };
        data.size = source.size;
      }
      const start = source.y - source.size * 0.49;
      const finish = source.y - target.y;
      const u = Math.min(
        1,
        Math.max(0, (scrollY - start) / Math.max(1, finish - start)),
      );
      const k = motion.matches ? Number(u > 0.5) : u * u * (3 - 2 * u);
      const size = source.size * (1 - k) + target.size * k;
      const x = source.x + (target.x - source.x) * k;
      const y = (source.y - scrollY) * (1 - k) + target.y * k;
      const small = u >= 1;
      const compactNow = k === 1;
      if (compactNow !== docked) {
        docked = compactNow;
        holder.toggleAttribute("data-docked", docked);
        setCompact(docked);
      }
      if (data.reduced !== motion.matches) {
        data.reduced = motion.matches;
        player?.wake();
      }
      if (data.small !== small) {
        data.small = small;
        player?.wake();
      }
      actor.style.transform =
        "translate3d(" + x + "px," + y + "px,0) scale(" + size / 400 + ")";
      const center = source.y - scrollY + source.size * 0.41 + 20;
      const toX = innerWidth * 0.5 + Math.min(38, innerWidth * 0.08);
      const glide = Math.pow(k, 3);
      const padX = source.x + (toX - source.x) * glide;
      const padY = center + (target.y - center) * glide;
      pad.style.transform = docked
        ? ""
        : "translate3d(" +
          padX +
          "px," +
          padY +
          "px,0) scale(" +
          (1 - 0.2 * glide) +
          ")";
      // Keep subtitles with the controls, clear of the face even mid-scroll.
      const width = Math.min(440, innerWidth * 0.94);
      const captionX = Math.max(
        width / 2 + 6,
        Math.min(innerWidth - width / 2 - 6, padX),
      );
      const captionY =
        padY + 132 > innerHeight && y - size * 0.38 > 112 ? 12 : padY + 44;
      caption.style.transform =
        "translate3d(" + captionX + "px," + captionY + "px,0)";
      if (!holder.dataset.placed) holder.dataset.placed = "true";
      if (motion.matches) player?.wake();
    };
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      dirty = true;
      queue();
    }
    function scroll() {
      data.moving = true;
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        data.moving = false;
      }, 150);
      queue();
    }
    function look(e: PointerEvent) {
      if (e.pointerType === "mouse")
        data.look = (e.clientX / innerWidth) * 2 - 1;
    }
    function visibility() {
      const paused =
        document.hidden || !!document.querySelector("dialog[open]");
      data.suspended = paused;
      if (paused && data.audio) stop();
      if (!paused) player?.wake();
    }
    update();
    const resize = new ResizeObserver(measure);
    resize.observe(marker);
    resize.observe(document.body);
    resize.observe(slot);
    const dialogs = new MutationObserver(visibility);
    dialogs.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
      childList: true,
    });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", look, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", measure);
    document.fonts.ready.then(() => {
      if (!disposed) measure();
    });
    import("./pipMotion")
      .then(({ pipMotion }) => {
        if (!disposed) player = pipMotion(canvas, data);
      })
      .catch(() => {
        if (!disposed) holder.dataset.fallback = "true";
      });
    return () => {
      disposed = true;
      player?.stop();
      resize.disconnect();
      dialogs.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", look);
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", measure);
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      clearTimeout(timer.current);
      data.audio?.pause();
    };
  }, []);
  return (
    <div
      className="pip-stage"
      ref={stage}
      data-action={active || "idle"}
      data-section={section}
    >
      <div className="pip-strip" aria-hidden="true">
        <span className="pip-slot" />
      </div>
      <div className="pip-actor">
        <button
          type="button"
          className="pip-dock"
          onClick={() => (compact ? guide() : perform("jump"))}
          aria-label={compact ? "Apri la guida di Pip" : "Fai saltare Pip"}
          aria-expanded={compact ? open : undefined}
          aria-haspopup={compact ? "dialog" : undefined}
        >
          <Image
            alt=""
            src={asset("/pip/first.webp")}
            width={900}
            height={900}
            sizes="(min-width:800px) 45vw,90vw"
            priority
          />
          <canvas ref={screen} width="400" height="400" aria-hidden="true" />
        </button>
      </div>
      <div className="pip-pad" role="group" aria-label="Gioca con Pip">
        {actions.map(([key, label]) => (
          <button
            type="button"
            key={key}
            onClick={() => perform(key)}
            aria-pressed={key === "jump" ? undefined : active === key}
            aria-label={
              active === key && key !== "jump"
                ? "Ferma " + (key === "voice" ? "la voce" : "la musica")
                : label
            }
            data-control={key}
          >
            <Glyph name={active === key && key !== "jump" ? "stop" : key} />
            <span>{active === key && key !== "jump" ? "Stop" : label}</span>
          </button>
        ))}
        <button
          type="button"
          className="pip-volume"
          aria-label={muted ? "Attiva audio" : "Disattiva audio"}
          onClick={() => {
            const s = state.current.audio;
            if (s) s.muted = !muted;
            setMuted(!muted);
          }}
        >
          <Glyph name={muted ? "mute" : "sound"} />
        </button>
        <button
          type="button"
          className="pip-help"
          aria-label="Guida alla sezione"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={guide}
        >
          <Glyph name="guide" />
          <span>Guida</span>
        </button>
      </div>
      <div className="pip-words" role="status">
        {phrase}
        {error && " Audio non disponibile."}
      </div>
    </div>
  );
}
