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
    {n:1,g:'Клиенты и общение',t:'Клиенты других менеджеров',d:'Видеть клиентов, чаты и заявки, закреплённые за другим менеджером («Общие»), и писать в эти чаты. Без права менеджер видит своих клиентов и новых клиентов без заявки.'},
    {n:2,g:'Клиенты и общение',t:'Телефоны чужих клиентов',d:'Видеть телефон клиента, у которого нет заявки этого менеджера. Телефон своих клиентов виден всегда.'},
    {n:3,g:'Заявки',t:'Брать заявки из очереди',d:'Видеть заявки без менеджера (очередь) и брать заявку себе.'},
    {n:4,g:'Заявки',t:'Вести чужие заявки',d:'Менять статус, вести предложения и передавать заявку, закреплённую за другим менеджером. Своими заявками менеджер распоряжается всегда.'},
    {n:5,g:'Витрина и отзывы',t:'Витрина',d:'Вкладка «Витрина»: направления для главной страницы и каталога.'},
    {n:6,g:'Витрина и отзывы',t:'Модерация отзывов',d:'Скрывать, возвращать и удалять отзывы, разбирать жалобы, режим публикации, перенос отзывов.'},
    {n:7,g:'Сотрудники и сайт',t:'Управлять правами менеджеров',d:'Включать и выключать права обычным менеджерам: только те, что есть у самого. Делает менеджера главным.',only:'Выдаёт и забирает только администратор'},
    {n:8,g:'Сотрудники и сайт',t:'Управлять сотрудниками',d:'Назначать менеджеров из клиентов, снимать роль менеджера, блокировать менеджеров. Администраторов не касается.'},
    {n:9,g:'Сотрудники и сайт',t:'Настройки сайта',d:'Контакты, баннер и другие общие настройки сайта.'}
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

  // ----- блок «Права» (карточка пользователя) -----
  window.RPmount=function(cfg){
    // cfg: {box, user, mode:'admin'|'senior', actor:{name,rights}, log}
    var u=USERS[cfg.user], saved=u.rights.slice(), cur=u.rights.slice();
    var box=$(cfg.box), actor=cfg.actor, mode=cfg.mode;
    var locked=null;
    if(mode==='senior'){
      if(cfg.user===cfg.actorKey) locked='Свои права менять нельзя.';
      else if(isSenior(u)) locked='Права главного менеджера меняет только администратор.';
    }
    function can(n){
      if(locked) return false;
      if(mode==='admin') return true;
      if(n===7) return false;
      return actor.rights.indexOf(n)>=0;
    }
    function why(n){
      if(locked) return '';
      if(mode==='admin') return '';
      if(n===7) return 'Выдаёт и забирает только администратор';
      return actor.rights.indexOf(n)>=0?'':'Нет у вас: выдать это право может администратор';
    }
    function label(){
      var sen=cur.indexOf(7)>=0, base=sen?'Главный менеджер':'Менеджер';
      var preset=sen?SENIOR:[];
      var diff=(sen&&!same(cur,preset))?', права изменены':'';
      return '<strong>'+base+diff+'</strong>, включено прав: '+cur.length+' из 9';
    }
    function changes(){
      var on=cur.filter(function(n){return saved.indexOf(n)<0}), off=saved.filter(function(n){return cur.indexOf(n)<0});
      return {on:on,off:off};
    }
    function render(){
      var ch=changes(), dirty=ch.on.length+ch.off.length>0;
      var h='';
      h+='<h2>Права менеджера</h2>';
      if(mode==='admin') h+='<p class="rp-help">Новый менеджер начинает без прав: видит только своих клиентов и заявки и новых клиентов без заявки. Включите то, что нужно ему в работе.</p>';
      else h+='<p class="rp-help">Вы можете включать и выключать только те права, которые есть у вас самих. Новые права действуют после повторного входа менеджера или не позже чем через 15 минут, отзыв права действует сразу.</p>';
      if(locked) h+='<div class="rp-info"><b>'+esc(locked)+'</b></div>';
      if(mode==='admin'){
        h+='<div class="rp-presets"><b>Заполнить по набору</b><button type="button" class="rp-btn rp-btn-s rp-btn-sm" data-preset="mgr">Менеджер (без прав)</button><button type="button" class="rp-btn rp-btn-s rp-btn-sm" data-preset="sen">Главный менеджер</button></div>';
      }
      h+='<p class="rp-state">Сейчас: '+label()+'</p>';
      h+='<div id="rp-confirm"></div>';
      var gs=[];RIGHTS.forEach(function(r){if(gs.indexOf(r.g)<0)gs.push(r.g)});
      gs.forEach(function(g){
        h+='<div class="rp-group"><h3>'+esc(g)+'</h3>';
        RIGHTS.filter(function(r){return r.g===g}).forEach(function(r){
          var on=cur.indexOf(r.n)>=0, c=(saved.indexOf(r.n)>=0)!==on, ok=can(r.n), w=why(r.n);
          h+='<div class="rp-row'+(ok?'':' locked')+'"><div><div class="rp-t">'+esc(r.t)+(c?' <span class="rp-chg" title="Не сохранено"></span>':'')+(r.n===7?' <span class="rp-tag rp-tag-sen">Делает менеджера главным</span>':'')+'</div><p class="rp-d">'+esc(r.d)+'</p>'+(w?'<p class="rp-note">'+esc(w)+'</p>':(mode==='admin'&&r.only?'<p class="rp-note">'+esc(r.only)+'</p>':''))+'</div>';
          h+='<button type="button" class="rp-sw" role="switch" aria-checked="'+on+'" aria-label="'+esc(r.t)+'" data-n="'+r.n+'"'+(ok?'':' disabled')+'></button></div>';
        });
        h+='</div>';
      });
      if(dirty){
        var parts=[];
        if(ch.on.length) parts.push('включено: '+ch.on.map(function(n){return '«'+rname(n)+'»'}).join(', '));
        if(ch.off.length) parts.push('выключено: '+ch.off.map(function(n){return '«'+rname(n)+'»'}).join(', '));
        h+='<div class="rp-bar"><p>Несохранённые изменения: '+esc(parts.join('; '))+'.</p><div class="rp-acts"><button type="button" class="rp-btn rp-btn-s rp-btn-sm" id="rp-cancel">Отменить</button><button type="button" class="rp-btn rp-btn-p rp-btn-sm" id="rp-save">Сохранить права</button></div></div>';
      }
      box.innerHTML=h;
      $$('.rp-sw',box).forEach(function(b){b.addEventListener('click',function(){
        var n=+b.getAttribute('data-n'),i=cur.indexOf(n); if(i>=0)cur.splice(i,1); else cur.push(n); render();})});
      $$('[data-preset]',box).forEach(function(b){b.addEventListener('click',function(){
        var target=b.getAttribute('data-preset')==='sen'?SENIOR:[];
        var cf=$('#rp-confirm',box);
        cf.innerHTML='<div class="rp-confirm">Набор «'+(target.length?'Главный менеджер':'Менеджер')+'» заменит текущие переключатели: '+(target.length?'будут включены права '+target.map(function(n){return '«'+rname(n)+'»'}).join(', ')+', остальные выключены':'все права будут выключены')+'. Изменение вступит в силу только после «Сохранить права».<div class="rp-acts"><button type="button" class="rp-btn rp-btn-s rp-btn-sm" id="rp-no">Отмена</button><button type="button" class="rp-btn rp-btn-p rp-btn-sm" id="rp-yes">Заменить</button></div></div>';
        $('#rp-no',box).onclick=function(){cf.innerHTML=''};
        $('#rp-yes',box).onclick=function(){cur=target.slice();render()};
      })});
      var sv=$('#rp-save',box),cn=$('#rp-cancel',box);
      if(cn) cn.onclick=function(){cur=saved.slice();render()};
      if(sv) sv.onclick=function(){
        var c2=changes();
        function done(){
          var now=new Date();c2.on.forEach(function(n){cfg.log('Права: включено «'+rname(n)+'»')});c2.off.forEach(function(n){cfg.log('Права: выключено «'+rname(n)+'»')});
          saved=cur.slice(); u.rights=saved.slice(); render();
          toast('Права сохранены. Отзыв действует сразу, выдача не позже чем через 15 минут или при следующем входе.');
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
    render();
  };
  window.RPusers=USERS; window.RPisSenior=isSenior; window.RPrights=RIGHTS; window.RPesc=esc; window.RPtoast=toast;

  // ----- журнал -----
  window.RPlog=function(sel,actor,items){
    var ul=$(sel);
    function add(t,top){var li=document.createElement('li');li.innerHTML='<span>'+esc(t)+'</span><small>'+esc(actor)+', сегодня '+new Date(2026,11,15,8,40).toTimeString().slice(0,5)+'</small>';top?ul.insertBefore(li,ul.firstChild):ul.appendChild(li)}
    (items||[]).forEach(function(i){var li=document.createElement('li');li.innerHTML='<span>'+esc(i[0])+'</span><small>'+esc(i[1])+'</small>';ul.appendChild(li)});
    return function(t){add(t,true)};
  };
})();
