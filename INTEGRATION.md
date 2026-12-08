# INTEGRATION.md — contratti tecnici di routine-app

Questo file descrive i contratti tra i moduli dell'app: store, schema dei dati, registro delle viste, token CSS e convenzioni dei file.
Ogni task successivo che aggiunge chiavi allo store, uno schema di voce o una vista **legge e aggiorna questo file** nello stesso intervento.

L'app è una pagina statica senza build: script classici caricati in `index.html`, nessun bundler, nessuna dipendenza esterna. Tutti i dati restano in `localStorage` su questo dispositivo.

---

## 1. Struttura dei file

```
routine-app/
├── index.html            shell: header, <main id="view">, barra tab, ordine di caricamento degli script
├── css/app.css           token di tema (:root) e stili condivisi
├── js/
│   ├── store.js          window.Store   — stato persistente su localStorage
│   ├── app.js            window.App     — navigazione, registro viste, render
│   ├── backup.js         window.Backup  — export/import JSON + vista 'impostazioni'
│   ├── rotation.js       window.Rotation — ciclo di 4 settimane (macchina, parrucchiere)
│   ├── shopping.js       window.Shopping — lista spesa generata dal menù
│   ├── data/
│   │   ├── routine.js    window.RoutineData — elenco voci della routine
│   │   └── menu.js       window.MenuData — menù di default e calcoli
│   └── views/
│       ├── oggi.js
│       ├── settimana.js
│       ├── spesa.js
│       ├── menu.js
│       ├── indicatori.js
│       └── allenamenti.js
└── INTEGRATION.md
```

**Convenzioni di nomenclatura**
- Una vista per file: `js/views/<id>.js`, dove `<id>` è l'id della vista (minuscolo, senza accenti).
- Dati statici della routine: `js/data/<nome>.js`.
- Ogni file è uno script classico (IIFE) che si espone come unico global `window.<Nome>`. Nessun `import`/`export`.
- Ordine di caricamento (come in `index.html`): `store.js` → `app.js` → `data/routine.js` → `rotation.js` → `data/menu.js` → `shopping.js` → `views/*.js` → `backup.js` → `App.start()`. Un nuovo file va aggiunto a `index.html` **prima** della riga `App.start();`.

---

## 2. Store (`window.Store`, `js/store.js`)

### Chiave localStorage
- Chiave: **`routineApp.v1`**
- Valore: JSON dell'intero stato.
- Il suffisso `v1` è il numero di versione dello schema. Cambiarlo richiede una migrazione esplicita (vedi §8).

### Forma dello stato (defaults)

| Percorso | Tipo | Significato |
|---|---|---|
| `version` | `1` | versione dello schema dati (validata in import) |
| `cycleStart` | `string \| null` | data ISO `YYYY-MM-DD` di inizio del ciclo di 4 settimane |
| `checks` | `{ date: string, done: { [itemId]: boolean } }` | spunte del giorno; `date` è la data a cui appartengono |
| `indicators` | `Array<Indicatore>` | storico indicatori (vedi §3.3) |
| `shopping` | `{ checked: { [articoloId]: boolean } }` | spunte della lista spesa |
| `menu` | `object \| null` | menù modificabile, popolato dalla vista Menù |

Lo stato di default viene applicato in `load()`: se `localStorage` contiene uno stato senza una chiave, la chiave mancante viene aggiunta con il default. Quindi **aggiungere una chiave allo store è retro-compatibile**; rinominarla o cambiarne il tipo no.

### API pubblica

| Metodo | Firma | Effetto |
|---|---|---|
| `Store.get(path?)` | `path` in dot-notation, es. `'checks.done'`; senza argomenti ritorna tutto lo stato | lettura, `undefined` se il percorso non esiste |
| `Store.set(path, value)` | crea i rami intermedi mancanti come oggetti | scrive, persiste, notifica i listener |
| `Store.replace(newState)` | sostituisce l'intero stato | usato solo da `Backup` dopo validazione |
| `Store.subscribe(fn)` | `fn(state)` a ogni modifica; ritorna la funzione di unsubscribe | notifica sincrona |
| `Store.dailyReset()` | se `checks.date !== oggi`, azzera `checks` e aggiorna `date` | ritorna `true` se ha resettato |
| `Store.today()` | `YYYY-MM-DD` dell'ora locale | data di riferimento per reset e nomi file |

