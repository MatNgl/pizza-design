// Contraste des lettres mesuré sur l'image rendue, au repos et pendant le roulement. node scripts/contraste.cjs <style> [LxH]
const { chromium } = require('playwright'); const sharp = require('sharp');
const lin = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; const L = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
(async () => {
  const id = process.argv[2]; const [W, H] = (process.argv[3] || '390x673').split('x').map(Number); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto(`http://localhost:${process.env.PORT || 5190}/?essai#${id}`); await p.waitForFunction('window.__toutPret && window.__carte.etat.pret', null, { timeout: 90000 });
  await p.evaluate(() => { const c = __carte, m = c.moteur, d = m.dessiner; m.dessiner = () => {}; for (let i = 0; i < 300; i++) c.avancer(1 / 60); m.dessiner = d; });
  const brut = async () => (await sharp(await p.screenshot()).removeAlpha().raw().toBuffer()); let pire = [99, ''];
  for (const v of [0, 1, 2, 3, 4, 0.3, 1.7, 2.5, 3.3, 4.7]) {
    await p.evaluate((v) => { const c = __carte; c.roue.p = c.roue.cible = v; c.peindre(); }, v); const A = await brut();
    const zones = await p.evaluate(() => ({ enseigne: ['.enseigne'], nom: ['.noms'], ing: ['.garnitures'], prix: ['.prix'] })); const R = {};
    for (const z in zones) R[z] = await p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left - 4, r.top - 4, r.right + 4, r.bottom + 4].map(Math.round); }, zones[z][0]);
    const t = await p.addStyleTag({ content: '.ligne,.enseigne{opacity:0!important}' }); const B = await brut(); await t.evaluate((e) => e.remove()); let s = '';
    for (const z in R) { const [a, h, d, u] = R[z]; const D = []; let max = 0;
      for (let y = Math.max(0, h); y < Math.min(H, u); y++) for (let x = Math.max(0, a); x < Math.min(W, d); x++) { const i = (y * W + x) * 3; const e = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]); if (e > 60) { D.push([e, i]); max = Math.max(max, e); } }
      const encre = D.map(([, i]) => L(A, i)).sort((x, y) => x - y); if (encre.length < 30) continue; // couleur pleine de l'encre : l'extrême du trait
      const clair = L(A, D.reduce((m, q) => (q[0] > m[0] ? q : m))[1]) > 0.18 ? 1 : 0; const E = encre[Math.floor(encre.length * (clair ? 0.97 : 0.03))];
      const k = D.map(([, i]) => { const f = L(B, i); return (Math.max(E, f) + 0.05) / (Math.min(E, f) + 0.05); }).sort((x, y) => x - y)[Math.floor(D.length * 0.02)];
      if (k < pire[0]) pire = [k, `${z} à ${v}`]; s += ` ${z} ${k.toFixed(1)}`; }
    if (/ [0-3]\.\d| 4\.[0-4]/.test(s)) console.log(id, 'FAIBLE', v, s);
  }
  console.log(id, `${W}x${H}`, 'pire', pire[0].toFixed(2), pire[1]); await b.close();
})();
