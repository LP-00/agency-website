export const intents = [
  {
    id: "site",
    label: "Sito",
    longLabel: "Un sito",
    visual: "website-v3",
    headline: ["Il tuo sito.", "Un nuovo", "inizio."],
    description:
      "Dal sito vetrina al catalogo completo, aiutiamo chi ti cerca a capire cosa fai e a contattarti.",
  },
  {
    id: "ecommerce",
    visual: "commerce-v6",
    label: "E-commerce",
    longLabel: "Un e-commerce",
    headline: ["Il tuo negozio.", "Anche", "online."],
    description:
      "Metti in vendita i tuoi prodotti e gestisci ordini, pagamenti e disponibilità in un unico posto.",
  },
  {
    id: "booking",
    label: "Gestionale",
    longLabel: "Software gestionale e prenotazioni",
    visual: "software-v4",
    headline: ["Meno passaggi.", "Più tempo", "per te."],
    description:
      "Prenotazioni e strumenti di gestione costruiti intorno al modo in cui lavori.",
  },
  {
    id: "ai-app",
    label: "Web app AI",
    longLabel: "Web app con AI avanzata",
    visual: "ai-app-v6",
    headline: ["La tua app.", "L’AI, al tuo", "servizio."],
    description:
      "Cerca nei documenti, confronta offerte o prepara risposte ai clienti con un assistente AI su misura.",
  },
  {
    id: "iot",
    label: "IoT + AI",
    longLabel: "Sistemi IoT con AI avanzata",
    visual: "iot-v6",
    headline: ["Dispositivi.", "Connessi e", "intelligenti."],
    description:
      "Sensori, dispositivi e AI per monitorare scorte, riconoscere ciò che conta e automatizzare il lavoro.",
  },
  {
    id: "other",
    visual: "other-v6",
    label: "Altro",
    longLabel: "Altro",
    headline: ["La tua idea.", "Il prossimo", "passo."],
    description:
      "Raccontaci cosa vuoi ottenere. Troviamo insieme la soluzione digitale più adatta.",
  },
] as const;
export type Intent = (typeof intents)[number]["id"];
export const isIntent = (value: unknown): value is Intent =>
  intents.some((intent) => intent.id === value);
// Preserve links and preferences saved before the site/redesign consolidation.
export const parseIntent = (value: unknown): Intent | null =>
  value === "redesign" ? "site" : isIntent(value) ? value : null;
