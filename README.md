# PASSO — Digital studio

Landing editoriale mobile-first in italiano, con identità PASSO, immagini originali e composizioni responsive.
**Versione 4.4.0** · Next.js App Router · React · TypeScript · Tailwind CSS 4.

Pip è un unico personaggio 3D che dalla hero si sposta nella barra di navigazione. Toccalo per farlo saltare nella hero o per aprire la guida nella barra. **Parla** riproduce un suggerimento per la sezione corrente con sottotitoli. **Balla** avvia una coreografia di otto secondi. Il volume si può disattivare anche durante la riproduzione.

Il modello è costruito in `components/pipModel.ts` e animato in `components/pipMotion.ts`. Gli MP3 in `public/pip` sono generati offline (voce sintetica italiana con Kokoro ONNX, musica ed effetti sintetizzati) e caricati solo su richiesta. Il movimento della bocca segue i livelli della voce in `data/pipVoice.json` a 40 campioni al secondo. Senza WebGL 2 si usa il primo fotogramma con movimenti CSS semplificati. La preferenza di sistema per il movimento ridotto disattiva le animazioni.

## Avvio

Richiede Node.js 24 e npm.

```sh
npm ci
npm run dev
```

Aprire `http://localhost:3000`.

```sh
npm run lint
npm run typecheck
npm run build
```

L’export statico è in `out/`. Il progetto usa `output: "export"`: per la build di produzione usare un server statico, per esempio `npx serve out`, non `next start`.

## Funzionalità

- Hero dinamica per `site`, `ecommerce`, `booking`, `ai-app`, `iot`, `other`. I vecchi link `?intent=redesign` selezionano «Sito».
- Query `?intent=ecommerce` con precedenza sulla preferenza salvata nel browser. Parametri non validi vengono ignorati. Se lo storage è disabilitato il sito continua a funzionare.
- La selezione non apre il form. Il preventivo salta il primo step quando esiste un intent; il tasto indietro consente comunque di cambiarlo.
- Funnel a 3 step con validazione, campi condizionali, ritorno ai passaggi precedenti, gestione errori, loading e conferma.
- Dialog nativo: focus contenuto, Escape, ripristino del focus, blocco dello scroll e pagina sottostante non interagibile.
- Accordion FAQ, servizi espandibili, menu mobile e gallerie Florame e 17/19.
- CSS responsive dedicato, focus visibile e `prefers-reduced-motion`. Nessuna libreria UI o di animazione.
- PASSO: wordmark e monogramma ricostruiti in SVG, favicon e slogan. La mascotte Pip salta al tocco e guida la navigazione con scorciatoie e consigli legati alla sezione corrente.
- Sette servizi con illustrazioni 3D trasparenti originali ed esempi espandibili. «Tanto altro» è su misura e non ha un prezzo inventato; il pricing mostra le sei offerte definite: 1.200 / 4.500 / 8.500 / 7.500 / 10.000 / 10.000 €.
- Portfolio con sei screenshot reali: Florame include sito, hub, pagina fiorista e AI. Gallerie portfolio senza frecce, contatori o pausa; swipe, trascinamento con il mouse e tastiera restano disponibili. Le gallerie dei progetti scorrono automaticamente quando visibili: dopo un’interazione manuale si fermano per 10 secondi, poi ripartono. Nessun movimento automatico con `prefers-reduced-motion`. Loghi ufficiali in trasparenza senza modificare il layout dei testi.
- Il calcolatore mostra i pagamenti per ciascun servizio. Il metodo è spiegato in tre fasi. Il brief scritto nella pagina passa direttamente al contatto nel funnel, con possibilità di tornare indietro.
- Reveal delle parole, SVG animati, movimenti brevi degli oggetti e contatori dei pagamenti 30/20/50. Nessuna libreria di animazione o WebGL da caricare.

## Funnel: demo frontend e invio reale

**Senza configurazione il funnel è una demo esplicita: non spedisce e non conserva i dati di contatto.** Solo l’intent viene salvato in localStorage. I campi rimangono in memoria finché il dialog è aperto.

