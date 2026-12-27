(function () {
  var $ = AV.$, s = AV.store.get(), channel = 'all';
  var NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var day = s.campaign.start, year = +day.slice(0, 4), month = +day.slice(5, 7) - 1;
  function iso(y, m, d) { return y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2); }

  /* Everything on the calendar comes from the saved bookings. */
  var sent = s.campaign.submittedAt.slice(0, 10);
  var after = new Date(Date.parse(s.campaign.end) + 2 * 864e5).toISOString().slice(0, 10);
  var events = [{ start: sent, end: sent, short: 'Brief Sent', title: 'Unified Campaign Brief Submitted', status: 'Milestone', note: 'One brief sent to all selected retailers.' }];
  AV.store.get().bookings.forEach(function (b) {
    if (b.status !== 'Pending' && b.status !== 'Confirmed') return;
    var x = AV.slot(b.slotId);
    events.push({ start: b.start, end: b.end, short: x.placement, title: x.placement + ' (' + x.retailer + ')', channel: x.channel, status: b.status, note: x.detail + ' • ' + AV.inr(x.price) });
    if (b.status === 'Confirmed') {
      var d = b.updatedAt.slice(0, 10);
      events.push({ start: d, end: d, short: 'Confirmed', title: x.retailer + ' confirmed', status: 'Milestone', note: x.placement + ' approved.' });
    }
  });
  events.push({ start: after, end: after, short: 'Summary', title: 'Campaign summary due', status: 'Milestone', note: 'Reach and spend summary across retailers.' });
  events.sort(function (a, b) { return a.start < b.start ? -1 : 1; });

  function on(d) {
    return events.filter(function (e) { return d >= e.start && d <= e.end && (channel === 'all' || !e.channel || e.channel === channel); });
  }

  function render() {
    $('month').textContent = NAMES[month] + ' ' + year;
    var offset = (new Date(year, month, 1).getDay() + 6) % 7, days = new Date(year, month + 1, 0).getDate();
    var cells = [];
    for (var i = 0; i < offset; i++) cells.push('<div class="bg-light-surface-container-low"></div>');
    for (var d = 1; d <= days; d++) {
      var date = iso(year, month, d), list = on(date);
      cells.push('<button type="button" data-date="' + date + '" aria-label="' + AV.date(date) + ', ' + list.length + ' events" class="min-w-0 min-h-[88px] p-1 sm:p-1.5 text-left flex flex-col justify-start gap-1 ' +
        (date === day ? 'bg-light-primary-container ring-2 ring-inset ring-light-primary' : 'bg-light-surface-container-lowest hover:bg-light-surface-container-low') + '">' +
        '<span class="font-label text-label-sm text-light-on-surface-variant">' + d + '</span>' +
        list.slice(0, 3).map(function (e) { return '<span class="block w-full px-1 sm:px-1.5 py-0.5 rounded font-label text-label-sm truncate ' + AV.tone(e.status) + '">' + e.short + '</span>'; }).join('') +
        (list.length > 3 ? '<span class="font-label text-label-sm">+' + (list.length - 3) + ' more</span>' : '') + '</button>');
    }
    while (cells.length % 7) cells.push('<div class="bg-light-surface-container-low"></div>');
    $('grid').innerHTML = cells.join('');

    $('day-title').textContent = AV.date(day);
    $('day-events').innerHTML = on(day).map(function (e) {
      return '<div class="p-3 rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-1.5"><div class="flex items-center justify-between gap-2"><span class="font-label text-label-md">' + e.title + '</span>' + AV.badge(e.status) + '</div>' +
        '<span class="font-body text-body-sm text-light-on-surface-variant">' + (e.start === e.end ? AV.date(e.start) : AV.range(e.start, e.end)) + '</span><p class="font-body text-body-sm text-light-on-surface-variant">' + e.note + '</p></div>';
    }).join('') || '<p class="font-body text-body-md text-light-on-surface-variant">Nothing scheduled on this date.</p>';

    $('list').innerHTML = events.filter(function (e) { return channel === 'all' || !e.channel || e.channel === channel; }).map(function (e) {
      return '<li class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div class="flex items-start gap-3"><span class="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ' + AV.dot(e.status) + '"></span><div><p class="font-label text-label-lg">' + (e.start === e.end ? AV.date(e.start) : AV.range(e.start, e.end)) + ' — ' + e.title + '</p><p class="font-body text-body-md text-light-on-surface-variant">' + e.note + '</p></div></div><span class="w-fit shrink-0">' + AV.badge(e.status) + '</span></li>';
    }).join('');

    Array.prototype.forEach.call(document.querySelectorAll('.channel'), function (b) {
      var active = b.dataset.channel === channel;
      b.setAttribute('aria-pressed', active);
      b.className = 'channel px-3 py-1.5 rounded-full font-label text-label-md ' + (active ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high');
    });
  }

  function move(step) {
    var d = new Date(year, month + step, 1);
    year = d.getFullYear(); month = d.getMonth(); day = iso(year, month, 1); render();
  }
  $('prev').onclick = function () { move(-1); };
  $('next').onclick = function () { move(1); };
  $('grid').addEventListener('click', function (e) {
    var cell = e.target.closest('[data-date]');
    if (cell) { day = cell.dataset.date; render(); }
  });
  Array.prototype.forEach.call(document.querySelectorAll('.channel'), function (b) { b.onclick = function () { channel = b.dataset.channel; render(); }; });
  $('list-title').textContent = 'Campaign Timeline — ' + s.campaign.name;
  render();
})();
