/* ---- CONFIG: put the studio WhatsApp number here (country code, digits only), e.g. '919XXXXXXXXX' ---- */
const STUDIO_WHATSAPP = '';

const $ = (s, c=document) => c.querySelector(s), $$ = (s, c=document) => [...c.querySelectorAll(s)];
const burger = $('.burger'), menu = $('.menu');
if (burger) burger.addEventListener('click', () => { burger.classList.toggle('open'); menu.classList.toggle('open'); });
$$('.menu a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('open'); menu.classList.remove('open'); }));

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv').forEach(el => io.observe(el));

/* counters */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = +el.dataset.to, suf = el.dataset.suf || '', t0 = performance.now();
  (function tick(t){ const p = Math.min(1,(t-t0)/1600), v = Math.round(to*(1-Math.pow(1-p,3))); el.innerHTML = v + '<em>' + suf + '</em>'; if (p<1) requestAnimationFrame(tick); })(t0);
}), { threshold: .5 });
$$('[data-to]').forEach(el => cio.observe(el));

/* radar charts: <svg class="radar" data-v="Strength:90,Cardio:60,..."> */
const NS = 'http://www.w3.org/2000/svg';
function radar(svg){
  const items = svg.dataset.v.split(',').map(s => { const [k,v] = s.split(':'); return { k, v: +v }; });
  const N = items.length, C = 100, R = 62, pt = (i,r) => { const a = -Math.PI/2 + i*2*Math.PI/N; return [C + r*Math.cos(a), C + r*Math.sin(a)]; };
  svg.setAttribute('viewBox','0 0 200 200'); let h = '';
  [.25,.5,.75,1].forEach(f => h += `<polygon points="${items.map((_,i)=>pt(i,R*f).join(',')).join(' ')}" fill="none" stroke="#0b5a2d" stroke-opacity="${f==1?.3:.14}"/>`);
  items.forEach((_,i)=>{ const [x,y]=pt(i,R); h += `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="#0b5a2d" stroke-opacity=".14"/>`; });
  const poly = items.map((it,i)=>pt(i,R*it.v/100).join(',')).join(' ');
  h += `<polygon points="${poly}" fill="#f07a1c" fill-opacity=".28" stroke="#f07a1c" stroke-width="2.4" stroke-linejoin="round"/>`;
  items.forEach((it,i)=>{ const [x,y]=pt(i,R*it.v/100); h += `<circle cx="${x}" cy="${y}" r="3.6" fill="#0b5a2d"/>`; const [lx,ly]=pt(i,R+22); h += `<text x="${lx}" y="${ly+3}" text-anchor="middle" font-size="9.5" font-family="Poppins,sans-serif" font-weight="600" fill="#06391c">${it.k}</text>`; });
  svg.innerHTML = h;
}
$$('svg.radar').forEach(radar);

/* tabs */
$$('.tabs').forEach(t => { const bs = $$('button', t);
  bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x===b)); $$('.panel').forEach(p => p.classList.toggle('on', p.id === b.dataset.t)); animateBars(); })); });

/* animated bars */
function animateBars(){ $$('.panel.on .fl, .chartbox:not(.in-panel) .fl').forEach(f => { f.style.width = '0'; requestAnimationFrame(()=>requestAnimationFrame(()=>{ f.style.width = f.dataset.w + '%'; })); }); }
const bio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ $$('.fl', e.target).forEach(f => f.style.width = f.dataset.w + '%'); bio.unobserve(e.target);} }), { threshold: .3 });
$$('.bars').forEach(b => bio.observe(b));