**Regole di uso**
- Le scritture passano sempre da `Store.set` o `Store.replace`: non mutare `Store.get()` direttamente, perché non persiste né notifica.
- Gli errori di `localStorage` (quota, modalità privata) sono ingoiati: l'app resta utilizzabile ma non persiste. Non aggiungere alert per questo caso senza una decisione esplicita.

### Reset giornaliero
- Reset **solo** delle spunte (`checks`). `indicators`, `shopping` e `menu` non vengono toccati.
- Scatta in due punti: in `App.render()` a ogni cambio vista, e al ritorno della pagina in primo piano (`visibilitychange`).
- Confronto per data locale: funziona anche se l'app resta aperta a cavallo di mezzanotte.

---

## 3. Dati della routine

### 3.1 Schema della voce (`window.RoutineData.items`, `js/data/routine.js`)

```js
{ id: string, giorno: number[], ora: string, testo: string, tipo: 'privato' | 'lavoro' }
```

| Campo | Regola |
|---|---|
| `id` | univoco nell'elenco; è la chiave della spunta in `checks.done[id]` — **non cambiare un id esistente**, perderebbe la spunta del giorno |
| `giorno` | array di numeri `0`=domenica … `6`=sabato (come `Date.getDay()`). Una voce può valere per più giorni |
| `ora` | `'HH:MM'` a 24 ore, oppure `''` se la voce non ha orario |
| `testo` | etichetta mostrata all'utente, in italiano |
| `tipo` | `'privato'` oppure `'lavoro'`. Determina badge e colore (vedi §5) |

**Campi opzionali** (aggiunti con la routine completa):

| Campo | Significato |
|---|---|
| `fine` | `'HH:MM'` di fine per le attività con durata (mostrato come «→ HH:MM») |
| `nota` | dettaglio secondario sotto il testo (grammature colazione, durata, regola della porzione doppia) |
| `stima` | `true` se l'orario è una scansione indicativa e non un orario del brief (mostrato con `~`) |
| `settimane` | array di settimane del ciclo 1–4 in cui la voce compare (macchina `[1,3]`, parrucchiere `[2]`) |

Turni (aggiornati): lun/mer/ven partenza da Ragusa 8:30, inizio 9:30 (sveglia 7:00, corsa); mar/gio/sab partenza 5:00, inizio 6:00 (sveglia 4:15). Gli id di gruppo sono rimasti quelli storici: `lmv-` = ora mar/gio (presto), `mg-` = ora lun/mer/ven (tardi), `lm-` = sera mar/gio con calisthenics, `mgs-` = sera lun/mer.

Stato attuale: l'elenco contiene la **routine completa dei 7 giorni** (lun/mer/ven, mar/gio, sabato, domenica), in blocchi per gruppo di giorni. Gli id seguono `<gruppo>-<voce>` (`lmv-`, `mg-`, `fer-`, `lm-`, `mgs-`, `ven-`, `mer-`, `sab-`, `dom-`). Ogni giorno è autosufficiente, nessuna voce rimanda ad altri giorni. Le voci senza orario del brief (denti, letto, animali, vestirsi…) hanno orari `stima` per tenere l'ordine cronologico; la domenica mattina resta senza orario fino alle 8:30.
Gli id delle voci di esempio precedenti `denti-mattina`, `animali-mat`, `lmv-mercati`, `mg-mercati`, `sera-byte`, `sera-ohana`, `dom-indic` e simili sono stati sostituiti: la spunta del giorno di quegli id non è più valida (effetto trascurabile, il reset è giornaliero).

### 3.2 API (`RoutineData`)

- `RoutineData.items` — array completo delle voci.
- `RoutineData.forDay(dow, week?)` — voci con `dow` in `giorno`, ordinate per `ora`; le voci senza orario compaiono **prima** di quelle con orario. Se `week` (1–4) è passato, le voci con `settimane` che non lo contengono sono escluse; senza `week` restano tutte visibili.
- `RoutineData.cycleWeek(date?)` — settimana 1–4 del ciclo per la data (default oggi), calcolata da `Store.get('cycleStart')`; `null` se `cycleStart` non è impostata. Funziona anche per date prima dell'inizio.

