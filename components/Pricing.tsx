"use client";
import { services } from "@/data/services";
import { SectionHeading } from "./SectionHeading";
import { QuoteButton } from "./QuoteButton";
import { useAgency } from "./AgencyProvider";
import { CountUp } from "./CountUp";
import { Icon } from "./Icon";
import { Kit } from "./Kit";

const options = services.filter((s) => s.price);
const phases = [
  [30, "Per iniziare"],
  [20, "Alla prima revisione"],
  [50, "All’approvazione finale"],
] as const;
const euros = new Intl.NumberFormat("it-IT", { useGrouping: "always" });

export function Pricing() {
  const { intent, estimate, setEstimate } = useAgency();
  const item =
    options.find((s) => s.id === estimate) ??
    options.find((s) => s.intent === intent) ??
    options[0];
  const total = Number(item.price.replace(".", ""));
  return (
    <section
      id="prezzi"
      className="budget section"
      aria-labelledby="pricing-heading"
    >
      <div className="container">
        <div className="money-intro">
          <SectionHeading eyebrow="Prezzi e pagamenti" id="pricing-heading">
            Quanto
            <br />
            spenderai?
          </SectionHeading>
          <Kit name="calc" />
        </div>
        <fieldset className="price-list">
          <legend>Scegli un servizio per vedere i costi</legend>
          {options.map((s) => (
            <label key={s.id} className="pick-price">
              <input
                type="radio"
                name="estimate"
                value={s.id}
                aria-label={s.shortTitle}
                checked={s === item}
                onChange={() => setEstimate(s.id)}
              />
              <Kit name={s.id} small />
              <span>
                {s.id === "software"
                  ? "Gestionale"
                  : s.id === "iot"
                    ? "IoT + AI"
                    : s.shortTitle}
              </span>
              <strong>da {s.price} €</strong>
              <Icon name={item === s ? "check" : "arrow"} />
            </label>
          ))}
        </fieldset>
        <div className="ticket">
          <div aria-live="polite" aria-atomic="true">
            <div className="ticket-total">
              <div>
                <h3>{item.shortTitle}</h3>
                <p>Prezzo di partenza</p>
                <strong key={item.id}>{item.price} €</strong>
                <small>
                  <Icon name="calendar" />
                  {item.timing}
                </small>
              </div>
              <Kit name={item.id} />
            </div>
            <div className="perforation" />
            <h4>Come paghi in 3 fasi</h4>
            <ol className="payment-stages">
              {phases.map(([share, label]) => (
                <li key={share}>
                  <CountUp value={share} />
                  <span>{label}</span>
                  <strong key={item.id}>
                    {euros.format((total * share) / 100)} €
                  </strong>
                </li>
              ))}
            </ol>
          </div>
          <p className="fine">
            Concordiamo il totale prima di iniziare. Puoi pagare il saldo a
            rate.
          </p>
          <QuoteButton className="go" intent={item.intent} service={item.title}>
            <span className="sr-only">
              Richiedi un preventivo per {item.title}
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
