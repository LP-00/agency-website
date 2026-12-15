import { SectionHeading } from "./SectionHeading";
import { Pip } from "./Pip";
import { Icon } from "./Icon";
const steps = [
  [
    "file",
    "Tu porti il problema.",
    "In una prima call capiamo dove perdi tempo o clienti. Ricevi una proposta con tempi e prezzo prima di decidere.",
  ],
  [
    "revision",
    "Proviamo la soluzione.",
    "Disegniamo le schermate, sviluppiamo le funzioni e le proviamo con te. Le revisioni concordate sono incluse.",
  ],
  [
    "key",
    "Le chiavi sono tue.",
    "Andiamo online dopo la tua approvazione. Al saldo ti consegniamo il progetto, senza canoni obbligatori per tenerlo.",
  ],
] as const;
export function Process() {
  return (
    <section
      className="process section"
      id="approccio"
      aria-labelledby="process-heading"
    >
      <div className="container">
        <div className="mission">
          <SectionHeading eyebrow="Il metodo" id="process-heading">
            Dal primo
            <br />
            «e se…»
            <br />
            al lancio.
          </SectionHeading>
          <div className="desk">
            <Pip pose="work" sizes="(min-width:800px) 28vw, 46vw" />
          </div>
        </div>
        <ol>
          {steps.map(([icon, title, copy], i) => (
            <li key={title}>
              <div>
                <Icon name={icon} />
                <span>0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
