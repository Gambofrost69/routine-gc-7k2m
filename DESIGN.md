# DESIGN.md — direzione estetica di routine-app

Questo documento fissa il tono, la palette, la tipografia e le regole di layout dell'app. Descrive lo stato reale di `css/app.css` e le scelte da rispettare nei task successivi. I contratti tecnici (store, schema, viste) stanno in `INTEGRATION.md`.

---

## 1. Tono

L'app è una routine personale, letta ogni mattina alle 4:15 e ogni sera a fine giornata. Il tono è:

- **Sobrio.** Poche parole, verbi diretti, niente esclamazioni. Un'etichetta dice cosa fa, non come si sente l'utente.
- **Personale.** È uno strumento di una sola persona, non un prodotto. Nessuna onboarding, nessun invito a condividere, nessun badge di gamification.
- **Motivante senza enfasi.** Il progresso si vede nella barra e nelle voci barrate. Non ci sono congratulazioni a schermo, né confetti, né messaggi di streak.

Copy: frasi brevi, sentence case, nessun punto esclamativo. Il testo di errore dice cosa è successo e come risolverlo, senza scusarsi.

---

## 2. Concetto visivo

Una scheda di lavoro stampata su carta opaca, tenuta in tasca: superfici chiare e neutre, inchiostro scuro, due colori di categoria che fanno da segnaposto. L'app non deve sembrare una dashboard finanziaria né un'app fitness con gradienti; deve sembrare un foglio di controllo ordinato.

Il colore arriva solo dove serve informazione: privato/lavoro, stato delle spunte, progresso. Tutto il resto è neutro.

---

## 3. Palette

I valori sono quelli già definiti in `:root` di `css/app.css`. Nessun colore va scritto a mano nelle viste.

| Ruolo | Token | Valore | Uso |
|---|---|---|---|
| Sfondo pagina | `--bg` | `#eef0ea` | fondo tinto appena verde-grigio, non bianco puro |
| Superficie | `--surface` | `#fbfbf7` | card, righe della checklist |
| Inchiostro | `--ink` | `#1f2a2e` | testo principale, barra tab, pulsante primario |
| Inchiostro secondario | `--ink-soft` | `#5b676b` | orari secondari, note, voci spuntate |
| Linee | `--line` | `#d9ddd3` | bordi, binari della barra di progresso |
| **Privato** | `--private` / `--private-bg` | `#3f7d6b` / `#dcebe4` | salvia; voci personali |
| **Lavoro** | `--work` / `--work-bg` | `#b5651d` / `#f6e4d0` | ambra-ottone; voci del porto e trading |
| Stati | `--ok`, `--warn`, `--danger` | `#3f7d6b`, `#b5651d`, `#a63d40` | progresso, avvisi, errori |
| Focus | `--focus` | `#1d5fd1` | solo `:focus-visible` |

**Regole**
- Il verde-salvia del privato coincide con `--ok`: il progresso completato è anch'esso verde. Questo è voluto (il completamento è un fatto personale), ma non va usato per indicare "lavoro" né "avviso".
- L'ambra del lavoro coincide con `--warn`. Un avviso (es. suggerimento "allenamento al 70%") e una voce di lavoro non devono mai comparire nello stesso componente senza un badge testuale che li distingua.
- Non si introducono altri colori di accento. Se serve un nuovo stato, si usa un token esistente o si aggiunge un token in `:root` con motivazione documentata qui.

---

## 4. Tipografia

- **Famiglia**: stack di sistema (`--font`: system-ui, Segoe UI, Roboto, Helvetica Neue, Arial). Una sola famiglia, nessun font scaricato: l'app è locale, deve aprirsi senza rete e non introduce dipendenze.
- **Scala**: quattro livelli, definiti in `:root`.
  - `--fs-s` 0.8125rem — etichette, note, orari secondari
  - `--fs-m` 1rem — testo corrente, voci della checklist (base 1.45 di interlinea)
  - `--fs-l` 1.25rem — titoli di card
  - `--fs-xl` 1.75rem — titolo di pagina, peso 750, tracking −0.02em
- **Pesi**: 400 per il testo, 600 per badge, 650 per gli orari, 750 solo per il titolo di pagina. Nessun altro peso.
- **Numeri**: gli orari usano `font-variant-numeric: tabular-nums` così le colonne restano allineate.
- **Maiuscole**: non si usano per le etichette. Niente eyebrow sopra i titoli.
- **Lunghezza di riga**: il contenuto è limitato a 640px; il testo di nota resta sotto gli 80 caratteri.

Una scelta esplicita: il font di sistema è preferito a un display font. Il carattere dell'app è la gerarchia e il peso dei numeri, non una famiglia particolare.

---

## 5. Distinzione privato / lavoro

È un requisito funzionale: l'utente deve vedere a colpo d'occhio cosa è personale e cosa è lavoro.

- Ogni voce della checklist ha **due segnali**: il bordo sinistro colorato (`.item-private` / `.item-work`, 4px) e il badge testuale (`.badge-private` / `.badge-work`, con il testo "Privato" o "Lavoro").
- Il colore da solo non basta. Il badge resta visibile anche con il bordo coperto o in una lettura monocromatica.
- Nella vista Oggi le voci di lavoro del porto (Marzamemi: 6:00–13:00 mar/gio/sab, 9:30–13:00 lun/mer/ven; mercati, trading, analisi posizioni) sono `lavoro`; sveglia, denti, cena, animali, calisthenics e corsa sono `privato`.
- Nelle viste future (Settimana, Spesa, Menù) la distinzione resta solo dove una voce appartiene davvero a una delle due categorie. Non si applica ai dati che non hanno questa natura (es. lista della spesa).

