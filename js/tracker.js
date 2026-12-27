(function () {
  var $ = AV.$;
  var btn = 'px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:bg-light-surface-container whitespace-nowrap';

  function render() {
    var s = AV.store.get(), active = AV.store.active();
    var done = active.filter(function (b) { return b.status === 'Confirmed'; }).length;
    var pct = active.length ? Math.round(done / active.length * 100) : 0;
    $('progress').innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-gutter-sm"><div><h2 class="font-headline text-headline-md">' + AV.esc(s.campaign.name) + '</h2><span class="font-body text-body-sm text-light-on-surface-variant">Submitted on ' + AV.date(s.campaign.submittedAt) + ' • Total Budget: ' + AV.inr(AV.BUDGET) + (s.campaign.creative ? ' • Creative: ' + AV.esc(s.campaign.creative) : '') + '</span></div>' +
      '<span class="font-label text-label-lg text-light-primary">' + done + ' of ' + active.length + ' Slots Confirmed (' + pct + '%)</span></div>' +
      '<div class="w-full h-3 rounded-full bg-light-surface-container overflow-hidden"><div class="h-full bg-success-badge rounded-full" style="width:' + pct + '%"></div></div>';

    var td = '<td class="px-gutter-md py-4 ';
    $('rows').innerHTML = s.bookings.map(function (b) {
      var x = AV.slot(b.slotId), c = AV.CONTACTS[x.retailer];
      var actions = '<button type="button" data-view="' + x.id + '" class="' + btn + '">View Details</button>';
      if (b.status === 'Pending') actions += ' <button type="button" data-approve="' + x.id + '" class="' + btn + '">Approve</button>';
      if (b.status === 'Unavailable' && !b.resolved) actions += ' <a href="recovery.html" class="' + btn + ' inline-block">Find Replacement</a>';
      return '<tr>' + td + '"><span class="block font-label text-label-lg whitespace-nowrap">' + x.placement + '</span><span class="block font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">' + x.retailer + ' • ' + AV.inr(x.price) + '</span></td>' +
        td + '">' + AV.badge(b.status) + '</td>' + td + 'font-body text-body-md text-light-on-surface-variant whitespace-nowrap">' + AV.date(b.submittedAt) + '</td>' +
        td + 'font-body text-body-md"><a href="mailto:' + c.email + '" class="text-light-primary hover:underline">' + c.email + '</a></td>' +
        td + 'font-body text-body-sm text-light-on-surface-variant">' + AV.when(b.updatedAt) + '</td>' + td + '"><div class="flex gap-2">' + actions + '</div></td></tr>';
    }).join('') || '<tr><td colspan="6" class="p-gutter-lg text-center">No bookings yet.</td></tr>';

    /* Bars are positioned by date across the campaign window. */
    var from = Date.parse(s.campaign.start), span = Date.parse(s.campaign.end) - from + 864e5;
    $('timeline').innerHTML = active.map(function (b) {
      var x = AV.slot(b.slotId), left = (Date.parse(b.start) - from) / span * 100, width = (Date.parse(b.end) - Date.parse(b.start) + 864e5) / span * 100;
      return '<div class="grid grid-cols-12 gap-2 items-center"><span class="col-span-12 sm:col-span-3 font-label text-label-md">' + x.placement + ' (' + x.retailer + ')</span>' +
        '<div class="col-span-12 sm:col-span-9 bg-light-surface-container rounded-full h-7 relative"><div class="absolute top-0.5 bottom-0.5 rounded-full font-label text-label-sm flex items-center justify-center px-2 overflow-hidden whitespace-nowrap ' + AV.tone(b.status) + '" style="left:' + left + '%;width:' + width + '%">' + AV.range(b.start, b.end) + ' • ' + b.status + '</div></div></div>';
    }).join('');

    $('simulate').disabled = !active.some(function (b) { return b.status === 'Pending'; });
    $('simulate').title = $('simulate').disabled ? 'Needs a pending booking' : '';
    AV.renderNav();
  }

  $('rows').addEventListener('click', function (e) {
    var view = e.target.dataset.view, ok = e.target.dataset.approve;
    if (ok) { AV.store.approve(ok); render(); }
    if (view) {
      var x = AV.slot(view), c = AV.CONTACTS[x.retailer];
      var b = AV.store.get().bookings.filter(function (v) { return v.slotId === view; })[0];
      $('modal-title').textContent = x.placement + ' — ' + x.retailer;
      $('modal-body').innerHTML = [['Status', b.status], ['Placement', x.detail], ['Channel', x.channel], ['Flight Dates', AV.range(b.start, b.end)], ['Cost', AV.inr(x.price)], ['Retailer Contact', c.name + ' (' + c.email + ')']].map(function (r) {
        return '<div><span class="block font-label text-label-sm text-light-on-surface-variant">' + r[0] + '</span><span class="font-body text-body-md">' + AV.esc(r[1]) + '</span></div>';
      }).join('');
      $('modal').showModal();
    }
  });

  /* Retailer C is the scripted conflict; otherwise take the first pending booking. */
  $('simulate').onclick = function () {
    var pending = AV.store.active().filter(function (b) { return b.status === 'Pending'; });
    var target = pending.filter(function (b) { return b.slotId === 'c-store'; })[0] || pending[0];
    if (target) { AV.store.lose(target.slotId); location.href = 'recovery.html'; }
  };
  render();
})();
