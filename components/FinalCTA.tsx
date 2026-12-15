import { Pip } from "./Pip";
import { VERSION } from "@/lib/version";
import { QuoteButton } from "./QuoteButton";
import { Brand } from "./Brand";
import { StartProject } from "./StartProject";
import { WordReveal } from "./WordReveal";
export function FinalCTA() {
  return (
    <section
      className="final-cta dark passo-final"
      id="preventivo"
      aria-labelledby="final-heading"
    >
      <div className="container">
        <div className="start-project">
          <div className="final-copy">
            <p className="eyebrow">Inizia un progetto</p>
            <h2 id="final-heading">
              <WordReveal text="Pronti al" />
              <br />
              decollo?
            </h2>
            <Pip pose="launch" sizes="(min-width:900px) 32vw, 46vw" />
            <p>
              <strong>Raccontaci cosa vuoi ottenere</strong>. Bastano due righe.
            </p>
          </div>
          <StartProject />
        </div>
        <footer className="passo-footer">
          <div className="footer-top">
            <p>
              Ogni progetto,
              <br />
              <em>un passo avanti.</em>
            </p>
            <nav aria-label="Navigazione footer">
              <a href="#lavori">Lavori</a>
              <a href="#servizi">Servizi</a>
              <a href="#faq">FAQ</a>
              <QuoteButton className="footer-quote">Preventivo</QuoteButton>
            </nav>
          </div>
          <a
            href="#inizio"
            className="footer-brand"
            aria-label="PASSO — Torna all’inizio"
          >
            <Brand />
          </a>
          <div className="footer-bottom">
            <span>Strategia. Design. Tecnologia.</span>
            <small>
              © {new Date().getFullYear()} PASSO{" "}
              <span className="version">v{VERSION}</span>
            </small>
          </div>
        </footer>
      </div>
    </section>
  );
}