### 3.3 Schema degli indicatori (`indicators[]`)

Forma prevista, usata dalla vista Indicatori. Ogni voce è una riga dello storico:

```js
{ date: 'YYYY-MM-DD', sleepH: number, sleepQ: 1-5, fatigue: 1-5, pain: 1-5, hr: number, weight: number | null }
```

- `date` è la chiave logica: una sola riga per giorno. Una nuova registrazione dello stesso giorno sostituisce la precedente.
- `weight` è compilato solo la domenica; negli altri giorni è `null`.
- Regola di dominio: se `fatigue` o `pain` valgono 4 o 5, la vista mostra «Allenamento al 70%: meno serie, corsa più lenta» (sia sotto il form sia nello storico). Il suggerimento è solo testo, non modifica lo stato.
- Implementazione (`js/views/indicatori.js`): form per la data di oggi; se la riga esiste viene precompilata e il pulsante diventa «Aggiorna registrazione». Al salvataggio la riga della stessa `date` è sostituita e l'array è ordinato per data decrescente. Tutti i campi tranne il peso sono obbligatori; il campo peso compare solo di domenica (altrimenti `weight: null`). Lo storico è un elenco dal più recente.

### 3.4 Spesa e ciclo

- `shopping.checked` — spunte della lista spesa: `{ [id|unit]: true }`, chiave = `id` ingrediente + `|` + unità (es. `pollo|g`, `uova|pz`). Solo le voci spuntate sono presenti (una voce non spuntata non ha chiave). Non è toccata dal reset giornaliero: si azzera con «Azzera spunte» nella vista Spesa. A ogni apertura della vista la lista è rigenerata dal menù e le chiavi di articoli non più presenti vengono rimosse (`Shopping.prune`). `js/shopping.js` → `window.Shopping` (`build(menu)` → `[{cat, items:[{key,id,nome,unit,qta,label}]}]`, `prune`, `toggle`, `reset`, `format`, `keyOf`), caricato dopo `data/menu.js` e prima delle viste; quantità arrotondate per eccesso (pz interi, g/ml a multipli di 10).
- `menu` — menù modificabile, vedi §3.5.
- `cycleStart` — data ISO di inizio del ciclo, impostabile dal campo data nella vista Settimana (`Rotation.setStart`). La settimana 1–4 è calcolata da `Rotation.week(date)`, che usa la stessa formula di `RoutineData.cycleWeek`; senza `cycleStart` ritorna `null` e le voci condizionali restano visibili con il suffisso della settimana. Regole: macchina la domenica nelle settimane 1 e 3 (`Rotation.carDue`), parrucchiere il sabato pomeriggio nella settimana 2 (`Rotation.hairDue`); `tasksFor(date)` elenca i compiti del giorno; `monday(date)` dà il lunedì della settimana.

### 3.5 Menù (`window.MenuData`, `js/data/menu.js`; chiave store `menu`)

`Store.get('menu')` è `null` finché l'utente non modifica nulla: in quel caso vale `MenuData.defaults()`. Leggere sempre con **`MenuData.get()`** (ritorna lo store oppure i default; non mutare il risultato, clonare con `MenuData.clone`). La vista scrive l'intero oggetto con `Store.set('menu', obj)`; «Ripristina» scrive `null`.

