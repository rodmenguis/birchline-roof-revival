// Usage: node build.js [dealer.json] [outDir]
const fs = require('fs');
const path = require('path');

const cfgPath = process.argv[2] || path.join(__dirname, 'dealer.json');
const out = process.argv[3] || path.join(__dirname, 'docs');
const d = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));

const need = ['brand', 'logoTop', 'logoBottom', 'legalName', 'address', 'owner', 'phone', 'email', 'domain', 'state', 'counties', 'colors', 'policyDate'];
const missing = need.filter(k => !d[k]);
if (missing.length) { console.error('dealer.json is missing: ' + missing.join(', ')); process.exit(1); }

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const inkOn = bg => ratio(bg, '#FFFFFF') >= ratio(bg, '#101A14') ? '#FFFFFF' : '#101A14';
const { primary, primaryDeep, accent } = d.colors;
for (const bg of [primary, primaryDeep, accent]) {
  if (ratio(bg, inkOn(bg)) < 4.5) { console.error('Colour ' + bg + ' cannot carry readable text. Pick a darker or lighter shade.'); process.exit(1); }
}

const tel = '+1' + d.phone.replace(/\D/g, '').slice(-10);
const countyNames = d.counties.map(c => c.name);
const countyList = countyNames.length > 1 ? countyNames.slice(0, -1).join(', ') + ' and ' + countyNames.slice(-1) : countyNames[0];
const countyPhrase = countyList + (countyNames.length > 1 ? ' counties' : ' County');
const towns = d.counties.flatMap(c => c.towns);
const legalLine = `${d.brand} is a trade name of ${d.legalName}, ${d.address}`;
const phoneLink = cls => `<a${cls ? ` class="${cls}"` : ''} href="tel:${tel}">${esc(d.phone)}</a>`;
const mailLink = `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`;
const img = (name, alt, sizes, eager, w, h) => `<img src="img/${name}-800.webp" srcset="img/${name}-800.webp 800w, img/${name}-1400.webp 1400w" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;

const logo = `<a class="logo" href="index.html" aria-label="${esc(d.brand)}, home"><span class="logo-top">${esc(d.logoTop)}</span><span class="logo-bottom">${esc(d.logoBottom)}</span></a>`;

const page = ({ file, title, desc, body, extra = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://${esc(d.domain)}/${file === 'index.html' ? '' : file}">
<link rel="icon" href="data:,">
<link rel="preload" href="fonts/barlow-semi-condensed-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap top-in">
    ${logo}
    <div class="top-act">
      ${phoneLink('top-phone')}
      <a class="btn btn-small" href="${file === 'index.html' ? '' : 'index.html'}#inspection">Book inspection</a>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    ${logo}
    <p>${phoneLink()}<br>${mailLink}</p>
    <p class="foot-links"><a href="privacy.html">Privacy Policy</a> <a href="terms.html">Terms</a></p>
    <p class="legal">${esc(legalLine)}</p>
  </div>
</footer>
${extra}
</body>
</html>
`;

const smsInspect = `I agree to receive text messages from ${d.brand} about my inspection request, appointment and quote at the number provided. Message frequency varies. Message and data rates may apply. Reply STOP to opt out, HELP for help.`;
const smsOffers = `I also agree to receive occasional roof care offers by text from ${d.brand}. Message frequency varies. Message and data rates may apply. Reply STOP to opt out, HELP for help.`;

