/* ============================================================
   i18n — PT-BR ⇄ English language switch.
   Static DOM: elements tagged with data-i18n="key". On load we
   cache each element's original (PT) innerHTML; switching to EN
   swaps in DOM_EN[key]; switching back restores the original.
   Dynamic JS strings (heart3d / demo / boot) read STR via
   window.I18N.t(key) and re-render through I18N.onChange().
   Choice persists in localStorage; defaults from navigator.language.
   ============================================================ */
(function () {
  /* ---- EN overrides for static DOM (keys match data-i18n) ---- */
  const DOM_EN = {
    'nav.skip': `[ skip ]`,
    'nav.mission': `The Mission`,
    'nav.twin': `The Twin`,
    'nav.demo': `Live Demo`,
    'nav.log': `Build Log`,
    'nav.recruiters': `Recruiters`,
    'nav.cta': `Follow the build`,

    'hero.hud.building': `⚠ heart — under construction`,
    'hero.eyebrow': `<span class="pulse-dot"></span>LIVE FROM THE CAVE · building in public since JAN 2026`,
    'hero.t1': `I'M BUILDING`,
    'hero.t2': `A <em>HEART</em>`,
    'hero.t3': `IN <b class="java">JAVA.</b>`,
    'hero.sub': `No PyTorch. No TensorFlow. <span class="strike">Not even NumPy.</span> Every LSTM gate, every gradient, every 3 a.m. bug — written by hand and documented in public. A digital twin that learns <b>your own cardiac pattern</b> and flags anomalies before the crisis.`,
    'hero.cta1': `Watch it think <span class="arr">↓</span>`,
    'hero.cta2': `Follow the journey`,
    'hero.hud.weights': `weights`,
    'hero.hud.weightsv': `derived by hand`,
    'hero.hud.epoch': `epoch`,
    'hero.hud.libs': `libraries`,
    'hero.hud.libsv': `0 · as planned`,

    'mission.h2': `THE <em>MISSION</em>`,
    'mission.manifesto': `Anyone can call <code>model.fit()</code>. <mark>Almost no one can explain what happens inside.</mark> So I'm building the inside — an LSTM autoencoder in pure Java, every gate and every step of backpropagation through time derived on the whiteboard and typed by hand. With AI assistance, and not hiding it.`,
    'mission.q1': `My father-in-law has <b>endocarditis.</b> No one caught the signs <b>early enough.</b>`,
    'mission.qfoot': `— the reason all of this exists`,
    'mission.qreply': `So I built something that listens to the heart when no one is watching. <span>Early enough.</span>`,
    'mission.c1': `patients in MIMIC-III`,
    'mission.c2': `parameters, by hand`,
    'mission.c3': `ML libraries`,
    'mission.c4': `planned episodes`,

    'twin.h2': `THE <em>DIGITAL TWIN</em>`,
    'twin.sub': `A physical heart and its computational mirror. The LSTM autoencoder learns the normal rhythm — when reality drifts from what it can reconstruct, the alarm fires. <b>Early enough.</b>`,
    'twin.k.model': `model`,
    'twin.k.state': `state`,
    'twin.ecg.lead': `lead II`,
    'twin.fig': `fig. 02 — the autoencoder as a living object: real signals (left) → latent identity e_p, 12 nodes (centre) → reconstruction (right). Drag to rotate.`,
    'twin.lede': `The digital twin isn't a photo of the heart — it's a <b>living model</b> of your pattern. Each beat becomes a vector; the autoencoder tries to reconstruct it from what it considers <b>normal</b>. An anomaly doesn't pass through the bottleneck intact: it comes back deformed, and the <b>reconstruction error</b> gives it away.`,
    'twin.btn.normal': `Normal rhythm`,
    'twin.btn.anomaly': `Inject anomaly`,
    'twin.stat.beats': `beats observed`,
    'twin.stat.anom': `anomalies flagged`,
    'twin.stat.latent': `dims in latent bottleneck`,
    'twin.fallback1': `The 3D heart needs WebGL + access to Three.js (CDN).`,
    'twin.fallback2': `The rhythm monitor and the detector keep working right here.`,

    'common.recerr': `reconstruction error`,

    'demo.h2': `WATCH IT <em>THINK</em>`,
    'demo.sub': `A living model of the thesis — an autoencoder hunting cardiac anomalies, in your browser.`,
    'demo.lede': `An autoencoder learns to <b>compress and reconstruct</b> normal cardiac readings. An anomaly doesn't survive the compression — it comes back distorted, and the <b>reconstruction error</b> rats it out.`,
    'demo.btn.normal': `Normal reading`,
    'demo.btn.fraud': `Anomalous reading`,
    'demo.veclabel.in': `x&nbsp;&nbsp;day's signals`,
    'demo.veclabel.out': `x̂&nbsp;&nbsp;reconstruction`,
    'demo.fig': `fig. 03 — autoencoder 8·5·3·5·8 (display model). Signals flow left → right; the bottleneck is where the anomaly reveals itself.`,

    'log.h2': `THE <em>BUILD LOG</em>`,
    'log.sub': `Twelve episodes, from an empty Maven project to a working anomaly detector. Kept honest — bugs included.`,
    'log.status.done': `✓ PUBLISHED`,
    'log.status.active': `● IN PROGRESS`,
    'log.ep1.title': `The reason: my father-in-law and the endocarditis`,
    'log.ep1.body': `The opening episode. Why I'm building a cardiovascular digital twin from scratch — and why <code>model.fit()</code> isn't enough when the problem is your heart. The real story that started it all.`,
    'log.ep2.title': `Matrix operations from nothing`,
    'log.ep2.body': `Building <code>MatrixOps.java</code> and <code>VectorOps.java</code> — multiplication, transposition, Hadamard product — from scratch. Fell into the zero-init trap on day one: every neuron collapsing to the same value. Switched to Xavier initialization and understood why it works, not just that it works.`,
    'log.ep2.alert': `⚑ still testing dimensions`,
    'log.roadmap': `— roadmap —`,
    'log.ep3.title': `LSTM: why the heart needs memory`,
    'log.ep3.body': `Input, forget and output gates. Why today's rate depends on the last 30 days — and how the LSTM cell captures that.`,
    'log.ep4.title': `Implementing the LSTM cell in Java`,
    'log.ep4.body': `Live coding. Every gate mapped line by line to its math equation. Forward pass of a single timestep, from scratch.`,
    'log.ep5.title': `Backprop Through Time`,
    'log.ep5.body': `The most confusing algorithm in deep learning. How to track gradients across 30 timesteps without losing your sanity.`,
    'log.ep6.title': `Gradient checking`,
    'log.ep6.body': `Numerical vs. analytical gradients. Finite-difference verification of every partial derivative. The test that saves lives.`,
    'log.ep7.title': `Loading MIMIC-III`,
    'log.ep7.body': `40k ICU patients, millions of vital signs. Parsing, normalization, and what "normal" actually looks like for each patient.`,
    'log.ep8.title': `The bug that nearly killed training`,
    'log.ep8.body': `When the loss won't drop and everything looks right. Gradient clipping, exploding gradients, and debugging in public.`,
    'log.ep9.title': `Turning it into an autoencoder`,
    'log.ep9.body': `Encoder-decoder architecture. The information bottleneck that makes anomaly detection possible.`,
    'log.ep10.title': `Detecting anomalies`,
    'log.ep10.body': `Threshold calibration. Reconstruction error as an anomaly signal — does it hold up on the test data?`,
    'log.ep11.title': `Metrics that matter`,
    'log.ep11.body': `Sensitivity, specificity, ROC-AUC, confusion matrix. In medicine, a false negative is expensive.`,
    'log.ep12.title': `Would this algorithm have helped?`,
    'log.ep12.body': `Back to the original problem. Final benchmarks. Open-source release. Everything documented — including what didn't work.`,

    'recr.h2': `FOR <em>RECRUITERS</em>`,
    'recr.sub': `The 90-second version. Everything you need — proof of work, not promises.`,
    'recr.term': `<span class="prompt">$</span> whoami
<b>Arthur Lumertz Guimarães</b> — CS @ UNESC, Brazil · backend dev, SaaS in production
mission: understand AI from the inside out · work internationally

<span class="prompt">$</span> cat proof_of_work.txt
[✓] LSTM autoencoder in <b>pure Java</b> — every matrix op,
    gradient and training loop written by hand. Zero ML libraries.
[✓] Applied to <b>real clinical data</b> — MIMIC-III, 40k ICU
    patients. Not a toy dataset.
[✓] Documented <b>weekly, in public</b> — video, code and
    honest post-mortems of every bug.

<span class="prompt">$</span> grep -i "what this proves" README.md
fundamentals · follow-through · the ability to explain hard things simply

<span class="prompt">$</span> ./hire_me.sh<span class="cursor-blink">█</span>`,
    'recr.skills': `<span>Java</span><span>Maven</span><span>Linear algebra</span><span>Backprop Through Time</span><span>LSTM</span><span>Autoencoders</span><span>Anomaly detection</span><span>Time series</span><span>Backend / SaaS</span><span>Build in public</span>`,
    'recr.avail': `<span class="pulse-dot"></span> Open to backend &amp; ML engineering roles · remote and on-site`,
    'recr.note': `CS student at UNESC, Brazil · backend dev with SaaS in production · available for internships and full-time roles`,
    'recr.btn.email': `Send email`,
    'recr.btn.cv': `Download CV`,

    'follow.h2': `FOLLOW <em>THE BUILD</em>`,
    'follow.sub': `New episode every week. Pick your poison.`,
    'follow.yt.latest': `<span>latest</span>LSTM: why the heart needs memory — 18:42. The main home of the full series.`,
    'follow.yt.cta': `Subscribe →`,
    'follow.li.latest': `<span>latest</span>Why I initialize weights with Xavier — a thread on the zero-init trap.`,
    'follow.li.cta': `Connect →`,
    'follow.tt.latest': `<span>latest</span>60s clip: watching the autoencoder crush an anomaly at the bottleneck.`,
    'follow.tt.cta': `Follow →`,
    'follow.gh.latest': `<span>latest</span>Every commit, every post-mortem. Read the code — there's nothing to hide.`,
    'follow.gh.cta': `Star the repo →`,

    'footer.tag': `// built with Java, math and an absurd amount of stubbornness`,
  };

  /* ---- dynamic strings for JS (both languages) ---- */
  const STR = {
    pt: {
      'heart.state.sinus': 'RITMO SINUSAL',
      'heart.state.anom': 'ANOMALIA — TAQUICARDIA',
      'heart.verdict.anom': '⚑ ANOMALIA',
      'heart.flag': 'SINALIZADO',
      'heart.log.online': 'gêmeo digital online · aprendendo o ritmo basal…',
      'heart.log.watch': '⚠ padrão fora do manifold aprendido — observando…',
      'heart.log.normalized': 'ritmo normalizado · reconstrução dentro do esperado',
      'heart.log.nowebgl': 'WebGL/Three.js indisponível — monitor de ritmo ativo',
      'ae.verdict.normal': '✓ NORMAL',
      'ae.verdict.anom': '⚑ ANOMALIA',
    },
    en: {
      'heart.state.sinus': 'SINUS RHYTHM',
      'heart.state.anom': 'ANOMALY — TACHYCARDIA',
      'heart.verdict.anom': '⚑ ANOMALY',
      'heart.flag': 'FLAGGED',
      'heart.log.online': 'digital twin online · learning the baseline rhythm…',
      'heart.log.watch': '⚠ pattern outside the learned manifold — watching…',
      'heart.log.normalized': 'rhythm normalized · reconstruction within expectations',
      'heart.log.nowebgl': 'WebGL/Three.js unavailable — rhythm monitor active',
      'ae.verdict.normal': '✓ NORMAL',
      'ae.verdict.anom': '⚑ ANOMALY',
    },
  };

  const I18N = window.I18N = {
    lang: 'pt',
    _orig: new Map(),
    _subs: [],
    t(key) {
      const d = STR[this.lang] || STR.pt;
      if (d && d[key] != null) return d[key];
      return STR.pt[key] != null ? STR.pt[key] : key;
    },
    onChange(cb) { if (typeof cb === 'function') this._subs.push(cb); },
    apply() {
      const els = document.querySelectorAll('[data-i18n]');
      els.forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (!this._orig.has(el)) this._orig.set(el, el.innerHTML);
        if (this.lang === 'en' && DOM_EN[key] != null) el.innerHTML = DOM_EN[key];
        else el.innerHTML = this._orig.get(el);
      });
      document.documentElement.lang = this.lang === 'en' ? 'en' : 'pt-BR';
      document.querySelectorAll('.lang-toggle button').forEach((b) =>
        b.classList.toggle('active', b.dataset.lang === this.lang));
      this._subs.forEach((cb) => { try { cb(this.lang); } catch (e) {} });
    },
    set(lang) {
      this.lang = lang === 'en' ? 'en' : 'pt';
      try { localStorage.setItem('lang', this.lang); } catch (e) {}
      this.apply();
    },
  };

  // initial language: saved choice > browser preference > pt
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  if (saved === 'en' || saved === 'pt') I18N.lang = saved;
  else I18N.lang = (navigator.language || '').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en';

  function init() {
    I18N.apply();
    document.querySelectorAll('.lang-toggle button').forEach((b) => {
      b.addEventListener('click', () => I18N.set(b.dataset.lang));
    });
  }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
