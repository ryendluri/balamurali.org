/* Visitor counter, using GoatCounter (free, no cookies, no personal data).
   Counts one page view, then shows the site's total in the footer element #visits.
   The GoatCounter site code is set in the data-code attribute of this script's tag.
   Requires "Allow adding visitor counts on your website" in GoatCounter settings. */
(function () {
  var me = document.currentScript, code = me && me.getAttribute('data-code');
  if (!code || location.protocol !== 'https:') return;   // offline copies and local previews don't count
  var base = 'https://' + code + '.goatcounter.com';

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', base + '/count');
  document.head.appendChild(s);

  var out = document.getElementById('visits');
  if (!out || !window.fetch) return;
  fetch(base + '/counter/TOTAL.json')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || d.count == null) return;
      out.textContent = 'Visitors: ' + String(d.count).replace(/\s/g, ',');
      out.hidden = false;
    })
    .catch(function () {});
})();
