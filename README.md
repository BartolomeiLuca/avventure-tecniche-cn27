# Catalogo delle Avventure Tecniche · CN27

Catalogo consultabile dei 24 corsi delle Avventure Tecniche del Campo Nazionale CNGEI 2027 (Crocevia, Avamposto, Erranti). Si consulta, non iscrive: l'iscrizione si fa su app.cngei.it, la fa un rappresentante della pattuglia/equipaggio e la conferma il Capo Reparto.

È una pagina unica, senza build e senza dipendenze oltre al font Montserrat da Google Fonts.

## Fonte dei contenuti condivisi

Terminologia (Reparto, CdP, CdR), regole su staff e priorità, domande per il CdP e modo di spiegare la scelta arrivano dalla presentazione ai Capi Reparto (Vademecum Staff di Reparto). Se una frase della app diverge, vince la presentazione e si corregge la app. Colori: la scheda ha il colore del contesto (viola Erranti, arancio Avamposto, petrolio Crocevia); il bordo della specialità indica l'area PEG (rosso Impegno Civile, verde Corporeità, giallo Creatività, blu Carattere); il cerchio indica il tipo di specialità (verde o gialla).

## Come aggiornare i contenuti

Tutti i dati stanno nel blocco `<script type="application/json" id="dati">` in `index.html`:

