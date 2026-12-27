/* Formatting helpers plus the sidebar and mobile header used on every page. */
(function () {
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  AV.$ = function (id) { return document.getElementById(id); };
  AV.esc = function (v) {
    return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  AV.inr = function (n) { return '₹' + n.toLocaleString('en-IN'); };
  AV.date = function (iso) { var p = iso.slice(0, 10).split('-'); return +p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0]; };
  AV.range = function (a, b) { return (a.slice(0, 4) === b.slice(0, 4) ? AV.date(a).replace(/ \d{4}$/, '') : AV.date(a)) + ' – ' + AV.date(b); };
  AV.time = function (iso) { var h = +iso.slice(11, 13); return ('0' + (h % 12 || 12)).slice(-2) + ':' + iso.slice(14, 16) + ' ' + (h < 12 ? 'AM' : 'PM'); };
  AV.when = function (iso) { return AV.date(iso) + ', ' + AV.time(iso); };

  var STYLES = {
    Confirmed: ['bg-success-container text-on-success-container', 'bg-success-badge'],
    Available: ['bg-success-container text-on-success-container', 'bg-success-badge'],
    Pending: ['bg-warning-container text-on-warning-container', 'bg-warning'],
    Unavailable: ['bg-light-error-container text-light-on-error-container', 'bg-error-bright'],
    Milestone: ['bg-tangerine-container text-on-tangerine-container', 'bg-tangerine-accent']
  };
  AV.tone = function (status) { return STYLES[status][0]; };
  AV.dot = function (status) { return STYLES[status][1]; };
  AV.badge = function (status) {
    return '<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap ' + AV.tone(status) + '"><span class="w-1.5 h-1.5 rounded-full ' + AV.dot(status) + '" aria-hidden="true"></span>' + status + '</span>';
  };
  AV.icon = function (name, cls) { return '<span class="material-symbols-outlined ' + (cls || 'text-title-md') + '" aria-hidden="true">' + name + '</span>'; };

  var NAV = [
    ['dashboard', 'index.html', 'dashboard', 'Dashboard'],
    ['discover', 'discover.html', 'storefront', 'Discover Slots'],
    ['tracker', 'tracker.html', 'assignment_turned_in', 'My Bookings'],
    ['calendar', 'calendar.html', 'calendar_month', 'Campaign Calendar'],
    ['recovery', 'recovery.html', 'warning', 'Slot Alerts']
  ];

  AV.renderNav = function () {
    var page = document.body.dataset.page;
    var current = page === 'brief' ? 'discover' : page;
    var bookings = AV.store.active().length, alerts = AV.store.openAlerts().length;
    var links = NAV.map(function (n) {
      var on = n[0] === current;
      var iconColor = n[0] === 'recovery' ? 'text-error-bright' : (on ? 'text-tangerine-accent' : '');
      var extra = '';
      if (n[0] === 'tracker' && bookings) extra = '<span class="px-2 py-0.5 rounded-full bg-tangerine-accent text-on-tangerine-accent font-label text-label-sm tabular-nums">' + bookings + '</span>';
      if (n[0] === 'recovery' && alerts) extra = '<span class="w-2 h-2 rounded-full bg-error-bright" aria-label="' + alerts + ' alert"></span>';
      return '<a href="' + n[1] + '"' + (on ? ' aria-current="page"' : '') + ' class="flex items-center justify-between px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ' +
        (on ? 'bg-light-on-primary/15 text-light-on-primary' : 'text-light-on-primary/80 hover:bg-light-on-primary/10 hover:text-light-on-primary') +
        '"><span class="flex items-center gap-3">' + AV.icon(n[2], 'text-title-lg ' + iconColor) + n[3] + '</span>' + extra + '</a>';
    }).join('');
    AV.$('nav-links').innerHTML = links;
  };

  var logo = '<div class="w-9 h-9 rounded bg-tangerine-accent text-on-tangerine-accent flex items-center justify-center font-headline text-title-lg">A</div>';
  AV.$('layout').innerHTML =
    '<header class="lg:hidden sticky top-0 z-30 flex items-center justify-between px-gutter-md py-3 bg-light-primary text-light-on-primary">' +
      '<a href="index.html" class="flex items-center gap-gutter-sm">' + logo + '<span class="font-headline text-title-md">AdVantage</span></a>' +
      '<button id="menu-open" type="button" aria-label="Open navigation menu" class="inline-flex items-center justify-center w-10 h-10 rounded hover:bg-light-on-primary/10">' + AV.icon('menu', 'text-headline-md') + '</button>' +
    '</header>' +
    '<div id="backdrop" hidden class="lg:hidden fixed inset-0 z-40 bg-light-on-surface/50"></div>' +
    '<aside id="sidebar" class="fixed top-0 bottom-0 left-0 z-50 w-64 overflow-y-auto bg-light-primary text-light-on-primary flex flex-col justify-between gap-gutter-lg p-gutter-lg -translate-x-full lg:translate-x-0 transition-transform duration-surface-enter ease-surface-enter">' +
      '<div class="flex flex-col gap-gutter-xl">' +
        '<div class="flex items-center justify-between"><a href="index.html" class="flex items-center gap-3">' + logo +
          '<span class="flex flex-col"><span class="font-headline text-title-md leading-tight">AdVantage</span><span class="font-body text-body-sm text-light-on-primary/70">Unified Ad Booking</span></span></a>' +
          '<button id="menu-close" type="button" aria-label="Close navigation menu" class="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-on-primary/10">' + AV.icon('close', 'text-title-lg') + '</button></div>' +
        '<nav id="nav-links" aria-label="Main navigation" class="flex flex-col gap-1.5"></nav>' +
      '</div>' +
      '<div class="flex flex-col gap-gutter-md">' +
        '<button id="reset-demo" type="button" class="flex items-center gap-2 px-3 font-label text-label-md text-light-on-primary/70 hover:text-light-on-primary">' + AV.icon('restart_alt') + 'Reset demo data</button>' +
        '<div class="pt-gutter-md border-t border-light-on-primary/15 flex items-center gap-3"><div class="w-9 h-9 rounded-full bg-tangerine-container text-on-tangerine-container flex items-center justify-center font-label text-label-lg">MN</div>' +
        '<div class="flex flex-col"><span class="font-label text-label-md">Meera Nair</span><span class="font-body text-body-sm text-light-on-primary/70">BloomNaturals Brand</span></div></div>' +
      '</div>' +
    '</aside>';

  function menu(open) {
    AV.$('sidebar').classList.toggle('-translate-x-full', !open);
    AV.$('backdrop').hidden = !open;
  }
  AV.$('menu-open').onclick = function () { menu(true); };
  AV.$('menu-close').onclick = AV.$('backdrop').onclick = function () { menu(false); };
  AV.$('reset-demo').onclick = function () {
    if (confirm('Reset all bookings and selections to the starting demo data?')) { AV.store.reset(); location.href = 'index.html'; }
  };
  AV.renderNav();
})();
