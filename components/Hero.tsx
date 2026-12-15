"use client";
import Image from "next/image";
import { asset } from "@/lib/assets";
import { intents } from "@/data/intents";
import { useAgency } from "./AgencyProvider";
import { IntentSelector } from "./IntentSelector";
import { QuoteButton } from "./QuoteButton";
import { Header } from "./Header";
import { RichText } from "./RichText";
import { Steps } from "./SectionHeading";
import { Icon } from "./Icon";

export function Hero() {
  const { intent, selectIntent } = useAgency();
  const copy = intents.find(item => item.id === intent);
  const title = copy?.headline ?? ["Ogni progetto,", "un passo", "avanti."];
  return (
    <section className="hero studio" data-intent={intent || "site"} id="inizio" aria-labelledby="hero-heading">
      <div className="scene dark">
        <div className="hero-art" aria-hidden="true">
          <Image src={asset("/passo/ascent.webp")} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" />
        </div>
        <div className="container">
          <Header />
          <div className="hero-copy" aria-live="polite" aria-atomic="true">
            <p className="eyebrow"><Steps /> Digital agency</p>
            <h1 id="hero-heading" key={intent}>
              {title.map((line,i) => <span key={line}>{i === 2 ? <em>{line}</em> : line} </span>)}
            </h1>
            <p className="hero-description"><RichText text={copy?.description ?? "Strategia, design e sviluppo per siti web, app e software su misura."}/></p>
          </div>
          <div className="scene-actions">
            <QuoteButton className="button-light" />
            <a href="#lavori">I nostri progetti <Icon name="arrow" /></a>
          </div>
        </div>
      </div>
      <div className="container chooser">
        <IntentSelector value={intent} onChange={selectIntent}/>
      </div>
    </section>
  );
}
