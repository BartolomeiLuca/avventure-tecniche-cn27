# Catalogo delle Avventure Tecniche · CN27

Catalogo consultabile dei 24 corsi delle Avventure Tecniche del Campo Nazionale CNGEI 2027 (Crocevia, Avamposto, Erranti). Si consulta, non iscrive: la scelta della pattuglia la indica il Capo Reparto.

È una pagina unica, senza build e senza dipendenze oltre al font Montserrat da Google Fonts.

## Come aggiornare i contenuti

Tutti i dati stanno nel blocco `<script type="application/json" id="dati">` in `index.html`:

- `corsi`: un oggetto per corso (contesto, nome, specialità, prova di PO, cosa si fa, output). I campi `cosa`, `output` e `fisico` sono testi di esempio finché hanno `"demo":true`: sostituirli con le schede dei Maestri e togliere il flag.
- `spec`: tipo (verde o gialla) e area PEG di ogni specialità.
- `legami`: i collegamenti tra corsi di contesti diversi, con etichetta, motivo e domanda per il CdP. Sono proposte da validare con i Maestri.
- `percorsi`: i percorsi suggeriti, come elenco di id di corsi.

Quando i contenuti sono definitivi, togliere il riquadro "Versione dimostrativa" (elemento con id `demo-note`).

## Pubblicazione

GitHub Pages: Settings, Pages, Source "Deploy from a branch", branch `main`, cartella `/ (root)`.

Link diretti: `#home`, `#catalogo`, `#percorsi`, `#bozza`, `#info` e `#corso-A4` per aprire una scheda (id dei corsi: E1-E8 Erranti, A1-A8 Avamposto, C1-C8 Crocevia).
