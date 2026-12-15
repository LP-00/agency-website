"use client";
import { useState } from "react";
import { Brand } from "./Brand";
import { Icon } from "./Icon";
import { QuoteButton } from "./QuoteButton";
import { Wayfinder, mainStops, destinations } from "./Wayfinder";
import { Pip } from "./Pip";
import { useAgency } from "./AgencyProvider";
export function Header() {
  const [menu, setMenu] = useState(false);
  const { openQuote, ready } = useAgency();
  return (
    <>
      <header className="header">
        <a href="#inizio" aria-label="PASSO — Inizio" className="brand-link">
          <Brand />
        </a>
        <nav aria-label="Navigazione principale" className="desktop-nav">
          {mainStops.map((id) => (
            <a key={id} href={"#" + id}>
              {destinations[id][0]}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <QuoteButton className="button-outline header-quote" arrow>
            Preventivo
          </QuoteButton>
          <button
            className="icon-button menu-button"
            type="button"
            aria-label="Apri menu"
            aria-haspopup="dialog"
            disabled={!ready}
            aria-expanded={menu}
            onClick={() => setMenu(true)}
          >
            <Icon name="menu" />
          </button>
        </div>
      </header>
      {menu && (
        <Wayfinder
          heading="Menu"
          close={() => setMenu(false)}
          links={mainStops.map((id) => [id, destinations[id][0]] as const)}
          footer={
            <button
              className="way-action"
              onClick={() => {
                setMenu(false);
                openQuote();
              }}
            >
              Richiedi un preventivo <Icon name="external" />
            </button>
          }
        >
          <Pip pose="launch" sizes="160px" />
        </Wayfinder>
      )}
    </>
  );
}
