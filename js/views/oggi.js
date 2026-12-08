/* Vista Oggi: checklist del giorno ordinata per orario, voce corrente evidenziata, progresso e
   selettore del giorno. Spunte in Store 'checks.done' (azzerate da Store.dailyReset).
   Un giorno diverso da oggi è solo un'anteprima: le spunte valgono solo per oggi. */
(function(){
  var el = App.el;
  var ORDINE = [1,2,3,4,5,6,0]; /* lun … dom */
  var SIGLA = {1:'Lun',2:'Mar',3:'Mer',4:'Gio',5:'Ven',6:'Sab',0:'Dom'};
  var NOME = {1:'lunedì',2:'martedì',3:'mercoledì',4:'giovedì',5:'venerdì',6:'sabato',0:'domenica'};
  var sel = null, selDate = '', scrolled = false;

  function hm(d){ return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }

  /* Indice della voce corrente: ultima voce con orario già iniziato; prima dell'inizio, la prima da fare. */
  function currentIndex(items, done, nowHM){
    var idx = -1;
    items.forEach(function(it, i){ if(it.ora && it.ora <= nowHM) idx = i; });
    if(idx !== -1) return idx;
    for(var i = 0; i < items.length; i++){ if(!done[items[i].id]) return i; }
    return -1;
  }

  App.registerView('oggi', function(root){
    var now = new Date();
    var today = Store.today();
    if(selDate !== today){ selDate = today; sel = now.getDay(); scrolled = false; }
    var isToday = sel === now.getDay();

    /* data del giorno selezionato nella settimana corrente (lun–dom) */
    var shift = ((sel+6)%7) - ((now.getDay()+6)%7);
    var selD = new Date(now.getFullYear(), now.getMonth(), now.getDate() + shift);

    document.getElementById('view-sub').textContent = isToday
      ? now.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})
      : 'Anteprima di '+selD.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});

    /* selettore del giorno */
    var days = el('div',{class:'daypicker',role:'group','aria-label':'Giorno della settimana'});
    ORDINE.forEach(function(dow){
      var b = el('button',{type:'button',class:'daybtn','aria-pressed':String(dow===sel),
        'aria-label':NOME[dow]+(dow===now.getDay()?' (oggi)':'')},
        [SIGLA[dow], el('span',{class:'daydot','aria-hidden':'true',text:dow===now.getDay()?'•':''})]);
      b.addEventListener('click', function(){ sel = dow; scrolled = false; App.render(); });
      days.appendChild(b);
    });
    root.appendChild(days);

    var items = RoutineData.forDay(sel, selD);

    /* Pasti dal menù: nome del pranzo/cena del giorno e cosa preparare stasera per domani. */
    var menu = window.MenuData ? MenuData.get() : null;
    var domani = (sel + 1) % 7;
    function ingText(meal){
      return meal.ingredienti.map(function(g){
        return g.nome + ' ' + (Math.round(g.qta*10)/10) + (g.unit === 'pz' ? ' pz' : ' ' + g.unit);
      }).join(', ');
    }
    if(menu){
      items = items.map(function(it){
        var meal = null, extra = '';
        if(/pranzo$/.test(it.id)){ meal = menu.pranzi[String(sel)]; if(meal) extra = meal.nome; }
        else if(/cena$/.test(it.id)){ meal = menu.cene[String(sel)]; if(meal) extra = meal.nome; }
        else if(/-prep$/.test(it.id)){ meal = menu.pranzi[String(domani)]; if(meal) extra = meal.nome + ' — ' + ingText(meal); }
        if(!extra) return it;
        var c = {}; for(var k in it) c[k] = it[k];
        c.nota = extra + (it.nota ? ' · ' + it.nota : '');
        return c;
      });
    }
    var done = isToday ? (Store.get('checks.done') || {}) : {};
    var n = items.filter(function(i){ return done[i.id]; }).length;
    var pct = items.length ? Math.round(n/items.length*100) : 0;

    /* progresso */
    var prog = el('section',{class:'card','aria-labelledby':'oggi-prog'},[
      el('h2',{id:'oggi-prog',text:isToday?'Progresso':'Anteprima'})
    ]);
    if(isToday){
      prog.appendChild(el('p',{class:'muted',text:n+' di '+items.length+' completate ('+pct+'%)'}));
      prog.appendChild(el('div',{class:'progress',role:'progressbar','aria-label':'Progresso di oggi',
        'aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(pct)},
        [el('span',{style:'width:'+pct+'%'})]));
    } else {
      prog.appendChild(el('p',{class:'muted',text:items.length+' voci per '+NOME[sel]+'. Le spunte valgono solo per oggi.'}));
    }
    /* Prossime attività periodiche (parrucchiere, macchina…): le calcola l'app, non devi ricordarle tu. */
    Rotation.list().forEach(function(r){
      var nx = Rotation.next(r, now);
      if(!nx) return;
      var diff = Math.round((new Date(nx.getFullYear(),nx.getMonth(),nx.getDate()) - new Date(now.getFullYear(),now.getMonth(),now.getDate())) / 86400000);
      var quando = diff === 0 ? 'oggi' : diff === 1 ? 'domani' : Rotation.nomi[nx.getDay()]+' '+nx.getDate()+'/'+(nx.getMonth()+1);
      prog.appendChild(el('p',{class:'muted',text:r.testo+': '+quando+' (ogni '+r.ogni+' settimane)'}));
    });
    root.appendChild(prog);

    /* Promemoria pasti: pranzo freddo di oggi e cosa preparare stasera */
    if(menu && (menu.pranzi[String(sel)] || menu.pranzi[String(domani)])){
      var pasti = el('section',{class:'card','aria-labelledby':'oggi-pasti'},[el('h2',{id:'oggi-pasti',text:'Pasti'})]);
      if(menu.pranzi[String(sel)]) pasti.appendChild(el('p',{},[el('strong',{text:'Pranzo (freddo): '}), menu.pranzi[String(sel)].nome]));
      if(menu.cene[String(sel)]) pasti.appendChild(el('p',{},[el('strong',{text:'Cena (calda): '}), menu.cene[String(sel)].nome]));
      if(menu.pranzi[String(domani)]){
        pasti.appendChild(el('p',{},[el('strong',{text:'Da preparare stasera per domani: '}), menu.pranzi[String(domani)].nome]));
        pasti.appendChild(el('p',{class:'muted',text:ingText(menu.pranzi[String(domani)])}));
      }
      root.appendChild(pasti);
    }

    /* suggerimento al 70% (solo oggi, giorni di allenamento, con indicatori di oggi) */
    if(isToday && now.getDay() >= 0){
      var ind = (Store.get('indicators') || []).filter(function(r){ return r.date === today; })[0];
      if(ind && (ind.fatigue >= 4 || ind.pain >= 4)){
        root.appendChild(el('section',{class:'card note-warn',role:'note'},[
          el('h2',{text:'Allenamento al 70%'}),
          el('p',{class:'muted',text:'Stanchezza '+ind.fatigue+'/5, dolori '+ind.pain+'/5: oggi riduci l’intensità al 70%.'})
        ]));
      }
    }

    /* checklist */
    if(!items.length){
      root.appendChild(el('p',{class:'muted',text:'Nessuna voce per '+NOME[sel]+'.'}));
      return;
    }
    var cur = isToday ? currentIndex(items, done, hm(now)) : -1;
    var curNode = null;
    var list = el('ul',{class:'checklist'});
    items.forEach(function(it, i){
      var priv = it.tipo === 'privato';
      var cb = el('input',{type:'checkbox'});
      cb.checked = !!done[it.id];
      if(!isToday) cb.disabled = true;
      cb.addEventListener('change', function(){
        Store.set('checks.done.'+it.id, cb.checked);
        /* Periodica fatta oggi: la prossima volta si conta da oggi. */
        if(cb.checked && it.ricorrenza) Rotation.setAnchor(it.ricorrenza, today);
      });

      var testo = it.testo;
      var labelKids = [el('span',{class:'label-text',text:testo})];
      if(it.nota) labelKids.push(el('span',{class:'note',text:it.nota}));
      if(it.vai) labelKids.push(el('a',{class:'note',href:'#/'+it.vai,text:it.vai==='allenamenti/corsa'?'Registra la corsa →':'Apri la scheda →'}));

      var ora = it.ora ? (it.stima ? '~' : '') + it.ora : '–';
      var timeKids = [ora];
      if(it.fine) timeKids.push(el('span',{class:'until',text:'→ '+it.fine}));

      var isCur = i === cur;
      var row = el('label',{class:'check '+(priv?'item-private':'item-work')+(isCur?' is-now':'')+(isToday?'':' is-preview')},[
        cb,
        el('span',{class:'time'},timeKids),
        el('span',{class:'label'},labelKids),
        el('span',{class:'badge '+(priv?'badge-private':'badge-work'),text:priv?'Privato':'Lavoro'})
      ]);
      if(isCur){ row.setAttribute('aria-current','step'); curNode = row; }
      list.appendChild(el('li',{},[row]));
    });
    root.appendChild(el('section',{'aria-labelledby':'oggi-list'},[
      el('h2',{id:'oggi-list',class:'muted',text:'Checklist'}),
      list
    ]));

    if(curNode && !scrolled){
      scrolled = true;
      curNode.scrollIntoView({block:'center'});
    }
  });
})();
