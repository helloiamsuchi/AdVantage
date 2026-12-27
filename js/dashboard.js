(function () {
  var $ = AV.$, s = AV.store.get(), active = AV.store.active(), alerts = AV.store.openAlerts();
  var confirmed = active.filter(function (b) { return b.status === 'Confirmed'; });
  var pending = active.filter(function (b) { return b.status === 'Pending'; });
  var spent = AV.store.committed();
  var pct = active.length ? Math.round(confirmed.length / active.length * 100) : 0;
  function names(list) { return list.map(function (b) { return AV.slot(b.slotId).placement; }).join(', '); }

  $('metrics').innerHTML = [
    ['Total Campaign Budget', AV.inr(AV.BUDGET), 'Festive season allocation', 'account_balance_wallet', ''],
    ['Active Bookings', active.length, active.map(function (b) { return AV.slot(b.slotId).channel; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).join(', ') || 'No bookings yet', 'campaign', ''],
    ['Confirmed Slots', confirmed.length, names(confirmed) || 'None confirmed yet', 'check_circle', 'text-success'],
    ['Pending Requests', pending.length, pending.length ? 'Awaiting ' + pending.map(function (b) { return AV.slot(b.slotId).retailer; }).join(', ') : 'Nothing waiting', 'schedule', 'text-warning']
  ].map(function (m) {
    return '<article class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">' +
      '<header class="flex items-center justify-between gap-2"><h2 class="font-label text-label-lg text-light-on-surface-variant">' + m[0] + '</h2>' + AV.icon(m[3], 'text-title-lg ' + (m[4] || 'text-light-primary')) + '</header>' +
      '<div><p class="font-headline text-headline-lg tabular-nums ' + m[4] + '">' + m[1] + '</p><p class="font-body text-body-sm text-light-on-surface-variant">' + AV.esc(m[2]) + '</p></div></article>';
  }).join('');

  $('campaign-card').innerHTML =
    '<div class="flex flex-col gap-gutter-sm"><div class="flex flex-wrap items-center justify-between gap-gutter-sm"><div class="flex items-center gap-gutter-sm"><span class="px-2.5 py-1 rounded-full bg-tangerine-container text-on-tangerine-container font-label text-label-sm">Active Campaign</span>' +
    '<span class="font-body text-body-sm text-light-on-surface-variant">' + AV.range(s.campaign.start, s.campaign.end) + '</span></div><span class="font-label text-label-md text-light-primary">' + AV.inr(spent) + ' / ' + AV.inr(AV.BUDGET) + ' Allocated</span></div>' +
    '<h2 class="font-headline text-headline-md">' + AV.esc(s.campaign.name) + '</h2><p class="font-body text-body-md text-light-on-surface-variant">' + AV.esc(s.campaign.description) + '</p></div>' +
    '<div class="flex flex-col gap-2"><div class="flex justify-between font-label text-label-md"><span>Confirmation Progress</span><span>' + confirmed.length + ' of ' + active.length + ' Slots Confirmed (' + pct + '%)</span></div>' +
    '<div class="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden"><div class="h-full bg-success-badge rounded-full" style="width:' + pct + '%"></div></div></div>' +
    '<footer class="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm"><a href="tracker.html" class="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline">Open Booking Status Tracker' + AV.icon('arrow_forward') + '</a>' +
    '<a href="discover.html" class="px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-md hover:bg-light-surface-container">Compare More Slots</a></footer>';

  var icon, heading, text, note = '', link, button;
  if (alerts.length) {
    var lost = AV.slot(alerts[0].slotId), n = AV.store.alternatives(lost.id).length;
    icon = 'notification_important'; heading = 'Attention Needed';
    text = lost.retailer + "'s " + lost.placement + ' slot is no longer available.';
    note = n + (n === 1 ? ' alternative slot' : ' alternative slots') + ' ready';
    link = 'recovery.html'; button = 'Review Slot Recovery';
  } else if (pending.length) {
    icon = 'schedule'; heading = 'Awaiting Approval';
    text = pending.length + (pending.length === 1 ? ' booking is' : ' bookings are') + ' waiting for the retailer. A slot can still be taken until it is confirmed.';
    link = 'tracker.html'; button = 'Check Status';
  } else {
    icon = 'task_alt'; heading = 'All Set'; text = active.length ? 'Every booked slot is confirmed.' : 'You have no active bookings.';
    link = active.length ? 'calendar.html' : 'discover.html'; button = active.length ? 'View Calendar' : 'Discover Slots';
  }
  $('attention-card').innerHTML =
    '<div class="flex flex-col gap-gutter-sm"><div class="flex items-center gap-2">' + AV.icon(icon, 'text-headline-md ' + (alerts.length ? 'text-error-bright' : 'text-light-primary')) + '<h2 class="font-title text-title-md">' + heading + '</h2></div>' +
    '<p class="font-body text-body-md text-light-on-surface-variant">' + text + '</p></div>' +
    (note ? '<p class="p-3 rounded bg-light-error-container text-light-on-error-container font-label text-label-md">' + note + '</p>' : '') +
    '<a href="' + link + '" class="inline-flex items-center justify-center gap-2 w-full px-gutter-md py-2.5 rounded bg-tangerine-accent text-on-tangerine-accent font-label text-label-lg hover:opacity-90">' + button + '</a>';

  var td = '<td class="px-gutter-md py-3.5 ';
  $('activity').innerHTML = s.bookings.map(function (b) {
    var x = AV.slot(b.slotId), day = b.updatedAt.slice(0, 10);
    var when = day === AV.TODAY ? 'Today, ' + AV.time(b.updatedAt) : AV.when(b.updatedAt);
    return '<tr>' + td + 'font-label text-label-lg whitespace-nowrap">' + x.retailer + '</td>' + td + 'font-body text-body-md text-light-on-surface-variant">' + x.channel + ' — ' + x.placement + '</td>' +
      td + 'font-body text-body-md text-light-on-surface-variant whitespace-nowrap">' + AV.range(b.start, b.end) + '</td>' + td + 'font-label text-label-lg">' + AV.inr(x.price) + '</td>' + td + '">' + AV.badge(b.status) + '</td>' +
      td + 'font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">' + when + '</td></tr>';
  }).join('') || '<tr><td colspan="6" class="p-gutter-lg text-center font-body text-body-md">No bookings yet.</td></tr>';
})();
