(function () {
  var $ = AV.$, FILTERS = ['retailer', 'channel', 'price', 'availability'];
  var ICONS = { Website: 'language', 'Mobile App': 'smartphone', 'In-Store': 'store' };
  var selected = AV.store.get().selected.filter(function (id) { return AV.slot(id) && !AV.store.isLost(id); });

  function warn(title, text) { $('warning-title').textContent = title; $('warning-text').textContent = text; $('warning').hidden = false; }

  function render() {
    var f = {};
    FILTERS.forEach(function (k) { f[k] = $('f-' + k).value; });
    var rows = AV.SLOTS.filter(function (x) {
      var status = AV.store.isLost(x.id) ? 'Unavailable' : 'Available';
      return (f.retailer === 'all' || x.retailer === f.retailer) && (f.channel === 'all' || x.channel === f.channel) &&
        (f.price === 'all' || x.price <= +f.price) && (f.availability === 'all' || status === f.availability);
    });
    var td = '<td class="px-gutter-md py-3.5 ';
    $('slots').innerHTML = rows.map(function (x) {
      var on = selected.indexOf(x.id) !== -1, lost = AV.store.isLost(x.id);
      return '<tr class="' + (on ? 'bg-light-primary-container/40' : 'hover:bg-light-surface-container-low') + '">' +
        td + '"><input type="checkbox" data-id="' + x.id + '"' + (on ? ' checked' : '') + ' aria-label="Select ' + x.retailer + ' ' + x.placement + '" class="w-4 h-4 rounded-sm border-light-outline text-success-badge focus:ring-success-badge cursor-pointer"></td>' +
        td + 'font-label text-label-lg whitespace-nowrap">' + x.retailer + '</td>' +
        td + 'font-body text-body-md text-light-on-surface-variant whitespace-nowrap"><span class="inline-flex items-center gap-1.5">' + AV.icon(ICONS[x.channel], 'text-title-md text-light-primary') + x.channel + '</span></td>' +
        td + 'font-body text-body-md">' + x.placement + '</td>' +
        td + 'font-body text-body-md text-light-on-surface-variant whitespace-nowrap">' + AV.range(x.start, x.end) + '</td>' +
        td + 'font-label text-label-lg">' + AV.inr(x.price) + '</td>' +
        td + '">' + AV.badge(lost ? 'Unavailable' : 'Available') + '</td></tr>';
    }).join('') || '<tr><td colspan="7" class="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">No advertising slots match your current filters.</td></tr>';

    var total = AV.store.total(selected);
    $('count').textContent = selected.length + ' Advertising ' + (selected.length === 1 ? 'Slot' : 'Slots') + ' Selected';
    $('total').textContent = AV.inr(total);
    $('remaining').textContent = AV.inr(AV.BUDGET - total) + ' remaining of ' + AV.inr(AV.BUDGET);
    $('bar').style.width = Math.min(100, total / AV.BUDGET * 100) + '%';
  }

  $('slots').addEventListener('change', function (e) {
    var id = e.target.dataset.id, x = AV.slot(id);
    $('warning').hidden = true;
    if (!e.target.checked) {
      selected = selected.filter(function (v) { return v !== id; });
    } else if (AV.store.isLost(id)) {
      warn('Slot Unavailable: ' + x.retailer + ' — ' + x.placement, 'Another brand has taken this slot. Please choose an available one.');
    } else if (AV.store.total(selected) + x.price > AV.BUDGET) {
      warn('Budget Limit Reached (' + AV.inr(AV.BUDGET) + ')', 'Adding ' + x.retailer + ' (' + AV.inr(x.price) + ') would exceed your budget. Deselect another slot first.');
    } else {
      selected.push(id);
    }
    AV.store.setSelected(selected);
    render();
    var box = $('slots').querySelector('[data-id="' + id + '"]');
    if (box) box.focus();
  });
  FILTERS.forEach(function (k) { $('f-' + k).addEventListener('change', render); });
  $('reset-filters').onclick = function () { FILTERS.forEach(function (k) { $('f-' + k).value = 'all'; }); render(); };
  $('warning-close').onclick = function () { $('warning').hidden = true; };
  $('continue').onclick = function (e) {
    if (!selected.length) { e.preventDefault(); warn('No Slots Selected', 'Select at least one available slot before continuing.'); window.scrollTo(0, 0); }
  };
  render();
})();
