/* Dati routine. Script classico: espone window.RoutineData.
   Schema voce: { id, giorno, ora, testo, tipo, fine?, nota?, stima?, settimane? }
   - giorno: array di numeri 0=dom … 6=sab (come Date.getDay())
   - ora: 'HH:MM' oppure '' se senza orario
   - tipo: 'privato' | 'lavoro'
   - fine (opz.): 'HH:MM' di fine per le attività con durata
   - nota (opz.): dettaglio secondario mostrato sotto il testo
   - stima (opz.): true se l'orario è una scansione indicativa, non un orario del brief
   - le voci periodiche (parrucchiere, macchina…) stanno in `ricorrenze`, non in `items`
   Ogni giorno è autosufficiente: nessuna voce rimanda ad altri giorni. */
(function(){
  var TUTTI = [0,1,2,3,4,5,6];
  /* Turni a Marzamemi: lun/mer/ven inizio 9:30 (partenza da Ragusa 8:30, giorni "tardi");
     mar/gio/sab inizio 6:00 (partenza da Ragusa 5:00, giorni "presto"). */
  var TARDI = [1,3,5], PRESTO = [2,4], SERA_CALI = [2,4], SERA_PRESTO = [1,3], FERIALI = [1,2,3,4,5];
  var items = [];

  /* r: [suffisso, ora, testo, tipo ('p'|'l'), extra] */
  function add(prefisso, giorno, righe){
    righe.forEach(function(r){
      var v = { id: prefisso + '-' + r[0], giorno: giorno, ora: r[1], testo: r[2],
                tipo: r[3] === 'l' ? 'lavoro' : 'privato' };
      var x = r[4] || {};
      for(var k in x) v[k] = x[k];
      items.push(v);
    });
  }
  var S = { stima: true };
  var COLAZ = 'Colazione';
  var COLAZ_NOTA = 'Pane integrale 100 g, crema di arachidi 20 g, marmellata 15 g, 2 uova (o latte/kefir)';
  var INDIC = 'Indicatori: sonno (ore e qualità 1-5), stanchezza 1-5, dolori 1-5, battito a riposo';
  var INDIC_NOTA = 'Registrali nella tab Indicatori';
  var CENA = 'Cena: piatto caldo, cucinato al momento';
  var CENA_NOTA = 'Una porzione, si mangia subito. Niente avanzi da riscaldare';
  var PREP = 'Preparare il pranzo freddo di domani';
  var PREP_NOTA = 'Dopo cena: prepara, metti in contenitore e in frigo. Domattina va nella ghiacciaia. Si mangia freddo';
  var GHIAC = 'Mettere la ghiacciaia nel borsone';
  var GHIAC_NOTA = 'Dentro: pranzo freddo preparato ieri sera, banana, mandorle, shake proteico e mela';
  var PRANZO = 'Pranzo: piatto freddo';
  var PRANZO_NOTA = 'Preparato ieri sera, dal frigo. Non si riscalda';

  /* ===== MAR / GIO — mattina presto (sveglia 4:15, partenza 5:00, inizio 6:00) ===== */
  add('lmv', PRESTO, [
    ['sveglia',   '04:15', 'Sveglia', 'p'],
    ['indic',     '04:20', INDIC, 'p', {nota:INDIC_NOTA, stima:true}],
    ['denti',     '04:25', 'Lavare i denti', 'p', S],
    ['letto',     '04:30', 'Fare il letto', 'p', S],
    ['animali',   '04:35', 'Cibo e acqua agli animali', 'p', S],
    ['vestirsi',  '04:40', 'Vestirsi', 'p', S],
    ['colazione', '04:45', COLAZ, 'p', {nota:COLAZ_NOTA, stima:true}],
    ['prendi',    '04:50', GHIAC, 'p', {nota:GHIAC_NOTA, stima:true}],
    ['borsone',   '04:55', 'Borsone in macchina', 'p', S],
    ['partenza',  '05:00', 'Partenza da Ragusa per Marzamemi', 'l', {fine:'06:00'}],
    ['lavoro',    '06:00', 'Lavoro a Marzamemi', 'l', {fine:'13:30'}],
    ['spuntino',  '10:00', 'Spuntino: 1 banana e 25 g di mandorle', 'p', {nota:'Dalla ghiacciaia o dal borsone, niente da preparare'}]
  ]);

  /* ===== LUN / MER / VEN — mattina con calma (sveglia 7:00, corsa, partenza 8:30, inizio 9:30) ===== */
  add('mg', TARDI, [
    ['sveglia',   '07:00', 'Sveglia', 'p'],
    ['indic',     '07:05', INDIC, 'p', {nota:INDIC_NOTA, stima:true}],
    ['denti',     '07:10', 'Lavare i denti', 'p', S],
    ['letto',     '07:12', 'Fare il letto', 'p', S],
    ['animali',   '07:15', 'Cibo e acqua agli animali', 'p', S],
    ['banana',    '07:20', 'Banana pre-corsa', 'p', S],
    ['corsa',     '07:30', 'Corsa', 'p', {fine:'08:05', nota:'35 minuti. Alla fine segna minuti e km', vai:'allenamenti/corsa'}],
    ['doccia',    '08:05', 'Doccia', 'p', S],
    ['vestirsi',  '08:12', 'Vestirsi', 'p', S],
    ['colazione', '08:17', COLAZ, 'p', {nota:COLAZ_NOTA, stima:true}],
    ['prendi',    '08:25', GHIAC, 'p', {nota:GHIAC_NOTA, stima:true}],
    ['borsone',   '08:27', 'Borsone in macchina', 'p', S],
    ['partenza',  '08:30', 'Partenza da Ragusa per Marzamemi', 'l', {fine:'09:30'}],
    ['lavoro',    '09:30', 'Lavoro a Marzamemi', 'l', {fine:'13:30'}],
    ['spuntino',  '11:30', 'Spuntino: 1 banana e 25 g di mandorle', 'p', {nota:'Dalla ghiacciaia o dal borsone, niente da preparare'}]
  ]);

  /* ===== LUN–VEN — pomeriggio comune ===== */
  add('fer', FERIALI, [
    ['pranzo',   '13:30', PRANZO, 'p', {fine:'14:30', nota:PRANZO_NOTA}],
    ['mercati',  '14:30', 'Analisi mercati', 'l', {fine:'15:30'}],
    ['trading',  '15:30', 'Trading', 'l', {fine:'18:00'}],
    ['spuntino', '17:30', 'Spuntino: shake proteico pronto e 1 mela', 'p', {nota:'Dal borsone, niente da preparare'}],
    ['rientro',  '18:00', 'Rientro a casa', 'l', {nota:'Circa un’ora di tragitto', stima:true}],
    ['arrivo',   '19:00', 'Arrivo a casa', 'p']
  ]);

  /* ===== MER — lavatrice all'arrivo e stendere alle 21:00 ===== */
  add('mer', [3], [
    ['lav-avvia','19:00', 'Avviare la lavatrice', 'p'],
    ['lav-stendi','20:15','Stendere la lavatrice', 'p']
  ]);

  /* ===== MAR / GIO — sera con calisthenics (domani sveglia 7:00) ===== */
  add('lm', SERA_CALI, [
    ['animali',  '19:05', 'Cibo e acqua agli animali', 'p', S],
    ['ohana',    '19:10', 'Ohana: uscita di 10 minuti', 'p', S],
    ['lettiera', '19:20', 'Pulire la lettiera', 'p', S],
    ['spazzatura','19:25','Portare fuori la spazzatura', 'p', S],
    ['calisthenics','19:30','Calisthenics', 'p', {fine:'21:00', nota:'1 h 30: corda 5′, riscaldamento, blocchi, stretching', vai:'allenamenti'}],
    ['doccia',   '21:05', 'Doccia', 'p', S],
    ['cena',     '21:15', CENA, 'p', {nota:CENA_NOTA}],
    ['prep',     '21:30', PREP, 'p', {nota:PREP_NOTA, stima:true}],
    ['borsone',  '21:45', 'Preparare il borsone di domani', 'p', S],
    ['creme',    '21:55', 'Creme viso', 'p', S],
    ['denti',    '22:00', 'Lavare i denti', 'p', S],
    ['byte',     '22:05', 'Mettere il Byte', 'p', S],
    ['letto',    '22:30', 'A letto', 'p', {nota:'Sveglia domani alle 7:00'}]
  ]);

  /* ===== LUN / MER — sera presto (domani sveglia 4:15) ===== */
  add('mgs', SERA_PRESTO, [
    ['animali',  '19:05', 'Cibo e acqua agli animali', 'p', S],
    ['ohana',    '19:10', 'Ohana: uscita di 10 minuti', 'p', S],
    ['lettiera', '19:20', 'Pulire la lettiera', 'p', S],
    ['cena',     '19:30', CENA, 'p', {nota:CENA_NOTA}],
    ['prep',     '19:45', PREP, 'p', {nota:PREP_NOTA, stima:true}],
    ['spazzatura','20:00','Portare fuori la spazzatura', 'p', S],
    ['borsone',  '20:10', 'Preparare il borsone di domani', 'p', {nota:'Domani sveglia alle 4:15', stima:true}],
    ['creme',    '20:20', 'Creme viso', 'p', S],
    ['denti',    '20:30', 'Lavare i denti', 'p', S],
    ['byte',     '20:35', 'Mettere il Byte', 'p', S],
    ['letto',    '21:00', 'A letto', 'p', {nota:'Sveglia domani alle 4:15'}]
  ]);

  /* ===== VEN — sera ===== */
  add('ven', [5], [
    ['animali',  '19:05', 'Cibo e acqua agli animali', 'p', S],
    ['ohana',    '19:10', 'Ohana: uscita di 10 minuti', 'p', S],
    ['lettiera', '19:20', 'Pulire la lettiera', 'p', S],
    ['cena',     '19:30', CENA, 'p', {nota:CENA_NOTA}],
    ['prep',     '19:45', PREP, 'p', {nota:PREP_NOTA, stima:true}],
    ['spazzatura','20:00','Portare fuori la spazzatura', 'p', S],
    ['borsone',  '20:10', 'Preparare il borsone di domani', 'p', S],
    ['creme',    '20:20', 'Creme viso', 'p', S],
    ['denti',    '20:30', 'Lavare i denti', 'p', S],
    ['byte',     '20:35', 'Mettere il Byte', 'p', S],
    ['letto',    '21:00', 'A letto', 'p', {nota:'Sveglia sabato alle 4:15'}]
  ]);

  /* ===== SABATO ===== */
  add('sab', [6], [
    ['sveglia',  '04:15', 'Sveglia', 'p'],
    ['indic',    '04:20', INDIC, 'p', {nota:INDIC_NOTA, stima:true}],
    ['denti',    '04:25', 'Lavare i denti', 'p', S],
    ['letto',    '04:30', 'Fare il letto', 'p', S],
    ['animali',  '04:35', 'Cibo e acqua agli animali', 'p', S],
    ['vestirsi', '04:40', 'Vestirsi', 'p', S],
    ['colazione','04:45', COLAZ, 'p', {nota:COLAZ_NOTA, stima:true}],
    ['partenza', '05:00', 'Partenza da Ragusa per Marzamemi', 'l', {fine:'06:00'}],
    ['porto',    '06:00', 'Lavoro a Marzamemi', 'l', {fine:'10:00'}],
    ['analisi',  '10:00', 'Analisi settimanale delle posizioni e journaling', 'l', {fine:'14:00'}],
    ['pranzo',   '14:30', PRANZO, 'p', {nota:PRANZO_NOTA}],
    ['spesa',    '16:00', 'Spesa settimanale', 'p', {stima:true, nota:'Usa la lista nella tab Spesa'}],
    ['prepara',  '17:30', 'Preparare la lista della settimana successiva', 'p', {stima:true, nota:'Controlla il menù e la lista nelle tab Menù e Spesa'}],
    ['lav-avvia','18:30', 'Avviare la lavatrice', 'p', S],
    ['animali-sera','19:00','Cibo e acqua agli animali', 'p', S],
    ['ohana',    '19:10', 'Ohana: uscita di 10 minuti', 'p', S],
    ['lettiera', '19:20', 'Pulire la lettiera', 'p', S],
    ['cena',     '19:30', CENA, 'p', {nota:CENA_NOTA}],
    ['prep',     '19:45', PREP, 'p', {nota:PREP_NOTA, stima:true}],
    ['spazzatura','20:00','Portare fuori la spazzatura', 'p', S],
    ['lav-stendi','20:30','Stendere la lavatrice', 'p', {nota:'In serata', stima:true}],
    ['creme',    '20:40', 'Creme viso', 'p', S],
    ['denti-sera','20:50','Lavare i denti', 'p', S],
    ['byte',     '20:55', 'Mettere il Byte', 'p', S],
    ['letto-sera','22:00','A letto', 'p', {nota:'Circa le 22:00', stima:true}]
  ]);

  /* ===== DOMENICA (libera) ===== */
  add('dom', [0], [
    ['sveglia',  '',      'Sveglia libera', 'p'],
    ['indic',    '',      INDIC + ' + peso', 'p', {nota:'Il peso si registra solo la domenica. ' + INDIC_NOTA}],
    ['denti',    '',      'Lavare i denti', 'p'],
    ['letto',    '',      'Fare il letto', 'p'],
    ['animali',  '',      'Cibo e acqua agli animali', 'p'],
    ['calisthenics','08:30','Calisthenics', 'p', {fine:'10:00', nota:'1 h 30: corda 5′, riscaldamento, blocchi, stretching', vai:'allenamenti'}],
    ['doccia',   '10:00', 'Doccia', 'p', S],
    ['colazione','10:10', COLAZ, 'p', {nota:COLAZ_NOTA, stima:true}],
    ['pranzo',   '13:00', PRANZO, 'p', {nota:PRANZO_NOTA, stima:true}],
    ['spuntino', '16:30', 'Spuntino: shake proteico pronto e 1 mela', 'p', S],
    ['animali-sera','19:00','Cibo e acqua agli animali', 'p', S],
    ['ohana',    '19:10', 'Ohana: uscita di 10 minuti', 'p', S],
    ['lettiera', '19:20', 'Pulire la lettiera', 'p', S],
    ['cena',     '19:30', CENA, 'p', {nota:CENA_NOTA}],
    ['prep',     '19:45', PREP + ' (lunedì)', 'p', {nota:PREP_NOTA, stima:true}],
    ['spazzatura','19:55','Portare fuori la spazzatura', 'p', S],
    ['borsone',  '20:00', 'Preparare il borsone di lunedì', 'p', S],
    ['creme',    '21:40', 'Creme viso', 'p', S],
    ['denti-sera','21:50','Lavare i denti', 'p', S],
    ['byte',     '21:55', 'Mettere il Byte', 'p', S],
    ['letto-sera','22:30','A letto', 'p', {nota:'Sveglia lunedì alle 7:00'}]
  ]);

  /* Attività periodiche: giorno fisso, una ogni N settimane. Il calcolo di quando cadono è in rotation.js:
     compaiono da sole nel giorno giusto (Oggi, Settimana). Per aggiungerne una, basta una riga qui. */
  var ricorrenze = [
    { id:'parrucchiere', giorno:6, ora:'15:30', ogni:3, testo:'Parrucchiere', stima:true },
    { id:'macchina',     giorno:0, ora:'15:00', ogni:2, testo:'Pulizia della macchina', stima:true }
  ];

  window.RoutineData = {
    items: items,
    ricorrenze: ricorrenze,
    /* dow 0-6; date opzionale: è il giorno reale, serve a includere le attività periodiche in scadenza. */
    forDay: function(dow, date){
      var extra = (date && window.Rotation) ? Rotation.dueItems(date) : [];
      return items.filter(function(i){
        return i.giorno.indexOf(dow) !== -1;
      }).concat(extra).sort(function(a,b){
        if(a.ora && b.ora) return a.ora < b.ora ? -1 : a.ora > b.ora ? 1 : 0;
        return a.ora ? 1 : b.ora ? -1 : 0;
      });
    }
  };
})();
