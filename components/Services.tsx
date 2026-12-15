"use client";
import { useState } from "react";
import { services } from "@/data/services";
import { SectionHeading } from "./SectionHeading";
import { WordReveal } from "./WordReveal";
import { Kit, Doodles } from "./Kit";
import { useAgency } from "./AgencyProvider";
import { DisclosurePanel } from "./DisclosurePanel";
import { QuoteButton } from "./QuoteButton";
import { Icon } from "./Icon";
import { HorizontalRail } from "./HorizontalRail";
export function Services() {
  const { setEstimate } = useAgency();
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <section
      id="servizi"
      className="section services passo-services"
      aria-labelledby="services-heading"
    >
      <div className="container">
        <SectionHeading eyebrow="Servizi" id="services-heading">
          <WordReveal text="Cosa ti serve" />
          <br />
          davvero?
        </SectionHeading>
        <HorizontalRail
          label="Servizi"
          className="service-collection grid-on-desktop"
          shortcuts={services.map((s) => ({
            label: s.shortTitle,
            icon: <Kit name={s.id} small />,
          }))}
          onShortcut={() => setExpanded(null)}
        >
          {services.map((s, i) => (
            <article className="service-poster" key={s.id}>
              <div className="service-poster-top">
                <span className="eyebrow">
                  /{String(i + 1).padStart(2, "0")}
                </span>
                {s.price ? (
                  <a
                    className="service-from"
                    href="#prezzi"
                    onClick={() => setEstimate(s.id)}
                    aria-label={
                      "Vedi i pagamenti per " +
                      s.title +
                      " da " +
                      s.price +
                      " €"
                    }
                  >
                    Da <strong>{s.price} €</strong>
                    <Icon name="arrow" />
                  </a>
                ) : (
                  <span className="service-from">Su misura</span>
                )}
              </div>
              <div className="toy service-art">
                <Doodles />
                <Kit name={s.id} />
              </div>
              <div className="service-poster-copy">
                <h3>{s.shortTitle}</h3>
                <p>{s.note}</p>
                <button
                  className="service-row service-disclosure"
                  aria-expanded={expanded === s.id}
                  aria-controls={`service-${i}`}
                  onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                >
                  <span>
                    {expanded === s.id ? "Chiudi esempi" : "Vedi esempi"}
                  </span>
                  <Icon name="plus" />
                </button>
                <DisclosurePanel
                  id={`service-${i}`}
                  open={expanded === s.id}
                  className="service-examples"
                >
                  <ul>
                    {s.examples.map((example) => (
                      <li key={example}>
                        <Icon name="check" />
                        {example}
                      </li>
                    ))}
                  </ul>
                  <p>{s.description}</p>
                  <QuoteButton
                    className="button-text"
                    intent={s.intent}
                    service={s.title}
                    arrow
                  >
                    Parliamo del progetto
                  </QuoteButton>
                </DisclosurePanel>
              </div>
            </article>
          ))}
        </HorizontalRail>
        <a href="#prezzi" className="text-link service-link">
          Calcola i pagamenti <Icon name="arrow" />
        </a>
      </div>
    </section>
  );
}
