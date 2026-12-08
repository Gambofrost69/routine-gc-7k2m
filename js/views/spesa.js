(function () {
  // Vista Spesa: lista settimanale generata dal menù (Shopping.build), ricalcolata a ogni apertura,
  // quindi segue sempre le modifiche al menù. Le spunte stanno in shopping.checked (chiave id|unità).
  App.registerView('spesa', function (root) {
    var groups = Shopping.build(MenuData.get());
    var done = Shopping.prune(groups);
    var total = groups.reduce(function (n, g) { return n + g.items.length; }, 0);

    var count = App.el('p', { class: 'muted' });
    var bar = App.el('span');
    var progress = App.el('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Articoli presi', 'aria-valuemin': '0', 'aria-valuemax': '100' }, [bar]);
    var boxes = [];

    function refresh() {
      var n = boxes.filter(function (b) { return b.input.checked; }).length;
      var pct = total ? Math.round(n / total * 100) : 0;
      count.textContent = n + ' di ' + total + ' articoli presi';
      bar.style.width = pct + '%';
      progress.setAttribute('aria-valuenow', String(pct));
      boxes.forEach(function (b) { b.row.style.opacity = b.input.checked ? '0.55' : ''; });
    }

    var resetBtn = App.el('button', { class: 'btn', type: 'button', text: 'Azzera spunte' });
    resetBtn.addEventListener('click', function () {
      Shopping.reset();
      boxes.forEach(function (b) { b.input.checked = false; });
      refresh();
    });

    root.appendChild(App.el('section', { class: 'card' }, [
      App.el('h2', { text: 'Spesa della settimana' }),
      App.el('p', { class: 'muted', text: 'Generata dal menù (colazione e spuntini x7, una cena calda e un pranzo freddo per ogni giorno). Quantità arrotondate per eccesso.' }),
      count, progress, resetBtn
    ]));

    if (!total) {
      root.appendChild(App.el('section', { class: 'card' }, [App.el('p', { class: 'muted', text: 'Il menù è vuoto: aggiungi dei pasti nella vista Menù.' })]));
    }

    groups.forEach(function (g) {
      var ul = App.el('ul', { class: 'checklist' });
      g.items.forEach(function (a) {
        var input = App.el('input', { type: 'checkbox' });
        input.checked = !!done[a.key];
        input.addEventListener('change', function () { Shopping.toggle(a.key, input.checked); refresh(); });
        var row = App.el('label', { class: 'check' }, [
          input,
          App.el('span', { class: 'time', text: a.label }),
          App.el('span', { class: 'label', text: a.nome })
        ]);
        boxes.push({ input: input, row: row });
        ul.appendChild(App.el('li', {}, [row]));
      });
      root.appendChild(App.el('section', { class: 'card' }, [App.el('h3', { text: g.cat }), ul]));
    });
    refresh();
  });
})();
