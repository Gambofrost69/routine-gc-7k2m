/* Vista Menù: piano per giorno modificabile. Dati di default in MenuData; stato in Store 'menu'. */
(function () {
  var el = App.el, M = window.MenuData;
  var ORDER = [1, 2, 3, 4, 5, 6, 0];
  var sel = new Date().getDay();
  var editing = null; // { kind:'cena'|'spuntino'|'base', idx, draft, error }
  var rootEl = null;

  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : 0; }
  function r(n) { return Math.round(n); }
  function slug(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ingrediente'; }
  function work() { return M.clone(M.get()); }
  function save(m) { Store.set('menu', m); render(); }
  function btn(text, cls, fn, label) {
    var b = el('button', { type: 'button', class: 'btn ' + (cls || ''), text: text });
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', fn);
    return b;
  }
  function macroLine(m) {
    return '≈ ' + r(m.kcal) + ' kcal · P ' + r(m.p) + ' g · C ' + r(m.c) + ' g · G ' + r(m.f) + ' g';
  }
  function qty(g, k) { return (Math.round(g.qta * k * 10) / 10) + (g.unit === 'pz' ? ' pz' : ' ' + g.unit); }

  /* ---------- card di sola lettura ---------- */
  function mealCard(title, meal, mult, actions, extra) {
    var ul = el('ul', { class: 'ing-list' }, meal.ingredienti.map(function (g) {
      return el('li', {}, [el('span', { text: g.nome }), el('span', { class: 'muted', text: qty(g, mult) })]);
    }));
    var kids = [
      el('div', { class: 'meal-head' }, [el('h3', { text: title }), el('span', { class: 'badge badge-private', text: 'Privato' })]),
      el('p', { class: 'meal-name', text: meal.nome }),
      ul,
      el('p', { class: 'muted', text: macroLine(M.scale(M.sum(meal.ingredienti), mult)) })
    ];
    if (extra) kids.push(el('p', { class: 'muted', text: extra }));
    if (actions && actions.length) kids.push(el('div', { class: 'row-actions' }, actions));
    return el('section', { class: 'card item-private' }, kids);
  }
  function emptyCard(title, text, actions) {
    return el('section', { class: 'card item-private' }, [
      el('div', { class: 'meal-head' }, [el('h3', { text: title }), el('span', { class: 'badge badge-private', text: 'Privato' })]),
      el('p', { class: 'muted', text: text }),
      el('div', { class: 'row-actions' }, actions || [])
    ]);
  }

  function summaryCard(m) {
    var plan = M.dayPlan(m, sel), T = M.TARGET;
    var rows = [['Calorie', 'kcal', 'kcal'], ['Proteine', 'p', 'g'], ['Carboidrati', 'c', 'g'], ['Grassi', 'f', 'g']].map(function (x) {
      var v = plan.total[x[1]], t = T[x[1]], pct = Math.min(100, Math.round(v / t * 100));
      var bar = el('div', { class: 'progress', role: 'progressbar', 'aria-label': x[0], 'aria-valuemin': '0', 'aria-valuemax': String(t), 'aria-valuenow': String(r(v)) }, [el('span', { style: 'width:' + pct + '%' })]);
      return el('div', { class: 'macro-row' }, [
        el('div', { class: 'macro-top' }, [el('span', { text: x[0] }), el('span', { class: 'muted', text: r(v) + ' / ' + t + ' ' + x[2] })]), bar]);
    });
    var parts = el('ul', { class: 'ing-list' }, plan.parts.map(function (p) {
      return el('li', {}, [el('span', {}, [el('strong', { text: p.slot + ': ' }), p.nome]), el('span', { class: 'muted', text: r(p.macros.kcal) + ' kcal' })]);
    }));
    return el('section', { class: 'card' }, [el('h2', { text: M.DAYS[sel] + ': riepilogo' }), el('div', {}, rows), parts]);
  }

  function breakfastCard(m) {
    var col = m.colazione;
    var radios = el('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Scelta colazione' }, col.opzioni.map(function (o) {
      var b = el('button', { type: 'button', class: 'daybtn seg-btn', role: 'radio', 'aria-checked': String(o.id === col.scelta), 'aria-pressed': String(o.id === col.scelta), text: o.nome });
      b.addEventListener('click', function () { var w = work(); w.colazione.scelta = o.id; save(w); });
      return b;
    }));
    var meal = { nome: 'Pane, crema di arachidi, marmellata + ' + (col.opzioni.filter(function (o) { return o.id === col.scelta; })[0] || col.opzioni[0]).nome, ingredienti: M.breakfastIngredients(m) };
    var card = mealCard('Colazione', meal, 1, [btn('Modifica base', '', function () {
      editing = { kind: 'base', idx: 0, draft: { nome: 'Colazione', ingredienti: M.clone(m.colazione.base) } }; render();
    })]);
    card.insertBefore(radios, card.children[2]);
    return card;
  }

  function dinnerCard(m) {
    var meal = m.cene[String(sel)];
    var next = M.DAYS[(sel + 1) % 7];
    if (!meal) {
      return emptyCard('Cena', 'Nessuna cena impostata per ' + M.DAYS[sel] + '.', [btn('Aggiungi cena', 'btn-primary', function () {
        editing = { kind: 'cena', idx: sel, draft: { id: 'm-' + Date.now(), nome: '', ingredienti: [blank()], nota: '' } }; render();
      })]);
    }
    return mealCard('Cena (calda)', meal, 1, [
      btn('Modifica', '', function () { editing = { kind: 'cena', idx: sel, draft: M.clone(meal) }; render(); }),
      btn('Elimina', '', function () {
        if (!window.confirm('Eliminare la cena di ' + M.DAYS[sel] + '?')) return;
        var w = work(); delete w.cene[String(sel)]; save(w);
      })
    ], 'Si cucina al momento e si mangia subito: niente avanzi da riscaldare.');
  }
  function lunchCard(m) {
    var meal = m.pranzi[String(sel)];
    var prevDay = M.DAYS[(sel + 6) % 7];
    if (!meal) {
      return emptyCard('Pranzo (freddo)', 'Nessun pranzo impostato per ' + M.DAYS[sel] + '.', [btn('Aggiungi pranzo', 'btn-primary', function () {
        editing = { kind: 'pranzo', idx: sel, draft: { id: 'm-' + Date.now(), nome: '', ingredienti: [blank()], nota: 'Freddo' } }; render();
      })]);
    }
    return mealCard('Pranzo (freddo)', meal, 1, [
      btn('Modifica', '', function () { editing = { kind: 'pranzo', idx: sel, draft: M.clone(meal) }; render(); }),
      btn('Elimina', '', function () {
        if (!window.confirm('Eliminare il pranzo di ' + M.DAYS[sel] + '?')) return;
        var w = work(); delete w.pranzi[String(sel)]; save(w);
      })
    ], 'Si prepara la sera di ' + prevDay + ', si tiene in frigo e si mangia freddo.');
  }
  // Cosa preparare stasera (del giorno selezionato) per il pranzo di domani.
  function prepCard(m) {
    var tomorrow = (sel + 1) % 7;
    var meal = m.pranzi[String(tomorrow)];
    if (!meal) return emptyCard('Da preparare stasera per domani', 'Nessun pranzo impostato per ' + M.DAYS[tomorrow] + '.');
    return mealCard('Da preparare stasera per domani', meal, 1, null,
      'Pranzo di ' + M.DAYS[tomorrow] + ': preparalo dopo cena, mettilo in un contenitore e tienilo in frigo. Si mangia freddo.');
  }

  function snacksCard(m) {
    var kids = [el('h2', { text: 'Spuntini (ogni giorno)' })];
    m.spuntini.forEach(function (s, i) {
      var c = mealCard(s.nome, s, 1, [
        btn('Modifica', '', function () { editing = { kind: 'spuntino', idx: i, draft: M.clone(s) }; render(); }),
        btn('Elimina', '', function () {
          if (!window.confirm('Eliminare «' + s.nome + '»?')) return;
          var w = work(); w.spuntini.splice(i, 1); save(w);
        })
      ]);
      c.classList.add('sub');
      kids.push(c);
    });
    kids.push(btn('Aggiungi spuntino', '', function () {
      editing = { kind: 'spuntino', idx: -1, draft: { id: 'm-' + Date.now(), nome: '', ingredienti: [blank()], nota: '' } }; render();
    }));
    return el('section', { class: 'card' }, kids);
  }

  function ideasCard() {
    var kids = [el('h2', { text: 'Idee da provare' }),
      el('p', { class: 'muted', text: 'Legumi e varianti: scegli il giorno e usale come cena (calda) o come pranzo (da mangiare freddo). Poi modificale a tuo gusto.' })];
    M.idee().forEach(function (idea) {
      var ul = el('span', { class: 'muted', text: idea.ingredienti.map(function (g) { return g.nome + ' ' + qty(g, 1); }).join(', ') });
      kids.push(el('div', { class: 'idea' }, [
        el('strong', { text: idea.nome }), ul,
        btn('Usa come cena di ' + M.DAYS[sel], '', function () {
          var w = work();
          if (w.cene[String(sel)] && !window.confirm('Sostituire la cena di ' + M.DAYS[sel] + ' con «' + idea.nome + '»?')) return;
          w.cene[String(sel)] = M.clone(idea); save(w);
        }),
        btn('Usa come pranzo freddo di ' + M.DAYS[sel], '', function () {
          var w = work();
          if (w.pranzi[String(sel)] && !window.confirm('Sostituire il pranzo di ' + M.DAYS[sel] + ' con «' + idea.nome + '»?')) return;
          var c = M.clone(idea); c.nota = 'Freddo'; w.pranzi[String(sel)] = c; save(w);
        })
      ]));
    });
    return el('section', { class: 'card' }, kids);
  }

  /* ---------- form di modifica ---------- */
  function blank() { return { id: '', nome: '', qta: 100, unit: 'g', kcal: 0, p: 0, c: 0, f: 0, cat: 'Dispensa' }; }

  function field(label, input) { var l = el('label', { class: 'fld' }, [el('span', { text: label })]); l.appendChild(input); return l; }
  function input(val, type, label) {
    var i = el('input', { type: type || 'text', class: 'in', value: String(val == null ? '' : val), 'aria-label': label });
    if (type === 'number') { i.setAttribute('inputmode', 'decimal'); i.setAttribute('step', 'any'); i.setAttribute('min', '0'); }
    return i;
  }
  function select(opts, cur, label) {
    var s = el('select', { class: 'in', 'aria-label': label }, opts.map(function (o) {
      var op = el('option', { value: o, text: o }); if (o === cur) op.setAttribute('selected', ''); return op;
    }));
    s.value = cur;
    return s;
  }

  function form() {
    var ed = editing, d = ed.draft, refs = [];
    var isBase = ed.kind === 'base';
    var nameIn = input(d.nome, 'text', 'Nome del pasto');
    nameIn.setAttribute('maxlength', '80');

    function harvest() {
      return refs.map(function (x) {
        return { id: x.orig.id, nome: x.nome.value.trim(), qta: num(x.qta.value), unit: x.unit.value,
          kcal: num(x.kcal.value), p: num(x.p.value), c: num(x.c.value), f: num(x.f.value), cat: x.cat.value };
      });
    }
    var list = el('div', { class: 'ing-edit' }, d.ingredienti.map(function (g, i) {
      var x = { orig: g, nome: input(g.nome, 'text', 'Ingrediente ' + (i + 1)), qta: input(g.qta, 'number', 'Quantità'),
        unit: select(['g', 'ml', 'pz'], g.unit, 'Unità'), kcal: input(g.kcal, 'number', 'kcal'), p: input(g.p, 'number', 'Proteine'),
        c: input(g.c, 'number', 'Carboidrati'), f: input(g.f, 'number', 'Grassi'), cat: select(M.CATS, g.cat || 'Dispensa', 'Reparto spesa') };
      refs.push(x);
      var rm = btn('✕', 'btn-icon', function () { d.ingredienti = harvest(); d.ingredienti.splice(i, 1); render(); }, 'Rimuovi ingrediente ' + (i + 1));
      var det = el('details', { class: 'ing-det' }, [
        el('summary', { text: 'Valori nutrizionali e reparto' }),
        el('p', { class: 'muted', text: 'Valori per 100 g (o 100 ml); per i pezzi, per 1 pz.' }),
        el('div', { class: 'grid4' }, [field('kcal', x.kcal), field('Prot. g', x.p), field('Carb. g', x.c), field('Grassi g', x.f)]),
        field('Reparto spesa', x.cat)
      ]);
      return el('div', { class: 'ing-row' }, [el('div', { class: 'ing-main' }, [x.nome, x.qta, x.unit, rm]), det]);
    }));

    var err = el('p', { class: 'err', role: 'alert', text: ed.error || '' });
    var live = el('p', { class: 'muted', 'aria-live': 'polite' });
    function updateLive() { live.textContent = 'Totale porzione: ' + macroLine(M.sum(harvest().filter(function (g) { return g.nome; }))); }
    list.addEventListener('input', updateLive);
    updateLive();

    var actions = el('div', { class: 'row-actions' }, [
      btn('Aggiungi ingrediente', '', function () { d.nome = nameIn.value; d.ingredienti = harvest(); d.ingredienti.push(blank()); render(); }),
      btn('Salva', 'btn-primary', function () {
        var ings = harvest().filter(function (g) { return g.nome || g.qta; });
        var nome = isBase ? 'Colazione' : nameIn.value.trim();
        if (!nome) { ed.error = 'Dai un nome al pasto.'; d.nome = nameIn.value; d.ingredienti = harvest(); render(); return; }
        if (!ings.length || ings.some(function (g) { return !g.nome || !(g.qta > 0); })) {
          ed.error = 'Ogni ingrediente ha bisogno di un nome e di una quantità maggiore di zero.'; d.nome = nameIn.value; d.ingredienti = harvest(); render(); return;
        }
        ings.forEach(function (g) { g.id = slug(g.nome); });
        var w = work();
        if (isBase) { w.colazione.base = ings; }
        else {
          var out = { id: d.id || ('m-' + Date.now()), nome: nome, ingredienti: ings, nota: d.nota || '' };
          if (ed.kind === 'cena') w.cene[String(ed.idx)] = out;
          else if (ed.kind === 'pranzo') w.pranzi[String(ed.idx)] = out;
          else if (ed.idx < 0) w.spuntini.push(out); else w.spuntini[ed.idx] = out;
        }
        editing = null; save(w);
      }),
      btn('Annulla', '', function () { editing = null; render(); })
    ]);

    var title = isBase ? 'Modifica base della colazione' : (ed.kind === 'cena' ? 'Cena di ' + M.DAYS[ed.idx] : ed.kind === 'pranzo' ? 'Pranzo freddo di ' + M.DAYS[ed.idx] : (ed.idx < 0 ? 'Nuovo spuntino' : 'Modifica spuntino'));
    var kids = [el('h2', { text: title })];
    if (!isBase) kids.push(field('Nome', nameIn));
    if (isBase) kids.push(el('p', { class: 'muted', text: 'Uova, latte o kefir si scelgono nella card Colazione.' }));
    kids.push(list, live, err, actions);
    return el('section', { class: 'card item-private' }, kids);
  }

  /* ---------- render ---------- */
  function render() {
    if (!rootEl) return;
    var root = rootEl;
    root.textContent = '';
    if (editing) { root.appendChild(form()); return; }
    var m = M.get();
    var picker = el('div', { class: 'daypicker', role: 'group', 'aria-label': 'Giorno del menù' }, ORDER.map(function (dow) {
      var b = el('button', { type: 'button', class: 'daybtn', 'aria-pressed': String(dow === sel), text: M.DAYS[dow].slice(0, 3) });
      b.addEventListener('click', function () { sel = dow; render(); });
      return b;
    }));
    root.appendChild(picker);
    root.appendChild(summaryCard(m));
    root.appendChild(breakfastCard(m));
    root.appendChild(lunchCard(m));
    root.appendChild(dinnerCard(m));
    root.appendChild(prepCard(m));
    root.appendChild(snacksCard(m));
    root.appendChild(ideasCard());
    root.appendChild(el('section', { class: 'card' }, [
      el('p', { class: 'muted', text: 'Obiettivo giornaliero: ' + M.TARGET.kcal + ' kcal · P ' + M.TARGET.p + ' · C ' + M.TARGET.c + ' · G ' + M.TARGET.f + '. I valori sono stime da tabelle comuni.' }),
      btn('Ripristina menù predefinito', 'btn-block', function () {
        if (!window.confirm('Ripristinare il menù predefinito? Le tue modifiche al menù andranno perse.')) return;
        Store.set('menu', null); render();
      })
    ]));
  }

  App.registerView('menu', function (root) { rootEl = root; editing = null; render(); });
})();