---

## 6. Layout e spaziatura

- **Mobile-first.** La base è una colonna singola, larghezza piena fino a 640px, centrata oltre. Non ci sono layout a due colonne.
- **Ritmo**: spaziatura a scala 4px (`--s1`…`--s6`: 4, 8, 12, 16, 24, 32). Padding interno delle card a `--s4`, distanza tra card a `--s3`.
- **Allineamento**: testo allineato a sinistra. Nessun testo centrato se non in stati vuoti o in messaggi brevi.
- **Barra tab** fissa in basso, altezza `--tabh` 64px, sei voci. Il `body` ha padding inferiore per non coprire il contenuto. Il rispetto della safe area (`env(safe-area-inset-*)`) è già gestito.
- **Header**: titolo a sinistra, icona impostazioni (⚙) a destra, in un'area di 44px.
- **Card**: un solo livello di superficie. Niente ombre, niente card dentro card. Il raggio `--r-m` 14px è per le card, `--r-s` 8px per righe e pulsanti.

---

## 7. Target touch e accessibilità

- Ogni elemento toccabile misura almeno **44 × 44 px**. Pulsanti `.btn` min-height 44–48px; righe della checklist `.check` min-height 48px; checkbox 22px dentro la riga cliccabile intera.
- La riga intera della checklist è l'area di tocco, non solo il quadratino: l'`<input>` è dentro un `<label>` che la contiene.
- Ogni checkbox ha il testo della voce nello stesso `<label>`.
- La barra di progresso usa `role="progressbar"` con `aria-valuenow`, `aria-valuemin` e `aria-valuemax`.
- Messaggi di stato (import, export) su `role="status"` / `aria-live="polite"`.
- Focus visibile: outline 3px in `--focus` con offset 2px. Non si rimuove mai l'outline senza sostituto.
- Il link "salta al contenuto" resta come primo elemento focusabile.
- Il contrasto testo/sfondo deve reggere 4.5:1 per il testo corrente. Le coppie `--work` su `--work-bg` e `--private` su `--private-bg` vanno verificate con uno strumento di contrasto prima di considerarle definitive: non sono ancora state misurate.
- `prefers-reduced-motion` disattiva transizioni e animazioni globalmente (già in `app.css`).

---

## 8. Movimento

Il movimento è minimo e risponde a un'azione dell'utente:
- la barra di progresso si allunga in 250ms quando si spunta una voce;
- la voce spuntata si barra con `text-decoration` e passa a `--ink-soft`.

Non ci sono animazioni di ingresso delle sezioni, né effetti al passaggio del mouse sulle card.

---

## 9. Stati vuoti e messaggi

- **Nessuna voce per il giorno**: un testo breve con il giorno e l'indicazione di dove sono le voci (es. "Nessuna voce per oggi."). Non si propone un'azione che l'app non offre.
- **Nessun dato indicatori**: "Nessuna registrazione. Compila la prima per iniziare lo storico." Il verbo indica l'azione reale.
- **Nessun menù o lista spesa**: testo breve e il pulsante `.btn-primary` che porta alla vista corrispondente solo se la vista permette di creare il contenuto.
- **Errore di import**: il messaggio spiega il motivo (es. "Il file non è un backup di routine-app: manca la versione.") e lascia lo stato invariato. Nessun "ops", nessuna scusa.
- **Errori di localStorage** (quota, modalità privata): nessun alert, come da `INTEGRATION.md` §2.

---

## 10. Tema

- **Tema chiaro**: è il tema attuale e l'unico implementato. Tutte le superfici sono derivate dai token di `:root`.
- **Tema scuro**: non è implementato e non è richiesto. Se in futuro serve, va aggiunto con un blocco `@media (prefers-color-scheme: dark)` o una classe sul `<html>` che ridefinisce solo i token di `:root`, senza toccare le viste. Il contrasto dei colori privato/lavoro va rimisurato in quel tema.

---

## 11. Cosa non fa l'app

Per tenere il design onesto rispetto al brief:
- nessuna gamification (punti, streak, badge di traguardo);
- nessuna grafica decorativa, illustrazioni o icone da libreria: l'unica icona è il ⚙ e le icone della barra tab sono caratteri Unicode;
- nessun gradiente, nessuna ombra, nessun raggio diverso da quelli dichiarati;
- nessuna dipendenza esterna (font, CDN, script).

---

## 12. Note da risolvere in `app.css`

Due dichiarazioni in conflitto, già segnalate in `INTEGRATION.md` §5:
- `.btn` è definito due volte. La seconda (sezione "Impostazioni / backup") lo rende a tutta larghezza con bordo `currentColor` e sfondo trasparente. Chi usa `.btn` fuori dalle Impostazioni se lo ritrova a larghezza piena. Va unificata in una sola regola.
- `.topbar` è definito due volte, la seconda aggiunge `position: relative` necessario per l'icona ⚙. Va spostato nella prima definizione.

Queste correzioni sono di pulizia CSS e non cambiano la direzione descritta qui.
