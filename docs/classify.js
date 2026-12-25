'use strict';
// Works out each recording's language and whether it is a tillana or a tribute. Shared by the public site (app.js)
// and the editor (edit.js), so the editor always shows what visitors see.
window.MBK_CLASSIFY = (() => {
// There is no language column in the database. Read it from the title ("... - Tamil", "(Kannada Translation)"),
// else from "Language: Telugu" lines in the lyrics, else in the recording's own lyrics or notes.
// "Sanskrit + Telugu" counts as both; "Sanskritized Telugu" and "Telugu (Sanskritized)" as Telugu.
// A language chosen on edit.html (field lg) wins over all of these.
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const LANGS = 'Telugu|Sanskrit|Tamil|Kannada|Malayalam|Hindi', NOLANG = 'Not listed';
const named = t => [...new Set((t.match(new RegExp(LANGS, 'gi')) || []).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()))];
function langs(text) {
  const lines = String(text || '').match(/^[^\p{L}\n]*l?anguage(?:[^\S\n]*[:;–-]|\t)[^\n]+/gimu) || [];
  const main = l => l.replace(/\([^)]*\)?/g, '').replace(new RegExp(`Sanskrit(?:ized|-influenced)\\s+(?=${LANGS})`, 'gi'), '');
  return [...new Set(lines.flatMap(l => named(main(l))))];
}
// Languages for songs whose title, lyrics and notes don't say, by composition id (c) or, where a recording has no
// composition, by recording id (s). Anything set later on edit.html wins over these.
const KNOWN = {
  // Given by rao, 23 Dec 2026
  c: {198: 'Telugu', 147: 'Sanskrit + Telugu', 6: 'Telugu', 150: 'Sanskrit', 179: 'Sanskrit', 268: 'Sanskrit', 84: 'Sanskrit',
    // Inferred from the title and lyrics, confirmed by rao the same day
    50: 'Sanskrit', 155: 'Sanskrit', 11: 'Sanskrit', 149: 'Sanskrit', 2: 'Sanskrit', 24: 'Sanskrit',
    94: 'Telugu', 56: 'Telugu', 270: 'Telugu', 273: 'Telugu', 271: 'Telugu', 274: 'Telugu', 272: 'Telugu', 236: 'Kannada'},
  s: {900001: 'Telugu', 88: 'Telugu'} // given by rao
};
const titleLangs = t => named((String(t).match(/ - (\w+)\s*$|\((\w+) (?:translation|version)\)/i) || [''])[0]);
// The language found without a choice on edit.html, or [].
function foundLangs(s, comp) {
  for (const f of [() => titleLangs(s.t), () => langs(comp && comp.lyrics), () => langs(s.ly), () => langs(s.de),
    () => named(KNOWN.c[s.c] || KNOWN.s[s.id] || '')]) { const v = f(); if (v.length) return v; }
  return [];
}
const ownLangs = (s, comp) => s.lg ? s.lg.split(' + ') : foundLangs(s, comp);
// recs: all recordings of the same composition. They share a language noted on only one of them.
function langsOf(s, comp, recs) {
  const own = ownLangs(s, comp);
  if (own.length) return own;
  for (const o of recs) { const v = ownLangs(o, comp); if (v.length) return v; }
  return [];
}

// Tillanas are not marked in the database either. A song counts as one when its title, its composition's title or the
// composition's lyrics say so, in any spelling (Tillana, Thillana, Tillāna, "Tillans - 16 of them"). Recording notes
// are not used: they often list a whole concert. The Tillana checkbox on edit.html (field til) wins over this.
const isTillana = (s, comp) => s.til ?? [s.t, comp && comp.title, comp && comp.lyrics, s.ly]
  .some(t => /\bth?ill?an(a|s\b)/i.test(strip(String(t || ''))));

// Tribute events: "tribute" in the title or composition title, or the Tribute checkbox on edit.html (field tri).
// Notes are not used: many recordings of single songs mention a tribute there.
const isTribute = (s, comp) => s.tri ?? [s.t, comp && comp.title].some(t => /\btributes?\b/i.test(t || ''));

return {LANGS: LANGS.split('|'), NOLANG, langsOf, isTillana, isTribute};
})();
