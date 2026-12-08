/* Dati del menù di default + funzioni di calcolo. Espone window.MenuData.
 * Valori nutrizionali: per 100 g / 100 ml (unit 'g'|'ml') oppure per pezzo (unit 'pz'),
 * riferiti al peso a crudo salvo dove indicato. Sono stime da tabelle comuni, non dati di laboratorio.
 * Esclusi per scelta: pesce, bresaola, tacchino, farro, yogurt, avena, riso, couscous, fagiolini, broccoli, ceci, lenticchie, patate normali. */
(function () {
  var TARGET = { kcal: 2300, p: 140, c: 260, f: 70 };
  var DAYS = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  var CATS = ['Carne e uova', 'Latticini', 'Frutta e verdura', 'Pane e cereali', 'Legumi', 'Dispensa'];

  // ing(id, nome, qta, unit, kcal, p, c, f, cat) — macro per 100 g/ml (o per pz)
  function ing(id, nome, qta, unit, kcal, p, c, f, cat) {
    return { id: id, nome: nome, qta: qta, unit: unit, kcal: kcal, p: p, c: c, f: f, cat: cat };
  }
  var I = {
    pollo: function (q) { return ing('pollo', 'Petto di pollo', q, 'g', 110, 23, 0, 1.5, 'Carne e uova'); },
    manzo: function (q) { return ing('manzo', 'Manzo magro', q, 'g', 135, 21, 0, 5, 'Carne e uova'); },
    lonza: function (q) { return ing('lonza', 'Lonza di maiale', q, 'g', 150, 22, 0, 6.5, 'Carne e uova'); },
    uova: function (q) { return ing('uova', 'Uova', q, 'pz', 72, 6.3, 0.4, 5, 'Carne e uova'); },
    grana: function (q) { return ing('grana', 'Grana', q, 'g', 392, 33, 0, 28, 'Latticini'); },
    ricotta: function (q) { return ing('ricotta', 'Ricotta', q, 'g', 146, 8.8, 3.5, 10.9, 'Latticini'); },
    mozzarella: function (q) { return ing('mozzarella', 'Mozzarella', q, 'g', 253, 18, 1, 20, 'Latticini'); },
    prosciutto: function (q) { return ing('prosciutto', 'Prosciutto cotto', q, 'g', 145, 19, 1, 7, 'Carne e uova'); },
    crudo: function (q) { return ing('crudo', 'Prosciutto crudo', q, 'g', 250, 26, 0, 16, 'Carne e uova'); },
    pomodori: function (q) { return ing('pomodori', 'Pomodori', q, 'g', 18, 0.9, 3.9, 0.2, 'Frutta e verdura'); },
    fagioliscatola: function (q) { return ing('fagioliscatola', 'Fagioli cannellini in scatola (scolati)', q, 'g', 100, 6.5, 17, 0.5, 'Legumi'); },
    latte: function (q) { return ing('latte', 'Latte', q, 'ml', 64, 3.3, 4.8, 3.6, 'Latticini'); },
    kefir: function (q) { return ing('kefir', 'Kefir', q, 'ml', 60, 3.4, 4.5, 3.3, 'Latticini'); },
    pane: function (q) { return ing('pane', 'Pane integrale', q, 'g', 250, 9, 45, 3, 'Pane e cereali'); },
    pasta: function (q) { return ing('pasta', 'Pasta', q, 'g', 353, 12.5, 74, 1.5, 'Pane e cereali'); },
    patatedolci: function (q) { return ing('patatedolci', 'Patate dolci', q, 'g', 86, 1.6, 20, 0.1, 'Frutta e verdura'); },
    zucchine: function (q) { return ing('zucchine', 'Zucchine', q, 'g', 17, 1.2, 3, 0.3, 'Frutta e verdura'); },
    piselli: function (q) { return ing('piselli', 'Piselli', q, 'g', 81, 5.4, 14, 0.4, 'Frutta e verdura'); },
    carote: function (q) { return ing('carote', 'Carote', q, 'g', 41, 0.9, 9.6, 0.2, 'Frutta e verdura'); },
    insalata: function (q) { return ing('insalata', 'Insalata', q, 'g', 15, 1.2, 2.5, 0.2, 'Frutta e verdura'); },
    passata: function (q) { return ing('passata', 'Passata di pomodoro', q, 'g', 24, 1.2, 4, 0.2, 'Dispensa'); },
    banana: function (q) { return ing('banana', 'Banana', q, 'g', 89, 1.1, 23, 0.3, 'Frutta e verdura'); },
    mandorle: function (q) { return ing('mandorle', 'Mandorle', q, 'g', 579, 21, 22, 50, 'Dispensa'); },
    shake: function (q) { return ing('shake', 'Shake proteico pronto da bere (bottiglietta 330 ml)', q, 'pz', 170, 30, 6, 3, 'Dispensa'); },
    mela: function (q) { return ing('mela', 'Mela', q, 'g', 52, 0.3, 14, 0.2, 'Frutta e verdura'); },
    fagioli: function (q) { return ing('fagioli', 'Fagioli cannellini cotti', q, 'g', 110, 7.5, 19, 0.5, 'Legumi'); },
    arachidi: function (q) { return ing('arachidi', 'Crema di arachidi', q, 'g', 600, 25, 15, 50, 'Dispensa'); },
    marmellata: function (q) { return ing('marmellata', 'Marmellata', q, 'g', 250, 0.4, 62, 0.1, 'Dispensa'); },
    olio: function (q) { return ing('olio', 'Olio extravergine', q, 'g', 900, 0, 0, 100, 'Dispensa'); }
  };

  function meal(id, nome, list, nota) {
    return { id: id, nome: nome, ingredienti: list, nota: nota || '' };
  }

  function defaults() {
    // CENE: piatti caldi cucinati al momento, 1 porzione, si mangiano subito (niente avanzi da riscaldare).
    var cenaA = function () { return meal('pollo-patatedolci', 'Pollo al forno con patate dolci e zucchine', [I.pollo(180), I.patatedolci(300), I.zucchine(200), I.olio(10)]); };
    var cenaB = function () { return meal('manzo-patatedolci', 'Manzo magro con patate dolci al forno e piselli', [I.manzo(170), I.patatedolci(300), I.piselli(150), I.olio(10)]); };
    var cenaC = function () { return meal('pasta-fagioli', 'Pasta e fagioli', [I.pasta(80), I.fagioli(150), I.grana(20), I.olio(10)], 'Idea legumi'); };
    var cenaE = function () { return meal('frittata-piselli', 'Frittata di uova con piselli e pane', [I.uova(3), I.piselli(150), I.pane(80), I.olio(5)]); };
    var cenaF = function () { return meal('pasta-ricotta', 'Pasta al pomodoro con ricotta', [I.pasta(90), I.ricotta(150), I.passata(150), I.olio(10)]); };
    // PRANZI: piatti FREDDI, preparati la sera prima e conservati in frigo. Si mangiano freddi, senza riscaldare.
    // Chiave = giorno in cui si mangia (0=dom … 6=sab); si prepara la sera del giorno prima.
    // Solo assemblaggio: pane, affettati già pronti, formaggi, fagioli in scatola, verdura cruda. Niente da cucinare.
    var pranzoLun = function () { return meal('p-panino-prosciutto-mozzarella-lun', 'Panino integrale con prosciutto cotto, mozzarella e insalata', [I.pane(140), I.prosciutto(100), I.mozzarella(70), I.insalata(60), I.olio(5)], 'Assemblaggio'); };
    var pranzoMar = function () { return meal('p-panino-crudo-grana', 'Panino integrale con prosciutto crudo, scaglie di grana e insalata', [I.pane(140), I.crudo(80), I.grana(30), I.insalata(60), I.olio(5)], 'Assemblaggio'); };
    var pranzoMer = function () { return meal('p-insalata-fagioli-mozzarella', 'Insalata di fagioli, pomodori e mozzarella con pane', [I.fagioliscatola(200), I.pomodori(120), I.mozzarella(100), I.pane(100), I.olio(10)], 'Assemblaggio'); };
    var pranzoGio = function () { return meal('p-panino-prosciutto-mozzarella', 'Panino integrale con prosciutto cotto, mozzarella e pomodori', [I.pane(140), I.prosciutto(80), I.mozzarella(80), I.pomodori(100), I.olio(5)], 'Assemblaggio'); };
    var pranzoVen = function () { return meal('p-panino-crudo-mozzarella-ven', 'Panino integrale con prosciutto crudo, mozzarella e pomodori', [I.pane(140), I.crudo(80), I.mozzarella(80), I.pomodori(100), I.olio(5)], 'Assemblaggio'); };
    var pranzoSab = function () { return meal('p-insalata-fagioli-cotto-sab', 'Insalata di fagioli, pomodori e carote con prosciutto cotto e pane', [I.fagioliscatola(200), I.pomodori(100), I.carote(80), I.prosciutto(100), I.pane(100), I.olio(10)], 'Assemblaggio'); };
    var pranzoDom = function () { return meal('p-panino-prosciutto-grana', 'Panino integrale con prosciutto cotto, grana, insalata e carote', [I.pane(140), I.prosciutto(100), I.grana(30), I.insalata(60), I.carote(80), I.olio(5)], 'Assemblaggio'); };
    return {
      version: 8,
      colazione: {
        nome: 'Colazione',
        base: [I.pane(100), I.arachidi(20), I.marmellata(15)],
        opzioni: [
          { id: 'uova', nome: '2 uova', ingredienti: [I.uova(2)] },
          { id: 'latte', nome: 'Latte (250 ml)', ingredienti: [I.latte(250)] },
          { id: 'kefir', nome: 'Kefir (250 ml)', ingredienti: [I.kefir(250)] }
        ],
        scelta: 'uova'
      },
      spuntini: [
        meal('spuntino-1', 'Metà mattina: 1 banana e 25 g di mandorle', [I.banana(120), I.mandorle(25)], 'Niente da preparare, si porta nel borsone'),
        meal('spuntino-2', 'Pomeriggio: shake proteico pronto e 1 mela', [I.shake(1), I.mela(150)], 'Niente da preparare, si porta nel borsone')
      ],
      // cena per giorno (0=dom … 6=sab): calda, cucinata al momento, 1 porzione.
      cene: { '0': cenaB(), '1': cenaA(), '2': cenaB(), '3': cenaC(), '4': cenaA(), '5': cenaF(), '6': cenaE() },
      // pranzo per giorno in cui si mangia: freddo, preparato la sera prima.
      pranzi: { '1': pranzoLun(), '2': pranzoMar(), '3': pranzoMer(), '4': pranzoGio(), '5': pranzoVen(), '6': pranzoSab(), '0': pranzoDom() }
    };
  }

  // Idee non assegnate: l'utente le sposta su un giorno dalla vista.
  function idee() {
    return [
      meal('pasta-fagioli-pollo', 'Pasta e fagioli con pollo e grana', [I.pasta(70), I.fagioli(150), I.pollo(80), I.grana(20)], 'Idea legumi'),
      meal('pollo-piselli-pane', 'Pollo con piselli e pane integrale', [I.pollo(150), I.piselli(150), I.pane(100), I.olio(5)]),
      meal('lonza-patatedolci', 'Lonza con patate dolci e carote al vapore', [I.lonza(130), I.patatedolci(250), I.carote(150), I.olio(5)]),
      meal('pasta-zucchine-uova', 'Pasta con zucchine e uova', [I.pasta(80), I.zucchine(200), I.uova(2), I.grana(15), I.olio(5)])
    ];
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function ingMacros(g) {
    var k = g.unit === 'pz' ? g.qta : g.qta / 100;
    return { kcal: g.kcal * k, p: g.p * k, c: g.c * k, f: g.f * k };
  }
  function sum(list) {
    var t = { kcal: 0, p: 0, c: 0, f: 0 };
    list.forEach(function (g) { var m = ingMacros(g); t.kcal += m.kcal; t.p += m.p; t.c += m.c; t.f += m.f; });
    return t;
  }
  function scale(m, k) { return { kcal: m.kcal * k, p: m.p * k, c: m.c * k, f: m.f * k }; }
  function add(a, b) { return { kcal: a.kcal + b.kcal, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f }; }

  function get() {
    var m = (window.Store && Store.get('menu')) || null;
    // version 2: pranzi freddi separati dalle cene. Un menù salvato con la vecchia logica (pranzo = cena riscaldata) viene sostituito dal predefinito.
    return m && m.version === 8 && m.cene && m.pranzi && m.colazione && m.spuntini ? m : defaults();
  }
  function breakfastIngredients(menu) {
    var col = menu.colazione;
    var opt = col.opzioni.filter(function (o) { return o.id === col.scelta; })[0] || col.opzioni[0];
    return col.base.concat(opt ? opt.ingredienti : []);
  }
  // Piano di un giorno: colazione, spuntini, pranzo freddo (preparato ieri sera) e cena calda (1 porzione).
  function dayPlan(menu, dow) {
    var prev = menu.pranzi[String(dow)];
    var cena = menu.cene[String(dow)];
    var colI = breakfastIngredients(menu);
    var parts = [
      { slot: 'Colazione', nome: 'Colazione', macros: sum(colI) },
      { slot: 'Spuntini', nome: menu.spuntini.map(function (s) { return s.nome; }).join(' · '), macros: sum([].concat.apply([], menu.spuntini.map(function (s) { return s.ingredienti; }))) },
      { slot: 'Pranzo', nome: prev ? prev.nome + ' (freddo)' : '—', macros: prev ? sum(prev.ingredienti) : sum([]) },
      { slot: 'Cena', nome: cena ? cena.nome : '—', macros: cena ? sum(cena.ingredienti) : sum([]) }
    ];
    var total = parts.reduce(function (a, p) { return add(a, p.macros); }, sum([]));
    return { parts: parts, total: total };
  }
  // Ingredienti della settimana, aggregati per id+unità (base per la lista della spesa).
  // Ogni cena e ogni pranzo x1 (7 cene + 7 pranzi a settimana); colazione e spuntini x7.
  function weeklyIngredients(menu) {
    var map = {};
    function put(g, k) {
      var key = g.id + '|' + g.unit;
      if (!map[key]) map[key] = { id: g.id, nome: g.nome, unit: g.unit, cat: g.cat || 'Dispensa', qta: 0 };
      map[key].qta += g.qta * k;
    }
    breakfastIngredients(menu).forEach(function (g) { put(g, 7); });
    menu.spuntini.forEach(function (s) { s.ingredienti.forEach(function (g) { put(g, 7); }); });
    Object.keys(menu.cene).forEach(function (d) { menu.cene[d].ingredienti.forEach(function (g) { put(g, 1); }); });
    Object.keys(menu.pranzi).forEach(function (d) { menu.pranzi[d].ingredienti.forEach(function (g) { put(g, 1); }); });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  window.MenuData = {
    TARGET: TARGET, DAYS: DAYS, CATS: CATS,
    defaults: defaults, idee: idee, get: get, clone: clone,
    ingMacros: ingMacros, sum: sum, scale: scale, add: add,
    breakfastIngredients: breakfastIngredients, dayPlan: dayPlan, weeklyIngredients: weeklyIngredients
  };
})();
