"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import { Dialog } from "./Dialog";
import { Icon } from "./Icon";

export function Pip({
  pose = "pip",
  sizes = "(min-width:800px) 48vw, 75vw",
}: {
  pose?: "pip" | "work" | "launch" | "face";
  sizes?: string;
}) {
  return (
    <Image
      alt=""
      src={asset("/passo/" + pose + ".webp")}
      width={1100}
      height={1100}
      sizes={sizes}
      loading={pose === "pip" ? "eager" : "lazy"}
      fetchPriority={pose === "pip" ? "high" : "auto"}
    />
  );
}
export function Spark() {
  return (
    <svg viewBox="0 0 52 52" fill="currentColor" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x="22"
          y="1"
          width="8"
          height="50"
          transform={"rotate(" + i * 30 + " 26 26)"}
        />
      ))}
    </svg>
  );
}
const stops = [
  [
    "inizio",
    "Torna in cima",
    "Hai un obiettivo preciso? Scegli cosa realizzare e ti mostro da dove partire.",
  ],
  [
    "scelta",
    "Trova la soluzione",
    "Scegli un servizio per scoprire cosa fa e quanto costa.",
  ],
  [
    "lavori",
    "Guarda i progetti",
    "Tocca una schermata per provare il sito vero.",
  ],
  [
    "servizi",
    "Esplora i servizi",
    "Apri gli esempi per capire se un servizio fa per te.",
  ],
  [
    "approccio",
    "Scopri il metodo",
    "Prima del lancio hai sempre tempo per le revisioni concordate.",
  ],
  [
    "prezzi",
    "Calcola le tranche",
    "Cambia servizio e guarda come si dividono i pagamenti.",
  ],
  [
    "faq",
    "Leggi le risposte",
    "Hai ancora dubbi? Puoi raccontarceli anche nel modulo.",
  ],
  [
    "preventivo",
    "Inizia un progetto",
    "Parti da ciò che vuoi cambiare nel tuo lavoro. Anche una frase basta.",
  ],
];
export function Guide() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const dock = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = stops.map(([id]) => document.getElementById(id));
    const controls = document.querySelectorAll<HTMLElement>(
      ".ticket,.start-actions button,.rail-controls,.runway,#scelta,.picker,.service-disclosure",
    );
    let frame = 0;
    function update() {
      frame = 0;
      const active = sections.reduce(
        (idx, el, i) =>
          el && el.getBoundingClientRect().top <= innerHeight * 0.45 ? i : idx,
        0,
      );
      setStep(active);
      const overlap = Array.from(controls).some((control) => {
        const box = control.getBoundingClientRect();
        return (
          box.right > innerWidth - 86 &&
          box.bottom > innerHeight - 90 &&
          box.top < innerHeight
        );
      });
      if (dock.current)
        dock.current.style.visibility = overlap && !open ? "hidden" : "";
      dock.current?.style.setProperty(
        "--read",
        Math.min(
          1,
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ) *
          360 +
          "deg",
      );
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [open]);
  return (
    <>
      <button
        className="pip-dock"
        ref={dock}
        aria-label="Apri la guida di Pip"
        aria-haspopup="dialog"
        hidden={!step && !open}
        onClick={() => setOpen(true)}
      >
        <Pip key={step} pose="face" sizes="68px" />
      </button>
      {open && (
        <Dialog
          className="guide"
          labelId="guide-heading"
          onClose={() => setOpen(false)}
        >
          <Pip pose="face" sizes="84px" />
          <h2 id="guide-heading">Ti guido io!</h2>
          <p>{stops[step][2]}</p>
          <nav aria-label="Scorciatoie di Pip">
            {stops.map(([id, title], i) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={i === step ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {title}
                <Icon name="arrow" />
              </a>
            ))}
          </nav>
        </Dialog>
      )}
    </>
  );
}
