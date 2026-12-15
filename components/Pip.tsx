"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import { Wayfinder, type Stop } from "./Wayfinder";
import { Icon } from "./Icon";
import { PipCompanion } from "./PipCompanion";
import { pipMotion } from "./pipMotion";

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
const stops: {
  id: Stop;
  heading: string;
  tip: string;
  links: [Stop, string][];
}[] = [
  {
    id: "inizio",
    heading: "Da dove parti?",
    tip: "Scegli un obiettivo e ti mostro le possibilità.",
    links: [
      ["scelta", "Scegli un obiettivo"],
      ["lavori", "Guarda i progetti"],
      ["prezzi", "Confronta i prezzi"],
    ],
  },
  {
    id: "scelta",
    heading: "Hai già un’idea?",
    tip: "Puoi vedere cosa abbiamo costruito o partire da un esempio per la tua attività.",
    links: [
      ["servizi", "Esplora i servizi"],
      ["lavori", "Guarda i progetti"],
      ["prezzi", "Confronta i prezzi"],
    ],
  },
  {
    id: "lavori",
    heading: "Ti piace un progetto?",
    tip: "Tocca una schermata per provare il sito. Vuoi qualcosa di simile?",
    links: [
      ["servizi", "Trova il tuo servizio"],
      ["prezzi", "Confronta i prezzi"],
      ["preventivo", "Raccontaci la tua idea"],
    ],
  },
  {
    id: "servizi",
    heading: "Quale fa per te?",
    tip: "Apri gli esempi di ogni servizio. Tocca il prezzo per vedere quanto paghi in ogni fase.",
    links: [
      ["prezzi", "Confronta i prezzi"],
      ["lavori", "Guarda i progetti"],
      ["approccio", "Come lavoriamo"],
    ],
  },
  {
    id: "approccio",
    heading: "Pronto a partire?",
    tip: "Prima di decidere puoi verificare costi, tempi e cosa ti consegniamo.",
    links: [
      ["prezzi", "Vedi costi e tempi"],
      ["faq", "Leggi le risposte"],
      ["preventivo", "Inizia un progetto"],
    ],
  },
  {
    id: "prezzi",
    heading: "Facciamo i conti?",
    tip: "Scegli un servizio per vedere il prezzo di partenza e i tre pagamenti.",
    links: [
      ["servizi", "Cosa comprende"],
      ["faq", "Domande frequenti"],
      ["preventivo", "Chiedi un preventivo"],
    ],
  },
  {
    id: "faq",
    heading: "Ancora dubbi?",
    tip: "Puoi raccontarci cosa vuoi ottenere, anche se non sai quale servizio scegliere.",
    links: [
      ["preventivo", "Parlaci del progetto"],
      ["servizi", "Esplora i servizi"],
      ["prezzi", "Confronta i prezzi"],
    ],
  },
  {
    id: "preventivo",
    heading: "Cosa scrivere?",
    tip: "Prova con una frase come «Vorrei ricevere le prenotazioni dal sito senza dover richiamare ogni cliente».",
    links: [
      ["servizi", "Guarda altri esempi"],
      ["prezzi", "Confronta i prezzi"],
      ["faq", "Domande frequenti"],
    ],
  },
];
export function Guide() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const dock = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = stops.map(({ id }) => document.getElementById(id));
    const buddy = dock.current;
    if (!buddy) return;
    const obstacles = document.querySelectorAll<HTMLElement>(
      [
        ".ticket",
        ".price-list",
        ".money-intro",
        ".start-form",
        ".rail-controls",
        ".runway",
        "#scelta",
        ".picker",
        ".service-from",
        ".service-poster-copy",
        ".faq-list",
        ".footer-top",
        ".footer-bottom",
        ".project-copy",
        ".process li",
        ".final-copy",
        ".desk",
        ".section-heading:not(.faq .section-heading) h2",
      ].join(","),
    );
    let frame = 0;
    const motion = pipMotion(buddy);
    // Rebuild the map only when layout changes. The vertical scroll path
    // needs just a lookup in document coordinates and a single transform.
    let dirty = true;
    let sectionTops: number[] = [];
    let blockers: { top: number; bottom: number }[] = [];
    let height = 0;
    let inset = 0;
    let current = -1;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (dirty) {
        dirty = false;
        sectionTops = sections.map((el) =>
          el ? el.getBoundingClientRect().top + y : Infinity,
        );
        const box = buddy.getBoundingClientRect();
        height = box.height;
        inset = parseFloat(getComputedStyle(buddy).bottom);
        blockers = Array.from(obstacles, (el) => el.getBoundingClientRect())
          .filter(
            (r) =>
              r.width &&
              r.height &&
              r.right > box.left - 10 &&
              r.left < box.right,
          )
          .map((r) => ({ top: r.top + y, bottom: r.bottom + y }))
          .sort((a, b) => b.bottom - a.bottom);
      }
      const active = sectionTops.reduce(
        (idx, top, i) => (top <= y + innerHeight * 0.45 ? i : idx),
        0,
      );
      if (active !== current) {
        current = active;
        setStep(active);
      }
      if (!active || !height || buddy.getAttribute("aria-expanded") === "true")
        return;
      // Find a clear landing spot in the right margin, starting at the bottom.
      // Measure from the unshifted baseline to avoid a feedback loop.
      const bottom = y + innerHeight - inset;
      let floor = bottom;
      for (const rect of blockers) {
        if (rect.bottom < floor - height - 6) break;
        if (rect.top < floor + 4) floor = rect.top - 6;
      }
      motion.land(floor - bottom, floor - y >= height + 12);
    };
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      dirty = true;
      queue();
    }
    const observer = new ResizeObserver(measure);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    preference.addEventListener("change", measure);
    observer.observe(document.body);
    observer.observe(buddy);
    obstacles.forEach((el) => observer.observe(el));
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    const services = document.querySelector(".service-collection .rail-track");
    services?.addEventListener("scroll", measure, { passive: true });
    document.addEventListener("transitionend", onReveal);
    function onReveal(event: TransitionEvent) {
      if (
        event.propertyName === "transform" &&
        event.target instanceof Element &&
        event.target.matches(".is-revealed")
      )
        measure();
    }
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", measure);
      motion.stop();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      document.removeEventListener("transitionend", onReveal);
      services?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return (
    <>
      <button
        className="pip-dock"
        ref={dock}
        aria-label="Apri la guida di Pip"
        aria-expanded={open}
        aria-haspopup="dialog"
        hidden={!step && !open}
        onClick={() => setOpen(true)}
      >
        <PipCompanion section={stops[step].id} />
      </button>
      {open && (
        <Wayfinder
          guide
          close={() => setOpen(false)}
          heading={stops[step].heading}
          links={stops[step].links}
          footer={
            <a href="#inizio" className="way-up" onClick={() => setOpen(false)}>
              Torna in cima <Icon name="arrow" />
            </a>
          }
        >
          <Pip pose="work" sizes="128px" />
          <p>{stops[step].tip}</p>
        </Wayfinder>
      )}
    </>
  );
}
