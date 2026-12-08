/* Lista della spesa generata dal menù. Espone window.Shopping.
 * Usa MenuData.weeklyIngredients: colazione e spuntini x7, ogni cena x1
 * e ogni pranzo freddo x1 (7 + 7 a settimana). */
(function () {
  function keyOf(a) { return a.id + '|' + a.unit; }

  // Arrotonda per eccesso: pezzi interi, g/ml a multipli di 10.
  function roundQty(q, unit) {
    if (unit === 'pz') return Math.ceil(q - 1e-9);
    return Math.ceil(q / 10 - 1e-9) * 10;
  }
  function format(q, unit) {
    if (unit === 'pz') return q + (q === 1 ? ' pezzo' : ' pezzi');
    if (q >= 1000) return (Math.round(q / 10) / 100).toString().replace('.', ',') + (unit === 'ml' ? ' l' : ' kg');
    return q + ' ' + unit;
  }

  // → [{ cat, items: [{ key, id, nome, unit, qta, label }] }] nell'ordine di MenuData.CATS
  function build(menu) {
    var list = MenuData.weeklyIngredients(menu || MenuData.get()).map(function (a) {
      var q = roundQty(a.qta, a.unit);
      return { key: keyOf(a), id: a.id, nome: a.nome, unit: a.unit, cat: a.cat, qta: q, label: format(q, a.unit) };
    });
    var cats = MenuData.CATS.slice();
    list.forEach(function (a) { if (cats.indexOf(a.cat) < 0) cats.push(a.cat); });
    return cats.map(function (c) {
      var items = list.filter(function (a) { return a.cat === c; })
        .sort(function (a, b) { return a.nome.localeCompare(b.nome, 'it'); });
      return { cat: c, items: items };
    }).filter(function (g) { return g.items.length; });
  }

  function checked() { return Store.get('shopping.checked') || {}; }

  // Toglie dalle spunte gli articoli non più presenti nel menù. Ritorna le spunte valide.
  function prune(groups) {
    var valid = {};
    groups.forEach(function (g) { g.items.forEach(function (a) { valid[a.key] = true; }); });
    var cur = checked(), next = {}, changed = false;
    Object.keys(cur).forEach(function (k) {
      if (valid[k] && cur[k]) next[k] = true; else changed = true;
    });
    if (changed) Store.set('shopping.checked', next);
    return next;
  }
  function toggle(key, on) {
    var next = {};
    var cur = checked();
    Object.keys(cur).forEach(function (k) { next[k] = cur[k]; });
    if (on) next[key] = true; else delete next[key];
    Store.set('shopping.checked', next);
  }
  function reset() { Store.set('shopping.checked', {}); }

  window.Shopping = { build: build, prune: prune, toggle: toggle, reset: reset, format: format, keyOf: keyOf };
})();
