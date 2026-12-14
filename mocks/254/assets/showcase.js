
(function(){
  var params = new URLSearchParams(location.search);
  var TODAY = '2026-12-14';            // условное «сегодня» эталона
  var SHARE_BG = 750;                  // доля фона: 25 % от 3000 поисковых запросов в сутки
  var BUDGET_TOTAL = 3000, VISITORS = 1180, ACTUAL = 140;
  var idc = 100;
  var dirs = [
    {id:1, country:'Турция', city:'Москва', enabled:true, until:'2027-03-31', origin:'manual', note:'Зимние каникулы и раннее бронирование', hotels:412, updated:'сегодня 08:10', spend:180, resort:'', from:'2026-12-15', to:'2026-12-28', src:'ok'},
    {id:2, country:'Египет', city:'Москва', enabled:true, until:null, origin:'manual', note:'', hotels:236, updated:'сегодня 08:14', spend:150, resort:'Хургада', from:'2026-12-15', to:'2026-12-28', src:'ok'},
    {id:3, country:'ОАЭ', city:'Москва', enabled:true, until:'2027-02-28', origin:'suggested', note:'Предложено: рост заявок в ноябре', hotels:188, updated:'сегодня 08:19', spend:260, resort:'', from:'2026-12-15', to:'2027-01-13', src:'ok'},
    {id:4, country:'Таиланд', city:'Москва', enabled:true, until:null, origin:'manual', note:'', hotels:301, updated:'сегодня 08:23', spend:120, resort:'', from:'2026-12-15', to:'2026-12-28', src:'ok'},
    {id:5, country:'Турция', city:'Санкт-Петербург', enabled:true, until:null, origin:'manual', note:'', hotels:290, updated:'сегодня 08:27', spend:90, resort:'', from:'2026-12-15', to:'2026-12-28', src:'ok'},
    {id:6, country:'Мальдивы', city:'Москва', enabled:false, until:'2026-11-30', origin:'manual', note:'Сезон закончился', hotels:0, updated:'30 ноября 14:02', spend:0, resort:'', from:'2026-11-17', to:'2026-11-30', src:'ok'},
    {id:7, country:'Сочи', city:'Москва', enabled:true, until:'2027-01-15', origin:'manual', note:'Новогодние праздники', hotels:64, updated:'вчера 20:31', spend:40, resort:'', from:'2026-12-25', to:'2027-01-10', src:'wait'}
  ];
  var suggestions = [
    {id:11, kind:'add', country:'Вьетнам', city:'Москва', reason:'За последние две недели 38 поисков клиентов и 9 заявок, а направления в витрине нет. Цена «от» клиентам пока не видна.', effect:'около 110 запросов в сутки из доли фона на даты вылета по умолчанию'},
    {id:12, kind:'disable', country:'Мальдивы', city:'Москва', target:6, reason:'Направление отключилось по дате, за месяц ни одной заявки. Можно убрать из списка.', effect:'не тратит долю фона'},
    {id:13, kind:'add', country:'Египет', city:'Санкт-Петербург', reason:'Поиски из Санкт-Петербурга по Египту выросли вдвое после открытия рейсов.', effect:'около 140 запросов в сутки из доли фона на даты вылета по умолчанию'}
  ];
  var log = [
    {at:'сегодня 09:12', who:'Анна Орлова, менеджер', what:'Включила «Сочи, вылет из Москвы», актуально до 15.01.2027'},
    {at:'сегодня 08:40', who:'Игорь Лебедев, администратор', what:'Порядок: «ОАЭ, вылет из Москвы» поднято на 3-е место'},
    {at:'вчера 18:05', who:'Анна Орлова, менеджер', what:'Приняла предложение: «ОАЭ, вылет из Москвы»'},
    {at:'1 декабря 10:20', who:'система', what:'«Мальдивы, вылет из Москвы» отключено: истёк срок «актуально до» 30.11.2026'}
  ];
  var state = { empty: params.has('empty'), undo: null };
  if (state.empty) { dirs = []; suggestions = []; log = []; }

  function $(s, r){ return (r||document).querySelector(s); }
  function fmtDate(d){ if(!d) return 'без срока'; var p=d.split('-'); return p[2]+'.'+p[1]+'.'+p[0]; }
  function expired(d){ return d.until && d.until < TODAY; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function bgUsed(){ return dirs.reduce(function(a,d){ return a + (d.enabled ? d.spend : 0); }, 0); }
  function toast(msg, undo){
    var t = $('#sv-toast'); t.querySelector('span').textContent = msg;
    var u = t.querySelector('button'); u.style.display = undo ? '' : 'none'; t.classList.remove('hidden');
    clearTimeout(toast.h); toast.h = setTimeout(function(){ t.classList.add('hidden'); }, 5000);
  }
  function addLog(what, who){ log.unshift({at:'сегодня 10:0' + (log.length % 10), who: who || 'Анна Орлова, менеджер', what: what}); }

  var RESORTS = {'Турция':['Анталья','Кемер','Белек','Сиде','Аланья','Бодрум'],'Египет':['Хургада','Шарм-эль-Шейх','Марса-Алам'],'ОАЭ':['Дубай','Абу-Даби','Шарджа','Рас-эль-Хайма'],'Таиланд':['Пхукет','Паттайя','Самуи'],'Вьетнам':['Нячанг','Фукуок','Фантхьет'],'Мальдивы':[],'Сочи':['Адлер','Красная Поляна'],'Шри-Ланка':['Бентота','Хиккадува']};
  function d2(s){ var p=s.split('-'); return new Date(Date.UTC(+p[0], +p[1]-1, +p[2])); }
  function iso(d){ return d.toISOString().slice(0,10); }
  function addDays(s, n){ var d=d2(s); d.setUTCDate(d.getUTCDate()+n); return iso(d); }
  function daysBetween(a,b){ return Math.round((d2(b)-d2(a))/86400000)+1; }
  function fd(s){ var p=s.split('-'); return p[2]+'.'+p[1]; }
  function rangeText(d){
    var n = daysBetween(d.from, d.to);
    return fd(d.from) + '-' + fmtDate(d.to) + ' (' + n + ' дн.)';
  }
  var GRIP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
  var PEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

  function row(d, i, n){
    var ex = expired(d);
    var tag = ex ? '<span class="sv-tag sv-tag-exp">Отключено по сроку</span>' : (d.enabled ? (d.src === 'wait' ? '' : '<span class="sv-tag sv-tag-on">Обновляется</span>') : '<span class="sv-tag sv-tag-off">Выключено</span>');
    var origin = d.origin === 'suggested' ? '<span class="sv-tag sv-tag-sug">Принято из предложений</span>' : '';
    var upd = d.src === 'wait' ? '<span class="sv-tag sv-tag-wait">Ждёт очереди: доля фона на сегодня израсходована</span>' : '';
    var share = SHARE_BG ? Math.round(d.spend / SHARE_BG * 100) : 0;
    return '<div class="sv-row' + (d.enabled && !ex ? '' : ' sv-off') + '" draggable="true" data-id="' + d.id + '">' +
      '<div class="sv-order"><button type="button" class="sv-arrow" data-up aria-label="Выше"' + (i===0?' disabled':'') + '>▲</button><span class="sv-handle" title="Перетащить">' + GRIP + '</span><span class="sv-pos">' + (i+1) + '</span><button type="button" class="sv-arrow" data-down aria-label="Ниже"' + (i===n-1?' disabled':'') + '>▼</button></div>' +
      '<div class="sv-main"><div class="sv-title">' + esc(d.country) + ', вылет из ' + esc(cityGen(d.city)) + ' ' + tag + ' ' + origin + ' ' + upd + '</div>' +
      '<div class="sv-meta"><span>Даты вылета: ' + rangeText(d) + '</span>' + (d.resort ? '<span>Курорт: ' + esc(d.resort) + '</span>' : '') + '<span>Актуально до: ' + fmtDate(d.until) + '</span><span>Отелей с ценой: ' + d.hotels + '</span><span>Обновлено: ' + d.updated + '</span></div>' +
      (d.note ? '<div class="sv-note">' + esc(d.note) + '</div>' : '') +
      '<div class="sv-spend"><span class="sv-mini"><i style="width:' + Math.min(100, share*4) + '%"></i></span><span>Тратит сегодня ' + d.spend + ' запросов на ' + daysBetween(d.from, d.to) + ' дн. вылета, ' + share + ' % доли фона</span></div></div>' +
      '<div class="sv-acts"><button type="button" class="sv-switch" role="switch" aria-checked="' + (d.enabled && !ex ? 'true' : 'false') + '" aria-label="Обновлять направление" data-toggle></button><button type="button" class="sv-icon" data-edit aria-label="Изменить" title="Изменить">' + PEN + '</button></div></div>';
  }
  function cityGen(c){ return c === 'Москва' ? 'Москвы' : (c === 'Санкт-Петербург' ? 'Санкт-Петербурга' : c); }

  function renderBudget(){
    var bg = bgUsed(), used = bg + VISITORS + ACTUAL, left = SHARE_BG - bg;
    var pct = function(x){ return (x / BUDGET_TOTAL * 100).toFixed(1) + '%'; };
    $('#sv-budget').innerHTML = '<div><p class="sv-hint">Лимит источника на сегодня</p><div class="sv-bignum">' + used.toLocaleString('ru-RU') + ' <span style="font-size:15px;font-weight:500;color:#6b7280">из ' + BUDGET_TOTAL.toLocaleString('ru-RU') + '</span></div>' +
      '<div class="sv-bar"><i style="width:' + pct(VISITORS) + ';background:#2c5282"></i><i style="width:' + pct(bg) + ';background:#8b9e6b"></i><i style="width:' + pct(ACTUAL) + ';background:#c67a5c"></i></div>' +
      '<div class="sv-legend"><span style="--c:#2c5282">Поиск клиентов ' + VISITORS + '</span><span style="--c:#8b9e6b">Фон витрины ' + bg + ' из ' + SHARE_BG + '</span><span style="--c:#c67a5c">Уточнение цены ' + ACTUAL + '</span></div></div>' +
      '<div><p class="sv-hint">Доля фона для витрины на сегодня</p><div class="sv-bignum">' + (left > 0 ? 'осталось ' + left : 'израсходована') + '</div>' +
      '<p class="sv-hint" style="margin-top:6px">Если доли не хватает, сначала обновляются направления выше в списке. Остальные ждут следующего обновления и помечены «Ждёт очереди».</p>' +
      (bg > SHARE_BG * 0.9 ? '<div class="sv-warn">Включённых направлений много: нижние в списке могут не успевать обновляться.</div>' : '') + '</div>';
  }

  function render(){
    renderBudget();
    var list = $('#sv-list');
    var emptyBox = $('#sv-empty');
    if (!dirs.length) { list.innerHTML = ''; list.style.display = 'none'; emptyBox.classList.remove('hidden'); }
    else { list.style.display = ''; emptyBox.classList.add('hidden'); list.innerHTML = dirs.map(function(d,i){ return row(d, i, dirs.length); }).join(''); }
    $('#sv-count').textContent = dirs.length ? dirs.filter(function(d){ return d.enabled && !expired(d); }).length + ' обновляется, всего ' + dirs.length : '';
    var sb = $('#sv-sugs');
    if (!suggestions.length) { $('#sv-sug-block').classList.add('hidden'); }
    else {
      $('#sv-sug-block').classList.remove('hidden');
      sb.innerHTML = suggestions.map(function(s){
        var kind = s.kind === 'add' ? 'Добавить' : 'Отключить';
        return '<div class="sv-card sv-sug" data-sid="' + s.id + '"><div class="sv-title"><span class="sv-tag sv-tag-sug">' + kind + '</span> ' + esc(s.country) + ', вылет из ' + esc(cityGen(s.city)) + '</div>' +
          '<div class="sv-sug-why">' + esc(s.reason) + '</div><div class="sv-hint">Расход: ' + esc(s.effect) + '. Само не включится, пока вы не примете.</div>' +
          '<div class="sv-sug-acts"><button type="button" class="sv-btn sv-btn-p sv-btn-sm" data-accept>' + (s.kind === 'add' ? 'Принять' : 'Отключить') + '</button><button type="button" class="sv-btn sv-btn-s sv-btn-sm" data-reject>Отклонить</button></div></div>';
      }).join('');
    }
    $('#sv-sug-n').textContent = suggestions.length ? String(suggestions.length) : ''; var sn = $('#sv-side-n'); if (sn) { sn.textContent = String(suggestions.length); sn.style.display = suggestions.length ? '' : 'none'; }
    var lg = $('#sv-log-body');
    lg.innerHTML = log.length ? '<table><thead><tr><th>Когда</th><th>Кто</th><th>Что</th></tr></thead><tbody>' + log.map(function(l){ return '<tr><td>' + l.at + '</td><td>' + esc(l.who) + '</td><td>' + esc(l.what) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="sv-hint" style="margin-top:8px">Изменений пока нет.</p>';
  }

  function find(id){ return dirs.filter(function(d){ return d.id === id; })[0]; }
  function move(id, delta){
    var i = dirs.findIndex(function(d){ return d.id === id; }); var j = i + delta;
    if (j < 0 || j >= dirs.length) return;
    var t = dirs[i]; dirs[i] = dirs[j]; dirs[j] = t;
    addLog('Порядок: «' + t.country + ', вылет из ' + cityGen(t.city) + '» на ' + (j+1) + '-е место'); render();
  }

  document.addEventListener('click', function(e){
    var r = e.target.closest('.sv-row');
    if (r) {
      var id = +r.dataset.id, d = find(id);
      if (e.target.closest('[data-up]')) return move(id, -1);
      if (e.target.closest('[data-down]')) return move(id, 1);
      if (e.target.closest('[data-toggle]')) {
        if (expired(d)) { openForm(d, true); return; }
        d.enabled = !d.enabled;
        addLog((d.enabled ? 'Включила' : 'Выключила') + ' «' + d.country + ', вылет из ' + cityGen(d.city) + '»');
        render(); toast(d.enabled ? 'Направление включено' : 'Направление выключено');
        return;
      }
      if (e.target.closest('[data-edit]')) return openForm(d, false);
    }
    var s = e.target.closest('.sv-sug');
    if (s) {
      var sid = +s.dataset.sid, k = suggestions.findIndex(function(x){ return x.id === sid; }), sg = suggestions[k];
      if (e.target.closest('[data-accept]')) {
        if (sg.kind === 'add') { dirs.push({id:++idc, country:sg.country, city:sg.city, enabled:true, until:null, resort:'', from:TODAY, to:addDays(TODAY,14), origin:'suggested', note:'', hotels:0, updated:'ещё не обновлялось', spend:0, src:'ok'}); addLog('Приняла предложение: «' + sg.country + ', вылет из ' + cityGen(sg.city) + '»'); toast('Направление добавлено в конец списка'); }
        else { var t = find(sg.target); if (t) { dirs = dirs.filter(function(x){ return x !== t; }); } addLog('Приняла предложение отключить «' + sg.country + '»'); toast('Направление убрано из списка'); }
      } else if (e.target.closest('[data-reject]')) { addLog('Отклонила предложение: «' + sg.country + ', вылет из ' + cityGen(sg.city) + '»'); toast('Предложение отклонено'); }
      else return;
      suggestions.splice(k, 1); render();
    }
  });

  var dragId = null;
  document.addEventListener('dragstart', function(e){ var r = e.target.closest('.sv-row'); if (r) { dragId = +r.dataset.id; r.classList.add('dragging'); } });
  document.addEventListener('dragover', function(e){ var r = e.target.closest('.sv-row'); if (r && dragId) { e.preventDefault(); r.classList.add('dropover'); } });
  document.addEventListener('dragleave', function(e){ var r = e.target.closest('.sv-row'); if (r) r.classList.remove('dropover'); });
  document.addEventListener('drop', function(e){
    var r = e.target.closest('.sv-row'); if (!r || !dragId) return; e.preventDefault();
    var to = +r.dataset.id; if (to !== dragId) {
      var from = dirs.findIndex(function(d){ return d.id === dragId; }), j = dirs.findIndex(function(d){ return d.id === to; });
      var m = dirs.splice(from, 1)[0]; dirs.splice(j, 0, m);
      addLog('Порядок: «' + m.country + ', вылет из ' + cityGen(m.city) + '» на ' + (j+1) + '-е место');
    }
    dragId = null; render();
  });
  document.addEventListener('dragend', function(){ dragId = null; });

  var editing = null;
  var COUNTRIES = ['Турция','Египет','ОАЭ','Таиланд','Вьетнам','Мальдивы','Сочи','Шри-Ланка','Куба','Индонезия','Китай','Грузия','Армения','Узбекистан'];
  var CITIES = ['Москва','Санкт-Петербург','Казань','Екатеринбург','Новосибирск','Самара','Уфа','Краснодар','Минеральные Воды','Сочи','Калининград','Пермь'];
  var combos = {};
  function combo(fid, getList, onPick){
    var box = document.querySelector('[data-combo="' + fid + '"]');
    var inp = $('#' + fid + '-in'), hid = $('#' + fid), ul = $('#' + fid + '-opts'), err = $('#' + fid + '-err'), active = -1;
    function items(){
      var q = inp.value.trim().toLowerCase();
      if (hid.value && inp.value === hid.value) q = '';
      return getList().filter(function(x){ return x.toLowerCase().indexOf(q) >= 0; });
    }
    function paint(){
      var list = items();
      ul.innerHTML = list.length ? list.map(function(x, i){ return '<li role="option" data-v="' + esc(x) + '"' + (i === active ? ' class="act"' : '') + (x === hid.value ? ' aria-selected="true"' : '') + '>' + esc(x) + '</li>'; }).join('') : '<li class="none">В справочнике нет подходящих вариантов</li>';
    }
    function open(){ if (inp.disabled) return; active = -1; paint(); ul.classList.remove('hidden'); inp.setAttribute('aria-expanded', 'true'); }
    function close(){ ul.classList.add('hidden'); inp.setAttribute('aria-expanded', 'false'); }
    function pick(v){ hid.value = v; inp.value = v; err.classList.add('hidden'); inp.classList.remove('bad'); close(); if (onPick) onPick(v); }
    function settle(){
      close();
      if (inp.value === hid.value) return;
      var v = inp.value.trim().toLowerCase();
      var exact = getList().filter(function(x){ return x.toLowerCase() === v; })[0];
      if (exact) return pick(exact);
      hid.value = '';
      if (inp.value.trim()) { err.classList.remove('hidden'); inp.classList.add('bad'); }
    }
    inp.addEventListener('focus', open);
    inp.addEventListener('input', function(){ hid.value = ''; err.classList.add('hidden'); inp.classList.remove('bad'); active = -1; open(); });
    inp.addEventListener('keydown', function(ev){
      var list = items();
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); if (ul.classList.contains('hidden')) open(); active = Math.max(0, Math.min(list.length - 1, active + (ev.key === 'ArrowDown' ? 1 : -1))); paint(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); if (!ul.classList.contains('hidden') && active >= 0 && list[active]) pick(list[active]); else settle(); }
      else if (ev.key === 'Escape') close();
    });
    ul.addEventListener('mousedown', function(ev){ var li = ev.target.closest('li[data-v]'); if (li) { ev.preventDefault(); pick(li.dataset.v); } });
    inp.addEventListener('blur', function(){ setTimeout(settle, 120); });
    combos[fid] = {
      set: function(v){ hid.value = v || ''; inp.value = v || ''; err.classList.add('hidden'); inp.classList.remove('bad'); close(); },
      get: function(){ return hid.value; },
      text: function(){ return inp.value.trim(); },
      disable: function(x){ inp.disabled = x; },
      show: open
    };
  }
  combo('sv-country', function(){ return COUNTRIES; }, function(){ combos['sv-resort'].set(''); });
  combo('sv-city', function(){ return CITIES; });
  combo('sv-resort', function(){ var c = combos['sv-country'].get(); return ['Все курорты страны'].concat(RESORTS[c] || []); });
  function estimate(){
    var f = $('#sv-from').value, t = $('#sv-to').value;
    if (!f || !t || t < f) { $('#sv-estimate').textContent = ''; return; }
    var n = daysBetween(f, t);
    $('#sv-estimate').textContent = 'Оценка расхода: около ' + (Math.ceil(n / 14) * 90) + ' запросов в сутки из доли фона (' + n + ' дн.).';
  }
  window.svDatesEdited = estimate;
  function openForm(d, renew){
    editing = d || null;
    $('#sv-form-title').textContent = d ? (renew ? 'Продлить направление' : 'Изменить направление') : 'Новое направление';
    combos['sv-country'].set(d ? d.country : '');
    combos['sv-city'].set(d ? d.city : '');
    combos['sv-country'].disable(!!d); combos['sv-city'].disable(!!d);
    combos['sv-resort'].set(d && d.resort ? d.resort : 'Все курорты страны');
    $('#sv-until').value = d && !renew ? (d.until || '') : '';
    if (d && !renew) { $('#sv-from').value = d.from; $('#sv-to').value = d.to; }
    else { $('#sv-from').value = TODAY; $('#sv-to').value = addDays(TODAY, 14); }
    estimate();
    $('#sv-note-in').value = d ? d.note : '';
    $('#sv-enabled').checked = d ? (renew ? true : d.enabled) : true;
    $('#sv-modal').classList.remove('hidden');
  }
  function closeForm(){ $('#sv-modal').classList.add('hidden'); }
  window.svOpenAdd = function(){ openForm(null, false); };
  window.svClose = closeForm;
  window.svSave = function(){
    var until = $('#sv-until').value || null;
    if (until && until < TODAY) { toast('Дата «актуально до» уже прошла'); return; }
    var rf = $('#sv-from').value, rt = $('#sv-to').value;
    if (!rf || !rt) { toast('Укажите даты вылета'); return; }
    if (rt < rf) { toast('Дата «по» раньше даты «с»'); return; }
    if (daysBetween(rf, rt) > 92) { toast('Диапазон дат вылета не больше 92 дней'); return; }
    var resort = combos['sv-resort'].get();
    if (resort === 'Все курорты страны') resort = '';
    if (!editing) {
      if (!combos['sv-country'].get()) { toast(combos['sv-country'].text() ? 'Страна: выберите вариант из списка подсказок' : 'Выберите страну'); return; }
      if (!combos['sv-city'].get()) { toast(combos['sv-city'].text() ? 'Город вылета: выберите вариант из списка подсказок' : 'Выберите город вылета'); return; }
    }
    if (combos['sv-resort'].text() && !combos['sv-resort'].get()) { toast('Курорт: выберите вариант из списка подсказок'); return; }
    if (editing) {
      editing.until = until; editing.from = rf; editing.to = rt; editing.resort = resort; editing.note = $('#sv-note-in').value.trim(); editing.enabled = $('#sv-enabled').checked;
      addLog('Изменила «' + editing.country + ', вылет из ' + cityGen(editing.city) + '»: даты вылета ' + fd(rf) + '-' + fmtDate(rt) + ', актуально до ' + fmtDate(until));
      toast('Изменения сохранены');
    } else {
      var c = combos['sv-country'].get(), city = combos['sv-city'].get();
      if (dirs.some(function(d){ return d.country === c && d.city === city && (d.resort || '') === resort; })) { toast('Такое направление уже есть в списке'); return; }
      dirs.push({id:++idc, country:c, city:city, enabled:$('#sv-enabled').checked, until:until, origin:'manual', note:$('#sv-note-in').value.trim(), resort:resort, from:rf, to:rt, hotels:0, updated:'ещё не обновлялось', spend:0, src:'ok'});
      addLog('Добавила «' + c + ', вылет из ' + cityGen(city) + '»'); toast('Направление добавлено');
    }
    closeForm(); render();
  };
  var dd = $('#ddbtn'), mm = $('#mmbtn');
  if (dd) dd.addEventListener('click', function(){ $('#ddmenu').classList.toggle('hidden'); });
  if (mm) mm.addEventListener('click', function(){ $('#mmenu').classList.toggle('hidden'); });

  render();
  if (params.has('add')) openForm(null, false);
  if (params.has('search')) openForm(null, false);
  if (params.has('search')) { setTimeout(function(){ var i = $('#sv-country-in'); i.focus(); i.value = 'та'; i.dispatchEvent(new Event('input')); }, 50); }
  if (params.has('log')) $('#sv-log').open = true;
})();
