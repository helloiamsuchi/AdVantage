(function () {
  var $ = AV.$, s = AV.store.get(), creative = '';
  var ids = s.selected.filter(function (id) { return AV.slot(id) && !AV.store.isLost(id); });

  ['name', 'objective', 'start', 'end', 'description'].forEach(function (k) { $(k).value = s.campaign[k]; });
  $('start').min = $('end').min = AV.TODAY;

  $('summary').innerHTML = ids.map(function (id) {
    var x = AV.slot(id);
    return '<li class="py-3 flex items-center justify-between gap-2"><div class="flex flex-col"><span class="font-label text-label-lg">' + x.retailer + '</span><span class="font-body text-body-sm text-light-on-surface-variant">' + x.placement + ' (' + x.channel + ')<br>' + AV.range(x.start, x.end) + '</span></div><span class="font-label text-label-lg">' + AV.inr(x.price) + '</span></li>';
  }).join('') || '<li class="py-3 font-body text-body-md">No slots selected. <a href="discover.html" class="underline">Choose slots</a> first.</li>';
  $('total').textContent = AV.inr(AV.store.total(ids));
  $('submit').disabled = !ids.length;

  $('file').onchange = function () {
    var f = this.files[0];
    creative = f ? f.name : '';
    $('file-label').textContent = f ? 'Attached: ' + f.name + ' (' + (f.size / 1048576).toFixed(1) + ' MB)' : 'Click to attach a creative pack (JPG, PNG, PDF, or ZIP)';
  };

  function fail(text) { $('error').textContent = text; $('error').hidden = false; window.scrollTo(0, 0); }

  $('brief-form').addEventListener('submit', function (e) {
    e.preventDefault();
    $('error').hidden = true;
    var c = { name: $('name').value.trim(), objective: $('objective').value, start: $('start').value, end: $('end').value, description: $('description').value.trim(), creative: creative };
    if (!ids.length) return fail('Select at least one slot.');
    if (!c.name) return fail('Enter a campaign name.');
    if (c.end < c.start) return fail('The end date must be on or after the start date.');
    var outside = ids.map(AV.slot).filter(function (x) { return x.end < c.start || x.start > c.end; });
    if (outside.length) return fail('Your campaign dates miss these slots: ' + outside.map(function (x) { return x.retailer + ' (' + AV.range(x.start, x.end) + ')'; }).join(', ') + '.');
    if (AV.store.active().length && !confirm('This replaces your current campaign "' + s.campaign.name + '" and its bookings. Continue?')) return;
    AV.store.setSelected(ids);
    AV.store.submit(c);
    AV.renderNav();
    $('success').hidden = false;
    Array.prototype.forEach.call($('brief-form').elements, function (el) { el.disabled = true; });
    $('submit').disabled = true;
    $('submit-label').textContent = 'Request Submitted';
    window.scrollTo(0, 0);
  });
})();