```js
menu = {
  version: 1,
  colazione: { nome, base: [Ingrediente], opzioni: [{ id, nome, ingredienti: [Ingrediente] }], scelta: 'uova'|'latte'|'kefir' },
  spuntini: [Pasto],                 // validi ogni giorno
  cene: { '0'..'6': Pasto }          // cena per giorno (0=dom); una chiave assente = nessuna cena
}
Pasto = { id, nome, ingredienti: [Ingrediente], nota }
Ingrediente = { id, nome, qta, unit: 'g'|'ml'|'pz', kcal, p, c, f, cat }
```
- `kcal/p/c/f` sono per 100 g/ml (o per 1 pz se `unit` è `pz`); `qta` è la quantità **di una porzione**, a crudo.
- `cat` ∈ `MenuData.CATS` (reparto per la lista spesa). `id` ingrediente = slug del nome: stesso cibo in più pasti ⇒ stesso id (si aggrega).
- **Pranzo non è memorizzato**: = 2 porzioni della cena del giorno prima. Ogni cena si cucina ×3 (1 cena + 2 pranzo di domani).
- API: `TARGET` (2300/140/260/70), `DAYS`, `CATS`, `defaults()`, `idee()`, `get()`, `ingMacros`, `sum(ingredienti)`, `scale`, `add`, `breakfastIngredients(menu)`, `dayPlan(menu, dow)` → `{parts, total}`, **`weeklyIngredients(menu)`** → `[{id, nome, unit, cat, qta}]` con colazione e spuntini ×7 e cene ×3. È l'input previsto per la vista Spesa.
- Esclusi nei default: pesce, bresaola, tacchino, farro, yogurt, avena. Totali dei default: 2230–2350 kcal, P 132–152 g al giorno (stime da tabelle comuni).
- La vista Menù (`views/menu.js`): selettore giorno, riepilogo macro vs obiettivo, colazione con scelta uova/latte/kefir, pranzo (sola lettura), cena e spuntini modificabili/eliminabili/aggiungibili con ingredienti e valori nutrizionali, idee legumi, ripristino. Classi CSS nuove in fondo a `app.css` (`.meal-head`, `.ing-list`, `.ing-row`, `.in`, `.fld`, `.macro-row`…).
- `Backup.validate` non controlla `menu` (accetta qualsiasi valore): la vista lo ignora se non ha `cene`, `colazione`, `spuntini`.

---

## 4. Navigazione e registro viste (`window.App`, `js/app.js`)

### Viste
Ogni vista si registra con:

```js
App.registerView(id, function render(root) { /* riempie root */ });
```

- `root` è l'elemento `<main id="view">`, svuotato prima di ogni render.
- Il render è sincrono e ricostruisce il DOM: non tenere riferimenti tra un render e l'altro.
- `App.el(tag, attrs, children)` crea elementi. Attributi speciali: `class`, `text` (imposta `textContent`). I figli stringa diventano nodi di testo.

### Id registrati e titoli