const home = `<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <h1>Your shingle roof may have more years left in it.</h1>
      <p class="lede">${esc(d.brand)} sprays a plant-based treatment onto ageing asphalt shingles to restore flexibility and extend roof life, at a fraction of the cost of replacement. It starts with a free inspection.</p>
      <p class="hero-act"><a class="btn" href="#inspection">Book a free roof inspection</a> ${phoneLink('hero-phone')}</p>
      <p class="where">Serving ${esc(countyPhrase)}, ${esc(d.state)}.</p>
    </div>
    <figure class="hero-photo">${img('roof-aerial', 'Overhead view of asphalt shingle roofs on two houses surrounded by lawn and trees', '(min-width: 900px) 52vw, 100vw', true, 800, 558)}</figure>
  </div>
</section>
<div class="courses" aria-hidden="true"></div>

<section class="band">
  <div class="wrap split">
    <div>
      <h2>Roof rejuvenation, in plain words</h2>
      <p>Asphalt shingles dry out with sun and weather. As they lose their oils they turn stiff and brittle, and they start shedding granules.</p>
      <p>Rejuvenation is a plant-based treatment sprayed onto the shingles you already have. It soaks in to restore flexibility and help the roof last longer. No tear-off, no dumpster in the driveway, and far less money than a new roof.</p>
      <p>It is not for every roof. Curled, broken or badly worn shingles cannot be brought back by a spray, and leaks need repair first. That is what the inspection is for.</p>
    </div>
    <figure>${img('home-roof', 'Single storey home with a brown asphalt shingle roof and a front lawn', '(min-width: 900px) 45vw, 100vw', false, 800, 449)}</figure>
  </div>
</section>

<section class="band band-tint">
  <div class="wrap split split-rev">
    <figure>${img('shingles-closeup', 'Roofer kneeling on asphalt shingles, working by hand', '(min-width: 900px) 45vw, 100vw', false, 800, 521)}</figure>
    <div>
      <h2>How it works</h2>
      <ol class="steps">
        <li><h3>Free inspection</h3><p>We look over your shingles, flashing and problem spots, and ask what you have noticed inside the house.</p></li>
        <li><h3>An honest report</h3><p>You hear what we found and whether treatment makes sense. If your roof is too far gone, we will tell you.</p></li>
        <li><h3>Treatment day</h3><p>If it is a good fit and you want to go ahead, we spray the treatment, usually in a single visit.</p></li>
      </ol>
      <p><a class="btn" href="#inspection">Book a free roof inspection</a></p>
    </div>
  </div>
</section>

<section class="area">
  <div class="wrap">
    <h2>Where we work</h2>
    <p>Homes in ${esc(countyPhrase)}, ${esc(d.state)}.</p>
    <div class="counties">
      ${d.counties.map(c => `<div><h3>${esc(c.name)} County</h3><ul>${c.towns.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('\n      ')}
    </div>
    <p class="small">Not sure you are inside the area? Call ${phoneLink()} and ask.</p>
  </div>
</section>

<section class="band" id="inspection">
  <div class="wrap form-grid">
    <div class="form-intro">
      <h2>Book your free roof inspection</h2>
      <p>Tell us where the house is and roughly how old the roof is. A guess is fine.</p>
      <p>Prefer to talk? ${esc(d.owner)}, the owner, can be reached at ${phoneLink()} or ${mailLink}.</p>
    </div>
    <form id="inspect-form" method="dialog" novalidate>
      <noscript><p class="err-box">This form needs JavaScript. Please call ${esc(d.phone)}.</p></noscript>
      <div class="field"><label for="name">Full name</label><input id="name" name="name" autocomplete="name" required><span class="err" id="name-err"></span></div>
      <div class="field two">
        <div><label for="phone">Mobile or home phone</label><input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required><span class="err" id="phone-err"></span></div>
        <div><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required><span class="err" id="email-err"></span></div>
      </div>
      <div class="field"><label for="street">Street address</label><input id="street" name="street" autocomplete="street-address" required><span class="err" id="street-err"></span></div>
      <div class="field two">
        <div><label for="town">Town</label><select id="town" name="town" required><option value="">Choose your town</option>${towns.map(t => `<option>${esc(t)}</option>`).join('')}</select><span class="err" id="town-err"></span></div>
        <div><label for="age">Approximate roof age</label><select id="age" name="age" required><option value="">Choose an age</option><option>Under 5 years</option><option>5 to 10 years</option><option>11 to 15 years</option><option>16 to 20 years</option><option>Over 20 years</option><option>Not sure</option></select><span class="err" id="age-err"></span></div>
      </div>
      <div class="field"><label for="notes">Notes (optional)</label><textarea id="notes" name="notes" rows="3"></textarea></div>
      <label class="check"><input type="checkbox" name="sms_inspection" id="sms_inspection"><span>${esc(smsInspect)}</span></label>
      <label class="check"><input type="checkbox" name="sms_offers" id="sms_offers"><span>${esc(smsOffers)}</span></label>
      <p class="consent-note">Consent to texts is not a condition of purchase. See our <a href="privacy.html">Privacy Policy</a> and <a href="terms.html">Terms</a>.</p>
      <button class="btn btn-wide" type="submit">Request my free inspection</button>
    </form>
    <div id="thanks" class="thanks" role="status" tabindex="-1" hidden>
      <h3>Thank you, <span id="thanks-name"></span>.</h3>
      <p>Your inspection request is filled in. To confirm a time now, call ${phoneLink()}.</p>
      ${d.demo ? '<p class="small">Demo site: this form does not send your details anywhere.</p>' : ''}
    </div>
  </div>
