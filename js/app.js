/* Shell: navigazione a 6 tab e registro viste. Script classico, window.App. */
(function(){
  var TABS = [
    {id:'oggi', label:'Oggi', ico:'☀'},
    {id:'settimana', label:'Settimana', ico:'▦'},
    {id:'spesa', label:'Spesa', ico:'🛒'},
    {id:'menu', label:'Menù', ico:'🍽'},
    {id:'indicatori', label:'Indicatori', ico:'♥'},
    {id:'allenamenti', label:'Allenamenti', ico:'🏋'}
  ];
  var TITLES = {oggi:'Oggi',settimana:'Settimana',spesa:'Spesa',menu:'Menù',indicatori:'Indicatori',allenamenti:'Allenamenti',impostazioni:'Impostazioni'};
  var views = {};
  var current = null;

  function el(tag, attrs, children){
    var n = document.createElement(tag);
    for(var k in (attrs||{})){
      if(k==='class') n.className = attrs[k];
      else if(k==='text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (children||[]).forEach(function(c){ n.appendChild(typeof c==='string'?document.createTextNode(c):c); });
    return n;
  }

  var App = {
    el: el,
    registerView: function(id, render){ views[id] = render; },
    go: function(id){ location.hash = '#/' + id; },
    render: function(){
      var id = (location.hash.replace('#/','').split('/')[0]) || 'oggi';
      if(!views[id]) id = 'oggi';
      current = id;
      Store.dailyReset();
      var root = document.getElementById('view');
      root.innerHTML = '';
      views[id](root);
      document.getElementById('view-title').textContent = TITLES[id];
      document.title = TITLES[id] + ' · Routine';
      var nav = document.getElementById('tabs');
      Array.prototype.forEach.call(nav.querySelectorAll('a'), function(a){
        if(a.dataset.tab===id) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
      });
    },
    start: function(){
      var nav = document.getElementById('tabs');
      TABS.forEach(function(t){
        var a = el('a',{href:'#/'+t.id,'data-tab':t.id},[el('span',{class:'ico','aria-hidden':'true',text:t.ico}), t.label]);
        nav.appendChild(el('li',{},[a]));
      });
      window.addEventListener('hashchange', App.render);
      Store.subscribe(function(){ if(current==='oggi') App.render(); });
      document.addEventListener('visibilitychange', function(){ if(!document.hidden) Store.dailyReset(); });
      App.render();
    }
  };
  window.App = App;
})();
