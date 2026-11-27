function extractURL(input, rules) {
  const url = input.trim();
  const fail = message => { throw new Error(message); };
  if (!url || url.length > 8192 || /[^\x21-\x7e]|\\/.test(url))
    fail('Enter a web address using ASCII characters. Encode international names as Punycode and non-ASCII paths with percent encoding.');
  const match = /^(?:(https?):\/\/|\/\/)?([^/?#]+)([^?#]*)(?:\?([^#]*))?(?:#.*)?$/i.exec(url);
  if (!match || (/^[a-z][a-z\d+.-]*:\/\//i.test(url) && !match[1])) fail('Enter an HTTP or HTTPS address.');
  const authority = match[2].split('@').pop();
  const parts = /^(\[[a-f\d:.]+\]|[a-z\d.-]+)(?::(\d*))?$/i.exec(authority);
  if (!parts || Number(parts[2] || 0) > 65535) fail('Check the hostname and port.');
  const host = parts[1].toLowerCase().replace(/\.+$/, '');
  const labels = host.split('.');
  const ipv6 = host.startsWith('[');
  if (ipv6) { try { new URL('http://' + host); } catch { fail('Enter a valid IPv6 address.'); } }
  const ip = ipv6 || (labels.length === 4 && labels.every(s => /^(0|[1-9]\d{0,2})$/.test(s) && +s <= 255));
  if (!ip && (labels.length < 2 || host.length > 253 || labels.some(s => !/^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/.test(s)))) fail('Enter a valid public hostname, such as example.com.');
  let suffix = '', name = '';
  if (!ip) {
    let size = 0;
    for (let i = 0; i < labels.length; i++) {
      const tail = labels.slice(i).join('.');
      if (rules.has('!' + tail)) { size = labels.length - i - 1; break; }
      if (rules.has(tail) || (i + 1 < labels.length && rules.has('*.' + labels.slice(i+1).join('.')))) {
        size = labels.length - i; break;
      }
    }
    suffix = size ? labels.slice(-size).join('.') : '';
    name = size && labels.length > size ? labels[labels.length-size-1] : labels.slice(-2).join('.');
  }
  const count = (s, re) => (s.match(re) || []).length;
  const longest = list => Math.max(0, ...list.map(s => s.length));
  const run = re => longest(name.match(re) || []);
  const ratio = (num, den) => num / Math.max(1, den);
  const digitRatio = s => ratio(count(s,/\d/g),s.length);
  const vowelRatio = s => ratio(count(s,/[aeiou]/g),count(s,/[a-z]/g));
  function entropy(s) {
    const counts = new Map();
    for (const c of s) counts.set(c, (counts.get(c) || 0) + 1);
    let value = 0;
    for (const n of counts.values()) { const p = n/s.length; value -= p*Math.log2(p); }
    return value;
  }
  const segments = name.split('-').filter(Boolean);
  let repeats = 0, transitions = 0;
  for (let i=1; i<name.length; i++) {
    repeats += Number(name[i] === name[i-1]);
    transitions += Number(/\d/.test(name[i]) !== /\d/.test(name[i-1]));
  }
  const path = match[3].replace(/^\/+|\/+$/g,''), query = match[4] || '';
  const pathParts = path.split('/').filter(Boolean);
  return [name.length,count(name,/\d/g),digitRatio(name),count(name,/-/g),vowelRatio(name),
    ratio(new Set(name).size,name.length),entropy(name),count(name,/\d+/g),run(/\d+/g),
    run(/[a-z]+/g),run(/[aeiou]+/g),run(/[b-df-hj-np-tv-z]+/g),ratio(repeats,name.length-1),
    transitions,segments.length,segments.length ? Math.min(...segments.map(s=>s.length)) : 0,
    longest(segments),+name.startsWith('xn--'),+ip,+/^\d/.test(name),+/\d$/.test(name),
    suffix.length,suffix ? suffix.split('.').length : 0,vowelRatio(suffix),run(/^\d+/g),run(/\d+$/g),
    path.length,pathParts.length,longest(pathParts),digitRatio(path),ratio(count(path,/[a-z]/gi),path.length),
    entropy(path),count(path,/%[\da-f]{2}/gi),query.length,query ? query.split('&').length : 0,
    count(query,/=/g),digitRatio(query),entropy(query)];
}
if (typeof module !== 'undefined') module.exports = extractURL;