In anteprima il modulo mostra “Demo completata · nessuna richiesta inviata”. Non usarla come raccolta contatti prima di collegare il backend.

Per attivare un endpoint, impostare `NEXT_PUBLIC_QUOTE_ENDPOINT` prima della build (vedi `.env.example`). Il browser invia JSON via POST, attende una risposta HTTP 2xx e gestisce errori e timeout di 15 secondi. L’endpoint deve consentire CORS per il dominio pubblicato. I campi sono `intent`, `service` opzionale, `description`, `hasSite`, `url`, `name`, `company`, `phone`, `email`, `version`.

Prima dell’attivazione: implementare validazione server, protezione antiabuso e consegna effettiva; inserire identità del titolare, contatti e informativa privacy reali. Nessun segreto va inserito nelle variabili `NEXT_PUBLIC_*`.

## Asset e personalizzazione

Screenshot reali attualmente utilizzati:

```text
public/projects/mobile/florame-01.webp
public/projects/mobile/florame-02.webp
public/projects/mobile/florame-hub.webp
public/projects/mobile/florame-fiorista.webp
public/projects/mobile/1719-01.webp
public/projects/mobile/1719-02.webp
```

Acquisiti il 30 ottobre 2026 con viewport mobile 390 × 844 px, DPR 2, senza cornici aggiunte. `node scripts/capture-mobile-projects.mjs` acquisisce nuovamente le pagine pubbliche e genera i WebP responsive; `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` permette di indicare il browser locale. L'hub usa la demo pubblica. I vecchi screenshot desktop e placeholder non sono più mostrati. I loghi decorativi sono centrati sul blocco numero e nome. Le rail consentono lo scorrimento orizzontale; i gesti verticali scorrono la pagina anche sopra servizi e prezzi.

La versione 4 introduce Pip, la guida interattiva, e una stima delle tranche sul prezzo iniziale di ciascun servizio. Le quattro pose della mascotte e il cielo sono immagini generate per PASSO, esportate in WebP a tre risoluzioni in public/passo. La versione 4.1 presenta solo schermate mobile dei siti reali, con sticker e icone 3D originali generati per PASSO in public/kit. Il riepilogo dei prezzi mostra lo stesso servizio selezionato sulla scheda e le tre quote in euro. Bricolage Grotesque è distribuito localmente con licenza in public/fonts. Il preventivo resta in modalità demo in assenza di NEXT_PUBLIC_QUOTE_ENDPOINT.

## Struttura

```text
app/                 Layout, pagina, design tokens e stili responsive
components/          Sezioni e controlli riutilizzabili
data/                Intent, progetti, servizi e FAQ
lib/                 Gestione percorsi asset per GitHub Pages
public/              Font locale, immagini, favicon e slot progetto
design/              Reference e decisioni di design
tests/               Verifiche funzionali e accessibilità
scripts/             Preparazione placeholder e screenshot responsive
qa/                  Screenshot e report dei passaggi di refinement
deployment/          Workflow Actions opzionale
```

## Verifiche browser

Con server locale avviato:

```sh
npx playwright install chromium
npm run test:e2e
npm run qa:screenshots
```

È possibile usare un Chromium esistente impostando `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. `QA_URL` cambia l’URL, `QA_PASS` la cartella di output; `QA_QUICK=1` limita gli screenshot a 390 × 844.

Le acquisizioni complete coprono 375 × 812, 390 × 844, 430 × 932, 768 × 1024, 1280 × 800 e 1440 × 900. Ogni acquisizione registra overflow, dimensioni delle sezioni ed errori browser. I test verificano intent, storage, interazioni, form e audit axe WCAG A/AA.

I test coprono anche le sei varianti della hero, la guida e l’audio di Pip, i sei prezzi e i relativi pagamenti, la navigazione da tastiera, la riduzione del movimento e il passaggio dal brief al preventivo. Anteprime in `qa/v440`.
