/* Store su localStorage, chiave versionata. Script classico: espone window.Store. */
(function(){
  var KEY = 'routineApp.v1';
  var listeners = [];
  function today(){
    var d = new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function defaults(){
    return {
      version: 1,
      ricorrenze: {},            // { idPeriodica: data ISO di riferimento }
      checks: { date: today(), done: {} },  // spunte del giorno: { itemId: true }
      indicators: [],            // storico: [{date, sleepH, sleepQ, fatigue, pain, hr, weight}]
      shopping: { checked: {} }, // spunte lista spesa
      menu: null                 // menù modificabile (popolato dalla vista Menù)
    };
  }
  var state = load();
  function load(){
    try{
      var raw = localStorage.getItem(KEY);
      if(raw){ var s = JSON.parse(raw); var d = defaults(); for(var k in d){ if(!(k in s)) s[k]=d[k]; } return s; }
    }catch(e){}
    return defaults();
  }
  function persist(){
    try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){}
  }
  function emit(){ listeners.slice().forEach(function(fn){ try{ fn(state); }catch(e){} }); }
  var Store = {
    KEY: KEY,
    today: today,
    get: function(path){
      if(!path) return state;
      return path.split('.').reduce(function(o,k){ return o==null?undefined:o[k]; }, state);
    },
    set: function(path, value){
      var parts = path.split('.'), o = state;
      for(var i=0;i<parts.length-1;i++){
        if(o[parts[i]]==null || typeof o[parts[i]]!=='object') o[parts[i]] = {};
        o = o[parts[i]];
      }
      o[parts[parts.length-1]] = value;
      persist(); emit();
    },
    replace: function(newState){ state = newState; persist(); emit(); },
    subscribe: function(fn){
      listeners.push(fn);
      return function(){ listeners = listeners.filter(function(f){ return f!==fn; }); };
    },
    // Azzera solo le spunte quando cambia la data; indicatori, menù e spesa restano.
    dailyReset: function(){
      if(state.checks.date !== today()){
        state.checks = { date: today(), done: {} };
        persist(); emit(); return true;
      }
      return false;
    }
  };
  window.Store = Store;
})();
