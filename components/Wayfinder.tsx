import { Dialog } from "./Dialog";
import { Icon } from "./Icon";
import { Kit } from "./Kit";
import { Brand } from "./Brand";

export const destinations = {
  inizio: ["Inizio", "website"],
  scelta: ["Il tuo progetto", "landing"],
  lavori: ["Progetti", "flower"],
  servizi: ["Servizi", "website"],
  approccio: ["Metodo", "other"],
  prezzi: ["Prezzi", "calc"],
  faq: ["FAQ", "ai-app"],
  preventivo: ["Preventivo", "software"],
} as const;
export type Stop = keyof typeof destinations;
export const mainStops = [
  "lavori",
  "servizi",
  "approccio",
  "prezzi",
  "faq",
] as const;

export function Wayfinder({
  close,
  heading,
  children,
  links,
  footer,
  guide = false,
}: {
  close: () => void;
  heading: string;
  children: React.ReactNode;
  links: readonly (readonly [Stop, string])[];
  footer: React.ReactNode;
  guide?: boolean;
}) {
  const titleId = guide ? "guide-heading" : "menu-title";
  return (
    <Dialog
      dismissOutside
      className={guide ? "wayfinder guide" : "wayfinder menu-dialog"}
      onClose={close}
      labelId={titleId}
    >
      <div className="way-head">
        {guide ? (
          <span className="way-label">Pip · La tua guida</span>
        ) : (
          <Brand />
        )}
        <h2 id={titleId}>{heading}</h2>
        {children}
      </div>
      <div className="way-body">
        <nav aria-label={guide ? "Scorciatoie di Pip" : "Menu"}>
          {links.map(([id, text]) => (
            <a key={id} href={"#" + id} onClick={close}>
              <Kit name={destinations[id][1]} small={id !== "lavori"} />
              <span>{text}</span>
              <Icon name="arrow" />
            </a>
          ))}
        </nav>
        {footer}
      </div>
    </Dialog>
  );
}
