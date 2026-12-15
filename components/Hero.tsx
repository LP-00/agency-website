"use client";
import Image from "next/image";
import { useState } from "react";
import { asset } from "@/lib/assets";
import { intents } from "@/data/intents";
import { services } from "@/data/services";
import { useAgency } from "./AgencyProvider";
import { IntentSelector } from "./IntentSelector";
import { QuoteButton } from "./QuoteButton";
import { Header } from "./Header";
import { Pip, Spark } from "./Pip";
import { Icon } from "./Icon";

export function Hero() {
  const { intent, selectIntent } = useAgency();
  const [leap, setLeap] = useState(0);
  const copy = intents.find((x) => x.id === intent);
  const chosen = services.find((x) => x.intent === intent);
  const lines = copy?.headline ?? ["Un passo", "nel", "futuro."];
  return (
    <section
      className="hero lift"
      id="inizio"
      data-intent={intent || "default"}
      aria-labelledby="headline"
    >
      <div className="sky">
        <Image
          className="sky-photo"
          src={asset("/passo/sky.webp")}
          fill
          sizes="100vw"
          priority
          alt=""
        />
        <div className="container">
          <Header />
          <div className="poster">
            <div className="poster-type">
              <p className="stamp">
                <Spark /> Digital agency
              </p>
              <h1 id="headline" key={intent}>
                <span>{lines[0]}</span> <span>{lines[1]}</span>{" "}
                <span>
                  {lines[2]}
                  <svg
                    viewBox="0 0 290 27"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      pathLength="1"
                      d="M5 21 Q112 -2 284 9 Q175 10 119 23"
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </h1>
            </div>
            <button
              type="button"
              className="jumper"
              aria-label="Fai saltare Pip"
              onClick={() => setLeap((n) => n + 1)}
            >
              <svg
                className="orbit"
                viewBox="0 0 540 510"
                aria-hidden="true"
                fill="none"
              >
                <ellipse
                  cx="270"
                  cy="271"
                  rx="291"
                  ry="104"
                  transform="rotate(-27 270 271)"
                  stroke="white"
                  strokeWidth="2"
                />
                <path
                  d="M34 119q36 0 36-49 0 49 36 49-36 0-36 49 0-49-36-49M415 399q30 0 30-40 0 40 30 40-30 0-30 40 0-40-30-40M469 368q13 0 13-21 0 21 13 21-13 0-13 21 0-21-13-21"
                  fill="white"
                />
                <path
                  d="M137 35l-15-23m-6 44L85 42m385 242 30-19m-24 40 35-2"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
              <span key={leap} className={leap ? "boing" : ""}>
                <Pip />
              </span>
              <span className="pip-tag">Ciao, sono Pip!</span>
            </button>
            <div className="pitch">
              <p>
                {copy?.description ?? (
                  <>
                    Creiamo <strong>siti, app e software con AI</strong> per
                    farti trovare, vendere e lavorare meglio.
                  </>
                )}
              </p>
              <div className="runway">
                <QuoteButton arrow className="go">
                  Inizia un progetto
                </QuoteButton>
                <a href="#lavori">
                  I progetti
                  <Icon name="arrow" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="belt" aria-hidden="true">
        {[0, 1, 2, 3].map((n) => (
          <div key={n}>
            {["Web design", "E-commerce", "App & AI", "Software", "IoT"].map(
              (x) => (
                <span key={x}>
                  <Spark />
                  {x}
                </span>
              ),
            )}
          </div>
        ))}
      </div>
      <div id="scelta" className="container">
        <IntentSelector value={intent} onChange={selectIntent} />
        {chosen && (
          <div className="result" aria-live="polite">
            <div>
              <strong>
                {chosen.intent === "site" ? "Siti web" : chosen.shortTitle}
                {chosen.price ? " · da " + chosen.price + " €" : ""}
              </strong>
              <p>{chosen.note}</p>
            </div>
            <QuoteButton arrow className="go">
              Richiedi un preventivo
            </QuoteButton>
          </div>
        )}
      </div>
    </section>
  );
}