/* pricing calculator */
const calc = $('#calc');
if (calc) {
  const PLAN = { viva:{n:'VIVA',m:1400,pk:{3:3500,6:7000,12:14000},cp:2000,reg:1500}, forme:{n:'FORME',m:1650,pk:{3:4000,6:8000,12:16000},cp:2600,reg:1500},
                 prime:{n:'PRIME',m:5000,reg:0}, pv:{n:'PRIME + VIVA',m:6000,reg:1500}, pf:{n:'PRIME + FORME',m:6300,reg:1500} };
  const COMBO_SEP = { pv:5000+1400, pf:5000+1650 };
  const fmt = n => '₹' + n.toLocaleString('en-IN');
  const sp = $('#c-plan'), sd = $('#c-dur'), sc = $('#c-who');
  function upd(){
    const p = PLAN[sp.value], hasPk = !!p.pk; sd.disabled = !hasPk; sc.disabled = !hasPk;
    let dur = hasPk ? +sd.value : 1, couple = hasPk && sc.value === 'couple' && dur === 1;
    if (hasPk && sc.value === 'couple' && dur !== 1) { sc.value = 'single'; }
    let total, per, saved = 0, label;
    if (dur === 1) { total = couple ? p.cp : p.m; per = total; label = couple ? 'Monthly · couple (2 people)' : 'Monthly'; if (COMBO_SEP[sp.value]) saved = COMBO_SEP[sp.value] - p.m; }
    else { total = p.pk[dur]; per = Math.round(total/dur); saved = p.m*dur - total; label = dur + '-month package'; }
    $('#o-name').textContent = p.n; $('#o-type').textContent = label; $('#o-total').textContent = fmt(total);
    $('#o-per').textContent = fmt(per); $('#o-dur').textContent = dur + (dur===1?' month':' months');
    $('#o-reg').textContent = couple ? 'As per studio' : (p.reg ? fmt(p.reg) + ' (one-time)' : 'None listed');
    const sv = $('#o-save'); if (saved > 0){ sv.style.display='inline-block'; sv.textContent = 'You save ' + fmt(saved); } else sv.style.display='none';
  }
  [sp, sd, sc].forEach(s => s.addEventListener('change', upd)); upd();
}

/* program finder */
const fin = $('#finder');
if (fin) {
  const R = {
    strength:{n:'VIVA',img:'img/viva.jpg',t:'Weight training & cardio equipment — build strength and stamina at your own pace.',u:'services.html#viva',p:'₹1,400 / month'},
    personal:{n:'PRIME',img:'img/prime.jpg',t:'One-to-one personal training, planned around your body and your goal.',u:'services.html#prime',p:'₹5,000'},
    fun:{n:'FORME',img:'img/forme.jpg',t:'Weights, cardio dance and floor work — a full-body mix that never gets boring.',u:'services.html#forme',p:'₹1,650 / month'},
    calm:{n:'SERENE',img:'img/serene.jpg',t:'Yoga for balance, flexibility, mindfulness and overall wellness.',u:'services.html#serene',p:'Learning fee ₹1,500'},
    core:{n:'ALIGN',img:'img/align.jpg',t:'Pilates to strengthen your core, fix posture and move with control.',u:'services.html#align',p:'₹4,500 / month'},
    kids:{n:'BLOOM + RHYTHM',img:'img/bloom.jpg',t:'Kids fitness (Bloom) and western dance for kids (Rhythm) — energy, confidence and fun.',u:'services.html#bloom',p:'From ₹1,100'},
    relax:{n:'BLISS',img:'img/bliss.jpg',t:'Massage therapy — full body, upper / lower body or foot — to unwind and recover.',u:'services.html#bliss',p:'From ₹800'}
  };
  const out = $('#f-out'), show = k => { const r = R[k]; out.innerHTML = `<img src="${r.img}" alt="${r.n}"><span class="eyebrow">Your match</span><h3>${r.n}</h3><p style="max-width:340px;margin:8px auto 14px">${r.t}</p><b style="color:var(--orange-d);font-family:var(--serif);font-size:1.4rem">${r.p}</b><a class="btn o" style="margin-top:18px" href="${r.u}">Explore ${r.n}</a>`; };
  $$('.opt', fin).forEach(o => o.addEventListener('click', () => { $$('.opt', fin).forEach(x => x.classList.toggle('on', x===o)); show(o.dataset.k); }));
  show('strength'); $$('.opt', fin)[0].classList.add('on');
}

/* contact form -> WhatsApp */
const form = $('#enq');
function toast(m){ const t = $('.toast'); t.textContent = m; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'), 4800); }
if (form) form.addEventListener('submit', e => {
  e.preventDefault(); const d = Object.fromEntries(new FormData(form));
  const msg = `Hello Fit U Transformation Studio,\nName: ${d.name}\nPhone: ${d.phone}\nInterested in: ${d.prog}\nPreferred start: ${d.when || 'Not sure yet'}\n${d.msg ? 'Message: ' + d.msg : ''}`.trim();
  if (STUDIO_WHATSAPP) { window.open('https://wa.me/' + STUDIO_WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank'); }
  else if (navigator.clipboard) { navigator.clipboard.writeText(msg).then(()=>toast('Your enquiry is copied — paste it into WhatsApp / SMS to the studio.'), ()=>toast('Please contact the studio with your enquiry details.')); }
  else toast('Please contact the studio with your enquiry details.');
});
const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
