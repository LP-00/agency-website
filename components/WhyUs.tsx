import { BenefitGlyph } from "./BenefitGlyph";
import { RichText } from "./RichText";
import { SectionHeading } from "./SectionHeading";
import { type IconName } from "./Icon";
import { QuoteButton } from "./QuoteButton";
const benefits: { title: string; description: string; icon: IconName }[] = [
  {
    title: "Il progetto è tuo",
    description:
      "Una volta completato il pagamento, il progetto viene consegnato a te.",
    icon: "key",
  },
  {
    title: "Nessun canone obbligatorio",
    description: "Paghi per il lavoro, non per continuare a possederlo.",
    icon: "file",
  },
  {
    title: "Prezzo definito prima di iniziare",
    description: "Massima trasparenza, nessuna sorpresa.",
    icon: "tag",
  },
  {
    title: "Revisioni incluse",
    description: "Vedi e approvi il lavoro prima della pubblicazione.",
    icon: "revision",
  },
];
export function WhyUs() {
  return (
    <section
      id="approccio"
      className="section dark why-us"
      aria-labelledby="why-heading"
    >
      <div className="container split-layout">
        <div className="sticky-heading">
          <SectionHeading eyebrow="Perché noi" id="why-heading">
            Un approccio
            <br />
            diverso,
            <br />
            <strong className="editorial-underline">più giusto.</strong>
          </SectionHeading>
          <svg className="blueprint" viewBox="0 0 450 175" fill="none" aria-hidden="true">
            {Array.from({ length: 28 }, (_, i) => (
              <path key={i} d="M1 168h52v-38h52V92h52V54h52V16h52"
                transform={`translate(${i * 6} ${-i * .5})`} stroke="currentColor"
                strokeOpacity={1 - i / 30} pathLength="1" />
            ))}
          </svg>
        </div>
        <div>
          <ul className="benefits">
            {benefits.map((item) => (
              <li key={item.title}>
                <BenefitGlyph name={item.icon} />
                <div>
                  <h3>{item.title}</h3>
                  <p>
                    <RichText text={item.description} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <QuoteButton className="button-light why-cta" />
        </div>
      </div>
    </section>
  );
}
