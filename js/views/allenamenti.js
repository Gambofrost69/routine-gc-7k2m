(function(){
  App.registerView('allenamenti', function(root){
    root.appendChild(App.el('section',{class:'card'},[
      App.el('h2',{text:'Allenamenti'}),
      App.el('p',{class:'muted',text:'Le schede di allenamento arriveranno in una prossima versione.'})
    ]));
  });
})();
