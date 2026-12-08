(function(){
  var el = function(t,a,c){ return App.el(t,a,c); };
  var LEVELS = TrainingData.levels, DESC = TrainingData.desc;

  /* ---------- Figure schematiche (omino a segmenti), disegnate da zero ---------- */
  var POSES = {
    plank:   {h:[18,46], l:[[26,50,100,60],[30,51,30,66],[100,60,104,70]]},
    pushup:  {h:[20,36], l:[[28,40,100,58],[28,40,28,68],[100,58,104,70]]},
    hollow:  {h:[22,62], l:[[28,66,62,68],[62,68,100,54],[28,66,10,56]]},
    tuck:    {h:[22,62], l:[[28,66,62,68],[62,68,80,56],[80,56,66,48],[28,66,10,56]]},
    side:    {h:[18,42], l:[[26,46,100,64],[30,47,30,68],[100,64,104,70]]},
    hang:    {bar:[30,8,90,8], h:[60,24], l:[[60,30,60,54],[60,54,58,74],[48,8,58,32],[72,8,62,32]]},
    pull:    {bar:[30,24,90,24], h:[60,16], l:[[60,30,60,56],[60,56,58,76],[44,24,50,38],[50,38,60,32],[76,24,70,38],[70,38,60,32]]},
    row:     {bar:[24,26,60,26], h:[32,48], l:[[40,50,104,66],[40,50,40,26],[104,66,108,72]]},
    dip:     {bar:[40,34,80,34], h:[60,10], l:[[60,18,60,46],[60,46,56,70],[48,34,58,20],[72,34,62,20]]},
    lunge:   {h:[50,10], l:[[50,16,50,40],[50,40,68,52],[68,52,68,72],[50,40,34,60],[34,60,26,72]]},
    pistol:  {h:[40,14], l:[[40,20,46,44],[46,44,54,58],[54,58,46,72],[46,44,86,46],[40,26,70,30]]},
    lsit:    {h:[44,14], l:[[44,22,44,46],[44,24,42,58],[44,46,92,46]]},
    handst:  {h:[60,46], l:[[60,74,60,52],[60,52,60,6]]},
    pike:    {h:[36,52], l:[[30,70,44,42],[44,42,60,22],[60,22,92,70]]},
    frog:    {h:[44,44], l:[[50,72,50,52],[50,52,76,40],[76,40,68,56],[68,56,60,62]]},
    lever:   {bar:[20,4,20,12], h:[20,40], l:[[20,8,26,32],[26,34,104,34]]},
    planche: {h:[22,36], l:[[30,70,30,40],[30,40,106,40]]},
    flag:    {pole:[24,4,24,76], h:[34,18], l:[[24,26,106,26],[24,14,34,26],[24,40,34,28]]},
    dead:    {h:[36,20], l:[[40,26,64,44],[64,44,66,74],[40,28,50,52]]},
    bridge:  {h:[12,66], l:[[20,66,56,46],[56,46,78,52],[78,52,82,70]]},
    tripod:  {h:[60,68], l:[[46,70,54,56],[74,70,66,56],[60,62,60,8]]},
    sit:     {h:[40,18], l:[[40,26,48,52],[48,52,70,40],[70,40,64,58],[44,30,46,58]]}
  };
  var RULES = [
    [/tripod|headstand/i,'tripod'],[/handstand|HSPU|HS\b/i,'handst'],[/pike/i,'pike'],[/frog/i,'frog'],
    [/human flag|slanci/i,'flag'],[/planche/i,'planche'],[/lever|skin the cat|cranio/i,'lever'],
    [/L-Sit|V-Sit/i,'lsit'],[/dragon|blocco|tick tock/i,'lever'],
    [/muscle up|dip|chest roll/i,'dip'],[/pull over|ice cream|top pulls|OAP|archer pullup|^trazioni|ring pullup/i,'pull'],
    [/row/i,'row'],[/side plank/i,'side'],[/hollow/i,'hollow'],[/plank/i,'plank'],
    [/push|hindu/i,'pushup'],[/pistol|squat/i,'pistol'],[/affondi/i,'lunge'],[/stacchi/i,'dead'],[/hip lift|arco/i,'bridge']
  ];
  function poseFor(name){
    if(/^tuck hollow/i.test(name)) return 'tuck';
    if(/^tuck sit/i.test(name)) return 'sit';
    for(var i=0;i<RULES.length;i++) if(RULES[i][0].test(name)) return RULES[i][1];
    return 'hang';
  }
  function pose(name){
    var p = POSES[poseFor(name)], s = '';
    s += '<line x1="4" y1="74" x2="116" y2="74" class="pg"/>';
    if(p.bar) s += '<line x1="'+p.bar[0]+'" y1="'+p.bar[1]+'" x2="'+p.bar[2]+'" y2="'+p.bar[3]+'" class="pb"/>';
    if(p.pole) s += '<line x1="'+p.pole[0]+'" y1="'+p.pole[1]+'" x2="'+p.pole[2]+'" y2="'+p.pole[3]+'" class="pb"/>';
    p.l.forEach(function(L){ s += '<line x1="'+L[0]+'" y1="'+L[1]+'" x2="'+L[2]+'" y2="'+L[3]+'" class="pl"/>'; });
    s += '<circle cx="'+p.h[0]+'" cy="'+p.h[1]+'" r="5" class="ph"/>';
    var wrap = el('div',{class:'posebox'});
    wrap.innerHTML = '<svg viewBox="0 0 120 80" role="img" aria-label="Figura schematica: '+name.replace(/[<>"&]/g,'')+'">'+s+'</svg>';
    return wrap;
  }

  /* ---------- Stato ---------- */
  var PASS = 2/3;            /* Libro p. 282-283: si passa col criterio 2/3 (o 50%+1), non serve fare tutto */
  var PER_WEEK = 3;          /* Libro p. 282: 3-4 sedute a settimana, alternando scheda ogni volta */
  var IMGS = window.ExImages || {};
  /* Piano settimanale: combacia con la routine (routine.js): lun/mer/ven corsa, mar/gio/dom calisthenics, sab riposo (porto + analisi). */
  var PLAN = {1:'run', 2:'cali', 3:'run', 4:'cali', 5:'run', 6:'rest', 0:'cali'};
  var RUNS_WEEK = 3;
  var DOW = ['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  var WARM = TrainingData.warm, STRETCH = TrainingData.stretch;
  function T(){ var t = Store.get('training'); if(!t || typeof t!=='object') t = {}; t.done = t.done||{}; t.start = t.start||{}; t.sessions = t.sessions||{}; t.complete = t.complete||{}; t.log = t.log||[]; t.draft = t.draft||{}; t.runs = t.runs||[]; return t; }
  function save(t){ Store.set('training', t); }
  /* Spunte di riscaldamento/stretching della giornata (si azzerano da sole al cambio di data). */
  function prep(t){
    var p = t.draft.prep;
    if(!p || p.date !== Store.today()){ p = t.draft.prep = {date:Store.today(), w:{}, s:{}}; }
    return p;
  }
  function dayPlan(offset){ var d = new Date(); d.setDate(d.getDate()+(offset||0)); return PLAN[d.getDay()]; }
  function planText(kind, t){
    if(kind==='run') return 'corsa di 35′';
    if(kind==='cali') return 'calisthenics (Giorno '+(nextDay(t)+1)+')';
    return 'riposo dagli allenamenti (porto e analisi)';
  }
  function num(v){ var n = parseFloat(String(v).replace(',','.')); return isFinite(n) ? n : null; }
  function pace(min, km){
    if(!min || !km) return '';
    var p = min / km, m = Math.floor(p), s = Math.round((p-m)*60);
    if(s===60){ m++; s=0; }
    return m+':'+(s<10?'0':'')+s+' min/km';
  }
  function need(tot){ return Math.ceil(tot*PASS); }
  function parseTarget(s){
    var m = /(\d+)\s*×\s*(\d+)(?:-(\d+))?\s*(″|rip)?/.exec(s||'');
    if(!m) return {sets:4, min:0, unit:''};
    return { sets:parseInt(m[1],10), min:parseInt(m[2],10), unit: m[4]==='″' ? '″' : (m[4]==='rip' ? 'rip' : '') };
  }
  function mondayOf(iso){
    var d = new Date(iso+'T00:00:00'); d.setDate(d.getDate() - ((d.getDay()+6)%7));
    var m = d.getMonth()+1, dd = d.getDate();
    return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(dd<10?'0':'')+dd;
  }
  function fmt(iso){ var p = iso.split('-'); return p[2]+'/'+p[1]; }
  /* Alternanza: ogni seduta è l'opposto della precedente (G1,G2,G1 | G2,G1,G2 ...). */
  function nextDay(t){ if(!t.log.length) return 0; return t.log[t.log.length-1].day === 0 ? 1 : 0; }
  function weekCounts(t, wk){
    var c = [0,0]; t.log.forEach(function(s){ if(mondayOf(s.date)===wk) c[s.day]++; }); return c;
  }
  function figures(name){
    var wrap = el('div',{class:'exfig'});
    var list = IMGS[name];
    if(list && list.length){
      list.forEach(function(src){
        var im = el('img',{src:src, alt:'Figura dal libro: '+name, loading:'lazy'});
        wrap.appendChild(im);
      });
    } else {
      wrap.appendChild(pose(name));
    }
    return wrap;
  }
  function figList(list, alt){
    var wrap = el('div',{class:'exfig'});
    (list||[]).forEach(function(src){ wrap.appendChild(el('img',{src:src, alt:'Figura dal libro: '+alt, loading:'lazy'})); });
    return wrap;
  }
  /* Scheda con spunte: riscaldamento (kind 'w') o stretching (kind 's'). Le spunte restano nella bozza di oggi. */
  function prepCard(kind, title, intro, items, rope){
    var card = el('section',{class:'card'},[ el('h3',{text:title}), el('p',{class:'muted',text:intro}) ]);
    var counter = el('p',{class:'muted'});
    var all = (rope ? [rope] : []).concat(items);
    function upd(){
      var p = prep(T())[kind], n = all.filter(function(x){ return p[x.id]; }).length;
      counter.textContent = n+' di '+all.length+' fatti';
    }
    var ul = el('ul',{class:'checklist'});
    all.forEach(function(it){
      var input = el('input',{type:'checkbox'}); input.checked = !!prep(T())[kind][it.id];
      input.addEventListener('change',function(){ var tt=T(); prep(tt)[kind][it.id] = input.checked; save(tt); upd(); });
      var row = el('label',{class:'check'},[ input,
        el('span',{class:'time',text:it.id+' · '+it.target}), el('span',{class:'label',text:it.name}) ]);
      var kids = [];
      if(it.img && it.img.length) kids.push(figList(it.img, it.name));
      kids.push(el('p',{text:it.desc}));
      if(it.pag) kids.push(el('p',{class:'muted',text:'Libro, '+it.pag}));
      ul.appendChild(el('li',{class:'exitem'},[row, el('div',{class:'exinfo'},kids)]));
    });
    card.appendChild(counter); card.appendChild(ul); upd();
    return card;
  }
  function warmCard(){
    var rope = { id:'W0', name:WARM.corda.name, target:WARM.corda.target, desc:WARM.corda.desc };
    return prepCard('w','Riscaldamento','Prima di tutto la corda, poi la mobilità attiva dal libro (p. 59: aerobico leggero e poi mobilità, prima del lavoro sulle skill). Niente stretching profondo adesso: il libro lo sconsiglia prima della forza.', WARM.items, rope);
  }
  function stretchCard(){
    return prepCard('s','Stretching di fine seduta','A fine allenamento, con muscoli caldi. Posizioni statiche mantenute a lungo, respiro lento e profondo, mai fino al dolore (libro, pp. 24-25).', STRETCH, null);
  }
  function key(lv, id){ return 'L'+lv.n+'|'+id; }
  function allItems(lv){
    var out = [];
    lv.days.forEach(function(d,di){ d.blocks.forEach(function(b){ b.items.forEach(function(it){ out.push({day:di, it:it}); }); }); });
    return out;
  }
  function doneCount(lv, t){
    var n = 0; allItems(lv).forEach(function(x){ if(t.done[key(lv, 'd'+x.day+x.it.id)]) n++; }); return n;
  }
  function unlocked(n, t){ for(var i=1;i<n;i++) if(!t.complete[i]) return false; return true; }
  function currentLevel(t){ for(var i=1;i<=LEVELS.length;i++) if(!t.complete[i]) return i; return LEVELS.length; }
  function weeksSince(iso){
    if(!iso) return 1;
    var d = Math.floor((new Date(Store.today()+'T00:00:00') - new Date(iso+'T00:00:00')) / 86400000);
    return Math.max(1, Math.floor(d/7)+1);
  }

  /* ---------- Viste ---------- */
  App.registerView('allenamenti', function(root){
    var part = (location.hash.split('/')[2]||'');
    var sel = parseInt(part,10);
    if(part==='archivio') renderArchive(root);
    else if(part==='corsa') renderRun(root);
    else if(sel>=1 && sel<=LEVELS.length) renderLevel(root, sel);
    else renderList(root);
  });

  function suggestionCard(){
    var t = T(), nd = nextDay(t), wk = mondayOf(Store.today()), c = weekCounts(t, wk), tot = c[0]+c[1];
    var txt = t.log.length
      ? 'Prossima seduta: Giorno '+(nd+1)+' (l\'ultima è stata il Giorno '+(2-nd)+').'
      : 'Prima seduta: Giorno 1.';
    var rest = Math.max(0, PER_WEEK - tot);
    var line = 'Questa settimana: Giorno 1 ×'+c[0]+', Giorno 2 ×'+c[1]+' ('+tot+' di '+PER_WEEK+' sedute minime'+(rest?', ne mancano '+rest:', fatte')+').';
    /* Come sarà la settimana: alternanza continua, quindi con 3 sedute si inverte da una settimana all'altra. */
    var seq = [], d = nd; for(var i=0;i<Math.max(rest,1);i++){ seq.push('Giorno '+(d+1)); d = d?0:1; }
    var plan = rest ? 'Per chiudere la settimana: '+seq.join(', ')+'.' : 'Settimana completa: la prossima inizia col Giorno '+(nd+1)+'.';
    var b = el('button',{class:'btn btn-block',type:'button',text:'📒 Apri archivio allenamenti'});
    b.addEventListener('click',function(){ App.go('allenamenti/archivio'); });
    return el('section',{class:'card is-now'},[
      el('h3',{text:'Calisthenics: quale scheda'}), el('p',{text:txt}), el('p',{class:'muted',text:line}), el('p',{class:'muted',text:plan}), b
    ]);
  }

  /* Cosa fare oggi e domani secondo la routine (lun/mer/ven corsa, mar/gio/dom calisthenics, sab riposo). */
  function runsOfWeek(t, wk){ return t.runs.filter(function(r){ return mondayOf(r.date)===wk; }); }
  function todayCard(){
    var t = T(), today = Store.today(), kind = dayPlan(0), nd = nextDay(t), wk = mondayOf(today);
    var doneCali = t.log.some(function(s){ return s.date===today; });
    var doneRun = t.runs.some(function(r){ return r.date===today; });
    var ndTomorrow = (kind==='cali' && !doneCali) ? (nd ? 0 : 1) : nd;
    var tomorrow = dayPlan(1);
    var head, btn;
    if(kind==='run'){
      head = doneRun ? 'Oggi: corsa fatta ✓' : 'Oggi: corsa di 35′. Alla fine segna minuti e km.';
      btn = el('button',{class:'btn btn-block btn-primary',type:'button',text:'🏃 Registra la corsa'});
      btn.addEventListener('click',function(){ App.go('allenamenti/corsa'); });
    } else if(kind==='cali'){
      head = doneCali ? 'Oggi: seduta di calisthenics salvata ✓' : 'Oggi: calisthenics, Giorno '+(nd+1)+' (corda 5′, riscaldamento, blocchi, stretching).';
      var lvN = currentLevel(t);
      btn = el('button',{class:'btn btn-block btn-primary',type:'button',text:'🏋 Apri la scheda: Livello '+lvN});
      btn.addEventListener('click',function(){ App.go('allenamenti/'+lvN); });
    } else {
      head = 'Oggi: riposo dagli allenamenti (porto e analisi settimanale).';
    }
    var tmrTxt = tomorrow==='run' ? 'corsa di 35′' : tomorrow==='cali' ? 'calisthenics (Giorno '+(ndTomorrow+1)+')' : 'riposo dagli allenamenti';
    var rw = runsOfWeek(t, wk), km = 0, mn = 0;
    rw.forEach(function(r){ km += r.km||0; mn += r.min||0; });
    var runLine = 'Corse questa settimana: '+rw.length+' di '+RUNS_WEEK+(rw.length ? ' ('+(Math.round(mn))+' min, '+(Math.round(km*10)/10)+' km)' : '')+'.';
    var kids = [ el('h3',{text:'Cosa fare oggi'}), el('p',{text:head}), el('p',{class:'muted',text:'Domani: '+tmrTxt+'.'}),
      el('p',{class:'muted',text:runLine}),
      el('p',{class:'muted',text:'Settimana: lun, mer, ven corsa · mar, gio, dom calisthenics · sab riposo.'}) ];
    if(btn) kids.push(btn);
    if(kind!=='run'){
      var rb = el('button',{class:'btn btn-block',type:'button',text:'🏃 Registro e storico corse'});
      rb.addEventListener('click',function(){ App.go('allenamenti/corsa'); });
      kids.push(rb);
    }
    return el('section',{class:'card is-now'}, kids);
  }

  function renderRun(root){
    var t = T(), today = Store.today();
    var back = el('button',{class:'btn',type:'button',text:'← Allenamenti'});
    back.addEventListener('click',function(){ App.go('allenamenti'); });
    root.appendChild(back);
    root.appendChild(el('section',{class:'card'},[ el('h2',{text:'Corsa'}),
      el('p',{class:'muted',text:'Piano: lunedì, mercoledì e venerdì alle 7:30, 35 minuti. Dopo la corsa segna qui i dati.'}) ]));

    function fld(id, label, attrs, value){
      var a = {id:id, class:'in', name:id}; for(var k in attrs) a[k] = attrs[k];
      var i = el('input', a); if(value!=null) i.value = value;
      return el('div',{class:'fld'},[ el('label',{for:id,text:label}), i ]);
    }
    var fDate = fld('run-date','Data',{type:'date',max:today}, today);
    var fMin = fld('run-min','Durata (minuti)',{type:'number',inputmode:'decimal',min:'1',max:'600',step:'0.5'}, 35);
    var fKm = fld('run-km','Distanza (km)',{type:'number',inputmode:'decimal',min:'0.1',max:'100',step:'0.01'});
    var fHr = fld('run-hr','Battito medio (bpm, facoltativo)',{type:'number',inputmode:'numeric',min:'40',max:'230',step:'1'});
    var fRpe = fld('run-rpe','Fatica percepita 1-10 (facoltativo)',{type:'number',inputmode:'numeric',min:'1',max:'10',step:'1'});
    var fNote = fld('run-note','Note (facoltativo)',{type:'text',maxlength:'200'});
    var err = el('p',{class:'err',role:'alert'});
    var btn = el('button',{type:'submit',class:'btn btn-primary btn-block',text:'💾 Salva la corsa'});
    var form = el('form',{novalidate:'novalidate'},[ fDate, fMin, fKm, fHr, fRpe, fNote, err, btn ]);
    function v(f){ return f.querySelector('input').value; }
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var min = num(v(fMin)), km = num(v(fKm)), date = v(fDate) || today;
      if(!min || min <= 0){ err.textContent = 'Inserisci la durata in minuti.'; return; }
      if(!km || km <= 0){ err.textContent = 'Inserisci la distanza in km.'; return; }
      var tt = T();
      tt.runs.push({date:date, min:min, km:km, hr:num(v(fHr)), rpe:num(v(fRpe)), note:v(fNote).trim()});
      tt.runs.sort(function(a,b){ return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      save(tt); App.render();
    });
    root.appendChild(el('section',{class:'card'},[ el('h3',{text:'Registra una corsa'}), form ]));

    if(!t.runs.length){
      root.appendChild(el('section',{class:'card'},[ el('p',{class:'muted',text:'Nessuna corsa registrata.'}) ]));
      return;
    }
    var tm = 0, tk = 0; t.runs.forEach(function(r){ tm += r.min; tk += r.km; });
    root.appendChild(el('section',{class:'card'},[ el('h3',{text:'Totali'}),
      el('p',{text:t.runs.length+' corse · '+Math.round(tm)+' minuti · '+(Math.round(tk*10)/10)+' km'}),
      el('p',{class:'muted',text:'Ritmo medio: '+pace(tm, tk)}) ]));
    var ul = el('ul',{class:'ing-list'});
    t.runs.slice().reverse().forEach(function(r){
      var idx = t.runs.indexOf(r);
      var d = new Date(r.date+'T00:00:00');
      var parts = [ DOW[d.getDay()]+' '+fmt(r.date)+' — '+r.min+' min, '+r.km+' km, '+pace(r.min, r.km) ];
      if(r.hr) parts.push('battito '+r.hr);
      if(r.rpe) parts.push('fatica '+r.rpe+'/10');
      if(r.note) parts.push(r.note);
      var del = el('button',{class:'btn',type:'button',text:'Elimina','aria-label':'Elimina la corsa del '+fmt(r.date)});
      del.addEventListener('click',function(){
        if(!confirm('Eliminare la corsa del '+fmt(r.date)+'?')) return;
        var tt = T(); tt.runs.splice(idx,1); save(tt); App.render();
      });
      ul.appendChild(el('li',{},[ el('span',{text:parts.join(' · ')+' '}), del ]));
    });
    root.appendChild(el('section',{class:'card'},[ el('h3',{text:'Storico corse'}), ul ]));
  }

  function renderArchive(root){
    var t = T();
    var back = el('button',{class:'btn',type:'button',text:'← Tutti i livelli'});
    back.addEventListener('click',function(){ App.go('allenamenti'); });
    root.appendChild(back);
    root.appendChild(el('section',{class:'card'},[el('h2',{text:'Archivio allenamenti'}),
      el('p',{class:'muted',text:'Ogni seduta salvata con serie e ripetizioni (o secondi) di ogni esercizio, la data e il livello.'})]));
    root.appendChild(todayCard());
    root.appendChild(suggestionCard());

    /* Stato verso il livello successivo */
    var cur = currentLevel(t), lv = LEVELS[cur-1], tot = allItems(lv).length, c = doneCount(lv,t), nd = need(tot);
    var bar = el('span'); bar.style.width = Math.min(100,Math.round(c/nd*100))+'%';
    root.appendChild(el('section',{class:'card'},[
      el('h3',{text:'Dove sei: Livello '+cur+' · '+lv.titolo}),
      el('p',{text:c+' esercizi a target su '+tot+'. Per passare ne servono almeno '+nd+' (regola dei 2/3 del libro).'}),
      el('div',{class:'progress'},[bar]),
      el('p',{class:'muted',text: c>=nd ? 'Puoi passare al livello '+Math.min(cur+1,LEVELS.length)+'.' : 'Te ne mancano '+(nd-c)+'.'})
    ]));

    /* Settimane */
    if(t.log.length || t.runs.length){
      var weeks = {}, order = [];
      t.log.forEach(function(s){ var w = mondayOf(s.date); if(!weeks[w]){ weeks[w] = []; order.push(w); } weeks[w].push(s); });
      var firstWk = null;
      t.log.concat(t.runs).forEach(function(x){ var w = mondayOf(x.date); if(firstWk===null || w < firstWk) firstWk = w; });
      order = [firstWk];
      var thisWk = mondayOf(Store.today());
      /* include anche le settimane vuote tra la prima seduta o corsa e oggi */
      var all = [], w = order[0];
      while(w <= thisWk){ all.push(w); var d = new Date(w+'T00:00:00'); d.setDate(d.getDate()+7); var m=d.getMonth()+1, dd=d.getDate(); w = d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(dd<10?'0':'')+dd; }
      var ul = el('ul',{class:'ing-list'});
      all.slice().reverse().forEach(function(wk){
        var ss = weeks[wk] || [], cnt = weekCounts(t, wk), past = wk < thisWk;
        var rr = runsOfWeek(t, wk), rkm = 0; rr.forEach(function(r){ rkm += r.km; });
        var txt = 'Sett. dal '+fmt(wk)+': calisthenics '+ss.length+' di '+PER_WEEK+' (G1 ×'+cnt[0]+', G2 ×'+cnt[1]+')';
        if(past && ss.length < PER_WEEK) txt += ' · saltate: '+(PER_WEEK-ss.length);
        txt += ' · corse '+rr.length+' di '+RUNS_WEEK+(rr.length ? ' ('+(Math.round(rkm*10)/10)+' km)' : '');
        if(past && rr.length < RUNS_WEEK) txt += ' · saltate: '+(RUNS_WEEK-rr.length);
        if(!past && (ss.length < PER_WEEK || rr.length < RUNS_WEEK)) txt += ' · in corso';
        ul.appendChild(el('li',{text:txt}));
      });
      root.appendChild(el('section',{class:'card'},[el('h3',{text:'Settimane'}), ul]));
    }

    /* Sedute */
    if(!t.log.length){
      root.appendChild(el('section',{class:'card'},[el('p',{class:'muted',text:'Nessuna seduta salvata. Apri un livello, scrivi le serie e premi «Salva seduta di oggi».'})]));
      return;
    }
    t.log.slice().reverse().forEach(function(s){
      var ul = el('ul',{class:'ing-list'});
      s.items.forEach(function(x){
        var vals = x.sets.filter(function(v){ return v!=='' && v!=null; }).join(' · ');
        ul.appendChild(el('li',{text:x.id+' '+x.name+' — '+(vals||'non fatto')+'   (target '+x.target+')'}));
      });
      var kids = [ el('h3',{text:fmt(s.date)+' · Livello '+s.level+' · Giorno '+(s.day+1)}) ];
      if(s.warm) kids.push(el('p',{class:'muted',text:'Riscaldamento: '+s.warm.done.length+' di '+s.warm.total+(s.warm.done.indexOf('W0')!==-1?' (corda fatta)':' (corda non spuntata)')+' · Stretching: '+s.stretch.done.length+' di '+s.stretch.total}));
      kids.push(ul);
      root.appendChild(el('section',{class:'card'}, kids));
    });
  }

  function renderList(root){
    var t = T(), cur = currentLevel(t);
    var finished = Object.keys(t.complete).length;
    root.appendChild(el('section',{class:'card'},[
      el('h2',{text:'Percorso Calisthenicsport'}),
      el('p',{class:'muted',text:'11 livelli "Master of CaliSport" dal libro di Claudio Negro. Ogni livello ha 2 sedute (Giorno 1 e Giorno 2) da alternare, 3-4 volte a settimana. Per sbloccare il livello successivo devi portare a target almeno 2/3 degli esercizi del livello attuale (regola del libro: gli altri possono restare un po\' indietro).'}),
      el('p',{text:'Completati: '+finished+' di '+LEVELS.length})
    ]));
    root.appendChild(todayCard());
    root.appendChild(suggestionCard());
    root.appendChild(el('section',{class:'card note-warn'},[
      el('h3',{text:'Come si avanza (regole del libro)'}),
      el('ul',{class:'ing-list'},[
        el('li',{text:'Spunta un esercizio quando raggiungi il target di serie e ripetizioni/secondi.'}),
        el('li',{text:'Parti da circa metà del target e aggiungi un po\' a ogni seduta (es. 5×30″, 5×35″, 5×40″...).'}),
        el('li',{text:'Regola 50% + 1: nel livello nuovo, alla prima serie devi fare almeno 2/3 delle ripetizioni. Se no, resta nel livello precedente.'}),
        el('li',{text:'Alla 4ª settimana fai lo scarico: dimezza i volumi.'}),
        el('li',{text:'Fermati al cedimento tecnico, non a quello muscolare.'})
      ])
    ]));
    LEVELS.forEach(function(lv){
      var open = unlocked(lv.n, t), done = !!t.complete[lv.n], n = doneCount(lv,t), tot = allItems(lv).length;
      var state = done ? '✓ Completato' : (!open ? '🔒 Bloccato' : (lv.n===cur ? '▶ In corso' : 'Sbloccato'));
      var head = el('div',{class:'meal-head'},[
        el('h3',{text:'Livello '+lv.n+' · '+lv.titolo}),
        el('span',{class:'badge '+(done||open?'badge-private':'badge-work'),text:state})
      ]);
      var bar = el('span'); bar.style.width = Math.round(n/tot*100)+'%';
      var card = el('section',{class:'card'+(open&&lv.n===cur?' is-now':'')},[
        head,
        el('p',{class:'muted',text:n+' di '+tot+' esercizi spuntati'}),
        el('div',{class:'progress'},[bar])
      ]);
      if(open){
        var b = el('button',{class:'btn btn-block'+(lv.n===cur?' btn-primary':''),type:'button',text:done?'Rivedi livello':'Apri livello'});
        b.addEventListener('click',function(){ App.go('allenamenti/'+lv.n); });
        card.appendChild(b);
      } else {
        card.appendChild(el('p',{class:'muted',text:'Completa il livello '+(lv.n-1)+' per sbloccarlo.'}));
      }
      root.appendChild(card);
    });
  }

  function renderLevel(root, n){
    var t = T(), lv = LEVELS[n-1];
    if(!unlocked(n, t)){ App.go('allenamenti'); return; }
    if(!t.start[n]){ t.start[n] = Store.today(); save(t); }
    var wk = weeksSince(t.start[n]), scarico = wk % 4 === 0;

    var back = el('button',{class:'btn',type:'button',text:'← Tutti i livelli'});
    back.addEventListener('click',function(){ App.go('allenamenti'); });
    root.appendChild(back);
    var head = [
      el('h2',{text:'Livello '+lv.n+' · '+lv.titolo}),
      el('p',{class:'muted',text:lv.warm}),
      el('ul',{class:'ing-list'},[ el('li',{text:lv.rec.es}), el('li',{text:lv.rec.circ}), el('li',{text:lv.rec.blk}) ]),
      el('p',{class:'muted',text:'Esegui A1, riposa, A2, riposa, e ripeti: è un circuito per blocco. Settimana '+wk+' del livello · sedute fatte: '+(t.sessions[n]||0)})
    ];
    if(lv.nota) head.push(el('p',{class:'muted',text:'Nota: '+lv.nota}));
    root.appendChild(el('section',{class:'card'},head));
    if(scarico) root.appendChild(el('section',{class:'card note-warn'},[
      el('h3',{text:'⚠ Settimana di scarico'}),
      el('p',{text:'È la 4ª settimana: dimezza serie, ripetizioni o secondi (es. 5×60″ → 5×30″).'})
    ]));

    var prog = el('p',{class:'muted'}), bar = el('span'), pb = el('div',{class:'progress'},[bar]);
    var complBtn = el('button',{class:'btn btn-block btn-primary',type:'button'});
    var holder = el('div');
    function refresh(){
      var tt = T(), c = doneCount(lv, tt), tot = allItems(lv).length;
      bar.style.width = Math.round(c/tot*100)+'%';
      var nd = need(tot);
      prog.textContent = c+' di '+tot+' esercizi a target · per passare ne servono '+nd+' (2/3)';
      complBtn.disabled = c < nd || !!tt.complete[n];
      complBtn.textContent = tt.complete[n] ? '✓ Livello completato' : (c<nd ? 'Ancora '+(nd-c)+' esercizi a target per passare' : (n<LEVELS.length?'Passa al livello successivo':'Completa l\'ultimo livello'));
    }
    root.appendChild(el('section',{class:'card'},[el('h3',{text:'Avanzamento del livello'}), prog, pb]));

    var day = nextDay(T());
    var pick = el('div',{class:'daypicker'});
    var btns = lv.days.map(function(d,i){
      var b = el('button',{class:'daybtn',type:'button','aria-pressed': i===day?'true':'false',text:d.label+(i===day?' · consigliato':'')});
      b.addEventListener('click',function(){ day=i; btns.forEach(function(x,j){ x.setAttribute('aria-pressed', j===i?'true':'false'); }); drawDay(); });
      pick.appendChild(b); return b;
    });
    root.appendChild(pick); root.appendChild(holder);

    function drawDay(){
      holder.innerHTML = '';
      var d = lv.days[day];
      holder.appendChild(warmCard());
      d.blocks.forEach(function(b){
        var ul = el('ul',{class:'checklist'});
        b.items.forEach(function(it){
          var k = key(lv, 'd'+day+it.id);
          var input = el('input',{type:'checkbox'}); input.checked = !!T().done[k];
          input.addEventListener('change',function(){ var tt=T(); if(input.checked) tt.done[k]=true; else { delete tt.done[k]; delete tt.complete[n]; } save(tt); refresh(); });
          var row = el('label',{class:'check'},[ input,
            el('span',{class:'time',text:it.id+' · '+it.target}),
            el('span',{class:'label',text:it.name}) ]);
          var tg = parseTarget(it.target), dk = n+'|'+day;
          var saved = (T().draft[dk]||{})[it.id] || [];
          var setsBox = el('div',{class:'setrow'});
          for(var si=0; si<tg.sets; si++){
            (function(si){
              var inp = el('input',{type:'number',inputmode:'numeric',min:'0',class:'setin','aria-label':it.name+', serie '+(si+1)+(tg.unit==='″'?' (secondi)':' (ripetizioni)'),placeholder:String(si+1)});
              if(saved[si]!==undefined && saved[si]!=='') inp.value = saved[si];
              inp.addEventListener('input',function(){
                var tt = T(); tt.draft[dk] = tt.draft[dk]||{}; var arr = tt.draft[dk][it.id] || [];
                arr[si] = inp.value; tt.draft[dk][it.id] = arr; save(tt);
              });
              setsBox.appendChild(inp);
            })(si);
          }
          var lab = el('p',{class:'muted',text:'Serie fatte ('+(tg.unit==='″'?'secondi':'ripetizioni')+' per serie) · target '+it.target});
          var info = el('div',{class:'exinfo'},[ figures(it.name),
            el('p',{text:DESC[it.name] || 'Descrizione da completare: vedi la sezione Esercizi del libro (pp. 78-266).'}), lab, setsBox ]);
          ul.appendChild(el('li',{class:'exitem'},[row, info]));
        });
        holder.appendChild(el('section',{class:'card'},[el('h3',{text:'Blocco '+b.id}), ul]));
      });
      holder.appendChild(stretchCard());
      var s = el('button',{class:'btn btn-block btn-primary',type:'button',text:'💾 Salva seduta di oggi ('+d.label+')'});
      s.addEventListener('click',function(){
        var tt = T(), dk = n+'|'+day, dr = tt.draft[dk] || {}, items = [], any = false;
        lv.days[day].blocks.forEach(function(bl){ bl.items.forEach(function(it){
          var arr = (dr[it.id]||[]).slice(), tg = parseTarget(it.target), k;
          for(k=0;k<tg.sets;k++) if(arr[k]===undefined) arr[k] = '';
          arr = arr.slice(0, tg.sets);
          var vals = arr.filter(function(v){ return v!==''; });
          if(vals.length) any = true;
          if(vals.length>=tg.sets && tg.min>0 && arr.every(function(v){ return parseInt(v,10)>=tg.min; })) tt.done[key(lv,'d'+day+it.id)] = true;
          items.push({id:it.id, name:it.name, target:it.target, sets:arr});
        }); });
        if(!any){ alert('Scrivi almeno una serie prima di salvare la seduta.'); return; }
        var pp = prep(tt);
        function ids(o){ return Object.keys(o).filter(function(k){ return o[k]; }); }
        tt.log.push({date:Store.today(), level:n, day:day, items:items,
          warm:{done:ids(pp.w), total:WARM.items.length+1}, stretch:{done:ids(pp.s), total:STRETCH.length}});
        delete tt.draft.prep;
        tt.sessions[n] = (tt.sessions[n]||0)+1; delete tt.draft[dk]; save(tt);
        App.go('allenamenti/archivio');
      });
      holder.appendChild(s);
    }
    drawDay();

    complBtn.addEventListener('click',function(){
      var tt = T(); tt.complete[n] = Store.today(); save(tt);
      if(n<LEVELS.length) App.go('allenamenti/'+(n+1)); else App.go('allenamenti');
    });
    root.appendChild(complBtn);
    refresh();
  }
})();
