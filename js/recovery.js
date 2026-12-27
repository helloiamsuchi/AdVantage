(function () {
  var $ = AV.$, choice = null, alert_ = AV.store.openAlerts()[0];

  if (!alert_) { $('conflict').hidden = true; $('none').hidden = false; return; }

  var lost = AV.slot(alert_.slotId), options = AV.store.alternatives(lost.id);
  choice = options.length ? options[0].id : null;
  $('alert-title').textContent = 'Your selected ' + lost.placement + ' slot is no longer available.';
  $('alert-text').textContent = 'Another brand has taken ' + lost.retailer + ' — ' + lost.placement + ' (' + AV.inr(lost.price) + ') for ' + AV.range(alert_.start, alert_.end) + '. Choose an alternative below to keep your campaign on schedule.';

  $('alternatives').innerHTML = options.map(function (x, i) {
    var save = lost.price - x.price;
    return '<label class="bg-light-surface-container-lowest border-2 border-light-outline-variant has-[:checked]:border-light-primary rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md cursor-pointer">' +
      '<div class="flex flex-col gap-gutter-sm"><div class="flex items-start justify-between gap-2"><span class="flex items-center gap-2"><input type="radio" name="alt" value="' + x.id + '"' + (i === 0 ? ' checked' : '') + ' class="w-4 h-4 text-light-primary focus:ring-light-primary">' +
      '<span class="px-2 py-0.5 rounded-full bg-tangerine-container text-on-tangerine-container font-label text-label-sm">Alternative ' + (i + 1) + (save > 0 ? ' • Save ' + AV.inr(save) : '') + '</span></span><span class="font-headline text-headline-md text-light-primary">' + AV.inr(x.price) + '</span></div>' +
      '<h3 class="font-title text-title-md">' + x.placement + ' at ' + x.retailer + '</h3><p class="font-body text-body-md text-light-on-surface-variant">' + AV.esc(x.detail) + '</p></div>' +
      '<div class="pt-gutter-sm border-t border-light-outline-variant flex justify-between font-body text-body-sm text-light-on-surface-variant"><span>' + AV.range(x.start, x.end) + '</span><span class="text-success font-label">Available</span></div></label>';
  }).join('') || '<p class="font-body text-body-md">No alternative fits your remaining budget and dates.</p>';

  function row(x, note, noteClass, struck) {
    return '<li class="py-2.5 flex items-center justify-between gap-2"><div class="flex flex-col"><span class="font-label text-label-md ' + (struck ? 'line-through text-light-on-surface-variant' : '') + '">' + x.retailer + ' — ' + x.placement + '</span><span class="font-body text-body-sm ' + noteClass + '">' + note + '</span></div><span class="font-label text-label-md ' + (struck ? 'line-through' : '') + '">' + AV.inr(x.price) + '</span></li>';
  }
  function summary() {
    var html = AV.store.active().map(function (b) { return row(AV.slot(b.slotId), b.status, b.status === 'Confirmed' ? 'text-success' : 'text-warning'); }).join('');
    html += row(lost, 'Unavailable', 'text-light-error', true);
    if (choice) html += row(AV.slot(choice), 'Selected replacement', 'text-light-primary');
    $('summary').innerHTML = html;
    $('total').textContent = AV.inr(AV.store.committed() + (choice ? AV.slot(choice).price : 0));
    $('replace').disabled = !choice;
  }

  function finish(text) {
    $('success-text').textContent = text;
    $('success').hidden = false;
    $('conflict').hidden = true;
    AV.renderNav();
    window.scrollTo(0, 0);
  }

  $('alternatives').addEventListener('change', function (e) { choice = e.target.value; summary(); });
  $('replace').onclick = function () {
    if (!AV.store.replace(lost.id, choice)) return location.reload();
    var x = AV.slot(choice);
    finish(x.retailer + ' ' + x.placement + ' (' + AV.inr(x.price) + ') has replaced the unavailable ' + lost.retailer + ' slot and is awaiting approval. Campaign total: ' + AV.inr(AV.store.committed()) + '.');
  };
  $('drop').onclick = function () {
    AV.store.drop(lost.id);
    finish('The unavailable slot was removed. Campaign total: ' + AV.inr(AV.store.committed()) + '.');
  };
  summary();
})();
