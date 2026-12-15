
(function () {
  'use strict';
  var ICONS = {"arrow-down":"<path d=\"M12 5v14\" /> <path d=\"m19 12-7 7-7-7\" />","arrow-left":"<path d=\"m12 19-7-7 7-7\" /> <path d=\"M19 12H5\" />","arrow-right":"<path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" />","arrow-up":"<path d=\"m5 12 7-7 7 7\" /> <path d=\"M12 19V5\" />","briefcase":"<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />","calendar":"<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","check-check":"<path d=\"M18 6 7 17l-5-5\" /> <path d=\"m22 10-7.5 7.5L13 16\" />","chevron-down":"<path d=\"m6 9 6 6 6-6\" />","chevron-left":"<path d=\"m15 18-6-6 6-6\" />","chevron-right":"<path d=\"m9 18 6-6-6-6\" />","circle-alert":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\" /> <line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\" />","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m16 9-5.5 5.5L8 12\" />","circle-user":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" /> <path d=\"M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662\" />","clipboard-list":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"M12 11h4\" /> <path d=\"M12 16h4\" /> <path d=\"M8 11h.01\" /> <path d=\"M8 16h.01\" />","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />","download":"<path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" />","external-link":"<path d=\"M15 3h6v6\" /> <path d=\"M10 14 21 3\" /> <path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\" />","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","file":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" />","file-archive":"<path d=\"M13.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v11.5\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M8 12v-1\" /> <path d=\"M8 18v-2\" /> <path d=\"M8 7V6\" /> <circle cx=\"8\" cy=\"20\" r=\"2\" />","file-spreadsheet":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M8 13h2\" /> <path d=\"M14 13h2\" /> <path d=\"M8 17h2\" /> <path d=\"M14 17h2\" />","file-text":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />","file-warning":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />","heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />","image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" />","layout-dashboard":"<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" />","list":"<path d=\"M3 5h.01\" /> <path d=\"M3 12h.01\" /> <path d=\"M3 19h.01\" /> <path d=\"M8 5h13\" /> <path d=\"M8 12h13\" /> <path d=\"M8 19h13\" />","loader-circle":"<path d=\"M21 12a9 9 0 1 1-6.219-8.56\" />","log-out":"<path d=\"m16 17 5-5-5-5\" /> <path d=\"M21 12H9\" /> <path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" />","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" />","map-pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />","menu":"<path d=\"M4 5h16\" /> <path d=\"M4 12h16\" /> <path d=\"M4 19h16\" />","message-circle":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />","paperclip":"<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\" />","plus":"<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />","refresh-cw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /> <path d=\"M8 16H3v5\" />","search":"<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />","send":"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /> <path d=\"M20.7 3.3 9.34 14.66\" />","shield-alert":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"M12 8v4\" /> <path d=\"M12 16h.01\" />","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" />","sticky-note":"<path d=\"M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z\" /> <path d=\"M15 3v5a1 1 0 0 0 1 1h5\" />","text":"<path d=\"M21 5H3\" /> <path d=\"M15 12H3\" /> <path d=\"M17 19H3\" />","upload":"<path d=\"M12 3v12\" /> <path d=\"m17 8-5-5-5 5\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />","view":"<path d=\"M21 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M21 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2\" /> <circle cx=\"12\" cy=\"12\" r=\"1\" /> <path d=\"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0\" />"};
  function ic(n, s, c) {
    var p = ICONS[n] || '';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (c ? ' class="' + c + '"' : '') + ' aria-hidden="true">' + p + '</svg>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var P = new URLSearchParams(location.search);
  var B = document.body.dataset;
  var ROLE = B.role || 'manager';
  var MODE = B.mode || 'messages';
  var MANAGER = 'Анна Орлова';
  var CLIENT = 'Сергей Иванов';

  function hl(text, q, idx, base) {
    var t = esc(text);
    if (!q) return t;
    var re = new RegExp('(' + q.replace(/[.*+?^$@{}()|[\]\\]/g, '\\$&') + ')', 'gi');
    var n = base || 0;
    return t.replace(re, function (m) {
      var cur = idx !== undefined && idx === n;
      n++;
      return '<mark data-cur="' + (cur ? '1' : '0') + '" class="rounded px-0.5 ' + (cur ? 'bg-terracotta text-white' : 'bg-terracotta/30 text-inherit') + '">' + m + '</mark>';
    });
  }

  var BK = {
    '1051': { id: '1051', title: 'Сочи, 5 ночей', days: 5, status: 'Новая', date: '12 декабря', created: '12 декабря 2026' },
    '1042': { id: '1042', title: 'Анталья, 7 ночей', days: 7, status: 'В работе', date: '10 декабря', created: '10 декабря 2026' },
    '0987': { id: '0987', title: 'Египет, Хургада, 10 ночей', days: 10, status: 'Завершена', date: '14 марта', created: '14 марта 2026', old: true },
    '0961': { id: '0961', title: 'Грузия, Тбилиси, 4 ночи', days: 4, status: 'Отменена', date: '2 февраля', created: '2 февраля 2026', old: true }
  };
  var BK_ORDER = ['1051', '1042', '0987', '0961'];

  var IVANOV = [
    { id: 101, day: '14 марта', by: 'client', time: '11:02', text: 'Здравствуйте! Интересует Египет в апреле, что посоветуете?', st: 'read', bk: '0987' },
    { id: 102, day: '14 марта', by: 'manager', author: 'Анна Орлова', time: '11:30', text: 'Добрый день! Подберу варианты в Хургаде, вернусь с предложением.', st: 'read', bk: '0987' },
    { id: 103, day: '25 марта', by: 'client', time: '16:40', text: 'Спасибо, всё понравилось, обязательно вернёмся к вам!', st: 'read', bk: '0987' },
    { id: 1, day: '9 декабря', by: 'client', time: '14:05', text: 'Здравствуйте! Хотим в Турцию в мае, подскажите, как лучше?', st: 'read', bk: null },
    { id: 2, day: '9 декабря', by: 'manager', author: 'Анна Орлова', time: '14:20', text: 'Здравствуйте! Уточню даты и бюджет, пришлю варианты.', st: 'read', bk: null },
    { id: 3, day: '10 декабря', by: 'client', time: '18:02', text: 'Подскажите, можно ли в Анталью на неделю позже?', st: 'read', bk: null },
    { id: 4, day: '10 декабря', by: 'system', time: '18:24', text: '', bk: '1042', sys: '1042' },
    { id: 41, day: '10 декабря', by: 'manager', author: 'Анна Орлова', time: '18:26', text: 'Создала заявку по вашему запросу, дальше работаем в ней.', st: 'read', bk: '1042' },
    { id: 42, day: '12 декабря', by: 'system', time: '10:05', text: '', bk: '1051', sys: '1051' },
    { id: 43, day: '12 декабря', by: 'client', time: '10:12', text: 'А можно ещё посмотреть Сочи на майские?', st: 'read', bk: '1051' },
    { id: 44, day: '12 декабря', by: 'manager', author: 'Анна Орлова', time: '10:40', text: 'Да, завела вторую заявку по Сочи, пришлю варианты.', st: 'read', bk: '1051' },
    { id: 5, day: 'Сегодня', by: 'client', time: '09:14', text: 'Вот отель, который понравился', st: 'read', bk: '1042', files: [{ kind: 'image', name: 'Отель_Сиде.jpg', size: '2,4 МБ' }] },
    { id: 6, day: 'Сегодня', by: 'client', time: '09:15', text: 'Паспорт отправил', st: 'read', bk: '1042', files: [{ kind: 'pdf', name: 'Скан паспорта.pdf', size: '1,2 МБ', scan: 'ok' }] },
    { id: 7, day: 'Сегодня', by: 'manager', author: 'Анна Орлова', time: '09:20', text: 'Спасибо! Подготовлю предложение сегодня до обеда.', st: 'read', bk: '1042' },
    { id: 8, day: 'Сегодня', by: 'manager', author: 'Анна Орлова', time: '09:31', text: 'Пока готовлю, посмотрите памятку туристу.', st: 'sent', bk: '1042', files: [{ kind: 'doc', name: 'Памятка туристу.docx', size: '340 КБ', scan: 'ok' }] },
    { id: 9, day: 'Сегодня', by: 'client', time: '09:36', text: 'Заполнил анкету', st: 'read', bk: '1042', files: [{ kind: 'exe', name: 'Анкета_туриста.exe', size: '3,1 МБ', scan: 'blocked' }] },
    { id: 10, day: 'Сегодня', by: 'manager', author: 'Игорь Волков', time: '09:38', text: 'Анна сейчас готовит предложение, я помогу с визой: анкету в таком формате открыть нельзя, пришлите, пожалуйста, в Word или PDF.', st: 'sent', bk: '1042' },
    { id: 11, day: 'Сегодня', by: 'manager', author: 'Игорь Волков', time: '09:40', text: '', st: 'sent', bk: '1042', files: [{ kind: 'zip', name: 'Документы для визы.zip', size: '18,4 МБ', scan: 'checking' }] },
    { id: 12, day: 'Сегодня', by: 'manager', author: 'Игорь Волков', time: '09:42', text: 'Список документов для визы пришлю следом.', st: 'read', bk: '1042' },
    { id: 14, day: 'Сегодня', by: 'manager', author: 'Анна Орлова', time: '09:43', text: 'Нужна ли вам страховка?', st: 'sending', bk: '1042' },
    { id: 13, day: 'Сегодня', by: 'manager', author: 'Анна Орлова', time: '09:44', text: 'Напомню про срок оплаты до пятницы.', st: 'failed', bk: '1042' }
  ];
  var CHATS = [
    { id: 'ivanov', name: 'Сергей Иванов', mine: true, online: true, typing: P.get('typing') !== '0', bks: ['1051', '1042', '0987', '0961'], unread: 2, msgs: IVANOV, prev: { text: 'Заполнил анкету', time: '09:36', by: 'client' } },
    { id: 'smirnova', name: 'Елена Смирнова', mine: true, online: true, typing: false, bks: ['1051'], unread: 0, msgs: [
      { id: 1, day: 'Сегодня', by: 'client', time: '08:10', text: 'Добрый день! Можно ли поменять отель на более тихий?', st: 'read', bk: '1051' },
      { id: 2, day: 'Сегодня', by: 'manager', author: 'Анна Орлова', time: '08:25', text: 'Конечно, подберу два варианта на выбор.', st: 'read', bk: '1051' }
    ], prev: { text: 'Конечно, подберу два варианта на выбор.', time: '08:25', by: 'manager', author: 'Анна Орлова', st: 'read' }, listTyping: true },
    { id: 'kuznetsov', name: 'Дмитрий Кузнецов', mine: false, lead: null, online: false, seen: 'был сегодня в 08:52', typing: false, bks: [], unread: 1, msgs: [
      { id: 1, day: 'Сегодня', by: 'client', time: '08:50', text: 'Здравствуйте! Хотим в Грузию в мае, подскажете, с чего начать?', st: 'read', bk: null }
    ], prev: { text: 'Здравствуйте! Хотим в Грузию в мае, подскажете, с чего начать?', time: '08:50', by: 'client' } },
    { id: 'petrova', name: 'Ольга Петрова', mine: true, online: false, seen: 'был вчера в 21:14', typing: false, bks: ['1042'], unread: 0, msgs: [
      { id: 1, day: 'Вчера', by: 'manager', author: 'Анна Орлова', time: '17:00', text: 'Ваучеры во вложении, хорошей поездки!', st: 'read', bk: '1042', files: [{ kind: 'pdf', name: 'Ваучер.pdf', size: '640 КБ', scan: 'ok' }] }
    ], prev: { text: 'Ваучер.pdf', time: 'Вчера', by: 'manager', author: 'Анна Орлова', st: 'read', file: true } },
    { id: 'morozov', name: 'Павел Морозов', mine: false, lead: null, online: false, seen: 'был 12 декабря', typing: false, bks: [], unread: 0, msgs: [
      { id: 1, day: '12 декабря', by: 'client', time: '16:00', text: 'Принято, спасибо', st: 'read', bk: null }
    ], prev: { text: 'Принято, спасибо', time: '12 дек', by: 'client' } },
    { id: 'sokolova', name: 'Татьяна Соколова', mine: false, lead: 'Игорь Волков', online: false, seen: 'был сегодня в 09:02', bks: ['1051'], unread: 0, msgs: [
      { id: 1, day: 'Сегодня', by: 'client', time: '09:00', text: 'Когда придёт подтверждение от оператора?', st: 'read', bk: '1051' },
      { id: 2, day: 'Сегодня', by: 'manager', author: 'Игорь Волков', time: '09:12', text: 'Ожидаем ответ до обеда, сообщу сразу.', st: 'read', bk: '1051' }
    ], prev: { text: 'Ожидаем ответ до обеда, сообщу сразу.', time: '09:12', by: 'manager', author: 'Игорь Волков', st: 'read' } },
    { id: 'lebedeva', name: 'Ирина Лебедева', mine: false, lead: null, online: true, bks: [], unread: 1, msgs: [
      { id: 1, day: 'Сегодня', by: 'client', time: '09:33', text: 'Здравствуйте! Хочу узнать про горящие туры на выходные.', st: 'read', bk: null }
    ], prev: { text: 'Здравствуйте! Хочу узнать про горящие туры на выходные.', time: '09:33', by: 'client' } },
    { id: 'kim', name: 'Андрей Ким', mine: false, lead: 'Мария Белова', online: true, bks: [], unread: 0, msgs: [
      { id: 1, day: 'Сегодня', by: 'client', time: '07:45', text: 'Скиньте, пожалуйста, программу тура', st: 'read', bk: null }
    ], prev: { text: 'Скиньте, пожалуйста, программу тура', time: '07:45', by: 'client' } },
    { id: 'nikitin', name: 'Максим Никитин', mine: false, lead: 'Игорь Волков', online: false, seen: 'был вчера', bks: [], unread: 0, msgs: [
      { id: 1, day: 'Вчера', by: 'manager', author: 'Игорь Волков', time: '15:20', text: 'Договор во вложении', st: 'read', bk: null, files: [{ kind: 'doc', name: 'Договор.docx', size: '120 КБ', scan: 'ok' }] }
    ], prev: { text: 'Договор.docx', time: 'Вчера', by: 'manager', author: 'Игорь Волков', st: 'read', file: true } }
  ];
  if (ROLE === 'client') {
    CHATS = [{ id: 'orlova', name: MANAGER, lead: MANAGER, mine: true, online: true, typing: P.get('typing') !== '0', bks: ['1051', '1042', '0987', '0961'], unread: 1, msgs: IVANOV, prev: { text: 'Анна сейчас готовит предложение, я помогу с визой: анкету в таком формате открыть нельзя, пришлите, пожалуйста, в Word или PDF.', time: '09:38', by: 'manager', author: 'Игорь Волков' } }];
    if (P.get('empty')) { CHATS = [{ id: 'new', name: 'Турагентство', lead: null, isNew: true, mine: true, online: false, typing: false, bks: [], unread: 0, msgs: [], prev: { text: 'Напишите нам, заявка не нужна', time: '', by: 'client' } }]; }
  }

  var S = {
    tab: P.get('tab') === 'all' ? 'all' : 'mine',
    chat: P.get('chat') || (ROLE === 'client' ? (P.get('empty') ? 'new' : 'orlova') : 'ivanov'),
    view: P.get('view') === 'dialog' ? 'dialog' : 'list',
    q: P.get('q') || '',
    find: P.get('find') || '',
    findIdx: 0,
    menu: P.has('attach'),
    pend: P.has('attach'),
    lightbox: P.has('lightbox'),
    drop: P.has('drop'),
    allBk: MODE === 'booking' ? false : true,
    flt: 'all',
    jumpOpen: P.has('jump'),
    goto: P.get('goto') || '',
    hl: null,
    notice: false
  };
  if (P.get('chat')) S.view = 'dialog';
  if (P.get('find')) S.view = 'dialog';
  if (MODE === 'booking') S.view = 'dialog';
  if (P.get('tab') === 'all' && !P.get('chat')) S.chat = 'lebedeva';

  function chatById(id) { return CHATS.filter(function (c) { return c.id === id; })[0]; }
  function ownBy() { return ROLE === 'client' ? 'client' : 'manager'; }
  function initials(n) { return n.split(' ').slice(0, 2).map(function (w) { return w.charAt(0); }).join(''); }
  function avatar(name, size, dot) {
    var sz = size === 'lg' ? 'h-12 w-12 text-base' : size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';
    return '<span class="relative inline-flex shrink-0"><span class="flex items-center justify-center rounded-full bg-primary font-heading font-semibold text-white ' + sz + '">' + esc(initials(name)) + '</span>' +
      (dot ? '<span class="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"></span>' : '') + '</span>';
  }
  function ticks(st, own) {
    if (st === 'read') return '<span title="' + (ROLE === 'client' ? 'Прочитано агентством' : 'Прочитано клиентом') + '" class="inline-flex">' + ic('check-check', 15, own ? 'text-sky-200' : 'text-sky-500') + '</span>';
    if (st === 'sent') return ic('check', 15, 'opacity-70');
    if (st === 'sending') return ic('clock', 13, 'opacity-70');
    return '';
  }
  function visibleChats() {
    var q = S.q.toLowerCase();
    return CHATS.filter(function (c) {
      if (ROLE !== 'client' && S.tab === 'mine' && !c.mine) return false;
      if (!q) return true;
      return c.name.toLowerCase().indexOf(q) >= 0 || (c.lead || '').toLowerCase().indexOf(q) >= 0;
    });
  }
  function hits() {
    var q = S.q.toLowerCase(); var out = [];
    if (!q) return out;
    CHATS.forEach(function (c) {
      if (ROLE !== 'client' && S.tab === 'mine' && !c.mine) return;
      c.msgs.forEach(function (m) {
        var t = (m.text || '') + ' ' + (m.files || []).map(function (f) { return f.name; }).join(' ');
        if (t.toLowerCase().indexOf(q) >= 0) out.push({ c: c, m: m, t: m.text || (m.files[0] && m.files[0].name) });
      });
    });
    return out;
  }

  /* ---------- список ---------- */
  function rowHTML(c) {
    var active = c.id === S.chat;
    var pv = c.prev;
    var line;
    if (c.typing || c.listTyping) line = '<span class="font-medium text-primary">печатает…</span>';
    else {
      var own = pv.by === ownBy();
      line = (own ? '<span class="shrink-0">' + ticks(pv.st || 'read', false) + '</span>' : '') +
        (pv.file ? ic('paperclip', 13, 'shrink-0') : '') +
        '<span class="truncate">' + (pv.by === 'manager' ? '<span class="text-warm-gray">' + esc(pv.author === MANAGER && ROLE !== 'client' ? 'Вы' : (pv.author || '').split(' ')[0]) + ': </span>' : '') + esc(pv.text) + '</span>';
    }
    var chips = '';
    if (ROLE !== 'client') {
      if (!c.bks.length) chips += '<span class="rounded-full bg-olive/15 px-2 py-0.5 text-[11px] font-medium text-olive-dark">Без заявки</span>';
      c.bks.forEach(function (b) { chips += '<span class="rounded-full bg-sand px-2 py-0.5 text-[11px] font-medium text-dark/70">#' + b + '</span>'; });
    }
    var name = c.name;
    var sub = ROLE === 'client' ? (c.lead ? '<span class="text-[11px] text-warm-gray">Ваш менеджер</span>' : '') : (S.tab === 'all' && c.lead ? '<span class="flex items-center gap-1 text-[11px] text-warm-gray">' + ic('user', 12) + 'Менеджер: ' + esc(c.lead) + '</span>' : '');
    return '<button type="button" data-act="open" data-id="' + c.id + '" class="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors ' + (active ? 'bg-primary/5 md:border-l-4 md:border-l-primary md:pl-3' : 'hover:bg-cream/70') + '">' +
      avatar(name, 'md', c.online) +
      '<span class="min-w-0 flex-1"><span class="flex items-baseline justify-between gap-2"><span class="truncate text-sm font-semibold text-dark">' + esc(name) + '</span><span class="shrink-0 text-[11px] ' + (c.unread ? 'font-semibold text-primary' : 'text-warm-gray') + '">' + esc(pv.time) + '</span></span>' +
      '<span class="mt-0.5 flex items-center gap-1 text-sm text-dark/70">' + line + '</span>' +
      '<span class="mt-1 flex flex-wrap items-center gap-1.5">' + sub + chips + '</span></span>' +
      (c.unread ? '<span class="mt-5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">' + c.unread + '</span>' : '') +
      '</button>';
  }
  function listHTML() {
    var cs = visibleChats();
    var mineCount = CHATS.filter(function (c) { return c.mine; }).length;
    var unreadMine = CHATS.filter(function (c) { return c.mine; }).reduce(function (a, c) { return a + c.unread; }, 0);
    var tabs = '';
    if (ROLE !== 'client') {
      var tb = function (id, label, badge) {
        var on = S.tab === id;
        return '<button type="button" data-act="tab" data-id="' + id + '" class="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-sm font-medium transition-colors ' + (on ? 'bg-white text-primary shadow-card' : 'text-dark/60 hover:text-dark') + '">' + label +
          (badge ? '<span class="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">' + badge + '</span>' : '') + '</button>';
      };
      tabs = '<div class="mt-3 flex gap-1 rounded-xl bg-sand p-1" role="tablist" aria-label="Список чатов">' + tb('mine', 'Мои', unreadMine) + tb('all', 'Общие', CHATS.filter(function (c) { return !c.mine; }).reduce(function (a, c) { return a + c.unread; }, 0)) + '</div>';
      if (S.tab === 'all') tabs += '<p class="mt-2 flex items-start gap-1.5 text-xs text-warm-gray">' + ic('eye', 14, 'mt-0.5 shrink-0') + 'Все чаты агентства, в том числе новые клиенты без заявки. Писать может любой менеджер.</p>';
    }
    var h = hits();
    var body = '';
    if (!cs.length && !h.length) {
      body = '<div class="flex min-h-[30vh] flex-col items-center justify-center px-6 text-center"><span class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sand text-warm-gray">' + ic('search', 22) + '</span><p class="font-heading font-semibold text-dark">Ничего не найдено</p><p class="mt-1 text-sm text-warm-gray">Проверьте написание или поищите по другому слову</p></div>';
    } else {
      if (S.q && cs.length) body += '<p class="px-4 pb-1 pt-3 text-xs font-medium text-warm-gray">Чаты</p>';
      body += cs.map(rowHTML).join('');
      if (S.q && h.length) {
        body += '<p class="px-4 pb-1 pt-4 text-xs font-medium text-warm-gray">Сообщения · ' + h.length + '</p>';
        body += h.map(function (x) {
          return '<button type="button" data-act="open" data-id="' + x.c.id + '" class="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left hover:bg-cream/70">' + avatar(x.c.name, 'sm') +
            '<span class="min-w-0 flex-1"><span class="flex items-baseline justify-between gap-2"><span class="truncate text-sm font-semibold text-dark">' + esc(x.c.name) + '</span><span class="shrink-0 text-[11px] text-warm-gray">' + esc(x.m.day) + ', ' + x.m.time + '</span></span>' +
            '<span class="mt-0.5 block truncate text-sm text-dark/70">' + hl(x.t, S.q) + '</span></span></button>';
        }).join('');
      }
    }
    var empty = ROLE === 'client' && !CHATS.length;
    if (empty) body = '<button type="button" data-act="noop" class="flex w-full items-start gap-3 bg-primary/5 px-4 py-3 text-left">' + avatar('Агентство TravelAgency', 'md') + '<span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold text-dark">Агентство TravelAgency</span><span class="mt-0.5 block text-sm text-dark/70">Напишите нам, заявка не нужна</span></span></button>';
    return '<div class="flex h-full min-h-0 flex-col">' +
      '<div class="shrink-0 border-b border-sand px-4 pb-3 pt-4"><h1 class="font-heading text-xl font-bold text-dark">Сообщения</h1>' +
      '<label class="relative mt-3 block"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-warm-gray">' + ic('search', 18) + '</span>' +
      '<input data-act="q" value="' + esc(S.q) + '" placeholder="Поиск чатов и сообщений" aria-label="Поиск по чатам и сообщениям" class="w-full rounded-xl border border-sand bg-cream py-2.5 pl-10 pr-9 text-sm text-dark outline-none transition-colors placeholder:text-warm-gray focus:border-primary focus:ring-2 focus:ring-primary/20">' +
      (S.q ? '<button type="button" data-act="qclear" aria-label="Очистить поиск" class="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-warm-gray hover:bg-sand">' + ic('x', 16) + '</button>' : '') + '</label>' + tabs + '</div>' +
      '<div class="min-h-0 flex-1 divide-y divide-sand/70 overflow-y-auto">' + body + '</div></div>';
  }

  /* ---------- диалог ---------- */
  function fileHTML(f, own) {
    var kindIcon = { pdf: 'file-text', doc: 'file-text', zip: 'file-archive', exe: 'file-warning', xls: 'file-spreadsheet' }[f.kind] || 'file';
    if (f.kind === 'image') {
      return '<button type="button" data-act="lightbox" class="group relative mb-1 block w-full max-w-[300px] cursor-zoom-in overflow-hidden rounded-xl" aria-label="Открыть фото ' + esc(f.name) + '">' +
        '<svg viewBox="0 0 300 200" class="block aspect-[3/2] w-full" role="img" aria-label="Фото отеля (тестовое изображение)"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DB7E6"/><stop offset="1" stop-color="#F6E3C2"/></linearGradient></defs><rect width="300" height="200" fill="url(#sky)"/><circle cx="230" cy="52" r="22" fill="#FBE29A"/><rect y="120" width="300" height="80" fill="#3B8FB8"/><path d="M0 128 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 V150 H0Z" fill="#5BA9CC"/><rect x="40" y="70" width="90" height="60" fill="#FDF8F0"/><rect x="50" y="82" width="14" height="14" fill="#C67A5C"/><rect x="72" y="82" width="14" height="14" fill="#C67A5C"/><rect x="94" y="82" width="14" height="14" fill="#C67A5C"/><rect x="40" y="62" width="90" height="8" fill="#A8624A"/></svg>' +
        '<span class="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-dark/60 to-transparent px-3 pb-2 pt-6 text-[11px] text-white"><span class="truncate">' + esc(f.name) + '</span><span>' + f.size + '</span></span></button>';
    }
    var scan = '';
    if (f.scan === 'ok') scan = '<span class="mt-0.5 flex items-center gap-1 text-[11px] ' + (own ? 'text-white/80' : 'text-emerald-700') + '">' + ic('shield-check', 13) + 'Проверен</span>';
    if (f.scan === 'checking') scan = '<span class="mt-0.5 flex items-center gap-1 text-[11px] ' + (own ? 'text-white/80' : 'text-warm-gray') + '">' + ic('loader-circle', 13, 'animate-spin') + 'Проверяется, скачать пока нельзя</span>';
    if (f.scan === 'blocked') {
      return '<div class="mb-1 flex max-w-[320px] items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-dark" role="alert"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">' + ic('shield-alert', 20) + '</span><span class="min-w-0"><span class="block truncate text-sm font-medium">' + esc(f.name) + '</span><span class="block text-xs text-warm-gray">' + f.size + '</span><span class="mt-1 block text-xs font-medium text-red-600">Заблокирован: найдено вредоносное содержимое. Файл удалён, собеседнику он недоступен.</span></span></div>';
    }
    return '<div class="mb-1 flex max-w-[320px] items-center gap-3 rounded-xl p-2.5 ' + (own ? 'bg-white/15' : 'bg-white') + '"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ' + (own ? 'bg-white/20 text-white' : 'bg-sand text-primary') + '">' + ic(kindIcon, 20) + '</span>' +
      '<span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">' + esc(f.name) + '</span><span class="block text-xs ' + (own ? 'text-white/70' : 'text-warm-gray') + '">' + f.size + '</span>' + scan + '</span>' +
      (f.scan === 'checking' ? '' : '<a href="#" data-act="noop" aria-label="Скачать ' + esc(f.name) + '" title="Файл скачивается, а не открывается в браузере" class="shrink-0 rounded-full p-2 ' + (own ? 'hover:bg-white/20' : 'text-primary hover:bg-sand') + '">' + ic('download', 18) + '</a>') + '</div>';
  }
  function sysCardHTML(m) {
    var b = BK[m.sys];
    var on = S.hl && S.hl === 'msg' + m.id;
    return '<div class="flex justify-center py-1"><div data-msg="' + m.id + '" data-sys="' + b.id + '" class="w-full max-w-sm rounded-[16px] bg-white px-4 py-3 shadow-card transition-shadow duration-500 ' + (on ? 'bj-hl' : '') + '">' +
      '<div class="flex items-start gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand text-primary">' + ic('clipboard-list', 20) + '</span>' +
      '<span class="min-w-0 flex-1"><span class="block text-xs font-medium text-warm-gray">Создана заявка</span><span class="block break-words font-heading text-base font-semibold text-dark">' + esc(b.title) + '</span>' +
      '<span class="mt-1 block text-sm text-dark/80">' + b.days + ' ' + (b.days >= 5 ? 'дней' : 'дня') + '</span><span class="mt-0.5 block text-sm text-warm-gray">' + esc(b.created) + '</span></span></div>' +
      '<a href="booking-client.html" class="mt-3 inline-flex rounded-full px-1 py-1 text-sm font-medium text-primary hover:underline">Открыть заявку</a></div></div>';
  }
  function bubbleHTML(m, first, last, mi) {
    if (m.sys) return sysCardHTML(m);
    var own = m.by === ownBy();
    var c = chatById(S.chat) || {};
    var ml = (m.text ? 1 : 0);
    var txt = m.text ? '<p class="whitespace-pre-wrap break-words text-sm leading-relaxed">' + (S.find ? hl(m.text, S.find, mi.cur, mi.base) : esc(m.text)) + '</p>' : '';
    var files = (m.files || []).map(function (f) { return fileHTML(f, own); }).join('');
    var card = '';
    if (m.card) {
      var b = BK[m.card];
      card = '<div class="mb-1.5 flex items-center gap-3 rounded-xl border ' + (own ? 'border-white/25 bg-white/10' : 'border-sand bg-white') + ' p-2.5"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ' + (own ? 'bg-white/20' : 'bg-sand text-primary') + '">' + ic('briefcase', 18) + '</span><span class="min-w-0 flex-1"><span class="block text-sm font-semibold">Заявка #' + b.id + '</span><span class="block text-xs ' + (own ? 'text-white/75' : 'text-warm-gray') + '">' + esc(b.title) + ' · ' + b.status + '</span></span><a href="booking-client.html" class="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ' + (own ? 'hover:bg-white/20' : 'text-primary hover:bg-sand') + '">Открыть' + ic('external-link', 13) + '</a></div>';
    }
    var meta = '<span class="float-right ml-3 mt-1 flex items-center gap-1 text-[11px] ' + (own ? 'text-white/75' : 'text-warm-gray') + '">' + m.time + (own ? ticks(m.st, true) : '') + '</span>';
    var radius = own ? 'rounded-2xl ' + (last ? 'rounded-br-sm' : '') : 'rounded-2xl ' + (last ? 'rounded-bl-sm' : '');
    var bubble = '<div class="' + radius + ' px-3 py-2 ' + (own ? 'bg-primary text-white' : 'bg-sand text-dark') + '">' + card + files + txt + (m.st === 'failed' ? '' : '<span class="clear-both"></span>') + meta + '<span class="block clear-both"></span></div>';
    var failed = m.st === 'failed' ? '<button type="button" data-act="noop" class="mt-1 flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 hover:underline">' + ic('circle-alert', 14) + 'Не отправлено. Повторить' + ic('refresh-cw', 13) + '</button>' : '';
    var sending = m.st === 'sending' ? '<p class="mt-1 text-right text-[11px] text-warm-gray">Отправляется…</p>' : '';
    var who = '';
    var authorName = m.by === 'manager' ? (m.author || MANAGER) : (ROLE === 'client' ? CLIENT : ((chatById(S.chat) || {}).name || CLIENT));
    if (first && (m.by === 'manager' || !own)) who = '<p class="mb-0.5 text-xs font-medium ' + (own ? 'text-right ' : '') + (m.by === 'manager' && m.author && m.author !== MANAGER ? 'text-terracotta-dark' : 'text-warm-gray') + '">' + esc(authorName) + (own && authorName === MANAGER ? ' <span class="font-normal">(вы)</span>' : '') + '</p>';
    var av;
    if (own) av = '';
    else if (last) av = '<span class="mt-auto shrink-0">' + avatar(authorName, 'sm') + '</span>';
    else av = '<span class="w-8 shrink-0"></span>';
    var hlw = S.hl && S.hl === 'msg' + m.id ? ' bj-hl-msg' : '';
    return '<div data-msg="' + m.id + '" class="flex gap-2' + hlw + ' ' + (own ? 'flex-row-reverse' : 'flex-row') + '">' + av + '<div class="max-w-[85%] md:max-w-[72%] ' + (own ? 'flex flex-col items-end' : '') + '">' + who + bubble + failed + sending + '</div></div>';
  }
  function filterMsgs(c) {
    var ms = c.msgs;
    if (ROLE === 'client') ms = ms.filter(function (m) { return !(m.by === 'manager' && (m.st === 'sending' || m.st === 'failed')); });
    if (MODE === 'booking' && !S.allBk) ms = ms.filter(function (m) { return m.bk === '1042'; });
    return ms;
  }
  function findMatches(ms) {
    var q = S.find.toLowerCase(); var res = [];
    if (!q) return res;
    ms.forEach(function (m) {
      var n = ((m.text || '').toLowerCase().split(q).length - 1);
      var fn = (m.files || []).some(function (f) { return f.name.toLowerCase().indexOf(q) >= 0; });
      for (var i = 0; i < n; i++) res.push({ id: m.id, k: 'text' });
      if (fn && n === 0) res.push({ id: m.id, k: 'file' });
    });
    return res;
  }
  function messagesHTML(c) {
    var ms = filterMsgs(c);
    var matches = findMatches(ms);
    if (S.findIdx >= matches.length) S.findIdx = 0;
    var out = ''; var lastDay = null; var lastBk = undefined; var cnt = 0;
    ms.forEach(function (m, i) {
      if (m.day !== lastDay) { out += '<div class="flex justify-center pt-2"><span class="rounded-full bg-sand px-3 py-1 text-xs font-medium text-warm-gray">' + m.day + '</span></div>'; lastDay = m.day; lastBk = undefined; }
      if (m.bk !== lastBk && (S.allBk || MODE !== 'booking') && c.bks.length) {
        out += '<div class="flex justify-center"><span class="flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-1 text-xs font-medium ' + (m.bk ? 'text-primary' : 'text-olive-dark') + '">' + ic(m.bk ? 'briefcase' : 'message-circle', 13) + (m.bk ? 'Заявка #' + m.bk + ' · ' + BK[m.bk].title : 'Разговор без заявки') + '</span></div>';
      }
      lastBk = m.bk;
      var prev = ms[i - 1], next = ms[i + 1];
      var first = !prev || prev.by !== m.by || prev.author !== m.author || prev.day !== m.day || prev.bk !== m.bk;
      var last = !next || next.by !== m.by || next.author !== m.author || next.day !== m.day || next.bk !== m.bk;
      var base = cnt; cnt += (m.text || '').toLowerCase().split(S.find.toLowerCase() || '\u0000').length - 1;
      var curLocal = S.find && matches[S.findIdx] && matches[S.findIdx].id === m.id ? S.findIdx - base : undefined;
      out += bubbleHTML(m, first, last, { cur: curLocal, base: 0 });
    });
    if (c.typing) out += '<div class="flex items-end gap-2">' + avatar(ROLE === 'client' ? MANAGER : c.name, 'sm') + '<div class="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-sand px-4 py-3" aria-label="печатает"><span class="h-2 w-2 animate-bounce rounded-full bg-warm-gray"></span><span class="h-2 w-2 animate-bounce rounded-full bg-warm-gray [animation-delay:150ms]"></span><span class="h-2 w-2 animate-bounce rounded-full bg-warm-gray [animation-delay:300ms]"></span></div></div>';
    return { html: out, matches: matches };
  }
  function composerHTML(c) {
    var pend = '';
    if (S.pend) {
      pend = '<div class="flex gap-2 overflow-x-auto px-4 pt-3">' +
        '<div class="flex w-56 shrink-0 items-center gap-2 rounded-xl border border-sand bg-cream p-2"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary">' + ic('image', 18) + '</span><span class="min-w-0 flex-1"><span class="block truncate text-xs font-medium text-dark">Фото_номера.jpg</span><span class="block text-[11px] text-warm-gray">2,4 МБ · 60%</span><span class="mt-1 block h-1 overflow-hidden rounded-full bg-sand"><span class="block h-full w-3/5 rounded-full bg-primary"></span></span></span><button type="button" data-act="rmpend" aria-label="Убрать файл" class="cursor-pointer rounded-full p-1 text-warm-gray hover:bg-sand">' + ic('x', 14) + '</button></div>' +
        '<div class="flex w-56 shrink-0 items-center gap-2 rounded-xl border border-sand bg-cream p-2"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary">' + ic('file-text', 18) + '</span><span class="min-w-0 flex-1"><span class="block truncate text-xs font-medium text-dark">Договор.pdf</span><span class="block text-[11px] text-warm-gray">1,1 МБ · готов к отправке</span></span><button type="button" data-act="rmpend" aria-label="Убрать файл" class="cursor-pointer rounded-full p-1 text-warm-gray hover:bg-sand">' + ic('x', 14) + '</button></div>' +
        '<div class="flex w-56 shrink-0 items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-500">' + ic('circle-alert', 18) + '</span><span class="min-w-0 flex-1"><span class="block truncate text-xs font-medium text-dark">Видео_отеля.mov</span><span class="block text-[11px] text-red-600">Больше 25 МБ</span></span><button type="button" data-act="rmpend" aria-label="Убрать файл" class="cursor-pointer rounded-full p-1 text-warm-gray hover:bg-red-100">' + ic('x', 14) + '</button></div></div>';
    }
    var menu = S.menu ? '<div class="absolute bottom-full left-3 z-20 mb-2 w-60 overflow-hidden rounded-2xl border border-sand bg-white py-2 shadow-card" role="menu"><a href="#" data-act="noop" class="flex items-center gap-3 px-4 py-2 text-sm text-dark/80 hover:bg-sand" role="menuitem">' + ic('image', 16) + 'Фото</a><a href="#" data-act="noop" class="flex items-center gap-3 px-4 py-2 text-sm text-dark/80 hover:bg-sand" role="menuitem">' + ic('file', 16) + 'Файл</a><p class="border-t border-sand px-4 pb-1 pt-2 text-[11px] text-warm-gray">Любые файлы до 25 МБ. Каждый файл проверяется перед выдачей собеседнику.</p></div>' : '';
    return '<div class="relative shrink-0 border-t border-sand bg-white">' + pend +
      '<div class="flex items-end gap-2 px-3 py-3 md:px-4"><div class="relative">' + menu + '<button type="button" data-act="attach" aria-label="Прикрепить файл" aria-haspopup="menu" class="mb-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-warm-gray transition-colors hover:bg-sand hover:text-primary">' + ic('paperclip', 22) + '</button></div>' +
      '<div class="min-h-[44px] flex-1 rounded-xl border border-sand bg-cream px-4 py-2.5 text-sm text-warm-gray">' + (S.pend ? 'Добавьте подпись…' : 'Введите сообщение…') + '</div>' +
      '<button type="button" aria-label="Отправить" class="mb-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-white shadow-button transition-colors hover:bg-primary-light">' + ic('send', 18) + '</button></div>' +
      '<p class="hidden px-4 pb-2 text-[11px] text-warm-gray md:block">Enter отправляет, Shift+Enter переносит строку. Файлы можно перетащить в окно диалога.</p></div>';
  }
  function jumpBtnHTML(c) {
    if (MODE !== 'messages' || !c.bks.length) return '';
    return '<button type="button" data-act="jump" aria-haspopup="listbox" aria-expanded="' + (S.jumpOpen ? 'true' : 'false') + '" aria-label="Перейти к заявке" class="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-sm font-medium transition-colors sm:px-3 ' + (S.jumpOpen ? 'border-primary/40 bg-primary/5 text-primary' : 'border-sand bg-white text-dark/80 hover:bg-sand') + '">' +
      ic('clipboard-list', 17, 'shrink-0 text-primary') + '<span class="bj-lbl">Перейти к заявке</span>' + ic('chevron-down', 15, 'shrink-0 text-warm-gray transition-transform' + (S.jumpOpen ? ' rotate-180' : '')) + '</button>';
  }
  function jumpMenuHTML(c) {
    if (MODE !== 'messages' || !c.bks.length || !S.jumpOpen) return '';
    var items = BK_ORDER.filter(function (id) { return c.bks.indexOf(id) >= 0; }).map(function (id) {
      var b = BK[id];
      return '<button type="button" role="option" data-act="goto" data-id="' + id + '" class="flex w-full cursor-pointer items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-cream focus:bg-cream focus:outline-none">' +
        '<span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium text-dark">' + esc(b.title) + '</span>' +
        '<span class="mt-0.5 block truncate text-xs text-warm-gray">Заявка #' + b.id + ' · создана ' + esc(b.date) + '</span></span>' +
        '<span class="mt-0.5 shrink-0 text-xs text-dark/60">' + esc(b.status) + '</span></button>';
    }).join('');
    return '<div role="listbox" aria-label="Заявки клиента" class="absolute z-20 overflow-hidden rounded-2xl border border-sand bg-white shadow-card" style="top:68px;right:16px;width:min(22rem,calc(100% - 24px))">' +
      '<p class="border-b border-sand px-4 py-2 text-xs font-medium text-warm-gray">Перейти к началу заявки</p><div class="divide-y divide-sand/70 py-1">' + items + '</div></div>';
  }
  function targetOf(bid) {
    var c = chatById(S.chat); if (!c) return null;
    var card = c.msgs.filter(function (m) { return m.sys === bid; })[0];
    if (card) return 'msg' + card.id;
    var first = c.msgs.filter(function (m) { return m.bk === bid; })[0];
    if (first) return 'msg' + first.id;
    return null;
  }
  function dialogHTML() {
    var c = chatById(S.chat);
    if (!c) {
      return '<div class="flex h-full flex-col"><div class="flex min-h-0 flex-1 flex-col items-center justify-center px-8 text-center"><span class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sand text-warm-gray">' + ic('message-circle', 30) + '</span><h2 class="font-heading text-lg font-semibold text-dark">Напишите вашему менеджеру</h2><p class="mt-2 max-w-sm text-sm text-warm-gray">Заявка для этого не нужна. Расскажите, куда хотите поехать: менеджер ответит здесь и при необходимости создаст заявку сам. Вся переписка и файлы сохранятся в этом чате.</p></div>' + composerHTML({}) + '</div>';
    }
    var res = messagesHTML(c);
    var status = c.isNew ? '' : c.typing ? '<span class="font-medium text-primary">печатает…</span>' : c.online ? '<span class="text-emerald-600">в сети</span>' : '<span class="text-warm-gray">' + esc(c.seen || 'не в сети') + '</span>';
    var title = c.name;
    var role = ROLE === 'client' ? (c.lead ? 'Ваш менеджер' : 'Ответим здесь') : 'Клиент' + (!c.mine && c.lead ? ' · менеджер: ' + c.lead : '');
    var roleSep = status ? ' · ' : '';
    var back = MODE === 'booking' ? '' : '<button type="button" data-act="back" aria-label="Назад к списку чатов" class="-ml-2 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-dark/70 hover:bg-sand md:hidden">' + ic('chevron-left', 24) + '</button>';
    var createBk = '';
    if (ROLE !== 'client' && !c.bks.length) createBk = '<button type="button" data-act="noop" class="hidden cursor-pointer items-center gap-1.5 rounded-xl bg-terracotta px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-terracotta-dark sm:inline-flex">' + ic('plus', 16) + 'Создать заявку</button>';
    var head = '<div class="flex shrink-0 items-center gap-3 border-b border-sand bg-white px-3 py-3 md:px-4">' + back +
      '<button type="button" data-act="noop" class="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left" aria-label="Открыть краткую карточку: ' + esc(title) + '">' + avatar(title, 'md', c.online && !c.typing) +
      '<span class="min-w-0 flex-1"><span class="block truncate font-heading text-sm font-semibold text-dark">' + esc(title) + '</span><span class="block truncate text-xs">' + status + '<span class="text-warm-gray">' + roleSep + esc(role) + '</span></span></span></button>' + createBk +
      jumpBtnHTML(c) +
      '<button type="button" data-act="find" aria-label="Поиск в диалоге" class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-dark/70 transition-colors hover:bg-sand ' + (S.find ? 'bg-sand text-primary' : '') + '">' + ic('search', 20) + '</button>' +
      (MODE === 'booking' ? '<a href="' + (ROLE === 'client' ? 'messages-client.html?goto=1042&view=dialog' : 'messages-manager.html?chat=ivanov&goto=1042') + '" class="shrink-0 text-sm font-medium text-primary hover:underline">Весь диалог</a>' : '') + '</div>' + jumpMenuHTML(c);
    var findBar = '';
    if (S.find || S.findOpen) {
      findBar = '<div class="flex shrink-0 items-center gap-2 border-b border-sand bg-cream px-3 py-2 md:px-4"><span class="text-warm-gray">' + ic('search', 18) + '</span><input data-act="fq" value="' + esc(S.find) + '" aria-label="Поиск в диалоге" placeholder="Поиск в диалоге" class="min-w-0 flex-1 bg-transparent text-sm text-dark outline-none placeholder:text-warm-gray">' +
        '<span class="shrink-0 text-xs text-warm-gray">' + (res.matches.length ? (S.findIdx + 1) + ' из ' + res.matches.length : 'нет совпадений') + '</span>' +
        '<button type="button" data-act="fprev" aria-label="Предыдущее совпадение" class="cursor-pointer rounded-full p-1.5 text-dark/70 hover:bg-sand">' + ic('arrow-up', 16) + '</button><button type="button" data-act="fnext" aria-label="Следующее совпадение" class="cursor-pointer rounded-full p-1.5 text-dark/70 hover:bg-sand">' + ic('arrow-down', 16) + '</button><button type="button" data-act="fclose" aria-label="Закрыть поиск" class="cursor-pointer rounded-full p-1.5 text-dark/70 hover:bg-sand">' + ic('x', 16) + '</button></div>';
    }
    var chips = '';
    if (MODE === 'booking') {
      chips = '<div class="flex shrink-0 items-center gap-2 border-b border-sand bg-cream px-3 py-2 text-xs text-dark/70 md:px-4"><span class="truncate">Сообщения по этой заявке</span></div>';
    }
    if (S.notice && MODE === 'messages') {
      chips = '<div class="flex shrink-0 justify-center border-b border-sand bg-cream px-3 py-2" role="status"><span class="text-xs text-dark/70">Начало этой заявки в переписке не найдено</span></div>';
    }
    var banner = '';
    if (!c.bks.length && MODE === 'messages') {
      banner = '<div class="mx-auto max-w-md rounded-xl border border-olive/30 bg-olive/10 px-4 py-3 text-center text-sm text-dark/80">' + (ROLE === 'client' ? (c.isNew ? 'Напишите в турагентство. Заявка для этого не нужна: расскажите, куда хотите поехать, вам ответит менеджер и при необходимости создаст заявку. Вся переписка и файлы сохранятся в этом чате.' : 'Заявки пока нет. Заявку создаст менеджер, когда вы определитесь с поездкой. Переписка сохранится.') : 'Заявки по этому клиенту пока нет. Чат виден всем менеджерам во вкладке «Общие». Когда менеджер создаст заявку, чат появится у него во вкладке «Мои», а заявка появится в чате ссылкой.') + '</div>';
    }
    var dropOv = S.drop ? '<div class="absolute inset-0 z-10 m-2 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-primary/5 text-primary backdrop-blur-[1px]">' + ic('upload', 36) + '<p class="mt-2 font-heading font-semibold">Отпустите файлы, чтобы прикрепить</p><p class="text-sm text-primary/80">Любые файлы до 25 МБ</p></div>' : '';
    var newMsg = (c.unread && !S.find && MODE === 'messages' && !S.flt.length) ? '' : '';
    return '<div class="relative flex h-full min-h-0 flex-col">' + head + chips + findBar +
      '<div id="msgs" data-testid="chat-message-list" class="min-h-0 flex-1 space-y-2 overflow-y-auto bg-cream/60 px-3 py-4 md:px-5">' + banner + res.html + '</div>' + composerHTML(c) + dropOv + '</div>';
  }
  function lightboxHTML() {
    return '<div class="fixed inset-0 z-50 flex flex-col bg-dark/90 p-4 text-white" role="dialog" aria-modal="true" aria-label="Просмотр фото"><div class="flex items-center justify-between"><div><p class="text-sm font-medium">Отель_Сиде.jpg</p><p class="text-xs text-white/70">Сергей Иванов · сегодня, 09:14 · 2,4 МБ</p></div><div class="flex gap-2"><a href="#" data-act="noop" aria-label="Скачать" class="rounded-full p-2 hover:bg-white/10">' + ic('download', 22) + '</a><button type="button" data-act="lbclose" aria-label="Закрыть" class="cursor-pointer rounded-full p-2 hover:bg-white/10">' + ic('x', 22) + '</button></div></div><div class="flex min-h-0 flex-1 items-center justify-center p-2"><svg viewBox="0 0 300 200" class="max-h-full w-full max-w-3xl rounded-xl" role="img" aria-label="Фото отеля (тестовое изображение)"><rect width="300" height="200" fill="#9CCBEA"/><circle cx="230" cy="52" r="22" fill="#FBE29A"/><rect y="120" width="300" height="80" fill="#3B8FB8"/><rect x="40" y="70" width="90" height="60" fill="#FDF8F0"/><rect x="40" y="62" width="90" height="8" fill="#A8624A"/><rect x="50" y="82" width="14" height="14" fill="#C67A5C"/><rect x="72" y="82" width="14" height="14" fill="#C67A5C"/><rect x="94" y="82" width="14" height="14" fill="#C67A5C"/></svg></div></div>';
  }

  /* ---------- сборка ---------- */
  var root = document.getElementById('app');
  function render() {
    var dlg = dialogHTML();
    var html;
    if (MODE === 'booking') {
      html = dlg;
    } else {
      var showList = S.view === 'list';
      html = '<div class="flex h-full min-h-0">' +
        '<section aria-label="Список чатов" class="' + (showList ? 'flex' : 'hidden md:flex') + ' h-full w-full shrink-0 flex-col border-sand bg-white md:w-[300px] md:border-r lg:w-[360px]">' + listHTML() + '</section>' +
        '<section aria-label="Диалог" class="' + (showList ? 'hidden md:block' : 'block') + ' h-full min-w-0 flex-1 bg-white">' + dlg + '</section></div>';
    }
    if (S.goto && !S.touched && MODE === 'messages') {
      var tg0 = targetOf(S.goto);
      S.goto = '';
      if (tg0) S.hl = tg0; else S.notice = true;
      S.scrollTo = tg0;
      render(); return;
    }
    root.innerHTML = html + (S.lightbox ? lightboxHTML() : '');
    var m = document.getElementById('msgs');
    if (m) {
      var cur = m.querySelector('mark[data-cur="1"]');
      var at = P.get('at') && !S.touched ? m.querySelector('[data-msg="' + P.get('at') + '"]') : null;
      var go = null;
      if (S.scrollTo) { go = m.querySelector('[data-msg="' + S.scrollTo.slice(3) + '"]'); S.scrollTo = null; }
      if (go) { m.scrollTop = Math.max(0, go.offsetTop - m.offsetTop - 12); }
      else if (cur) cur.scrollIntoView({ block: 'center' }); else if (at) m.scrollTop = at.offsetTop - m.offsetTop - 8; else m.scrollTop = m.scrollHeight;
    }
    var fq = root.querySelector('[data-act="fq"]'); if (fq && S.focusFind) { fq.focus(); S.focusFind = false; }
  }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.dataset.act; var id = t.dataset.id; S.touched = true;
    if (a === 'noop') { e.preventDefault(); return; }
    if (a === 'open') { S.chat = id; S.view = 'dialog'; S.find = ''; S.findOpen = false; S.flt = 'all'; S.jumpOpen = false; S.notice = false; S.hl = null; }
    else if (a === 'back') { S.view = 'list'; }
    else if (a === 'tab') { S.tab = id; S.q = ''; var first = CHATS.filter(function (c) { return (id === 'all' || c.mine); })[0]; if (first && id === 'all') S.chat = 'lebedeva'; if (id === 'mine') S.chat = 'ivanov'; }
    else if (a === 'qclear') { S.q = ''; }
    else if (a === 'attach') { S.menu = !S.menu; }
    else if (a === 'rmpend') { S.pend = false; S.menu = false; }
    else if (a === 'find') { S.findOpen = !S.findOpen; S.find = S.findOpen ? S.find : ''; S.focusFind = true; }
    else if (a === 'fclose') { S.find = ''; S.findOpen = false; }
    else if (a === 'fnext') { S.findIdx++; }
    else if (a === 'fprev') { S.findIdx = Math.max(0, S.findIdx - 1); }
    else if (a === 'jump') { S.jumpOpen = !S.jumpOpen; }
    else if (a === 'goto') {
      S.jumpOpen = false; S.notice = false; S.hl = null;
      var tg2 = targetOf(id);
      if (tg2) { S.hl = tg2; S.scrollTo = tg2; } else { S.notice = true; }
    }
    else if (a === 'allbk') { S.allBk = !S.allBk; }
    else if (a === 'lightbox') { S.lightbox = true; }
    else if (a === 'lbclose') { S.lightbox = false; }
    else return;
    render();
  });
  root.addEventListener('input', function (e) {
    var t = e.target; var a = t.dataset && t.dataset.act;
    if (a === 'q') { S.q = t.value; var pos = t.selectionStart; render(); var n = root.querySelector('[data-act="q"]'); n.focus(); n.setSelectionRange(pos, pos); }
    if (a === 'fq') { S.find = t.value; S.findIdx = 0; var p2 = t.selectionStart; render(); var n2 = root.querySelector('[data-act="fq"]'); n2.focus(); n2.setSelectionRange(p2, p2); }
  });
  /* меню в шапке */
  var b = document.getElementById('ddbtn'), mm = document.getElementById('ddmenu');
  if (b) b.onclick = function () { mm.classList.toggle('hidden'); };
  if (/menu/.test(location.search) && mm) mm.classList.remove('hidden');
  var mb = document.getElementById('mmbtn'), mmen = document.getElementById('mmenu');
  if (mb) mb.onclick = function () { mmen.classList.toggle('hidden'); };
  if (/burger/.test(location.search) && mmen) mmen.classList.remove('hidden');
  if (S.find) S.findOpen = true;
  render();
})();
