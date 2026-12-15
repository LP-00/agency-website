"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import { Wayfinder, type Stop } from "./Wayfinder";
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
        aria-expanded={open}
        aria-haspopup="dialog"
        hidden={!step && !open}
        onClick={() => setOpen(true)}
      >
        <Pip key={step} pose="face" sizes="68px" />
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
