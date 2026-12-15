"use client";
import { useState } from "react";
import { services } from "@/data/services";
import { SectionHeading } from "./SectionHeading";
import { QuoteButton } from "./QuoteButton";
import { useAgency } from "./AgencyProvider";
import { CountUp } from "./CountUp";
import { Icon } from "./Icon";

const options = services.filter((s) => s.price);
const phases = [
  [30, "Per iniziare"],
  [20, "Alla prima revisione"],
  [50, "All’approvazione finale"],
] as const;
const euros = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
export function Pricing() {
  const { intent } = useAgency();
  return <Calculator key={intent} initialIntent={intent} />;
}
function Calculator({
  initialIntent: intent,
}: {
  initialIntent: string | null;
}) {
  const [chosen, setChosen] = useState("");
  const selected =
    options.find((s) => s.id === chosen) ??
    options.find((s) => s.intent === intent) ??
    options[0];
  return (
    <section
      id="prezzi"
      className="budget section"
      aria-labelledby="pricing-heading"
    >
      <div className="container">
        <SectionHeading id="pricing-heading" eyebrow="Prezzi e pagamenti">
          Quanto costa
          <br />
          la tua idea?
        </SectionHeading>
        <fieldset>
          <legend>Scegli il progetto per vedere come pagherai.</legend>
          {options.map((s) => (
            <label key={s.id} className="pick-price">
              <input
                type="radio"
                name="estimate"
                checked={selected === s}
                onChange={() => setChosen(s.id)}
              />
              <span>{s.shortTitle}</span>
              <strong>da {s.price} €</strong>
            </label>
          ))}
        </fieldset>
        <div className="ticket" aria-live="polite">
          <p>{selected.shortTitle}</p>
          <div className="ticket-total">
            <span>A partire da</span>
            <strong>{selected.price} €</strong>
            <small>{selected.timing}</small>
          </div>
          <div className="split-bar" aria-hidden="true">
            {phases.map(([share]) => (
              <i key={share} style={{ flex: share }} />
            ))}
          </div>
          <ol className="payment-stages">
            {phases.map(([share, label]) => (
              <li key={share}>
                <CountUp value={share} />
                <span>{label}</span>
                <strong>
                  {euros.format(
                    (Number(selected.price.replace(".", "")) * share) / 100,
                  )}{" "}
                  €
                </strong>
              </li>
            ))}
          </ol>
          <p className="fine">
            Esempio sul prezzo di partenza. Fissiamo il totale prima di
            iniziare. Puoi concordare il saldo a rate.
          </p>
          <QuoteButton
            className="go"
            intent={selected.intent}
            service={selected.title}
          >
            <span className="sr-only">
              Richiedi un preventivo per {selected.title}
            </span>
            <span aria-hidden="true">
              Chiedi il prezzo esatto <Icon name="external" />
            </span>
          </QuoteButton>
        </div>
      </div>
    </section>
  );
}
