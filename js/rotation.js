/* Attività periodiche (ogni N settimane). Script classico: espone window.Rotation.
   Ogni periodica (RoutineData.ricorrenze) ha un giorno fisso e un intervallo; la data di riferimento
   (un giorno della settimana in cui è stata fatta o si farà) sta in Store 'ricorrenze.<id>'.
   Se non c'è, alla prima apertura si imposta alla settimana corrente. Quando spunti la voce in Oggi,
   il riferimento si riallinea a quel giorno: la prossima volta è dopo N settimane. */
(function(){
  var DAY = 86400000;
  var NOMI = ['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  function parse(iso){
    var p = (iso||'').split('-');
    return p.length===3 ? new Date(+p[0], +p[1]-1, +p[2]) : null;
  }
  function iso(d){
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function monday(date){
    var s = date || new Date();
    var d = new Date(s.getFullYear(), s.getMonth(), s.getDate());
    d.setDate(d.getDate() - ((d.getDay()+6)%7));
    return d;
  }
  function list(){ return (window.RoutineData && RoutineData.ricorrenze) || []; }
  function find(id){ var l = list(); for(var i=0;i<l.length;i++){ if(l[i].id===id) return l[i]; } return null; }
  function anchor(id){ return parse(Store.get('ricorrenze.'+id)); }
  function mod(a, n){ return ((a % n) + n) % n; }
  function isDue(r, date){
    var a = anchor(r.id), d = date || new Date();
    if(!a || d.getDay() !== r.giorno) return false;
    var weeks = Math.round((monday(d) - monday(a)) / (7*DAY));
    return mod(weeks, r.ogni) === 0;
  }
  /* Prossima data (da `from` compresa) in cui la periodica è in scadenza, o null. */
  function next(r, from){
    var s = from || new Date();
    for(var i=0;i<=r.ogni*7;i++){
      var d = new Date(s.getFullYear(), s.getMonth(), s.getDate()+i);
      if(isDue(r, d)) return d;
    }
    return null;
  }
  var Rotation = {
    parse: parse, iso: iso, monday: monday, nomi: NOMI,
    find: find, list: list, anchor: anchor, isDue: isDue, next: next,
    /* Voci periodiche in scadenza in una data, nella forma delle voci di RoutineData.items. */
    dueItems: function(date){
      return list().filter(function(r){ return isDue(r, date); }).map(function(r){
        return { id:'ric-'+r.id, giorno:[r.giorno], ora:r.ora, testo:r.testo, tipo:'privato',
                 stima:!!r.stima, nota:'Ogni '+r.ogni+' settimane'+(r.nota?' · '+r.nota:''), ricorrenza:r.id };
      });
    },
    /* Nomi delle periodiche in scadenza in una data. */
    tasksFor: function(date){ return list().filter(function(r){ return isDue(r, date); }).map(function(r){ return r.testo; }); },
    setAnchor: function(id, isoDate){ if(isoDate) Store.set('ricorrenze.'+id, isoDate); },
    /* Alla prima apertura: riferimento = lunedì della settimana corrente (la periodica cade questa settimana). */
    init: function(){
      var m = iso(monday(new Date()));
      list().forEach(function(r){ if(!Store.get('ricorrenze.'+r.id)) Store.set('ricorrenze.'+r.id, m); });
    }
  };
  window.Rotation = Rotation;
  Rotation.init();
})();
