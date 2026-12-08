/* Esporta/importa i dati dello store come JSON; vista 'impostazioni'. window.Backup. */
(function(){
  var APP = 'routine-app';
  function isObj(x){ return x && typeof x === 'object' && !Array.isArray(x); }

  // Ritorna un messaggio d'errore in italiano, o null se valido.
  function validate(d){
    if(!isObj(d)) return 'Il file non contiene dati validi.';
    if(d.version === undefined) return 'Il file non sembra un backup di Routine di Gabriele.';
    if(d.version !== 1) return 'Versione dati non supportata (attesa 1, trovata ' + d.version + ').';
    if(d.ricorrenze != null){
      if(!isObj(d.ricorrenze)) return 'Struttura "ricorrenze" non valida.';
      for(var k in d.ricorrenze){ if(!/^\d{4}-\d{2}-\d{2}$/.test(d.ricorrenze[k])) return 'Data di una periodica non valida.'; }
    }
    if(!isObj(d.checks) || !isObj(d.checks.done)) return 'Struttura "checks" non valida.';
    if(!Array.isArray(d.indicators)) return 'Struttura "indicators" non valida.';
    if(!isObj(d.shopping) || !isObj(d.shopping.checked)) return 'Struttura "shopping" non valida.';
    return null;
  }

  function exportData(){
    var payload = { app: APP, exportedAt: new Date().toISOString(), data: Store.get() };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'routine-backup-' + Store.today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
  }

  // cb(errore|null). Lo store non viene toccato finché file e conferma non sono ok.
  function importFile(file, cb){
    var r = new FileReader();
    r.onerror = function(){ cb('Impossibile leggere il file.'); };
    r.onload = function(){
      var p;
      try{ p = JSON.parse(r.result); }catch(e){ return cb('Il file non è un JSON valido.'); }
      var d = isObj(p) && p.app === APP && isObj(p.data) ? p.data : p;
      var err = validate(d);
      if(err) return cb(err);
      if(!confirm('Importare i dati? Quelli attuali verranno sostituiti.')) return cb('Importazione annullata.');
      Store.replace(d);
      if(!d.ricorrenze) Store.set('ricorrenze', {});
      if(window.Rotation) Rotation.init();
      cb(null);
    };
    r.readAsText(file);
  }

  App.registerView('impostazioni', function(root){
    var el = App.el;
    var msg = el('p', { role: 'status', 'aria-live': 'polite' });
    var input = el('input', { type: 'file', accept: 'application/json,.json', hidden: '' });
    input.addEventListener('change', function(){
      var f = input.files[0]; if(!f) return;
      importFile(f, function(err){
        msg.textContent = err || 'Dati importati correttamente.';
        input.value = '';
      });
    });
    var exp = el('button', { type: 'button', class: 'btn btn-block', text: 'Esporta dati (JSON)' });
    exp.addEventListener('click', function(){ exportData(); msg.textContent = 'Backup scaricato.'; });
    var imp = el('button', { type: 'button', class: 'btn btn-block', text: 'Importa dati (JSON)' });
    imp.addEventListener('click', function(){ input.click(); });
    root.appendChild(el('section', {}, [
      el('h2', { text: 'Backup dati' }),
      el('p', { text: 'I dati restano solo su questo dispositivo. Esporta un file per conservarli o spostarli.' }),
      exp, imp, input, msg
    ]));
  });

  window.Backup = { export: exportData, import: importFile, validate: validate };
})();