| id | Tab in barra | Titolo | Stato |
|---|---|---|---|
| `oggi` | sì | Oggi | implementata (`views/oggi.js`) |
| `settimana` | sì | Settimana | implementata (`views/settimana.js`) |
| `spesa` | sì | Spesa | implementata (`views/spesa.js`) |
| `menu` | sì | Menù | implementata (`views/menu.js`) |
| `indicatori` | sì | Indicatori | implementata (`views/indicatori.js`) |
| `allenamenti` | sì | Allenamenti | placeholder |
| `impostazioni` | no (icona ⚙ nell'header) | Impostazioni | implementata (`backup.js`) |

L'ordine delle tab è definito dall'array `TABS` in `app.js`. Aggiungere una tab significa modificare sia `TABS` sia `TITLES`.

### Routing
- Hash routing: `#/<id>`. Hash vuoto o sconosciuto → `oggi`.
- `App.go(id)` imposta l'hash.
- Ogni cambio di hash chiama `App.render()`, che: fa `dailyReset`, ricostruisce la vista, aggiorna titolo, `document.title` e `aria-current` della tab.
- Con la vista `oggi` attiva, ogni modifica allo store ricarica la vista (per aggiornare il progresso).

### Avvio
`index.html` chiama `App.start()` una sola volta, dopo il caricamento di tutti gli script.

---

## 5. Token di tema (`css/app.css`)

Tutti i colori e le misure passano da variabili in `:root`. Nessun colore hard-coded nelle viste.

| Gruppo | Variabili |
|---|---|
| Superfici | `--bg`, `--surface`, `--line` |
| Testo | `--ink`, `--ink-soft` |
| **Privato** (verde/salvia) | `--private`, `--private-bg` |
| **Lavoro** (ambra/ottone) | `--work`, `--work-bg` |
| Stati | `--ok`, `--warn`, `--danger` |
| Raggio | `--r-s` 8px, `--r-m` 14px, `--r-l` 22px |
| Spaziatura | `--s1` 4px … `--s6` 32px |
| Tipografia | `--font`, `--fs-s`, `--fs-m`, `--fs-l`, `--fs-xl` |
| Layout | `--tabh` 64px (altezza barra tab), `--focus` |

**Classi di componente già definite**
- Layout: `.topbar`, `main`, `.card`, `.muted`
- Azioni: `.btn`, `.btn-primary`
- Distinzione privato/lavoro: `.badge-private` / `.badge-work`, `.item-private` / `.item-work` (bordo sinistro colorato)
- Progresso: `.progress` > `span` (la larghezza è impostata inline in %)
- Checklist: `.checklist`, `.check` (riga cliccabile con `input[type=checkbox]`, `.time`, `.label`)
- Barra tab: `.tabbar`, `aria-current="page"` per la tab attiva

**Regola di distinzione privato/lavoro:** ogni voce deve sempre mostrare sia il bordo colorato sia il badge testuale. Il colore da solo non basta.

**Conflitti CSS risolti:** `.topbar` è ora un'unica regola (con `position: relative`). Il pulsante a tutta larghezza è la classe `.btn-block`, da combinare con `.btn` (`class: 'btn btn-block'`); `.btn` da solo resta di larghezza naturale.

**Classi aggiunte dalle viste:** `.daypicker`, `.daybtn`, `.is-now`, `.note-warn` (Oggi); `.cycle-strip`, `.keytimes` (Settimana); `.meal-head`, `.ing-list`, `.ing-row`, `.in`, `.fld`, `.macro-row` (Menù). Il contrasto di `--work` su `--work-bg` e `--private` su `--private-bg` non è stato misurato.

---

## 6. Backup (`window.Backup`, `js/backup.js`)

### Formato file esportato

```json
{ "app": "routine-app", "exportedAt": "ISO-8601", "data": { /* stato Store completo */ } }
```

- Nome file: `routine-backup-YYYY-MM-DD.json`.
- L'import accetta anche un JSON nudo con la forma dello stato (senza il wrapper `app`/`data`).

### Validazione (`Backup.validate(d)`)
Ritorna `null` se valido, altrimenti un messaggio in italiano. Controlla:
- `d` è un oggetto;
- `d.version === 1`;
- `cycleStart` è `null` oppure `YYYY-MM-DD`;
- `checks.done` è un oggetto; `indicators` è un array; `shopping.checked` è un oggetto.

**Ogni nuova chiave obbligatoria va aggiunta a `validate`** e, se cambia la struttura, va incrementato `version` con migrazione (vedi §8).

### Comportamento
- `Backup.export()` scarica il file.
- `Backup.import(file, cb)` legge il file, valida, chiede conferma con `confirm()`, poi chiama `Store.replace`. In caso di errore o annullamento **lo store non viene toccato**. `cb(errore | null)`.
- La vista Impostazioni mostra i due pulsanti e un messaggio con `role="status"`.

---

## 7. Accessibilità e requisiti di base

Vincoli da rispettare in ogni vista:
- Target tattili di almeno 44 px (`.btn`, `.check` ha `min-height: 48px`).
- Ogni checkbox ha un'etichetta testuale nello stesso `<label>`.
- Lo stato di avanzamento ha `role="progressbar"` con `aria-valuenow`.
- Lo stato dei messaggi (import, export) usa `role="status"` / `aria-live="polite"`.
- Focus visibile: `:focus-visible` è già definito in `app.css`; non rimuovere `outline` senza sostituto.
- Rispetto di `prefers-reduced-motion`: già gestito globalmente.

---

## 8. Regole di evoluzione

1. **Aggiungere una chiave allo store**: aggiornare §2 (tabella), aggiungere il default in `store.js` e il controllo in `Backup.validate` se è obbligatoria. Nessun incremento di versione.
2. **Cambiare una chiave esistente o il suo tipo**: incrementare `version` a 2, mantenere `KEY` coerente (o cambiarlo a `routineApp.v2` con lettura del vecchio), scrivere la migrazione in `load()` e aggiornare `validate` per accettare entrambe le versioni durante il passaggio. Documentare in §8.1.
3. **Aggiungere una vista**: creare `js/views/<id>.js`, aggiungere lo `<script>` in `index.html` prima di `App.start()`, aggiungere id in `TABS` (se è una tab) e `TITLES`, documentare in §4.
4. **Aggiungere voci alla routine**: id nuovo e stabile; non riusare id esistenti.
5. **Non cambiare il nome globale** (`Store`, `App`, `RoutineData`, `Backup`): le viste dipendono da essi.

### 8.1 Storico migrazioni
- nessuna (schema `version: 1` dalla prima versione).

---

## 9. Storico modifiche a questo contratto

| Task | Cosa ha aggiunto |
|---|---|
| Creare la shell mobile-first con tab, store e token di tema | `Store`, `App`, token CSS, registro viste, chiave `routineApp.v1` |
| Collegare la vista Oggi minimale con checklist e reset giornaliero | `RoutineData`, schema voce, `checks`, vista `oggi` |
| Implementare esportazione e importazione dati JSON | `Backup`, vista `impostazioni`, formato file di export |
| Scrivere INTEGRATION.md con i contratti tecnici | questo documento |

| Scrivere la routine completa dei 7 giorni e arricchire la vista Oggi | campi opzionali `fine`, `nota`, `stima`, `settimane`; `RoutineData.cycleWeek`, `forDay(dow, week)`; vista Oggi con selettore giorno (anteprima in sola lettura per i giorni diversi da oggi), voce corrente (`aria-current="step"`, classe `.is-now`), orari stimati con `~`, avviso 70% da `indicators` di oggi (`fatigue`/`pain` ≥ 4); classi CSS `.daypicker`, `.daybtn`, `.is-now`, `.note-warn` |

| Costruire la vista Settimana con rotazione a 4 settimane | `js/rotation.js` → `window.Rotation` (`week(date)`, `carDue`, `hairDue`, `tasksFor`, `monday`, `setStart`, `parse`, `iso`), caricato dopo `data/routine.js`; vista Settimana con ciclo, campo data di inizio (`cycleStart`) e sette giorni con sveglia/partenza/lavoro/letto. `oggi.js` già filtra macchina e parrucchiere con `forDay(dow, week)` (`settimane`), coerente con `Rotation.week` (stessa formula di `RoutineData.cycleWeek`). Classi CSS `.cycle-strip`, `.keytimes` (ora stilate in `app.css`). |

| Scrivere i dati del menù e costruire la vista Menù modificabile | `js/data/menu.js` → `window.MenuData` (caricato dopo `rotation.js`), schema `menu` (§3.5), `weeklyIngredients` per la Spesa, vista Menù modificabile, classi CSS del menù |

| Allineare INTEGRATION.md | struttura file, ordine script, viste implementate, §3.4 spesa/ciclo, conflitti CSS risolti, §10 ipotesi sul brief |

Ogni task successivo aggiunge una riga qui.

---

## 10. Ipotesi fatte sul brief

Dove il brief non era esplicito sono state fatte queste scelte, modificabili senza toccare i contratti sopra:

1. **Orari intermedi stimati** (denti, letto, animali, vestirsi, borsone…): campo `stima: true`, mostrati con `~`.
2. **Nessun cibo riscaldato (aggiornato).** Menù versione 2: `cene[dow]` = piatto caldo, 1 porzione, cucinato al momento; `pranzi[dow]` = piatto freddo mangiato nel giorno `dow`, preparato la sera prima. Voce routine `*-prep` ogni sera.
3. **Indicatori mattutini anche il sabato** (il brief non li elenca); il peso solo la domenica.
4. **Voci condizionali** (macchina sett. 1 e 3, parrucchiere sett. 2) filtrate con `cycleWeek`; senza `cycleStart` restano visibili con il suffisso della settimana.
5. **Regola 70%:** fatigue o pain ≥ 4 → solo avviso testuale, mostrato in Oggi, nel form Indicatori e nello storico.
6. **Menù di default:** cinque cene (pollo-riso, manzo-patate, pasta e ceci, lenticchie-uova, pasta-fiocchi); riso e fagioli, hummus, burger di legumi e lonza sono idee da assegnare. Valori nutrizionali stimati da tabelle comuni, non da etichette; i totali dei default sono 2230–2350 kcal e P 132–152 g, vicini all'obiettivo 2300/140.
7. **Lista spesa:** colazione e spuntini ×7, cene ×1 e pranzi freddi ×1 per ogni giorno.
8. **Giorni diversi da oggi in Oggi:** anteprima con spunte disabilitate.
9. **Lavatrice:** mercoledì sera e sabato, come voci della routine.

**Limiti noti:** le viste non sono state ancora provate in un browser (verifica nel task successivo); `Backup.validate` non controlla `menu`; localStorage è separato tra `file://` e `http://`.
