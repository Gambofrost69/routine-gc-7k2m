# Routine di Gabriele — guida all'uso

Smart app personale per la routine quotidiana: checklist da spuntare giorno per giorno, indicatori mattutini, lista della spesa, menù e rotazione settimanale. È una pagina web statica, pensata per il telefono (mobile-first), in italiano. Non richiede installazioni, né connessione internet, né account.

> Stato attuale: è lo scheletro con la spina dorsale. Funzionano la vista **Oggi** e la vista **Impostazioni** (esporta/importa). Le viste Settimana, Spesa, Menù e Indicatori sono ancora segnaposto ("in arrivo"), e la sezione Allenamenti è un placeholder per le schede future. Anche l'elenco delle voci della routine contiene solo esempi: la routine completa va ancora inserita.

---

## 1. Come aprire l'app

Ci sono due modi. Il primo è il più semplice.

### A. Doppio clic su `index.html`

1. Apri la cartella `exports\routine-app`.
2. Fai doppio clic su `index.html`: si apre nel browser predefinito.
3. Per usarla dal telefono, copia la cartella sul telefono o aprila da lì, oppure usa il metodo B.

### B. Con un server locale (consigliato per il PC)

Da PowerShell o dal prompt dei comandi, dentro la cartella del progetto:

```
cd C:\Users\Gambo\Desktop\PUPPY\exports\routine-app
py -3 -m http.server 8000 --bind 127.0.0.1
```

Poi apri nel browser: **http://127.0.0.1:8000**

Per fermare il server premi `Ctrl+C` nella finestra del terminale.

> **Attenzione ai dati:** il browser conserva i dati separatamente per ogni indirizzo. Quelli salvati aprendo `index.html` con doppio clic **non sono visibili** su `http://127.0.0.1:8000`, e viceversa. Se passi da un metodo all'altro, esporta i dati dal primo e importali nel secondo (vedi §4).

---

## 2. Navigazione

- **Barra in basso (tab):** Oggi, Settimana, Spesa, Menù, Indicatori, Allenamenti.
- **Ingranaggio ⚙ in alto a destra:** apre Impostazioni (backup dei dati).
- **Titolo in alto:** indica la sezione in cui ti trovi.

Ogni sezione ha un indirizzo proprio (per esempio `#/spesa`), quindi il tasto indietro del browser funziona come previsto.

### Vista Oggi

- Mostra le voci della giornata in ordine di orario, con il progresso (quante ne hai spuntate).
- Ogni voce ha un bordo colorato e un'etichetta di testo:
  - **Privato** (verde): routine personale, casa, cura di sé.
  - **Lavoro** (ambra): attività legate al porto e al lavoro.
  - Il colore da solo non basta: leggi sempre l'etichetta.
- Tocca una riga per spuntarla o toglierla.

### Reset giornaliero

