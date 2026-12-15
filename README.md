# Catalogo delle Avventure Tecniche · CN27

Catalogo consultabile dei 24 corsi delle Avventure Tecniche del Campo Nazionale CNGEI 2027 (Crocevia, Avamposto, Erranti). Si consulta, non iscrive: la scelta della pattuglia la indica il Capo Reparto.

È una pagina unica, senza build e senza dipendenze oltre al font Montserrat da Google Fonts.

## Fonte dei contenuti condivisi

Terminologia (Reparto, CdP, CdR), regole su staff e priorità, domande per il CdP e modo di spiegare la scelta arrivano dalla presentazione ai Capi Reparto (Vademecum Staff di Reparto). Se una frase della app diverge, vince la presentazione e si corregge la app. Colori: il bordo indica l'area PEG (rosso Impegno Civile, verde Corporeità, giallo Creatività, blu Carattere); il cerchio indica il tipo di specialità (verde o gialla).

## Come aggiornare i contenuti

Tutti i dati stanno nel blocco `<script type="application/json" id="dati">` in `index.html`:

- `corsi`: un oggetto per corso (contesto, nome, specialità, `reclame`, prova di PO, cosa si fa, output). `req` è la lista di capacità che un ragazzo deve già avere per scegliere il corso («Cosa vi serve per partire», sezione 6 della scheda Maestri: solo ciò senza cui il corso non si fa o non è sicuro). `[]` = «Nessuna»; se manca, il Maestro non l'ha ancora definito. Oggi sono proposte da confermare. `livello:true` attiva su un corso la scala 1-3 e le domande guida di autovalutazione (comuni in `livello.comuni`, specifiche in `q`); `temi` è la lista chiusa di desiderata tra cui la pattuglia sceglie al massimo due (oggi solo gli 8 Erranti, testi da validare con i Maestri). `reclame` è la frase di presentazione sotto il nome del corso: per ragazzi di 12-16 anni, una o due frasi, niente promesse che il corso non mantiene. Il flag `specProposta` su un contesto segna come proposte le specialità collegate ai suoi corsi (oggi il Crocevia). I campi `cosa`, `output` e `fisico` sono testi di esempio finché hanno `"demo":true`: sostituirli con le schede dei Maestri e togliere il flag.
- `spec`: tipo (verde o gialla) e area PEG di ogni specialità.
- `legami`: i collegamenti tra corsi di contesti diversi, con etichetta, motivo e domanda per il CdP. Sono proposte da validare con i Maestri.
- `percorsi`: i 14 percorsi suggeriti (nome, filo, tre id di corsi, una domanda per il CdP). Ogni corso deve comparire in almeno un percorso e ogni percorso ha un corso per contesto.
- `tag`: le etichette (acqua, fuoco, costruire, cura, racconto, natura, squadra, fatica, impegno, scoperta) con cui ogni corso entra nella Missione di Pattuglia.
- `missione`: profili, domande e risposte della Missione di Pattuglia. Ogni risposta assegna punti alle etichette; `fis` indica l'impegno fisico desiderato (1 basso, 2 medio, 3 alto). Domande e punteggi sono una proposta di lavoro da validare.

Quando i contenuti sono definitivi, togliere il riquadro "Versione dimostrativa" (elemento con id `demo-note`).

## Pubblicazione

GitHub Pages: Settings, Pages, Source "Deploy from a branch", branch `main`, cartella `/ (root)`.

Link diretti: `#home`, `#catalogo`, `#percorsi`, `#missione`, `#bozza`, `#info` e `#corso-A4` per aprire una scheda (id dei corsi: E1-E8 Erranti, A1-A8 Avamposto, C1-C8 Crocevia).
