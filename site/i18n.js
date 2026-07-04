/* ============================================================
   i18n — English ⇄ PT-BR language switch.
   Static DOM: elements tagged with data-i18n="key". On load we
   cache each element's original (EN) innerHTML; switching to PT
   swaps in DOM_PT[key]; switching back restores the original.
   Dynamic JS strings (heart3d / demo) read STR via
   window.I18N.t(key) and re-render through I18N.onChange().
   Choice persists in localStorage; defaults to English.
   ============================================================ */
(function () {
  /* ---- PT overrides for static DOM (keys match data-i18n) ---- */
  const DOM_PT = {
    'nav.skip': `[ pular ]`,
    'nav.mission': `A Missão`,
    'nav.math': `A Matemática`,
    'nav.twin': `O Gêmeo`,
    'nav.demo': `Demo ao Vivo`,
    'nav.log': `Build Log`,
    'nav.cta': `Recrutando? Comece aqui`,

    'hero.hud.building': `⚠ coração — em construção`,
    'hero.eyebrow': `<span class="pulse-dot"></span>AO VIVO DA CAVERNA · construindo em público · 2026`,
    'hero.t1': `ESTOU CONSTRUINDO`,
    'hero.t2': `UM <em>CORAÇÃO</em>`,
    'hero.t3': `EM <b class="java">JAVA.</b>`,
    'hero.sub': `Sem PyTorch. Sem TensorFlow. <span class="strike">Nem NumPy.</span> Um autoencoder LSTM escrito inteiramente à mão — cada gate, cada gradiente, cada bug das 3 da manhã — aprendendo <b>o padrão cardíaco de um paciente</b> e sinalizando anomalias antes da crise. Documentado em público, bugs incluídos.`,

    'track.rec.k': `recrutando?`,
    'track.rec.t': `A versão de 90 segundos`,
    'track.rec.d': `Prova de trabalho, mapa de skills, contato. Sem precisar rolar a página.`,
    'track.rec.cta': `Ir direto ao dossiê ↓`,
    'track.series.k': `veio pela série?`,
    'track.series.t': `Acompanhe a jornada`,
    'track.series.d': `Doze episódios, do projeto Maven vazio até um detector de anomalias funcionando.`,
    'track.series.cta': `Começar pela missão ↓`,

    'hero.hud.weights': `pesos`,
    'hero.hud.weightsv': `cada um derivado à mão`,
    'hero.hud.statusv': `FASE 0 — TEORIA · próximo: backprop through time`,
    'hero.hud.libs': `bibliotecas`,
    'hero.hud.libsv': `0 · por decisão`,

    'mission.h2': `A <em>MISSÃO</em>`,
    'mission.manifesto': `Qualquer um chama <code>model.fit()</code>. <mark>Quase ninguém consegue explicar o que acontece lá dentro.</mark> Então estou construindo o lado de dentro — um autoencoder LSTM em Java puro, cada gate e cada passo de backpropagation through time derivado no quadro branco e digitado à mão. Com assistência de IA, e sem esconder isso.`,
    'mission.q1': `Meu sogro está com <b>endocardite.</b> Ninguém detectou os sinais <b>cedo o suficiente.</b>`,
    'mission.qfoot': `— o motivo de tudo isto existir`,
    'mission.qreply': `Então estou construindo algo que escuta o coração quando ninguém está olhando. <span>Cedo o bastante.</span>`,
    'mission.c1': `pacientes de UTI no MIMIC-III, o dataset alvo`,
    'mission.c2': `parâmetros a derivar à mão`,
    'mission.c3': `bibliotecas de ML, do início ao fim`,
    'mission.c4': `episódios planejados`,

    'math.h2': `A <em>MATEMÁTICA</em>`,
    'math.sub': `As equações que estou derivando no quadro branco antes de qualquer linha virar Java. Se você não consegue lê-las, tudo bem — se consegue, o projeto inteiro está em seis linhas.`,
    'math.eq.f': `forget gate — o que o modelo deixa ir`,
    'math.eq.i': `input gate — o que merece ser lembrado`,
    'math.eq.c': `memória candidata — a atualização proposta`,
    'math.eq.cell': `cell state — a memória longa do coração`,
    'math.eq.h': `output gate — o que a célula revela`,
    'math.eq.loss': `erro de reconstrução — o próprio sinal de anomalia`,
    'math.pipe.in': `janela de sinais vitais`,
    'math.pipe.z': `o gargalo`,
    'math.pipe.out': `⚑ anomalia`,
    'math.code.note': `// regra da casa: nenhuma camada é entregue sem este teste passando`,
    'math.fig': `fig. 02 — toda camada treinável é verificada contra gradientes de diferenças finitas antes de ser considerada pronta. Confie na chain rule, mas confira.`,

    'twin.h2': `O <em>GÊMEO DIGITAL</em>`,
    'twin.sub': `Um coração físico e o seu espelho computacional. O autoencoder LSTM aprende o ritmo normal — quando a realidade foge do que ele consegue reconstruir, o alarme dispara. <b>Cedo o bastante.</b>`,
    'twin.k.model': `modelo`,
    'twin.k.state': `estado`,
    'twin.ecg.lead': `II · derivação`,
    'twin.fig': `fig. 03 — o autoencoder como objeto vivo: sinais reais (esq.) → identidade latente e_p, 12 nós (centro) → reconstrução (dir.). Arraste para girar.`,
    'twin.lede': `O gêmeo digital não é uma foto do coração — é um <b>modelo vivo</b> do seu padrão. Cada batida vira um vetor; o autoencoder tenta reconstruí-la a partir do que considera <b>normal</b>. Uma anomalia não passa pelo gargalo intacta: volta deformada, e o <b>erro de reconstrução</b> a entrega.`,
    'twin.btn.normal': `Ritmo normal`,
    'twin.btn.anomaly': `Injetar anomalia`,
    'twin.stat.beats': `batidas observadas`,
    'twin.stat.anom': `anomalias sinalizadas`,
    'twin.stat.latent': `dim. no gargalo latente`,
    'twin.fallback1': `O coração 3D precisa de WebGL + acesso ao Three.js (CDN).`,
    'twin.fallback2': `O monitor de ritmo e o detector continuam funcionando aqui ao lado.`,

    'common.recerr': `erro de reconstrução`,

    'demo.h2': `VEJA ELE <em>PENSAR</em>`,
    'demo.sub': `Um modelo vivo da tese — um autoencoder caçando anomalias cardíacas, no seu navegador.`,
    'demo.lede': `Um autoencoder aprende a <b>comprimir e reconstruir</b> leituras cardíacas normais. Uma anomalia não sobrevive à compressão — ela volta distorcida, e o <b>erro de reconstrução</b> a denuncia.`,
    'demo.btn.normal': `Leitura normal`,
    'demo.btn.fraud': `Leitura anômala`,
    'demo.veclabel.in': `x&nbsp;&nbsp;sinais do dia`,
    'demo.veclabel.out': `x̂&nbsp;&nbsp;reconstrução`,
    'demo.fig': `fig. 04 — autoencoder 8·5·3·5·8 (modelo de exibição). Os sinais fluem da esquerda → direita; o gargalo é onde a anomalia se revela.`,

    'log.h2': `O <em>BUILD LOG</em>`,
    'log.sub': `Doze episódios, do projeto Maven vazio até um detector de anomalias funcionando. Mantido honesto — a série ainda não começou, e esta página não vai fingir o contrário.`,
    'log.now.ep': `AGORA · FASE 0`,
    'log.status.now': `● EM PROGRESSO`,
    'log.now.title': `Aprendendo a matemática antes de escrever o código`,
    'log.now.body': `Álgebra linear → backpropagation → LSTM por dentro → autoencoders. Nenhum código de produção ainda — de propósito. Cada equação é derivada à mão no quadro branco antes de poder virar Java. Os episódios abaixo começam a sair quando a fundação estiver sólida.`,
    'log.now.alert': `⚑ episódio 01 em produção`,
    'log.roadmap': `— o roadmap de 12 episódios —`,
    'log.ep1.next': `próximo`,
    'log.ep1.title': `O motivo: meu sogro e a endocardite`,
    'log.ep1.body': `O episódio de abertura. Por que estou construindo um gêmeo digital cardiovascular do zero — e por que <code>model.fit()</code> não é suficiente quando o problema é o seu coração.`,
    'log.ep2.title': `Operações de matriz a partir do nada`,
    'log.ep2.body': `Construindo <code>MatrixOps.java</code> e <code>VectorOps.java</code> — multiplicação, transposição, produto Hadamard — do zero, com testes.`,
    'log.ep3.title': `LSTM: por que o coração precisa de memória`,
    'log.ep3.body': `Gates de input, forget e output. Por que a frequência de hoje depende dos últimos 30 dias — e como a célula LSTM captura isso.`,
    'log.ep4.title': `Implementando a célula LSTM em Java`,
    'log.ep4.body': `Live coding. Cada gate mapeado linha por linha à equação matemática. Forward pass de uma timestep, do zero.`,
    'log.ep5.title': `Backprop Through Time`,
    'log.ep5.body': `O algoritmo mais confuso do deep learning. Como rastrear gradientes através de 30 timesteps sem perder a sanidade.`,
    'log.ep6.title': `Gradient checking`,
    'log.ep6.body': `Gradientes numéricos vs. analíticos. Verificação por diferenças finitas de cada derivada parcial. O teste que salva vidas.`,
    'log.ep7.title': `Carregando o MIMIC-III`,
    'log.ep7.body': `40 mil pacientes de UTI, milhões de sinais vitais. Parsing, normalização e o que "normal" realmente parece para cada paciente.`,
    'log.ep8.title': `O bug que quase matou o treino`,
    'log.ep8.body': `Quando o loss não desce e tudo parece correto. Gradient clipping, exploding gradients, e debugging em público.`,
    'log.ep9.title': `Virando um autoencoder`,
    'log.ep9.body': `Arquitetura encoder-decoder. O gargalo de informação que torna a detecção de anomalias possível.`,
    'log.ep10.title': `Detectando anomalias`,
    'log.ep10.body': `Calibração de threshold. Erro de reconstrução como sinal de anomalia — ele se sustenta nos dados de teste?`,
    'log.ep11.title': `Métricas que importam`,
    'log.ep11.body': `Sensibilidade, especificidade, ROC-AUC, matriz de confusão. Em medicina, um falso negativo custa caro.`,
    'log.ep12.title': `Esse algoritmo teria ajudado?`,
    'log.ep12.body': `Voltando ao problema inicial. Benchmarks finais. Release open-source. Tudo documentado — incluindo o que não funcionou.`,

    'recr.h2': `PARA <em>RECRUTADORES</em>`,
    'recr.sub': `A versão de 90 segundos. O que já foi entregue, o que está sendo construído, e como falar comigo — prova de trabalho, não promessas.`,
    'recr.term': `<span class="prompt">$</span> whoami
<b>Arthur Lumertz Guimarães</b> — CS @ UNESC, Brasil · backend dev, SaaS em produção
missão: entender IA de dentro para fora · trabalhar internacionalmente

<span class="prompt">$</span> cat proof_of_work.txt
[<span class="ok">✓</span>] <b>Backend developer</b> com SaaS rodando em produção — entregue, usuários reais.
[<span class="wip">▸</span>] <b>Autoencoder LSTM em Java puro</b> — cada operação de matriz, gradiente e
    training loop escritos à mão. Zero bibliotecas de ML. Em progresso, em público.
[<span class="wip">▸</span>] Dados alvo: <b>MIMIC-III</b> — 40k pacientes de UTI. Não é dataset de brinquedo.

<span class="prompt">$</span> grep -i "o que isto prova" README.md
fundamentos · follow-through · capacidade de explicar coisas difíceis de forma simples

<span class="prompt">$</span> ./hire_me.sh<span class="cursor-blink">█</span>`,
    'recr.skills': `<span>Java</span><span>Maven</span><span>Álgebra linear</span><span>Backprop Through Time</span><span>LSTM</span><span>Autoencoders</span><span>Detecção de anomalias</span><span>Séries temporais</span><span>Backend / SaaS</span><span>Build in public</span>`,
    'recr.avail': `<span class="pulse-dot"></span> Aberto a vagas de backend &amp; ML engineering · remoto e presencial`,
    'recr.note': `Estudante de CS na UNESC, Brasil · backend dev com SaaS em produção · disponível para estágios e vagas full-time`,
    'recr.btn.email': `Enviar e-mail`,

    'follow.h2': `ACOMPANHE <em>A BUILD</em>`,
    'follow.sub': `A série está em pré-produção. Estes dois já estão no ar — o resto acende quando o episódio 01 sair.`,
    'follow.gh.latest': `<span>no ar</span>O repositório onde tudo acontece — cada commit, cada post-mortem, nada a esconder.`,
    'follow.gh.cta': `Star no repo →`,
    'follow.li.latest': `<span>no ar</span>Resumos semanais do que aprendi, do que quebrou, e por quê — em público.`,
    'follow.li.cta': `Conectar →`,
    'follow.soon.badge': `EM BREVE`,
    'follow.yt.soon': `<span>em pré-produção</span>A casa principal da série completa — episódios longos, do quadro branco ao código funcionando.`,
    'follow.yt.cta': `Episódio 01 em produção`,
    'follow.tt.soon': `<span>em pré-produção</span>Cortes de 60 segundos — o melhor momento de cada episódio, matemática incluída.`,
    'follow.tt.cta': `Lança junto com a série`,

    'footer.tag': `// construído com Java, matemática e uma quantidade absurda de teimosia`,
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
    lang: 'en',
    _orig: new Map(),
    _subs: [],
    t(key) {
      const d = STR[this.lang] || STR.en;
      if (d && d[key] != null) return d[key];
      return STR.en[key] != null ? STR.en[key] : key;
    },
    onChange(cb) { if (typeof cb === 'function') this._subs.push(cb); },
    apply() {
      const els = document.querySelectorAll('[data-i18n]');
      els.forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (!this._orig.has(el)) this._orig.set(el, el.innerHTML);
        if (this.lang === 'pt' && DOM_PT[key] != null) el.innerHTML = DOM_PT[key];
        else el.innerHTML = this._orig.get(el);
      });
      document.documentElement.lang = this.lang === 'pt' ? 'pt-BR' : 'en';
      document.querySelectorAll('.lang-toggle button').forEach((b) =>
        b.classList.toggle('active', b.dataset.lang === this.lang));
      this._subs.forEach((cb) => { try { cb(this.lang); } catch (e) {} });
    },
    set(lang) {
      this.lang = lang === 'pt' ? 'pt' : 'en';
      try { localStorage.setItem('lang', this.lang); } catch (e) {}
      this.apply();
    },
  };

  // initial language: saved choice > English (recruiters first)
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  I18N.lang = (saved === 'pt') ? 'pt' : 'en';

  function init() {
    I18N.apply();
    document.querySelectorAll('.lang-toggle button').forEach((b) => {
      b.addEventListener('click', () => I18N.set(b.dataset.lang));
    });
  }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
