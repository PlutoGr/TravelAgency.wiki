(function(){
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var p = new URLSearchParams(location.search);
  // шапка: меню пользователя и бургер
  var dd=$('#ddbtn'),ddm=$('#ddmenu'),mm=$('#mmbtn'),mmm=$('#mmenu');
  if(dd) dd.addEventListener('click',function(e){e.stopPropagation();ddm.classList.toggle('hidden')});
  if(mm) mm.addEventListener('click',function(){mmm.classList.toggle('hidden')});
  document.addEventListener('click',function(){ if(ddm) ddm.classList.add('hidden')});

  var RIGHTS=[
    {n:1,g:'Клиенты и чаты',t:'Клиенты других менеджеров',d:'Видеть чаты, карточки клиентов и заявки, которые ведут другие менеджеры, и отвечать этим клиентам.'},
    {n:2,g:'Клиенты и чаты',t:'Телефоны чужих клиентов',d:'Видеть номер телефона клиента, даже если у этого менеджера нет его заявки.'},
    {n:3,g:'Заявки',t:'Брать заявки из очереди',d:'Видеть заявки, у которых ещё нет менеджера, и брать такую заявку себе.'},
    {n:4,g:'Заявки',t:'Вести чужие заявки',d:'Менять статус, готовить предложения и передавать заявки, которые ведёт другой менеджер.'},
    {n:5,g:'Сайт и отзывы',t:'Витрина туров',d:'Редактировать вкладку «Витрина»: направления, которые показываются на главной странице сайта.'},
    {n:6,g:'Сайт и отзывы',t:'Модерация отзывов',d:'Скрывать и удалять отзывы клиентов и разбирать жалобы на отзывы.'},
    {n:7,g:'Управление',t:'Управлять правами менеджеров',d:'Включать и выключать права обычных менеджеров. С этим правом менеджер становится главным. Выдать его может только администратор.'},
    {n:8,g:'Управление',t:'Управлять сотрудниками',d:'Назначать менеджеров, снимать с них роль и блокировать их учётные записи.'},
    {n:9,g:'Управление',t:'Настройки сайта',d:'Менять контакты, баннер и общие настройки сайта.'}
  ];
  var SENIOR=[1,2,3,4,7];
  var USERS={
    pavel:{name:'Павел Громов',email:'admin@example.com',phone:'+7 900 111-22-33',role:'Admin',roleLabel:'Администратор',rights:[1,2,3,4,5,6,7,8,9],last:'сегодня 08:02',reg:'3 ноября 2026',bookings:0},
    sergey:{name:'Сергей Ким',email:'sergey.kim@example.com',phone:'+7 900 222-33-44',role:'Manager',roleLabel:'Менеджер',rights:[1,2,3,4,7],last:'сегодня 08:10',reg:'5 ноября 2026',bookings:6},
    dmitry:{name:'Дмитрий Соколов',email:'d.sokolov@example.com',phone:'+7 900 333-44-55',role:'Manager',roleLabel:'Менеджер',rights:[1,2,3,4,7],last:'вчера 18:40',reg:'8 ноября 2026',bookings:4},
    anna:{name:'Анна Орлова',email:'anna.orlova@example.com',phone:'+7 900 444-55-66',role:'Manager',roleLabel:'Менеджер',rights:[3,5],last:'сегодня 07:55',reg:'12 ноября 2026',bookings:3},
    maria:{name:'Мария Лебедева',email:'maria.lebedeva@example.com',phone:'',role:'Manager',roleLabel:'Менеджер',rights:[],last:'сегодня 08:20',reg:'14 декабря 2026',bookings:0},
    igor:{name:'Игорь Петров',email:'igor.petrov@example.com',phone:'+7 900 555-66-77',role:'Client',roleLabel:'Клиент',rights:[],last:'вчера 21:15',reg:'21 ноября 2026',bookings:2}
  };
  function rname(n){return RIGHTS[n-1].t}
  function isSenior(u){return u.role==='Manager' && u.rights.indexOf(7)>=0}
  function same(a,b){return a.slice().sort().join()===b.slice().sort().join()}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function toast(t){var e=document.createElement('div');e.className='rp-toast';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},4200)}

  // ----- блок «Права» -----
  window.RPmount=function(cfg){
    var u=USERS[cfg.user], saved=u.rights.slice(), cur=u.rights.slice(), open={}, gopen={};
    var box=$(cfg.box), actor=cfg.actor, mode=cfg.mode, locked=null;
    if(mode==='senior'){
      if(cfg.user===cfg.actorKey) locked='Свои права менять нельзя.';
      else if(isSenior(u)) locked='Права главного менеджера меняет только администратор.';
    }
    function can(n){ if(locked) return false; if(mode==='admin') return true; if(n===7) return false; return actor.rights.indexOf(n)>=0; }
    function why(n){ if(locked||mode==='admin') return ''; if(n===7) return 'Только администратор'; return actor.rights.indexOf(n)>=0?'':'Нет у вас'; }
    function changes(){ return {on:cur.filter(function(n){return saved.indexOf(n)<0}), off:saved.filter(function(n){return cur.indexOf(n)<0})}; }
    function render(){
      var ch=changes(), dirty=ch.on.length+ch.off.length>0, sen=cur.indexOf(7)>=0, h='';
      h+='<div class="rp-card rp2-head"><h2>Права</h2>';
      h+='<p class="rp2-sub">'+(mode==='admin'?'Новый менеджер начинает без прав.':'Можно менять только те права, которые есть у вас.')+'</p>';
      if(locked) h+='<p class="rp2-notice">'+esc(locked)+'</p>';
      var dev=!same(cur,sen?SENIOR:[]);
      if(mode==='admin'){
        h+='<div class="rp2-set"><span class="rp2-lab" id="rp2-setlab">Набор</span><div class="rp2-seg" role="radiogroup" aria-labelledby="rp2-setlab"><button type="button" role="radio" aria-checked="'+(!sen)+'" data-preset="mgr">Менеджер</button><button type="button" role="radio" aria-checked="'+sen+'" data-preset="sen">Главный менеджер</button></div></div>';
        h+='<p class="rp2-count">Включено '+cur.length+' из 9'+(dev&&cur.length?' · набор изменён':'')+'</p>';
      } else h+='<p class="rp2-count">Включено '+cur.length+' из 9</p>';
      h+='</div>';
      var gs=[];RIGHTS.forEach(function(r){if(gs.indexOf(r.g)<0)gs.push(r.g)});
      gs.forEach(function(g,gi){
        var items=RIGHTS.filter(function(r){return r.g===g});
        var onN=items.filter(function(r){return cur.indexOf(r.n)>=0}).length;
        var chN=items.filter(function(r){return (saved.indexOf(r.n)>=0)!==(cur.indexOf(r.n)>=0)}).length;
        var op=gopen[g]!==false;
        h+='<section class="rp2-acc"><h3><button type="button" class="rp2-ah" data-g="'+esc(g)+'" aria-expanded="'+op+'" aria-controls="rp2-g'+gi+'"><svg class="rp2-ch" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="rp2-an">'+esc(g)+'</span><span class="rp2-as">включено '+onN+' из '+items.length+(chN?' · изменено':'')+'</span></button></h3>';
        h+='<div class="rp2-ab" id="rp2-g'+gi+'"'+(op?'':' hidden')+'>';
        items.forEach(function(r){
          var on=cur.indexOf(r.n)>=0, c=(saved.indexOf(r.n)>=0)!==on, ok=can(r.n), w=why(r.n);
          h+='<div class="rp2-row"><div class="rp2-txt"><div class="rp2-line"><span class="rp2-name">'+(function(t){var i=t.lastIndexOf(' ');return i<0?'<span class="rp2-nw">'+esc(t):esc(t.slice(0,i))+' <span class="rp2-nw">'+esc(t.slice(i+1))})(r.t)+'&nbsp;<span class="rp2-qw"><button type="button" class="rp2-q" data-q="'+r.n+'" aria-expanded="'+(!!open[r.n])+'" aria-describedby="rp2-d'+r.n+'" aria-label="Подробнее: '+esc(r.t)+'">?</button></span></span></span>'+(c?'<span class="rp2-chg">изменено</span>':'')+'</div>'+(w?'<p class="rp2-reason">'+esc(w)+'</p>':'')+'<span class="rp2-pop" role="tooltip" id="rp2-d'+r.n+'"'+(open[r.n]?'':' hidden')+'>'+esc(r.d)+'</span></div>';
          h+='<button type="button" class="rp-sw" role="switch" aria-checked="'+on+'" aria-label="'+esc(r.t)+'" data-n="'+r.n+'"'+(ok?'':' disabled')+'></button></div>';
        });
        h+='</div></section>';
      });
      h+='<p class="rp2-foot">Выключенное право действует сразу, включённое не позже чем через 15 минут или при следующем входе.</p>';
      if(dirty){
        var parts=[];
        if(ch.on.length+ch.off.length<=2){ if(ch.on.length) parts.push('включено: '+ch.on.map(rname).join(', ')); if(ch.off.length) parts.push('выключено: '+ch.off.map(rname).join(', ')); }
        h+='<div class="rp2-bar" role="status"><p><b>Не сохранено: '+(ch.on.length+ch.off.length)+'</b>'+(parts.length?'<span> '+esc(parts.join('; '))+'</span>':'')+'</p><div class="rp2-acts"><button type="button" class="rp-btn rp-btn-s rp-btn-sm" id="rp-cancel">Отменить</button><button type="button" class="rp-btn rp-btn-p rp-btn-sm" id="rp-save">Сохранить</button></div></div>';
      }
      box.classList.remove('rp-card'); box.classList.add('rp2-wrap');
      box.innerHTML=h;
      var act=document.activeElement, fs=null;
      if(act&&box.contains(act)){ fs=act.hasAttribute('data-n')?'[data-n="'+act.getAttribute('data-n')+'"]':act.hasAttribute('data-q')?'[data-q="'+act.getAttribute('data-q')+'"]':act.hasAttribute('data-g')?'[aria-controls="'+act.getAttribute('aria-controls')+'"]':act.hasAttribute('data-preset')?'[data-preset="'+act.getAttribute('data-preset')+'"]':null; }
      $$('.rp-sw',box).forEach(function(b){b.addEventListener('click',function(){
        var n=+b.getAttribute('data-n'),i=cur.indexOf(n); if(i>=0)cur.splice(i,1); else cur.push(n); open={}; render();})});
      $$('[data-q]',box).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var n=+b.getAttribute('data-q'),was=!!open[n];open={};open[n]=!was;render();})});
      $$('[data-g]',box).forEach(function(b){b.addEventListener('click',function(){var g=b.getAttribute('data-g');gopen[g]=gopen[g]===false;open={};render();})});
      $$('[data-preset]',box).forEach(function(b){b.addEventListener('click',function(){
        cur=(b.getAttribute('data-preset')==='sen'?SENIOR:[]).slice(); open={}; render();})});
      $$('.rp2-pop',box).forEach(function(p){ if(p.hidden) return; var rr=p.getBoundingClientRect(), vw=document.documentElement.clientWidth; if(rr.right>vw-12) p.style.left=(p.offsetLeft-(rr.right-vw+12))+'px'; if(rr.bottom>window.innerHeight-8 && rr.top>p.offsetHeight+40) p.classList.add('rp2-up'); });
      if(fs){var el=$(fs,box); if(el&&!el.disabled) el.focus({preventScroll:true});}
      var sv=$('#rp-save',box),cn=$('#rp-cancel',box);
      if(cn) cn.onclick=function(){cur=saved.slice();open={};render()};
      if(sv) sv.onclick=function(){
        var c2=changes();
        function done(){
          c2.on.forEach(function(n){cfg.log('Права: включено «'+rname(n)+'»')});c2.off.forEach(function(n){cfg.log('Права: выключено «'+rname(n)+'»')});
          saved=cur.slice(); u.rights=saved.slice(); render();
          toast('Права сохранены.');
          if(cfg.after) cfg.after();
        }
        var seniorChange=c2.on.indexOf(7)>=0||c2.off.indexOf(7)>=0;
        if(!seniorChange) return done();
        var m=$('#rp-modal');
        $('#rp-modal-t').textContent=c2.on.indexOf(7)>=0?'Назначить главным менеджером?':'Снять права главного менеджера?';
        $('#rp-modal-p').textContent=c2.on.indexOf(7)>=0?(u.name+' сможет менять права обычных менеджеров в границах своих прав.'):(u.name+' больше не сможет менять права других менеджеров.');
        m.classList.remove('hidden');
        $('#rp-modal-ok').onclick=function(){m.classList.add('hidden');done()};
        $('#rp-modal-no').onclick=function(){m.classList.add('hidden')};
      };
    }
    closeHook=function(){open={}};
    render();
  };
  window.RPusers=USERS; window.RPisSenior=isSenior; window.RPrights=RIGHTS; window.RPesc=esc; window.RPtoast=toast;

  var closeHook=null;
  function closePops(){ if(closeHook) closeHook(); $$('.rp2-pop').forEach(function(p){ if(!p.hidden){ p.parentNode.querySelector('.rp2-q').setAttribute('aria-expanded','false'); p.hidden=true; } }); }
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('.rp2-qw')) return; closePops(); });
  document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; var q=$('.rp2-q[aria-expanded="true"]'); closePops(); if(q) q.focus(); });

  // ----- журнал -----
  window.RPlog=function(sel,actor,items){
    var ul=$(sel);
    function add(t,top){var li=document.createElement('li');li.innerHTML='<span>'+esc(t)+'</span><small>'+esc(actor)+', сегодня '+new Date(2026,11,15,8,40).toTimeString().slice(0,5)+'</small>';top?ul.insertBefore(li,ul.firstChild):ul.appendChild(li)}
    (items||[]).forEach(function(i){var li=document.createElement('li');li.innerHTML='<span>'+esc(i[0])+'</span><small>'+esc(i[1])+'</small>';ul.appendChild(li)});
    return function(t){add(t,true)};
  };
})();
