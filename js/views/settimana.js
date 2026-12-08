(function(){
  var NAMES = ['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'];
  var ORDER = [1,2,3,4,5,6,0];

  function find(list, re){
    for(var i=0;i<list.length;i++){ if(list[i].ora && re.test(list[i].testo)) return list[i]; }
    return null;
  }
  function last(list, re){
    for(var i=list.length-1;i>=0;i--){ if(list[i].ora && re.test(list[i].testo)) return list[i]; }
    return null;
  }

  App.registerView('settimana', function(root){
    var el = App.el;
    var now = new Date();
    var mon = Rotation.monday(now);

    /* Attività periodiche: l'app calcola da sola quando cadono. La data serve solo a riallinearle. */
    var per = el('section',{class:'card'},[
      el('h2',{text:'Attività periodiche'}),
      el('p',{class:'muted', text:'Compaiono da sole nel giorno giusto. Se la data prevista non è quella reale, indica qui l’ultima volta (o la prossima) e l’app riparte da lì.'})
    ]);
    Rotation.list().forEach(function(r){
      var nx = Rotation.next(r, now);
      var quando = nx ? Rotation.nomi[nx.getDay()]+' '+nx.getDate()+'/'+(nx.getMonth()+1) : '–';
      var inp = el('input',{type:'date', id:'ric-'+r.id, value: Store.get('ricorrenze.'+r.id) || ''});
      var sv = el('button',{class:'btn', type:'button', text:'Salva'});
      sv.addEventListener('click', function(){ Rotation.setAnchor(r.id, inp.value); App.render(); });
      per.appendChild(el('h3',{text:r.testo+' · ogni '+r.ogni+' settimane ('+Rotation.nomi[r.giorno]+')'}));
      per.appendChild(el('p',{text:'Prossima volta: '+quando}));
      per.appendChild(el('label',{for:'ric-'+r.id, text:'Ultima volta o prossima data'}));
      per.appendChild(inp); per.appendChild(sv);
    });
    root.appendChild(per);

    /* Sette giorni */
    ORDER.forEach(function(dow){
      var d = new Date(mon); d.setDate(mon.getDate() + ((dow+6)%7));
      var list = RoutineData.forDay(dow, d);
      var isToday = Rotation.iso(d) === Rotation.iso(now);
      var rows = [];
      var s = find(list, /^sveglia/i);
      if(s) rows.push(['Sveglia', s.ora]);
      var p = find(list, /partenza|parto/i);
      if(p) rows.push(['Partenza', p.ora]);
      var lav = find(list, /^(lavoro|porto)/i);
      if(lav) rows.push(['Lavoro/porto', lav.ora+(lav.fine?' → '+lav.fine:'')]);
      var b = last(list, /letto/i);
      if(b) rows.push(['A letto', b.ora]);
      var extra = Rotation.tasksFor(d);
      var head = el('h3',{text: NAMES[dow]+' '+d.getDate()+'/'+(d.getMonth()+1)+(isToday?' · oggi':'')});
      var card = el('section',{class:'card'+(isToday?' is-now':'')},[head]);
      var dl = el('dl',{class:'keytimes'});
      rows.forEach(function(r){ dl.appendChild(el('dt',{text:r[0]})); dl.appendChild(el('dd',{text:r[1]})); });
      card.appendChild(dl);
      extra.forEach(function(t){ card.appendChild(el('p',{},[el('span',{class:'badge-private', text:'Privato'}), ' '+t])); });
      var open = el('button',{class:'btn', type:'button', text:'Apri giorno'});
      open.addEventListener('click', function(){ App.go('oggi'); });
      if(isToday) card.appendChild(open);
      root.appendChild(card);
    });
  });
})();