- `corsi`: un oggetto per corso (contesto, nome, specialità, `cosa` (il «Cosa si fa» dell'abstract: 2-3 frasi che fanno venire voglia, circa 120 caratteri, scritte per ragazzi 12-16), prova di PO, output). `req` è la lista di capacità che un ragazzo deve già avere per scegliere il corso («Per partecipare dovete», sezione 6 della scheda Maestri: solo ciò senza cui il corso non si fa o non è sicuro). `[]` = «Nessuna»; se manca, il Maestro non l'ha ancora definito. Oggi sono proposte da confermare. `porta` è la lista degli oggetti che porta la pattuglia («Cosa mettere nello zaino», sezione 7 della scheda Maestri: 80 caratteri, solo ciò che è specifico del corso, al massimo 3, per pattuglia; senza, non si partecipa); se manca o è «Niente» non compare nulla. `livello:true` (oggi su tutti e 24 i corsi) attiva su un corso la scala 1-3 e le domande guida di autovalutazione: `q` contiene tre domande specifiche del corso (a cui la pattuglia risponde sì o no, per la maggior parte dei suoi membri); le tre domande sono in scala, dalla più facile alla più difficile, e si conta fino al primo no (0-1 sì = livello 1, 2 = livello 2, 3 = livello 3) e il testo d'uso è in `livello.come`. Le domande servono al Capo Corso per tarare la giornata sulle competenze in entrata, vanno validate con i Maestri; `temi` è la lista chiusa di desiderata tra cui la pattuglia sceglie al massimo due (oggi solo gli 8 Erranti, testi da validare con i Maestri). La frase sotto il nome del corso è `cosa`: la scrivono i Maestri nell'abstract, senza promesse che il corso non mantiene.
- `spec`: tipo (verde o gialla) e area PEG di ogni specialità.
- `legami`: i collegamenti tra corsi di contesti diversi, con etichetta, motivo e domanda per il CdP. Sono proposte da validare con i Maestri.
- `percorsi`: i 14 percorsi suggeriti (nome, filo, tre id di corsi, una domanda per il CdP). Ogni corso deve comparire in almeno un percorso e ogni percorso ha un corso per contesto.
- `tag`: le etichette (acqua, fuoco, costruire, cura, racconto, natura, squadra, fatica, impegno, scoperta) con cui ogni corso entra nell'Impresa di Pattuglia.
- `missione`: profili, domande e risposte dell'Impresa di Pattuglia. Ogni risposta assegna punti alle etichette; `fis` indica l'impegno fisico desiderato (1 basso, 2 medio, 3 alto). Domande e punteggi sono una proposta di lavoro da validare.

Quando i contenuti sono definitivi, togliere il riquadro "Versione dimostrativa" (elemento con id `demo-note`).

## Kit da stampare

`kit/kit.js` costruisce il PDF nel browser al clic, dopo aver riletto l'app dei Maestri: non c'è un file da rigenerare. Link diretto: `https://at27.it/#kit`. Testi dell'attività e del passaporto sono in `kit/kit.js`; i pittogrammi in `kit/segni.json` (`corsi`: segno per sigla, `spec`: segno per specialità). Le carte riducono da sole il corpo se i testi sono lunghi. Librerie incluse nella cartella: pdf-lib, fontkit (MIT), qrcode-generator (MIT); font Montserrat (OFL).

## Pubblicazione

GitHub Pages: Settings, Pages, Source "Deploy from a branch", branch `main`, cartella `/ (root)`.

Link diretti: `#home`, `#catalogo`, `#percorsi`, `#impresa` (anche `#missione`), `#bozza`, `#info` e `#corso-AV4` per aprire una scheda (id dei corsi, gli stessi della guida dei Maestri: ER1-ER8 Erranti, AV1-AV8 Avamposto, CR1-CR8 Crocevia; i vecchi E/A/C1-8 vengono ancora riconosciuti).


## Collegamento con at27.it (Maestri)

Il catalogo legge, all'apertura, la funzione `catalogo_pubblico()` del progetto Supabase `avventure-tecniche-cn27` (stesso database di at27.it). La funzione è di sola lettura, accessibile senza login. Se la lettura non riesce restano i testi del file.

**Sempre, per tutti i 24 corsi:** `principale`, cioè la specialità principale (`corsi.specialita[1]`, decisa dai Responsabili AT). Se nel database cambia, il catalogo la segue e toglie la prova locale, che apparteneva alla vecchia principale.

**Solo per i corsi con scheda `approvata`:** `specialita_collegate` (max 2, solo tra le `specialita_suggerite` del corso, mai la principale), `domande_livello` (3 testi, 8-220 caratteri), `cosa`, `output`, `fisico` (Basso/Medio/Alto), `capacita` (righe; «Nessuna» = nessun requisito), `portate` (righe; «Niente» = nessun oggetto, nel catalogo diventa `porta`), `etichette` (max 3, in ordine: la prima pesa 2, le altre 1 nelle etichette dell'Impresa), `prova_n` (1-3) e `prova` (testo esatto del PO, preso da `prove_po` per la principale; la prova libera 4 non passa).

- Chiavi nella scheda (`schede.dati`): `specialita_collegate`, `domande_livello`, `cosa`, `output`, `fisico`, `capacita`, `etichette`, `prova_n`.
- La principale è unica fonte nel database. Un corso con `principale_candidate` valorizzato (oggi CR2 e CR5) è «da confermare con il Maestro»: sceglie una volta tra le candidate (`corso_scegli_principale`), poi si blocca. Altrimenti la cambiano solo i Responsabili (`corso_imposta_principale`). Quando cambia, nella scheda si azzerano `prova_n`, `prova`, `po_*` e la nuova principale esce dalle secondarie.
- Suggerimenti per corso: tabella `specialita_suggerite` (corso, specialità, ordine). Il Maestro sceglie al massimo 2 tra quelli del proprio corso.
- Le domande dei Maestri sostituiscono le nostre solo nei corsi che hanno `livello:true`; la scala è attiva su tutti i corsi.
- Regola di unicità: non deve essere unica la specialità, ma la coppia (specialità principale, prova) tra corsi di contesti diversi, perché una pattuglia fa un corso per contesto. at27.it avvisa i Responsabili, non blocca.
- Le prove locali (`pn`) sono i testi esatti del PO. Finché il Maestro non sceglie, la scelta è una proposta e il catalogo lo dice.
- Legami tra corsi: scritti a mano (peso 3) > stessa specialità principale o collegata di una scheda (2,1-2,3, la prima collegata pesa più della seconda) > etichette dell'Impresa (2,15) > specialità collegata in comune ma non principale (1,5) > stessa area. I legami scritti a mano restano un livello editoriale: li scriviamo noi, i Maestri no.
- La chiave nel file è quella pubblicabile (`sb_publishable_...`): è pensata per stare nel browser e non apre altro che questa funzione.