</section>`;

const homeScripts = `<nav class="dock" aria-label="Quick contact">${phoneLink('dock-call').replace('>' + esc(d.phone) + '<', '>Call us<')}<a class="dock-book" href="#inspection">Book free inspection</a></nav>
<script>
(function () {
  var f = document.getElementById('inspect-form');
  var msg = { name: 'Enter your name.', phone: 'Enter a 10 digit phone number.', email: 'Enter an email like name@example.com.', street: 'Enter the street address.', town: 'Choose your town.', age: 'Choose a roof age, or Not sure.' };
  function ok(el) {
    var v = el.value.trim();
    if (el.name === 'phone') { var n = v.replace(/\\D/g, ''); return n.length === 10 || (n.length === 11 && n[0] === '1'); }
    if (el.name === 'email') return /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v);
    return v !== '';
  }
  function mark(el) {
    var good = ok(el);
    el.setAttribute('aria-invalid', good ? 'false' : 'true');
    el.setAttribute('aria-describedby', el.id + '-err');
    document.getElementById(el.id + '-err').textContent = good ? '' : msg[el.name];
    return good;
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = Object.keys(msg).map(function (k) { return f.elements[k]; }).filter(function (el) { return !mark(el); });
    if (bad.length) { bad[0].focus(); return; }
    document.getElementById('thanks-name').textContent = f.elements.name.value.trim().split(/\\s+/)[0];
    var t = document.getElementById('thanks');
    f.hidden = true; t.hidden = false; t.focus();
  });
  f.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') mark(e.target); });
})();
</script>`;

const doc = (title, html) => `<article class="wrap prose"><h1>${title}</h1><p class="small">Effective ${esc(d.policyDate)}</p>${html}</article>`;
const contact = `<p>${esc(d.brand)}<br>${esc(legalLine)}<br>Phone: ${phoneLink()}<br>Email: ${mailLink}</p>`;

const privacy = doc('Privacy Policy', `
<p>This policy explains what ${esc(d.brand)} ("we") collects and how we use it.</p>
<h2>What we collect</h2>
<p>What you give us on the inspection request form or by phone, text or email: name, phone number, email, street address, town, roof age, notes and your text message choices.</p>
<h2>How we use it</h2>
<p>To answer your request, schedule and carry out inspections and work, send quotes and reminders, send roof care offers if you agreed to them, keep business records and meet legal duties.</p>
<h2>Sharing</h2>
<p><strong>We do not sell or share mobile numbers or text messaging consent with third parties or affiliates for marketing purposes.</strong></p>
<p>Service providers that run our phone, text, email or scheduling tools may process information for us, only to provide those services. We may also disclose information when the law requires it.</p>
<h2>Text messages</h2>
<p>Text consent is optional and is not a condition of purchase. Reply STOP to opt out or HELP for help. Message frequency varies. Message and data rates may apply. See our <a href="terms.html">Terms</a>.</p>
<h2>Keeping and protecting it</h2>
<p>We keep information only as long as needed for the purposes above and take reasonable steps to protect it.</p>
<h2>Your choices</h2>
<p>Ask us to show, correct or delete your information using the contact details below.</p>
<h2>Contact</h2>${contact}`);

const terms = doc('Terms', `
<p>These terms cover your use of this website and text messages from ${esc(d.brand)}.</p>
<h2>This website</h2>
<p>Information here is general. Sending a request does not create a contract. Any work, price or warranty is only what is written in a signed estimate or agreement. A roof can only be judged after an inspection.</p>
<h2>SMS terms</h2>
<p><strong>Program name:</strong> ${esc(d.brand)} text messages.</p>
<p><strong>Message types:</strong> inspection scheduling, appointment reminders, quotes and, only if you agreed to them, occasional roof care offers.</p>
<p><strong>Frequency:</strong> message frequency varies.</p>
<p><strong>Cost:</strong> message and data rates may apply.</p>
<p><strong>Cancel:</strong> reply STOP to any message. You may get one message confirming you are opted out.</p>
<p><strong>Help:</strong> reply HELP, call ${phoneLink()} or email ${mailLink}.</p>
<p>Consent to texts is not a condition of purchase. Carriers are not liable for delayed or undelivered messages. See our <a href="privacy.html">Privacy Policy</a>.</p>
<h2>Contact</h2>${contact}`);

const css = `:root{--primary:${primary};--deep:${primaryDeep};--accent:${accent};--on-primary:${inkOn(primary)};--on-deep:${inkOn(primaryDeep)};--on-accent:${inkOn(accent)}}
` + fs.readFileSync(path.join(__dirname, 'src', 'styles.css'), 'utf8');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(__dirname, 'src', 'assets'), out, { recursive: true });
fs.writeFileSync(path.join(out, 'styles.css'), css);
fs.writeFileSync(path.join(out, 'index.html'), page({ file: 'index.html', title: `${d.brand} | Free roof inspection in ${countyPhrase}`, desc: `Plant-based roof rejuvenation for ageing asphalt shingles in ${countyPhrase}, ${d.state}. Book a free roof inspection.`, body: home, extra: homeScripts }));
fs.writeFileSync(path.join(out, 'privacy.html'), page({ file: 'privacy.html', title: `Privacy Policy | ${d.brand}`, desc: `Privacy policy for ${d.brand}.`, body: privacy }));
fs.writeFileSync(path.join(out, 'terms.html'), page({ file: 'terms.html', title: `Terms | ${d.brand}`, desc: `Terms and SMS terms for ${d.brand}.`, body: terms }));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Built ' + d.brand + ' into ' + out);
