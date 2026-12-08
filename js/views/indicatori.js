/* Vista Indicatori: registrazione del giorno (modificabile) + storico per data.
   Schema in INTEGRATION.md §3.3. Una riga per data in Store 'indicators'. */
(function(){
  var el = App.el;
  var WARN = 'Allenamento al 70%: meno serie, corsa più lenta';
  var DAYS = ['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];

  function parseDate(iso){ var p = iso.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  function fmt(iso){
    var d = parseDate(iso);
    return DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth()+1) + '/' + d.getFullYear();
  }
  function num(v){ var n = parseFloat(String(v).replace(',','.')); return isFinite(n) ? n : null; }
  function high(r){ return r && (r.fatigue >= 4 || r.pain >= 4); }
  function find(list, date){
    for(var i=0;i<list.length;i++) if(list[i].date===date) return list[i];
    return null;
  }

  function input(id, label, attrs, value){
    var a = { id:id, class:'in', name:id }; for(var k in attrs) a[k]=attrs[k];
    var i = el('input', a); if(value!=null) i.value = value;
    return el('div', {class:'fld'}, [el('label',{for:id,text:label}), i]);
  }
  function select(id, label, value){
    var s = el('select', { id:id, class:'in', name:id });
    s.appendChild(el('option',{value:'',text:'— scegli —'}));
    for(var n=1;n<=5;n++) s.appendChild(el('option',{value:String(n),text:String(n)}));
    s.value = value!=null ? String(value) : '';
    return el('div', {class:'fld'}, [el('label',{for:id,text:label}), s]);
  }

  App.registerView('indicatori', function(root){
    var date = Store.today();
    var list = Store.get('indicators') || [];
    var rec = find(list, date);
    var isSunday = parseDate(date).getDay() === 0;
    var v = rec || {};

    var warn = el('p', { class:'card note-warn', role:'status', 'aria-live':'polite' });
    function showWarn(f, p){
      var hit = (f>=4) || (p>=4);
      warn.textContent = hit ? '⚠ ' + WARN : '';
      warn.hidden = !hit;
    }

    var fSleepH = input('ind-sleepH','Sonno (ore)',{type:'number',inputmode:'decimal',min:'0',max:'24',step:'0.25'}, v.sleepH);
    var fSleepQ = select('ind-sleepQ','Qualità del sonno (1-5)', v.sleepQ);
    var fFat = select('ind-fatigue','Stanchezza (1-5)', v.fatigue);
    var fPain = select('ind-pain','Dolori (1-5)', v.pain);
    var fHr = input('ind-hr','Battito a riposo (bpm)',{type:'number',inputmode:'numeric',min:'30',max:'220',step:'1'}, v.hr);
    var fW = isSunday ? input('ind-weight','Peso (kg) — solo domenica',{type:'number',inputmode:'decimal',min:'20',max:'300',step:'0.1'}, v.weight) : null;

    var err = el('p', { class:'err', role:'alert' });
    var saved = el('p', { class:'muted', role:'status', 'aria-live':'polite' });

    function val(f){ return f.querySelector('input,select').value; }
    function sync(){ showWarn(num(val(fFat)), num(val(fPain))); }
    fFat.addEventListener('change', sync);
    fPain.addEventListener('change', sync);

    var btn = el('button', { type:'submit', class:'btn btn-primary btn-block', text: rec ? 'Aggiorna registrazione' : 'Salva registrazione' });
    var form = el('form', { novalidate:'novalidate' }, [
      fSleepH, fSleepQ, fFat, fPain, fHr, fW || '', err, btn, saved
    ].filter(Boolean));

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var r = {
        date: date,
        sleepH: num(val(fSleepH)),
        sleepQ: num(val(fSleepQ)),
        fatigue: num(val(fFat)),
        pain: num(val(fPain)),
        hr: num(val(fHr)),
        weight: fW ? num(val(fW)) : null
      };
      if(r.sleepH==null || r.sleepQ==null || r.fatigue==null || r.pain==null || r.hr==null){
        err.textContent = 'Compila sonno, qualità, stanchezza, dolori e battito.';
        return;
      }
      err.textContent = '';
      var cur = (Store.get('indicators') || []).filter(function(x){ return x.date !== date; });
      cur.push(r);
      cur.sort(function(a,b){ return a.date < b.date ? 1 : -1; });
      Store.set('indicators', cur);
      App.render();
    });

    root.appendChild(el('section', { class:'card', 'aria-labelledby':'ind-h' }, [
      el('h2', { id:'ind-h', text:'Oggi · ' + fmt(date) }),
      el('p', { class:'muted', text: rec ? 'Registrazione già presente: puoi modificarla.' : 'Registra gli indicatori di questa mattina.' }),
      form
    ]));
    showWarn(v.fatigue, v.pain);
    root.appendChild(warn);

    // Storico, dal più recente
    var hist = (Store.get('indicators') || []).slice().sort(function(a,b){ return a.date < b.date ? 1 : -1; });
    var sec = el('section', { class:'card', 'aria-labelledby':'ind-hist' }, [ el('h2', { id:'ind-hist', text:'Storico' }) ]);
    if(!hist.length){
      sec.appendChild(el('p', { class:'muted', text:'Nessuna registrazione ancora.' }));
    } else {
      var ul = el('ul', { class:'checklist' });
      hist.forEach(function(r){
        var parts = [
          'Sonno ' + r.sleepH + ' h (qualità ' + r.sleepQ + '/5)',
          'Stanchezza ' + r.fatigue + '/5',
          'Dolori ' + r.pain + '/5',
          'Battito ' + r.hr + ' bpm'
        ];
        if(r.weight!=null) parts.push('Peso ' + r.weight + ' kg');
        var kids = [ el('strong', { text: fmt(r.date) }), el('span', { class:'muted', text: parts.join(' · ') }) ];
        if(high(r)) kids.push(el('span', { class:'badge badge-work', text:'⚠ Allenamento al 70%' }));
        ul.appendChild(el('li', { class:'check item-private', style:'flex-direction:column;align-items:flex-start;gap:4px' }, kids));
      });
      sec.appendChild(ul);
    }
    root.appendChild(sec);
  });
})();