Le spunte di **Oggi** si azzerano automaticamente ogni giorno, al primo utilizzo del giorno nuovo (anche se l'app era aperta a cavallo di mezzanotte). Gli altri dati (indicatori, lista spesa, menù) **non** vengono toccati dal reset.

---

## 3. Dove sono salvati i dati

Tutti i dati restano **solo su questo dispositivo**, nel `localStorage` del browser, sotto la chiave `routineApp.v1`. Non vengono inviati a nessun server.

Conseguenze pratiche:

- Se cancelli i dati del sito o la cronologia con i dati del sito, perdi tutto: esporta un backup prima.
- Se cambi browser o telefono, i dati non ci seguono: usa Esporta/Importa.
- Lo stesso browser, con lo stesso indirizzo, mantiene i dati tra un'apertura e l'altra.

---

## 4. Backup: esportare e importare

Apri **⚙ Impostazioni**.

### Esporta dati (JSON)

1. Tocca **Esporta dati (JSON)**.
2. Il browser scarica un file chiamato `routine-backup-AAAA-MM-GG.json`.
3. Conservalo in un posto sicuro (chiavetta, cloud personale, email a te stesso).

Fallo ogni volta che hai inserito dati importanti, e comunque con regolarità.

### Importa dati (JSON)

1. Tocca **Importa dati (JSON)** e scegli un file di backup.
2. L'app controlla che il file sia valido. Se non lo è, mostra un messaggio e **non modifica nulla**.
3. Se è valido, chiede conferma: *"Importare i dati? Quelli attuali verranno sostituiti."*
4. Confermando, i dati attuali vengono **sostituiti** da quelli del file. Annullando, non cambia nulla.

Importare sostituisce tutto, non unisce. Prima di importare, esporta i dati attuali se non vuoi perderli.

---

## 5. Uso quotidiano consigliato

- **Ogni mattina:** apri la vista Oggi e spunta le voci man mano che le completi.
- **A fine settimana:** esporta un backup.
- **Cambio telefono o browser:** esporta sul vecchio, importa sul nuovo.

---

## 6. Limiti noti

- Gli orari intermedi non presenti nel brief (denti, letto, animali…) sono stime, mostrate con `~`.
- Niente cibi riscaldati: la cena è un piatto caldo cucinato al momento (1 porzione); il pranzo del giorno dopo è un piatto freddo, preparato la sera prima e tenuto in frigo. Ogni sera la routine ha la voce «Preparare il pranzo freddo di domani» con gli ingredienti.
- Un menù salvato con la vecchia logica (pranzo = cena riscaldata) viene sostituito dal menù predefinito alla prima apertura.
- Le quantità di macro del menù sono stime da tabelle comuni, non dati di laboratorio.
- Non c'è tema scuro.
- Se il browser blocca il salvataggio (modalità privata, spazio pieno), l'app funziona ma non salva: se non vedi i dati ricomparire alla riapertura, controlla questa possibilità.

---

## 7. Verifica nel browser

Controllata con Chromium headless a 390 px (viewport mobile), servendo la cartella con `py -3 -m http.server 8000 --bind 127.0.0.1`.

- **Console:** nessun errore né avviso su tutte e sette le viste.
- **Layout:** nessuno scroll orizzontale; l'ultima voce di Oggi non è coperta dalla barra delle tab.
- **Testi vietati:** pesce, bresaola, tacchino, farro, yogurt, avena non compaiono nell'interfaccia.
- **Oggi:** orari chiave del brief presenti per ogni giorno (lun–dom); spunte che sopravvivono al ricaricamento; anteprima degli altri giorni con spunte disabilitate.
- **Indicatori:** salvataggio, ricaricamento, avviso 70% con stanchezza o dolori 4–5.
- **Spesa:** spunte persistenti dopo il ricaricamento; «Azzera spunte» le riporta a zero.
- **Menù:** modifica di un pasto persistente dopo il ricaricamento; «Ripristina menù predefinito» funziona.
- **Settimana:** data di inizio ciclo salvata, persistente e riflessa in Oggi («Settimana 1 del ciclo di 4»).
- **Backup:** esporta un file, reimportalo: i dati risultano identici. Un file non valido non modifica nulla.

Difetti corretti in questa verifica:
- Contrasto insufficiente delle etichette Privato (3,9:1) e Lavoro (3,5:1): testo scurito a 6,2:1 e 5,9:1, tinte e bordi invariati.
- Messaggio di importazione poco chiaro per un file non di questa app («trovata undefined»): ora dice che il file non sembra un backup di Routine.

## 8. Per chi sviluppa

- Nessuna build e nessuna dipendenza: sono script classici caricati da `index.html`.
- Contratti tecnici (chiavi dello store, schema delle voci, registro viste, token CSS, formato backup): vedi `INTEGRATION.md`.
- Direzione estetica (palette, tipografia, distinzione privato/lavoro): vedi `DESIGN.md`.
- Struttura dei file:

```
routine-app/
├── index.html
├── README.md
├── INTEGRATION.md
├── DESIGN.md
├── css/app.css
└── js/
    ├── store.js
    ├── app.js
    ├── backup.js
    ├── data/routine.js
    └── views/   (oggi, settimana, spesa, menu, indicatori, allenamenti)
```
