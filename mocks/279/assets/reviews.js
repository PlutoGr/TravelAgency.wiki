(function(){
  var q = location.search;
  function $(s,r){return (r||document).querySelector(s);}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  // tabs
  $$('[data-tabs]').forEach(function(box){
    var btns=$$('[data-tab]',box), panes=$$('[data-pane]');
    function show(id){
      btns.forEach(function(b){var on=b.getAttribute('data-tab')===id; b.classList.toggle('tab-on',on);});
      panes.forEach(function(p){p.classList.toggle('hidden',p.getAttribute('data-pane')!==id);});
      if(box.getAttribute('data-filter')){ $$('[data-kinds]').forEach(function(c){ c.classList.toggle('hidden', id!=='all' && (' '+c.getAttribute('data-kinds')+' ').indexOf(' '+id+' ')<0); }); }
    }
    btns.forEach(function(b){b.addEventListener('click',function(){show(b.getAttribute('data-tab'));});});
    var m=q.match(/tab=([a-z]+)/); var first=(m&&btns.some(function(b){return b.getAttribute('data-tab')===m[1];}))?m[1]:box.getAttribute('data-default')||btns[0].getAttribute('data-tab');
    show(first);
  });
  // modal
  function openM(id){var m=document.getElementById(id); if(m){m.classList.remove('hidden'); document.body.classList.add('overflow-hidden');}}
  function closeM(m){m.classList.add('hidden'); document.body.classList.remove('overflow-hidden');}
  $$('[data-open]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();openM(b.getAttribute('data-open'));});});
  $$('[data-close]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();var m=b.closest('.modal'); if(m){closeM(m);} else {var w=b.closest('[data-prompt]'); if(w) w.classList.add('hidden');}});});
  $$('.modal').forEach(function(m){m.addEventListener('click',function(e){if(e.target===m) closeM(m);});});
  document.addEventListener('keydown',function(e){if(e.key==='Escape') $$('.modal').forEach(closeM);});
  if(/[?&]add/.test(q)) openM('import-form');
  if(/[?&]guest/.test(q)) document.body.classList.add('guest');
  if(/[?&]few/.test(q)) document.body.classList.add('few');
  if(/[?&]nocontact/.test(q)) document.body.classList.add('nocontact');
  if(/[?&]notrips/.test(q)) document.body.classList.add('notrips');
  // rating prompt (one reusable component)
  var labels=['','Ужасно','Плохо','Нормально','Хорошо','Отлично'];
  var holders={1:'Что пошло не так? Расскажите, мы разберёмся',2:'Что пошло не так? Расскажите, мы разберёмся',3:'Что можно улучшить?',4:'Что особенно понравилось?',5:'Что особенно понравилось?'};
  function initPrompt(p, silent){
    var btns=$$('[data-pstar]',p), more=$('[data-more]',p), done=$('[data-done]',p), ta=$('textarea',p), send=$('[data-send]',p), lab=$('[data-plabel]',p), val=0;
    function paint(n){btns.forEach(function(b,i){b.classList.toggle('text-amber-400',i<n); b.classList.toggle('text-gray-200',i>=n);}); if(lab) lab.textContent=n?labels[n]:'';}
    function choose(n){val=n; paint(n); if(more){more.classList.remove('hidden');} if(done) done.classList.add('hidden'); if(ta){ta.placeholder=holders[n];} var hh=$('[data-hint]',p); if(hh) hh.classList.add('hidden'); var s=$('[data-saved]',p); if(s) s.classList.remove('hidden'); var t=$('[data-title]',p); if(t&&t.getAttribute('data-title-after')) t.textContent=t.getAttribute('data-title-after');}
    btns.forEach(function(b,i){b.addEventListener('click',function(){choose(i+1);}); b.addEventListener('mouseenter',function(){paint(i+1);}); b.addEventListener('mouseleave',function(){paint(val);});});
    if(ta&&send){ta.addEventListener('input',function(){var on=ta.value.trim().length>0; send.disabled=!on; send.classList.toggle('opacity-40',!on);});}
    if(send){send.addEventListener('click',function(){ if(more) more.classList.add('hidden'); if(done) done.classList.remove('hidden');});}
    var st=parseInt(p.getAttribute('data-start')||'1',10); if(st===2) choose(4);
  }
  $$('[data-prompt]').forEach(function(p){initPrompt(p);});
  if(/[?&](prompt|step2)/.test(q)){ var pm=$('.modal[data-auto]'); if(pm){ openM(pm.id); } var sc=pm||document; if(/step2/.test(q)){ var b=$('[data-pstar]:nth-of-type(4)',sc); if(b) b.click(); } }
  // votes
  $$('[data-vote]').forEach(function(b){b.addEventListener('click',function(){var n=$('[data-n]',b); var on=b.classList.toggle('vote-on'); n.textContent=parseInt(n.textContent,10)+(on?1:-1);});});
  // reply composer
  $$('[data-reply]').forEach(function(b){b.addEventListener('click',function(){var a=b.closest('article'); var c=$('[data-composer]',a); if(c){c.classList.toggle('hidden'); var t=$('textarea',c); if(t) t.focus();}});});
  $$('[data-send-reply]').forEach(function(b){b.addEventListener('click',function(){var c=b.closest('[data-composer]'); var t=$('textarea',c); if(!t.value.trim()) return; var a=b.closest('article'); var list=$('[data-thread]',a); var d=document.createElement('div'); d.className='flex gap-3 py-3'; d.innerHTML='<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-xs font-semibold text-white">'+(b.getAttribute('data-me')||'АО')+'</div><div class="min-w-0"><p class="text-sm"><span class="font-semibold text-dark">'+(b.getAttribute('data-name')||'Анна Орлова')+'</span> <span class="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">'+(b.getAttribute('data-role')||'Менеджер')+'</span> <span class="text-xs text-warm-gray">только что</span></p><p class="mt-1 text-sm text-dark/80"></p></div>'; d.querySelector('p.mt-1').textContent=t.value; list.appendChild(d); t.value=''; c.classList.add('hidden');});});
  // report
  $$('[data-report]').forEach(function(b){b.addEventListener('click',function(){var m=$('[data-report-menu]',b.parentNode); if(m) m.classList.toggle('hidden');});});
  $$('[data-report-send]').forEach(function(b){b.addEventListener('click',function(){var w=b.closest('[data-report-wrap]'); w.innerHTML='<span class="text-xs text-warm-gray">Жалоба отправлена, спасибо</span>';});});
  // admin actions
  $$('[data-act]').forEach(function(b){b.addEventListener('click',function(){
    var a=b.closest('article'); var act=b.getAttribute('data-act'); var st=$('[data-status]',a);
    if(act==='hide'){st.textContent='Скрыт администратором'; st.className='rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600'; a.classList.add('opacity-70'); $$('[data-act]',a).forEach(function(x){x.classList.add('hidden');}); $('[data-act=restore]',a).classList.remove('hidden'); $('[data-act=delete]',a).classList.remove('hidden');}
    if(act==='restore'){st.textContent='Опубликован'; st.className='rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700'; a.classList.remove('opacity-70'); $$('[data-act]',a).forEach(function(x){x.classList.add('hidden');}); $('[data-act=hide]',a).classList.remove('hidden'); $('[data-act=delete]',a).classList.remove('hidden');}
    if(act==='dismiss'){var c=$('[data-complaints]',a); if(c) c.classList.add('hidden'); st.textContent='Опубликован'; st.className='rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700'; a.classList.remove('opacity-70'); b.classList.add('hidden'); }
    if(act==='delete'){a.innerHTML='<p class="py-2 text-sm text-warm-gray">Отзыв удалён. Запись об этом осталась в журнале действий.</p>';}
  });});
  $$('input[name=mode]').forEach(function(r){r.addEventListener('change',function(){var t={now:'Новые отзывы видны сразу. Жалобы и проверки только помечают отзыв.',flagged:'Отзыв с пометкой автоматической проверки (ссылка, телефон, брань, всплеск) сначала ждёт администратора и не виден другим.',all:'Любой новый отзыв с текстом и любая правка сначала ждут администратора. Режим на случай атаки или спора.'}; $('[data-mode-text]').textContent=t[r.value];});});
  $$('form[data-import]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault(); f.classList.add('hidden'); var ok=$('[data-success]',f.parentNode); if(ok) ok.classList.remove('hidden');});});
  $$('[data-toast]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault(); var t=document.createElement('div'); t.className='fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-dark px-4 py-2 text-sm text-white shadow-modal'; t.textContent=b.getAttribute('data-toast'); document.body.appendChild(t); setTimeout(function(){t.remove();},2200);});});
})();
