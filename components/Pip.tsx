"use client";

import { useEffect, useState } from "react";

import { Kit } from "./Kit";
import { destinations, Wayfinder, type Stop } from "./Wayfinder";
import { Icon } from "./Icon";
import { PipCompanion } from "./PipCompanion";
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
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const current = stops[step];
  useEffect(() => {
    const sections = stops.map(({ id }) => document.getElementById(id));
    let frame = 0,
      prev = -1;
    function update() {
      frame = 0;
      const active = sections.reduce(
        (idx, el, i) =>
          el && el.getBoundingClientRect().top <= innerHeight * 0.42 ? i : idx,
        0,
      );
      if (prev !== active) {
        setStep(active);
        prev = active;
      }
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    const resize = new ResizeObserver(queue);
    resize.observe(document.body);
    return () => {
      window.removeEventListener("scroll", queue);
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, []);
  return (
    <>
      <PipCompanion
        section={current.id}
        open={open}
        guide={() => setOpen(true)}
      />
      {open && (
        <Wayfinder
          guide
          close={() => setOpen(false)}
          heading={current.heading}
          links={current.links}
          footer={
            <a href="#inizio" className="way-up" onClick={() => setOpen(false)}>
              Torna in cima <Icon name="arrow" />
            </a>
          }
        >
          <Kit
            name={destinations[current.id][1]}
            small={current.id !== "lavori"}
          />
          <p>{current.tip}</p>
        </Wayfinder>
      )}
    </>
  );
}
