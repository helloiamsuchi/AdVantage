/* Saved state, shared by every page through the browser's localStorage. */
(function () {
  var KEY = 'advantage_state_v1';
  var memory = null;

  function seed() {
    function b(id, status, updatedAt) {
      return { slotId: id, status: status, start: AV.slot(id).start, end: AV.slot(id).end, submittedAt: '2027-10-10T10:00', updatedAt: updatedAt };
    }
    return {
      selected: ['a-web', 'b-app'],
      lost: [],
      campaign: {
        name: 'Festive Dhamaka 2027', objective: 'Festive Sales Boost', start: '2027-10-15', end: '2027-10-31',
        description: 'Promote BloomNaturals Diwali Gift Hampers with 20% festive discount across homepage banners, mobile app carousels, and store displays.',
        creative: '', submittedAt: '2027-10-10T10:00'
      },
      bookings: [
        b('a-web', 'Confirmed', '2027-10-12T11:20'),
        b('b-app', 'Confirmed', '2027-10-12T14:45'),
        b('c-store', 'Pending', '2027-10-11T17:10')
      ]
    };
  }

  AV.slot = function (id) { return AV.SLOTS.filter(function (s) { return s.id === id; })[0]; };

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.bookings) && Array.isArray(s.selected) && Array.isArray(s.lost) && s.campaign) return s;
    } catch (e) {}
    return memory || seed();
  }
  function save(s) {
    memory = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function now() {
    var d = new Date();
    return AV.TODAY + 'T' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function find(s, id) { return s.bookings.filter(function (b) { return b.slotId === id; })[0]; }
  function isActive(b) { return b.status === 'Pending' || b.status === 'Confirmed'; }
  function total(ids) { return ids.reduce(function (n, id) { return n + AV.slot(id).price; }, 0); }

  var store = AV.store = {
    get: load,
    total: total,
    active: function () { return load().bookings.filter(isActive); },
    committed: function () { return total(store.active().map(function (b) { return b.slotId; })); },
    openAlerts: function () { return load().bookings.filter(function (b) { return b.status === 'Unavailable' && !b.resolved; }); },
    isLost: function (id) { return load().lost.indexOf(id) !== -1; },
    reset: function () { memory = null; try { localStorage.removeItem(KEY); } catch (e) {} },

    setSelected: function (ids) { var s = load(); s.selected = ids; save(s); },

    /* Replaces the current campaign with a new one. */
    submit: function (campaign) {
      var s = load(), t = now();
      campaign.submittedAt = t;
      s.campaign = campaign;
      s.bookings = s.selected.map(function (id) {
        var slot = AV.slot(id);
        return {
          slotId: id, status: 'Pending', submittedAt: t, updatedAt: t,
          start: campaign.start > slot.start ? campaign.start : slot.start,
          end: campaign.end < slot.end ? campaign.end : slot.end
        };
      });
      save(s);
    },

    approve: function (id) {
      var s = load(), b = find(s, id);
      if (!b || b.status !== 'Pending') return;
      b.status = 'Confirmed'; b.updatedAt = now(); save(s);
    },

    lose: function (id) {
      var s = load(), b = find(s, id);
      if (!b || b.status !== 'Pending') return;
      b.status = 'Unavailable'; b.updatedAt = now();
      if (s.lost.indexOf(id) === -1) s.lost.push(id);
      s.selected = s.selected.filter(function (x) { return x !== id; });
      save(s);
    },

    /* Open, affordable slots that could stand in for a lost one. Same channel first. */
    alternatives: function (lostId) {
      var s = load(), lost = AV.slot(lostId), room = AV.BUDGET - store.committed();
      var open = AV.SLOTS.filter(function (x) {
        var b = find(s, x.id);
        return s.lost.indexOf(x.id) === -1 && !(b && isActive(b)) && x.price <= room &&
          x.start <= s.campaign.end && x.end >= s.campaign.start;
      });
      var same = open.filter(function (x) { return x.channel === lost.channel; });
      return same.length ? same : open;
    },

    replace: function (lostId, newId) {
      var allowed = store.alternatives(lostId).some(function (x) { return x.id === newId; });
      var s = load(), old = find(s, lostId), slot = AV.slot(newId), t = now();
      if (!allowed || !old || old.status !== 'Unavailable' || old.resolved) return false;
      old.resolved = true; old.replacedBy = newId;
      s.bookings = s.bookings.filter(function (b) { return b.slotId !== newId; });
      s.bookings.push({
        slotId: newId, status: 'Pending', submittedAt: t, updatedAt: t, replaces: lostId,
        start: s.campaign.start > slot.start ? s.campaign.start : slot.start,
        end: s.campaign.end < slot.end ? s.campaign.end : slot.end
      });
      s.selected = s.selected.filter(function (x) { return x !== lostId; });
      if (s.selected.indexOf(newId) === -1) s.selected.push(newId);
      if (total(s.selected) > AV.BUDGET) s.selected = [newId];
      save(s);
      return true;
    },

    drop: function (lostId) {
      var s = load(), old = find(s, lostId);
      if (old) { old.resolved = true; save(s); }
    }
  };
})();
