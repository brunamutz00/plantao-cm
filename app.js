/* Plantão CM — telas. Depende de calc.js (window.Calc). */
(function () {
  'use strict';
  const C = window.Calc;
  const VERSAO = '1.3.0';
  const CD = window.Condutas;
  const DO = window.Doencas;
  const INF = window.Infusoes;
  const RT = window.Rotinas;
  const DS = window.Doses;
  const PR = window.Protocolos;
  const ATB = window.Antibioticos;
  const CH = window.Chamados;
  // Página de IA no claude.ai (usa a assinatura de quem abre; nada passa por este app)
  const IA_URL = 'https://claude.ai/artifact/GKFJgcnFyizWQFzb4UH1jr';

  /* ================= utilidades ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const num = (v) => { if (v == null) return NaN; v = String(v).trim().replace(',', '.'); return v === '' ? NaN : Number(v); };
  const okn = (x) => typeof x === 'number' && isFinite(x);
  const fmt = (x, d = 1) => okn(x) ? x.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '—';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ================= configuração ================= */
  function deepMerge(base, over) {
    const out = JSON.parse(JSON.stringify(base));
    if (over && typeof over === 'object') for (const k of Object.keys(over)) {
      if (out[k] && typeof out[k] === 'object' && typeof over[k] === 'object') out[k] = deepMerge(out[k], over[k]);
      else if (k in out) out[k] = over[k];
    }
    return out;
  }
  let CFG = deepMerge(C.DEFAULTS, load('pcm.cfg', {}));
  const LIM = () => CFG.limites;

  /* ================= paciente ================= */
  let PAC = load('pcm.pac', {});
  const PAC_CAMPOS = [
    ['peso', 'Peso', 'kg'], ['idade', 'Idade', 'anos'], ['altura', 'Altura', 'cm'], ['cr', 'Creatinina', 'mg/dL']
  ];
  function pac(k) { return k === 'sexo' ? (PAC.sexo || '') : num(PAC[k]); }
  function setPac(k, v) { PAC[k] = v; save('pcm.pac', PAC); pacResumo(); }
  function pacResumo() {
    const b = $('#pacbtn');
    if (!b) return;
    const p = [];
    if (okn(pac('peso'))) p.push(fmt(pac('peso')) + ' kg');
    if (okn(pac('idade'))) p.push(fmt(pac('idade'), 0) + ' a');
    if (PAC.sexo) p.push(PAC.sexo === 'F' ? 'F' : 'M');
    b.textContent = p.length ? p.join(' · ') : 'Paciente';
    b.classList.toggle('vazio', !p.length);
  }
  function pacFormHtml() {
    return PAC_CAMPOS.map(([k, l, u]) => inp('pac-' + k, l, u, { pac: k })).join('') +
      sel('pac-sexo', 'Sexo', [['', '—'], ['F', 'Feminino'], ['M', 'Masculino']], { pac: 'sexo' });
  }

  /* ================= construtores de formulário ================= */
  function inp(id, label, unit, o = {}) {
    return `<label class="f"><span>${label}</span><span class="in"><input id="${id}" name="${id}" inputmode="${o.mode || 'decimal'}" autocomplete="off" enterkeyhint="next" placeholder="${o.ph || ''}" ${o.pac ? `data-pac="${o.pac}"` : ''} ${o.val != null ? `value="${o.val}"` : ''}>${unit ? `<span class="u">${unit}</span>` : ''}</span></label>`;
  }
  function sel(id, label, opts, o = {}) {
    return `<label class="f"><span>${label}</span><span class="in"><select id="${id}" name="${id}" ${o.pac ? `data-pac="${o.pac}"` : ''}>${opts.map(([v, t]) => `<option value="${v}" ${String(o.val) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></span></label>`;
  }
  function chk(id, label, o = {}) {
    return `<label class="chk"><input type="checkbox" id="${id}" name="${id}" ${o.on ? 'checked' : ''}><span>${label}</span></label>`;
  }
  function radios(name, opts, val, label) {
    return `<div class="f" role="radiogroup" aria-label="${label || name}">${label ? `<span>${label}</span>` : ''}<div class="radios">${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${String(val) === String(v) ? 'checked' : ''}>${t}</label>`).join('')}</div></div>`;
  }
  const V = (root, id) => { const el = root.querySelector('#' + id); return el ? el.value : ''; };
  const N = (root, id) => num(V(root, id));
  const K = (root, id) => { const el = root.querySelector('#' + id); return !!(el && el.checked); };
  const R = (root, name) => { const el = root.querySelector(`input[name="${name}"]:checked`); return el ? el.value : ''; };
  function setVal(root, id, v) { const el = root.querySelector('#' + id); if (el && document.activeElement !== el) el.value = v; }

  function syncPacInputs(root) {
    $$('[data-pac]', root).forEach((el) => {
      const k = el.dataset.pac;
      if (document.activeElement === el) return;
      el.value = PAC[k] != null ? PAC[k] : '';
    });
  }

  /* ================= saída ================= */
  const TAGS = { ok: 'Dentro do esperado', atencao: 'Atenção', perigo: 'Perigo', info: 'Nota' };
  function st(nivel, html, tag) { return `<div class="st ${nivel}"><b class="tag">${tag || TAGS[nivel]}</b>${html}</div>`; }
  const sti = (nivel, html) => st(nivel, html, 'Interpretação');
  function ul(items) { return items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : ''; }
  function rx(texto, titulo = 'Prescrição sugerida') {
    return `<div class="rx"><div class="h"><span>${titulo}</span><button class="btn sm" type="button" data-copy>Copiar</button></div><pre>${esc(texto)}</pre></div>`;
  }
  function kv(pares) { return `<dl class="kv">${pares.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`; }
  const falta = (txt) => `<p class="mut small">${txt}</p>`;

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 1600);
  }
  async function copiar(texto, msg = 'Copiado') {
    try { await navigator.clipboard.writeText(texto); toast(msg); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = texto; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(msg); } catch (e2) { toast('Não foi possível copiar'); }
      ta.remove();
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]');
    if (b) { const pre = b.closest('.rx').querySelector('pre'); copiar(pre.textContent); }
    const ia = e.target.closest('[data-ia]');
    if (ia) copiar(iaTexto(ia.dataset.ia), 'Contexto copiado: cole na caixa da IA');
    const d = e.target.closest('[data-dose]');
    if (d) BUSCA_DOSE = d.dataset.dose;
  });
  /* Texto que vai para a IA: tema + dados do paciente, sem identificação. */
  function iaTexto(tema) {
    const p = [];
    if (okn(pac('idade'))) p.push(fmt(pac('idade'), 0) + ' anos');
    if (PAC.sexo) p.push(PAC.sexo === 'F' ? 'feminino' : 'masculino');
    if (okn(pac('peso'))) p.push(fmt(pac('peso')) + ' kg');
    if (okn(pac('cr'))) p.push('creatinina ' + fmt(pac('cr'), 2) + ' mg/dL');
    return `Enfermaria de clínica médica. Tema: ${tema}.` + (p.length ? ` Paciente: ${p.join(', ')}.` : '') + ' Minha dúvida: ';
  }

  /* ================= memória dos formulários ================= */
  const MEMO = {};
  function lembrar(chave, root) {
    const m = (MEMO[chave] = MEMO[chave] || {});
    $$('input,select', root).forEach((el) => {
      if (el.dataset.pac || !el.name) return;
      if (el.type === 'checkbox') m[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) m[el.name] = el.value; }
      else m[el.name] = el.value;
    });
  }
  function restaurar(chave, root) {
    const m = MEMO[chave]; if (!m) return;
    $$('input,select', root).forEach((el) => {
      if (el.dataset.pac || !(el.name in m)) return;
      if (el.type === 'checkbox') el.checked = !!m[el.name];
      else if (el.type === 'radio') el.checked = m[el.name] === el.value;
      else el.value = m[el.name];
    });
  }

  /* Uma "ficha" calculável: html do formulário + função que calcula. */
  function montaFicha(root, chave, calcular) {
    restaurar(chave, root);
    syncPacInputs(root);
    const run = (ev) => {
      if (ev && ev.target && ev.target.dataset && ev.target.dataset.pac) {
        setPac(ev.target.dataset.pac, ev.target.value);
      }
      if (ev && ev.target && ev.target.name) TOUCH[chave + ':' + ev.target.name] = true;
      lembrar(chave, root);
      const out = root.querySelector('[data-out]');
      try { out.innerHTML = calcular(root, ev) || ''; }
      catch (e) { out.innerHTML = st('perigo', 'Erro no cálculo: ' + esc(e.message)); console.error(e); }
    };
    root.addEventListener('input', run);
    root.addEventListener('change', run);
    run();
  }
  const TOUCH = {};
  const tocado = (chave, nome) => !!TOUCH[chave + ':' + nome];

  /* ================= roteador ================= */
  const SECOES = {};
  function rota() {
    const h = (location.hash || '#/condutas').slice(2).split('/');
    const sec = SECOES[h[0]] ? h[0] : 'condutas';
    const aba = EXAMES.some(([k]) => k === sec) ? 'exames' : (sec === 'doses' || sec === 'soro') ? 'escores'
      : (sec === 'atb' || sec === 'chamado' || sec === 'busca') ? 'condutas' : sec === 'passagem' ? 'doencas' : sec;
    $$('.nav a').forEach((a) => { if (a.dataset.sec === aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const chip = $('#pacbtn'); if (chip) chip.setAttribute('aria-current', sec === 'paciente' ? 'page' : 'false');
    // cada tela ganha um contêiner novo: os ouvintes da tela anterior morrem com ela
    const view = document.createElement('div');
    $('#app').replaceChildren(view);
    SECOES[sec](view, h.slice(1));
    window.scrollTo(0, 0);
    marcaRecente(view);
  }
  /* ---------- favoritos e recentes (só neste aparelho) ---------- */
  const rotaAtual = () => location.hash || '#/condutas';
  const SEM_ATALHO = ['#/condutas', '#/busca', '#/doencas', '#/escores', '#/reposicao', '#/ajustes', '#/paciente'];
  function tituloTela(view) {
    const h = $('h2:not(.grupo)', view) || $('.seg [aria-current="true"]', view);
    return h ? h.textContent.trim().slice(0, 40) : '';
  }
  function marcaRecente(view) {
    const h = rotaAtual(), t = tituloTela(view);
    const fb = $('#favbtn');
    const fav = load('pcm.fav', []);
    if (fb) {
      const pode = !SEM_ATALHO.includes(h) && !!t;
      fb.hidden = !pode;
      fb.setAttribute('aria-pressed', fav.some((f) => f.h === h) ? 'true' : 'false');
      fb.dataset.t = t;
    }
    if (SEM_ATALHO.includes(h) || !t) return;
    const rec = load('pcm.rec', []).filter((r) => r.h !== h);
    rec.unshift({ h, t });
    save('pcm.rec', rec.slice(0, 8));
  }
  function alternaFavorito() {
    const fb = $('#favbtn'), h = rotaAtual();
    let fav = load('pcm.fav', []);
    if (fav.some((f) => f.h === h)) { fav = fav.filter((f) => f.h !== h); toast('Tirado dos favoritos'); }
    else { fav.push({ h, t: fb.dataset.t || h }); toast('Nos favoritos'); }
    save('pcm.fav', fav);
    fb.setAttribute('aria-pressed', fav.some((f) => f.h === h) ? 'true' : 'false');
  }
  function atalhosHtml() {
    const fav = load('pcm.fav', []), rec = load('pcm.rec', []).filter((r) => !fav.some((f) => f.h === r.h)).slice(0, 5);
    const chip = (x) => `<a href="${esc(x.h)}">${esc(x.t)}</a>`;
    return (fav.length ? `<h2 class="grupo">Favoritos</h2><p class="ver">${fav.map(chip).join('')}</p>` : '') +
      (rec.length ? `<h2 class="grupo">Abertos há pouco</h2><p class="ver">${rec.map(chip).join('')}</p>` : '');
  }
  const EXAMES = [['gaso', 'Gasometria'], ['ecg', 'ECG'], ['rx', 'Raio X']];
  const segExames = (atual) => `<nav class="seg forte" aria-label="Exames">${EXAMES.map(([k, t]) => `<a href="#/${k}" ${k === atual ? 'aria-current="true"' : ''}>${t}</a>`).join('')}</nav>`;
  function seg(base, itens, atual) {
    return `<nav class="seg" aria-label="Subseções">${itens.map(([k, t]) => `<a href="#/${base}/${k}" ${k === atual ? 'aria-current="true"' : ''}>${t}</a>`).join('')}</nav>`;
  }

  /* ================================================================
     REPOSIÇÃO
     ================================================================ */
  const REPO = [['k', 'K⁺'], ['mg', 'Mg²⁺'], ['na', 'Na⁺'], ['ca', 'Ca²⁺'], ['p', 'Fósforo'], ['hiperk', 'Hipercalemia']];
  SECOES.reposicao = (app, sub) => {
    const s = REPO.some(([k]) => k === sub[0]) ? sub[0] : 'k';
    app.innerHTML = seg('reposicao', REPO, s) + '<div id="ficha"></div>';
    ({ k: fichaK, mg: fichaMg, na: fichaNa, ca: fichaCa, p: fichaP, hiperk: fichaHiperK })[s]($('#ficha'));
  };

  /* ---------- K⁺ ---------- */
  function fichaK(el) {
    el.innerHTML = `<section class="card">
      <h2>Hipocalemia</h2>
      <p class="lede">Cada 10 mEq de K⁺ elevam o K sérico em ~0,1 mEq/L (variável). Corrija o magnésio junto.</p>
      <div class="grid">
        ${inp('k', 'K⁺ sérico', 'mEq/L', { ph: '3,1' })}
        ${radios('via', [['VO', 'VO'], ['EV', 'EV']], 'VO', 'Via')}
      </div>
      <div class="grid" id="k-ev" style="margin-top:10px">
        ${radios('acesso', [['periferico', 'Periférico'], ['central', 'Central']], 'periferico', 'Acesso')}
        ${sel('apres', 'Apresentação', [['kcl191', 'KCl 19,1%'], ['kcl10', 'KCl 10%']], { val: 'kcl191' })}
      </div>
      <div class="grid" style="margin-top:10px">
        ${inp('dose', 'Dose desta prescrição', 'mEq')}
        <span id="k-ev2" style="display:contents">
        ${sel('dil', 'Diluente SF 0,9%', [['100', '100 mL'], ['250', '250 mL'], ['500', '500 mL'], ['1000', '1000 mL']], { val: '500' })}
        ${inp('horas', 'Correr em', 'h')}
        </span>
      </div>
      <div class="chks">
        ${chk('sint', 'Sintomas, arritmia ou ECG alterado')}
        ${chk('renal', 'ClCr < 30 ou oligúria')}
        ${chk('mgb', 'Mg baixo ou desconhecido')}
        ${chk('dig', 'Usa digoxina')}
      </div>
      <div class="res" data-out></div>
    </section>`;
    const CH = 'k';
    montaFicha(el, CH, (r, ev) => {
      const k = N(r, 'k');
      const sug = C.sugestaoK(k);
      if (!sug) return falta('Digite o K⁺ sérico.');
      const sint = K(r, 'sint'), renal = K(r, 'renal');
      const grave = sug.grau === 'grave' || sint;
      // via automática enquanto o usuário não escolher
      if (!tocado(CH, 'via') && sug.mEq) {
        const v = grave || sug.grau === 'moderada' ? 'EV' : 'VO';
        $$('input[name="via"]', r).forEach((i) => { i.checked = i.value === v; });
      }
      if (!tocado(CH, 'acesso')) $$('input[name="acesso"]', r).forEach((i) => { i.checked = i.value === (grave ? 'central' : 'periferico'); });
      const via = R(r, 'via');
      r.querySelector('#k-ev').hidden = via !== 'EV';
      r.querySelector('#k-ev2').hidden = via !== 'EV';
      $$('#k-ev2 .f', r).forEach((f) => { f.hidden = via !== 'EV'; });

      if (!sug.mEq) return st('ok', sug.texto);
      const acesso = R(r, 'acesso');
      const ap = CFG[V(r, 'apres')] || CFG.kcl191;
      let alvo = sug.mEq * (renal ? 0.5 : 1);
      const avisos = [];
      if (via === 'EV') {
        // por etapa: até 40 mEq; arredonda ao meio frasco (5 mL) do KCl 19,1%
        let dose = Math.min(alvo, 40);
        const passo = ap.mEqPorMl * 5;
        dose = Math.max(passo, Math.round(dose / passo) * passo);
        if (!tocado(CH, 'dose') || (ev && ['k', 'renal', 'sint', 'via', 'apres'].includes(ev.target.name))) setVal(r, 'dose', fmt(dose, 1));
        const d = N(r, 'dose');
        if (!tocado(CH, 'dil') || (ev && ['k', 'acesso', 'via', 'apres', 'dose', 'renal', 'sint'].includes(ev.target.name))) {
          const op = acesso === 'central' ? [100, 250, 500] : [250, 500, 1000];
          const lim = acesso === 'central' ? LIM().kCentralConcMax : LIM().kPerifConcOk;
          const ml = d / ap.mEqPorMl;
          const esc_ = op.find((v) => (d / (v + ml)) * 1000 <= lim) || op[op.length - 1];
          setVal(r, 'dil', String(esc_));
        }
        if (!tocado(CH, 'horas') || (ev && ['k', 'acesso', 'via', 'apres', 'dose', 'dil', 'renal', 'sint'].includes(ev.target.name))) {
          const vAlvo = acesso === 'central' ? LIM().kCentralVelOk : Math.min(7, LIM().kPerifVelMax);
          setVal(r, 'horas', String(Math.max(1, Math.ceil(d / vAlvo))));
        }
        const dose2 = N(r, 'dose'), dil = N(r, 'dil'), h = N(r, 'horas');
        if (!okn(dose2) || !okn(dil) || !okn(h) || h <= 0) return falta('Preencha dose, diluente e tempo.');
        const inf = C.infusaoK({ mEq: dose2, diluenteMl: dil, horas: h, acesso, apresentacao: ap, lim: LIM() });
        const txt = `${ap.nome} ${fmt(inf.mlKcl, 1)} mL (${fmt(dose2, 1)} mEq) + SF 0,9% ${dil} mL\nEV em ${fmt(h, 1)} h (${fmt(inf.mlh, 0)} mL/h), acesso ${acesso === 'central' ? 'central' : 'periférico'}.\nK⁺ de controle ${grave ? 'ao fim da infusão' : 'em 4–6 h'}.` +
          (grave || inf.vel > LIM().kCentralVelOk ? '\nMonitor cardíaco contínuo.' : '');
        if (sug.mEq > 40 || (renal && sug.mEq * 0.5 > 40)) avisos.push(`Necessidade estimada ${sug.faixa}${renal ? ' (reduzida pela função renal)' : ''}: prescreva em etapas de até 40 mEq e reavalie o K⁺ entre elas.`);
        return [
          st(grave ? 'perigo' : sug.grau === 'moderada' ? 'atencao' : 'info', `<b>${sug.texto}</b>${sug.faixa ? ` Necessidade usual: ${sug.faixa}.` : ''}`, 'Hipocalemia ' + sug.grau),
          kv([['Concentração', fmt(inf.conc, 0) + ' mEq/L'], ['Velocidade', fmt(inf.vel, 1) + ' mEq/h'], ['Volume total', fmt(inf.volTotal, 0) + ' mL'], ['Ampolas', fmt(inf.ampolas, 1)]]),
          inf.alertas.length ? st(inf.nivel, ul(inf.alertas)) : st('ok', `Dentro dos limites para acesso ${acesso === 'central' ? 'central' : 'periférico'} (Ajustes).`),
          rx(txt),
          notasK(r, avisos, 'EV')
        ].join('');
      }
      // VO
      const dVO = alvo;
      if (!tocado(CH, 'dose') || (ev && ['k', 'renal', 'sint', 'via'].includes(ev.target.name))) setVal(r, 'dose', fmt(dVO, 0));
      const d = N(r, 'dose');
      if (!okn(d)) return falta('Digite a dose diária.');
      const xa = CFG.kclXarope, cp = CFG.kclCp;
      const mEqTomadaXa = xa.mEqPorMl * xa.doseMl;
      const nXa = Math.min(4, Math.max(1, Math.round(d / mEqTomadaXa)));
      const freq = { 1: '1x/dia', 2: '12/12 h', 3: '8/8 h', 4: '6/6 h' }[nXa];
      const cpTomada = Math.max(1, Math.round(d / 3 / cp.mEqPorCp));
      const txt = `${xa.nome} ${xa.doseMl} mL (${fmt(mEqTomadaXa, 0)} mEq) VO ${freq}, diluído em água ou suco, após as refeições = ${fmt(mEqTomadaXa * nXa, 0)} mEq/dia\nou ${cp.nome}: ${cpTomada} cp VO 8/8 h = ${fmt(cpTomada * 3 * cp.mEqPorCp, 0)} mEq/dia\nK⁺ de controle em 24 h.`;
      if (sint) avisos.push('Com sintomas ou ECG alterado, prefira EV com monitor.');
      return [
        st(sug.grau === 'moderada' ? 'atencao' : 'info', `<b>${sug.texto}</b> Necessidade usual: ${sug.faixa}.`, 'Hipocalemia ' + sug.grau),
        rx(txt),
        notasK(r, avisos, 'VO')
      ].join('');
    });
  }
  function notasK(r, extra, via) {
    const n = [...extra];
    if (K(r, 'mgb')) n.push('Dose o Mg: hipomagnesemia mantém a perda renal de K⁺ e torna a reposição ineficaz.');
    if (K(r, 'renal')) n.push('ClCr < 30 ou oligúria: dose reduzida à metade; dose K⁺ mais cedo.');
    if (K(r, 'dig')) n.push('Digoxina: hipocalemia aumenta a toxicidade digitálica. Alvo K⁺ ≥ 4.');
    if (via === 'EV') n.push('Dilua em SF 0,9%, não em SG: a glicose estimula insulina e baixa o K⁺.');
    else n.push('VO é mais segura (absorção gradual). Mais de 40 mEq por tomada irrita o estômago.');
    n.push('Investigue a causa: diurético, vômito ou SNG, diarreia, insulina ou β2, hipomagnesemia.');
    return st('info', ul(n), 'Lembre');
  }

  /* ---------- Mg²⁺ ---------- */
  function fichaMg(el) {
    el.innerHTML = `<section class="card">
      <h2>Hipomagnesemia</h2>
      <p class="lede">Valor normal ≈ 1,7–2,4 mg/dL (confira o laboratório). O Mg sérico subestima o déficit corporal.</p>
      <div class="grid">
        ${inp('mg', 'Mg sérico', 'mg/dL', { ph: '1,4' })}
        ${sel('apres', 'Apresentação', [['mgso4_50', 'MgSO₄ 50%'], ['mgso4_10', 'MgSO₄ 10%']], { val: 'mgso4_50' })}
      </div>
      <div class="chks">
        ${chk('emerg', 'Torsades, arritmia ou convulsão')}
        ${chk('renal', 'ClCr < 30 ou oligúria')}
      </div>
      <div class="res" data-out></div>
    </section>`;
    montaFicha(el, 'mg', (r) => {
      const emerg = K(r, 'emerg'), renal = K(r, 'renal');
      const sug = C.sugestaoMg(N(r, 'mg'), { emergencia: emerg });
      if (!sug) return falta('Digite o Mg sérico ou marque emergência.');
      if (!sug.gramas) return st('ok', sug.texto);
      let g = sug.gramas;
      if (renal && !emerg) g = g / 2;
      const ap = CFG[V(r, 'apres')] || CFG.mgso4_50;
      const inf = C.infusaoMg(g, ap);
      let dil, tempo;
      if (emerg) { dil = 100; tempo = '15 min'; }
      else if (g <= 2) { dil = 100; tempo = g <= 1 ? '1 h' : '2 h'; }
      else { dil = 250; tempo = fmt(g, 0) + ' h'; }
      const txt = `${ap.nome} ${fmt(inf.ml, 1)} mL (${fmt(g, 1)} g = ${fmt(inf.mEq, 0)} mEq) + SF 0,9% ${dil} mL\nEV em ${tempo}.` +
        (sug.grau === 'grave' && !emerg ? `\nRepetir conforme Mg de controle (total usual 4–8 g em 24 h${renal ? '; com função renal reduzida, metade' : ''}).` : '') +
        `\nMg de controle em ${emerg ? '6 h' : '12–24 h'}.`;
      const n = ['A excreção renal de parte do Mg infundido é rápida: infusão lenta retém mais que bolus.', 'Corrija K⁺ e Ca²⁺ junto: hipomagnesemia causa hipocalemia e hipocalcemia refratárias.'];
      if (renal) n.unshift('Função renal reduzida: dose à metade e reflexos/FR antes de repetir (risco de hipermagnesemia).');
      if (ap === CFG.mgso4_50 || V(r, 'apres') === 'mgso4_50') n.push('MgSO₄ 50% precisa ser diluído (≤ 20%) para uso EV.');
      n.push('Leve e assintomática: VO é opção (diarreia limita a dose).');
      return [st(emerg ? 'perigo' : sug.grau === 'grave' ? 'atencao' : 'info', `<b>${sug.texto}</b>`, 'Hipomagnesemia ' + sug.grau), rx(txt), st('info', ul(n), 'Lembre')].join('');
    });
  }

  /* ---------- Na⁺ ---------- */
  function fichaNa(el) {
    el.innerHTML = `<section class="card">
      <h2>Disnatremias</h2>
      <p class="lede">Fórmula de Adrogué-Madias: variação do Na sérico por litro infundido = (Na + K da solução − Na sérico) / (água corporal total + 1).</p>
      ${radios('tipo', [['hipo', 'Hiponatremia'], ['hiper', 'Hipernatremia']], 'hipo', 'Distúrbio')}
      <div class="grid" style="margin-top:10px">
        ${inp('na', 'Na⁺ sérico', 'mEq/L', { ph: '118' })}
        ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
        ${inp('idade', 'Idade', 'anos', { pac: 'idade' })}
        ${sel('sexo', 'Sexo', [['', '—'], ['F', 'Feminino'], ['M', 'Masculino']], { pac: 'sexo' })}
      </div>
      <div id="na-hipo">
        <div class="chks">${chk('graves', 'Sintomas graves: convulsão, rebaixamento, vômitos persistentes, sofrimento respiratório')}${chk('risco', 'Alto risco de desmielinização: Na ≤ 105, alcoolismo, desnutrição, hipocalemia, hepatopatia avançada')}</div>
        <div class="grid" style="margin-top:10px">
          ${sel('solHipo', 'Solução', [['nacl3', 'NaCl 3%'], ['sf09', 'SF 0,9%'], ['rl', 'Ringer lactato']], { val: 'nacl3' })}
          ${inp('alvo', 'Elevar em 24 h', 'mEq/L', { val: '6' })}
        </div>
      </div>
      <div id="na-hiper" hidden>
        <div class="grid" style="margin-top:10px">
          ${sel('solHiper', 'Solução', [['sg5', 'SG 5% (ou água livre VO/SNE)'], ['sf045', 'NaCl 0,45%']], { val: 'sg5' })}
          ${inp('queda', 'Reduzir em 24 h', 'mEq/L', { val: '10' })}
          ${inp('perdas', 'Perdas em curso', 'mL/dia', { val: '1000' })}
        </div>
      </div>
      <div class="res" data-out></div>
    </section>`;
    montaFicha(el, 'na', (r) => {
      const tipo = R(r, 'tipo');
      r.querySelector('#na-hipo').hidden = tipo !== 'hipo';
      r.querySelector('#na-hiper').hidden = tipo !== 'hiper';
      const na = N(r, 'na'), peso = N(r, 'peso'), idade = N(r, 'idade'), sexo = V(r, 'sexo');
      if (!okn(na) || !okn(peso) || !okn(idade) || !sexo) return falta('Preencha Na⁺, peso, idade e sexo.');
      const { act, fator } = C.aguaCorporalTotal(peso, sexo, idade);
      const actTxt = `Água corporal total = ${fmt(peso)} kg × ${fmt(fator, 2)} = ${fmt(act)} L.`;
      if (tipo === 'hipo') {
        if (na >= 135) return st('ok', 'Na⁺ não está baixo.');
        const out = [];
        const graves = K(r, 'graves');
        if (graves) {
          const b = C.bolusSalina3();
          out.push(st('perigo', `<b>Hiponatremia com sintomas graves:</b> NaCl 3% 150 mL EV em 20 min. Dose Na⁺ após 20 min; repita até 2 vezes (3 bolus no total) até o Na⁺ subir 5 mEq/L ou os sintomas melhorarem. Depois, pare o NaCl 3% e siga o limite de 24 h.`, 'Emergência'));
          out.push(rx(`NaCl 3% 150 mL EV em 20 min (repetir até 2x conforme Na⁺ a cada 20 min).\nPreparo de NaCl 3%: SF 0,9% ${b.receita1000.sf09} mL + NaCl 20% ${b.receita1000.nacl20} mL (para 1000 mL);\npara 150 mL: SF 0,9% ${fmt(b.receita150.sf09, 1)} mL + NaCl 20% ${fmt(b.receita150.nacl20, 1)} mL.`, 'Bolus'));
        }
        const sol = V(r, 'solHipo');
        const plano = C.planoHiponatremia({ na, peso, sexo, idade, solucao: sol, alvo24h: N(r, 'alvo') || 6, altoRisco: K(r, 'risco'), lim: LIM() });
        out.push(kv([['ΔNa por litro', (plano.dPorL > 0 ? '+' : '') + fmt(plano.dPorL, 1) + ' mEq/L'], ['Alvo 24 h', '+' + fmt(plano.alvo, 0) + ' mEq/L'], ['Limite 24 h', fmt(plano.limite, 0) + ' mEq/L'], ['Volume', plano.litros ? fmt(plano.litros * 1000, 0) + ' mL' : '—']]));
        if (plano.litros) {
          out.push(rx(`${C.SOLUCOES[sol].nome} ${fmt(plano.litros * 1000, 0)} mL EV em 24 h (${fmt(plano.mlh, 0)} mL/h),\nalvo de elevar Na⁺ em ${fmt(plano.alvo, 0)} mEq/L (máximo ${plano.limite} em 24 h).\nNa⁺ de controle a cada ${sol === 'nacl3' ? '2–4' : '4–6'} h.`));
        }
        if (graves) plano.alertas.unshift('Os bolus de NaCl 3% contam no limite de 24 h: desconte a elevação já obtida antes de seguir com a infusão.');
        out.push(st('atencao', ul([...plano.alertas, 'Se passar do limite: pare a solução, SG 5% e considere desmopressina 1–2 µg EV.', actTxt]), 'Cuidado'));
        out.push(st('info', ul(['Confira osmolalidade (exclua pseudo-hiponatremia e hiperglicemia: use o Na corrigido em Escores › Correções).', 'Classifique a volemia: hipovolêmica (SF), euvolêmica/SIADH (restrição hídrica, NaCl VO, ureia), hipervolêmica (restrição + diurético).', 'Dose osmolalidade e Na urinários antes de tratar, se possível.']), 'Investigação'));
        return out.join('');
      }
      // hiper
      if (na <= 145) return st('ok', 'Na⁺ não está alto.');
      const sol = V(r, 'solHiper');
      const plano = C.planoHipernatremia({ na, peso, sexo, idade, solucao: sol, alvoQueda24h: N(r, 'queda') || 10, perdasMlDia: N(r, 'perdas') || 0 });
      const out = [kv([['Déficit de água', fmt(plano.deficitAgua, 1) + ' L'], ['ΔNa por litro', fmt(plano.dPorL, 1) + ' mEq/L'], ['Para o alvo', plano.litros ? fmt(plano.litros * 1000, 0) + ' mL' : '—'], ['Total com perdas', plano.mlh ? fmt(plano.mlh * 24, 0) + ' mL/24 h' : '—']])];
      if (plano.mlh) out.push(rx(`${C.SOLUCOES[sol].nome} ${fmt(plano.mlh * 24, 0)} mL em 24 h (${fmt(plano.mlh, 0)} mL/h),\nalvo de reduzir Na⁺ em ${fmt(N(r, 'queda') || 10, 0)} mEq/L em 24 h (inclui perdas de ${fmt(N(r, 'perdas') || 0, 0)} mL/dia).\nNa⁺ de controle a cada 4–6 h. Glicemia se SG 5% em volume alto.`));
      out.push(st('atencao', ul([...plano.alertas, 'Prefira água livre VO ou pela sonda quando possível.', 'Hipovolemia com instabilidade: SF 0,9% primeiro para restaurar volume.', actTxt]), 'Cuidado'));
      return out.join('');
    });
  }

  /* ---------- Ca²⁺ ---------- */
  function fichaCa(el) {
    el.innerHTML = `<section class="card">
      <h2>Cálcio</h2>
      <p class="lede">Prefira o cálcio iônico. Ca corrigido = Ca total + 0,8 × (4 − albumina).</p>
      <div class="grid">
        ${inp('ca', 'Ca total', 'mg/dL', { ph: '7,6' })}
        ${inp('alb', 'Albumina', 'g/dL', { ph: '3,0' })}
        ${inp('ion', 'Ca iônico', 'mmol/L', { ph: '1,05' })}
        ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
      </div>
      <div class="chks">${chk('sint', 'Sintomas (tetania, parestesias, convulsão) ou QT longo/arritmia')}</div>
      <div class="res" data-out></div>
    </section>`;
    montaFicha(el, 'ca', (r) => {
      const ca = N(r, 'ca'), alb = N(r, 'alb'), ion = N(r, 'ion'), peso = N(r, 'peso');
      if (!okn(ca) && !okn(ion)) return falta('Digite o Ca total (com albumina) ou o Ca iônico.');
      const out = [];
      const corr = okn(ca) && okn(alb) ? C.calcioCorrigido(ca, alb) : ca;
      const pares = [];
      if (okn(ca)) pares.push([okn(alb) ? 'Ca corrigido' : 'Ca total', fmt(corr, 1) + ' mg/dL']);
      if (okn(ion)) pares.push(['Ca iônico', fmt(ion, 2) + ' mmol/L']);
      out.push(kv(pares));
      const hipo = okn(ion) ? ion < 1.12 : corr < 8.5;
      const hiper = okn(ion) ? ion > 1.32 : corr > 10.5;
      if (hipo) {
        const sint = K(r, 'sint') || (okn(ion) && ion < 0.9);
        if (sint) {
          const g = CFG.gluconatoCa, b = C.calcioSintomatico(g);
          let manut = '';
          if (okn(peso)) {
            const concMgMl = (100 * g.mgCaElemPorMl) / 1000; // 100 mL em 1000 mL
            manut = `\n\nManutenção: ${g.nome} 100 mL + SG 5% 900 mL (≈ ${fmt(concMgMl, 2)} mg/mL de Ca elementar),\niniciar a ${fmt((0.5 * peso) / concMgMl, 0)} mL/h (0,5 mg/kg/h) e ajustar até ${fmt((1.5 * peso) / concMgMl, 0)} mL/h (1,5 mg/kg/h) pelo Ca iônico a cada 4–6 h.`;
          }
          out.push(st('perigo', '<b>Hipocalcemia sintomática ou grave:</b> cálcio EV.', 'Hipocalcemia'));
          out.push(rx(`${g.nome} ${b.ml} mL (${fmt(b.mgElem, 0)} mg de Ca elementar) + SG 5% 100 mL\nEV em 10–20 min, com monitor cardíaco. Pode repetir.${manut}`));
        } else {
          out.push(st('atencao', '<b>Hipocalcemia assintomática:</b> reposição VO (carbonato de cálcio 1–2 g de Ca elementar/dia, dividido) e investigação. Corrija vitamina D se baixa.', 'Hipocalcemia'));
        }
        out.push(st('info', ul(['Dose e corrija o Mg: hipomagnesemia causa hipocalcemia refratária.', 'Não misture cálcio com bicarbonato ou fosfato na mesma linha.', 'Em uso de digoxina, infunda devagar e com monitor.', 'Hiperfosfatemia grave: risco de precipitação; discuta antes de repor.']), 'Lembre'));
      } else if (hiper) {
        const grave = okn(ion) ? ion >= 1.75 : corr >= 14;
        out.push(st(grave ? 'perigo' : 'atencao', `<b>Hipercalcemia${grave ? ' grave' : ''}.</b> ${grave ? 'Trate mesmo assintomática.' : 'Trate se sintomática ou em ascensão.'}`, 'Hipercalcemia'));
        const calcit = okn(peso) ? `${fmt(4 * peso, 0)} UI (4 UI/kg)` : '4 UI/kg';
        out.push(rx(`SF 0,9% 200–300 mL/h EV, ajustando para diurese de 100–150 mL/h\n(cuidado em IC e DRC).\nCalcitonina ${calcit} SC ou IM 12/12 h (efeito em horas; perde efeito em 48 h).\nÁcido zoledrônico 4 mg + SF 0,9% 100 mL EV em ≥ 15 min (ajuste pela função renal).\nCa de controle a cada 12 h.`, 'Conduta usual'));
        out.push(st('info', ul(['Furosemida só se houver hipervolemia após hidratação.', 'Suspenda tiazídico, cálcio, vitamina D, lítio.', 'Investigue: PTH (hiperparatireoidismo) vs PTH suprimido (neoplasia, granulomatose, vitamina D).', 'Insuficiência renal grave: denosumabe ou diálise.']), 'Lembre'));
      } else out.push(st('ok', 'Cálcio dentro da faixa usual.'));
      return out.join('');
    });
  }

  /* ---------- Fósforo ---------- */
  function fichaP(el) {
    el.innerHTML = `<section class="card">
      <h2>Hipofosfatemia</h2>
      <p class="lede">Comum em realimentação, CAD em tratamento, alcoolismo. Faixas conservadoras de enfermaria; confira o protocolo do serviço.</p>
      <div class="grid">
        ${inp('p', 'Fósforo', 'mg/dL', { ph: '1,4' })}
        ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
        ${inp('dose', 'Dose desta prescrição', 'mmol')}
      </div>
      <div class="chks">${chk('renal', 'ClCr < 30 ou oligúria')}${chk('sint', 'Sintomática (fraqueza, insuficiência respiratória, hemólise) ou VO impossível')}</div>
      <div class="res" data-out></div>
    </section>`;
    const CH = 'p';
    montaFicha(el, CH, (r, ev) => {
      const p = N(r, 'p'), peso = N(r, 'peso');
      if (!okn(p) || !okn(peso)) return falta('Digite o fósforo e o peso.');
      const sug = C.sugestaoFosforo(p, peso);
      if (!sug.mmol[1]) return st('ok', sug.texto);
      const renal = K(r, 'renal');
      const base = sug.mmol[0] * (renal ? 0.5 : 1);
      if (!tocado(CH, 'dose') || (ev && ['p', 'peso', 'renal'].includes(ev.target.name))) setVal(r, 'dose', fmt(base, 1));
      const d = N(r, 'dose');
      const out = [st(sug.grau === 'grave' ? 'perigo' : 'atencao', `<b>${sug.texto}</b> Faixa: ${fmt(sug.mmolKg[0], 2)}–${fmt(sug.mmolKg[1], 2)} mmol/kg = ${fmt(sug.mmol[0])}–${fmt(sug.mmol[1])} mmol${renal ? ' (use metade com função renal reduzida)' : ''}.`, 'Hipofosfatemia ' + sug.grau)];
      if (sug.grau !== 'grave' && !K(r, 'sint')) out.push(st('info', 'Prefira VO (fosfato manipulado ou suplemento disponível no serviço), 1–2 g de fósforo/dia dividido; diarreia limita.', 'VO'));
      if (okn(d)) {
        const g = CFG.glicofosfato, ml = d / g.mmolPPorMl;
        out.push(rx(`${g.nome} ${fmt(ml, 1)} mL (${fmt(d, 1)} mmol de fosfato; ${fmt(ml * g.mEqNaPorMl, 0)} mEq de Na) + SF 0,9% 250 mL\nEV em 6 h.\nFósforo, Ca, K e Mg de controle 6 h após o fim.`));
      }
      out.push(st('info', ul(['Fosfato EV rápido causa hipocalcemia e precipitação de fosfato de cálcio.', 'Se usar fosfato de potássio, conte o K⁺ e não exceda os limites de K⁺ do acesso.', 'Realimentação: reponha antes de aumentar a dieta; tiamina antes da glicose.']), 'Lembre'));
      return out.join('');
    });
  }

  /* ---------- Hipercalemia ---------- */
  function fichaHiperK(el) {
    el.innerHTML = `<section class="card">
      <h2>Hipercalemia</h2>
      <p class="lede">Leve 5,5–5,9; moderada 6,0–6,4; grave ≥ 6,5 mEq/L ou qualquer valor com alteração no ECG.</p>
      <div class="grid">
        ${inp('k', 'K⁺ sérico', 'mEq/L', { ph: '6,8' })}
        ${inp('glic', 'Glicemia', 'mg/dL', { ph: '140' })}
      </div>
      <div class="chks">
        ${chk('ecg', 'ECG alterado (T apiculada, PR longo, QRS largo, bradicardia)')}
        ${chk('acid', 'Acidose metabólica (HCO₃ < 22)')}
        ${chk('diurese', 'Diurese e volemia preservadas')}
        ${chk('drc', 'DRC avançada ou diálise')}
      </div>
      <div class="res" data-out></div>
    </section>`;
    montaFicha(el, 'hiperk', (r) => {
      const k = N(r, 'k'), glic = N(r, 'glic');
      if (!okn(k)) return falta('Digite o K⁺ sérico.');
      if (k < 5.5) return st('ok', 'K⁺ abaixo de 5,5: sem hipercalemia.');
      const ecg = K(r, 'ecg');
      const grau = k >= 6.5 || ecg ? 'grave' : k >= 6 ? 'moderada' : 'leve';
      const passos = [];
      const linhas = [];
      passos.push(['Confirme e monitorize', 'Repita o K⁺ se suspeita de hemólise (sem atrasar o tratamento se o ECG estiver alterado). ECG de 12 derivações e monitor cardíaco.']);
      if (ecg || k >= 6.5) {
        passos.push(['Estabilize a membrana', 'Gluconato de cálcio 10% 30 mL EV em 5–10 min. Repita se o ECG não melhorar em 5–10 min. Dura 30–60 min.']);
        linhas.push('Gluconato de cálcio 10% 30 mL EV em 5–10 min, com monitor (repetir se ECG persistir alterado).');
      }
      if (grau !== 'leve') {
        const semGlic = okn(glic) && glic >= 250;
        passos.push(['Desloque o K⁺ para dentro', semGlic ? 'Insulina regular 10 UI EV (glicemia ≥ 250: sem glicose). Glicemia capilar de 1/1 h por 6 h.' : 'Insulina regular 10 UI EV + glicose 50% 50 mL (25 g) EV em 15 min. Glicemia capilar de 1/1 h por 6 h. Reduz K⁺ ~0,6–1,0 em 1 h.']);
        linhas.push(semGlic ? 'Insulina regular 10 UI EV em bolus. Glicemia capilar 1/1 h por 6 h.' : 'Insulina regular 10 UI + glicose 50% 50 mL (25 g) EV em 15 min.\nGlicemia capilar 1/1 h por 6 h' + (K(r, 'drc') ? '; DRC: considere SG 10% 50 mL/h por 5 h (risco de hipoglicemia tardia).' : '.'));
        passos.push(['Adjuvante', 'Salbutamol 10–20 mg por nebulização (efeito aditivo à insulina; cuidado com taquiarritmia e coronariopatia).']);
        linhas.push('Salbutamol 10–20 mg (solução 5 mg/mL: 2–4 mL) + SF 0,9% 3 mL por nebulização.');
        if (K(r, 'acid')) { passos.push(['Se acidose metabólica', 'Bicarbonato de sódio 8,4% 100 mL EV em 30 min. Pouco efeito isolado; útil com acidose e função renal.']); linhas.push('Bicarbonato de sódio 8,4% 100 mL EV em 30 min (acidose metabólica).'); }
      }
      const rem = [];
      if (K(r, 'diurese')) { rem.push('furosemida 40–80 mg EV (se euvolêmico ou hipervolêmico)'); linhas.push('Furosemida 40–80 mg EV (se não hipovolêmico).'); }
      rem.push('quelante intestinal: poliestirenossulfonato de cálcio 30 g VO 8/8 h ou ciclossilicato de zircônio 10 g VO 8/8 h (se disponível)');
      linhas.push('Poliestirenossulfonato de cálcio 30 g VO diluído 8/8 h.');
      passos.push(['Remova o K⁺', rem.join('; ') + '.' + (K(r, 'drc') || grau === 'grave' ? ' Diálise se refratária, IRA oligúrica, DRC dialítica ou acidose grave.' : '')]);
      passos.push(['Suspenda causas', 'IECA/BRA, espironolactona, AINE, suplemento de K⁺, sulfametoxazol-trimetoprima, heparina, betabloqueador, digoxina (dose nível).']);
      passos.push(['Reavalie', `K⁺ em 1–2 h após insulina e de novo em 4–6 h${grau === 'grave' ? '; repita a insulina se K⁺ ≥ 6,5' : ''}.`]);
      linhas.push(`K⁺ de controle em ${grau === 'leve' ? '6–12 h' : '1–2 h e 4–6 h'}. ${grau !== 'leve' ? 'Monitor cardíaco.' : ''}`);
      return [
        st(grau === 'grave' ? 'perigo' : grau === 'moderada' ? 'atencao' : 'info', grau === 'grave' ? '<b>Hipercalemia grave:</b> emergência. Trate já, antes da confirmação.' : grau === 'moderada' ? '<b>Hipercalemia moderada:</b> desloque e remova K⁺; ECG e monitor.' : '<b>Hipercalemia leve:</b> ajuste a causa, dieta e quelante; repita o K⁺.', 'Hipercalemia ' + grau),
        `<ol class="steps">${passos.map(([t, d]) => `<li><div><b>${t}</b>${d}</div></li>`).join('')}</ol>`,
        rx(linhas.join('\n'))
      ].join('');
    });
  }

  /* ================================================================
     GASOMETRIA
     ================================================================ */
  const DDX = {
    'acidose metabólica de AG elevado': 'Cetoacidose (diabética, alcoólica, jejum), acidose lática (choque, sepse, isquemia, metformina), uremia, intoxicações (metanol, etilenoglicol, salicilato), acidose piroglutâmica (paracetamol crônico em desnutrido).',
    'acidose metabólica de AG normal': 'Diarreia, fístulas, acidose tubular renal, acetazolamida, grande volume de SF 0,9%, derivação ureteral. Ânion gap urinário ajuda: negativo sugere perda GI; positivo, renal.',
    'alcalose metabólica': 'Vômitos ou SNG, diurético, hipocalemia, hiperaldosteronismo, pós-hipercapnia, bicarbonato exógeno. Cl urinário < 20 sugere responsiva a SF.',
    'acidose respiratória': 'DPOC, sedação/opioide, doença neuromuscular, obesidade-hipoventilação, fadiga respiratória, pneumotórax.',
    'alcalose respiratória': 'Dor, ansiedade, hipoxemia, TEP, sepse precoce, febre, gestação, cirrose, salicilato, ventilação excessiva.'
  };
  SECOES.gaso = (app) => {
    app.innerHTML = segExames('gaso') + `<section class="card">
      <h2>Gasometria passo a passo</h2>
      <p class="lede">pH → distúrbio primário → compensação → ânion gap → delta-delta → oxigenação.</p>
      ${radios('tipo', [['arterial', 'Arterial'], ['venosa', 'Venosa']], 'arterial', 'Amostra')}
      <div class="grid" style="margin-top:10px">
        ${inp('ph', 'pH', '', { ph: '7,25' })}
        ${inp('pco2', 'pCO₂', 'mmHg', { ph: '26' })}
        ${inp('hco3', 'HCO₃', 'mEq/L', { ph: '12' })}
        ${inp('po2', 'pO₂', 'mmHg')}
        ${inp('fio2', 'FiO₂', '%', { val: '21' })}
        ${inp('lact', 'Lactato', 'mmol/L')}
        ${inp('na', 'Na⁺', 'mEq/L')}
        ${inp('cl', 'Cl⁻', 'mEq/L')}
        ${inp('alb', 'Albumina', 'g/dL')}
        ${inp('idade', 'Idade', 'anos', { pac: 'idade' })}
      </div>
      <div class="chks">${chk('cronica', 'Distúrbio respiratório crônico (ex.: DPOC retentor)')}</div>
      <details class="more"><summary>Gap osmolar e altitude</summary>
        <div class="grid">${inp('glic', 'Glicose', 'mg/dL')}${inp('ureia', 'Ureia', 'mg/dL')}${inp('osm', 'Osm medida', 'mOsm/kg')}${inp('patm', 'Pressão atmosférica', 'mmHg', { val: '760' })}</div>
        <p class="small mut" style="margin-top:6px">Pressão atmosférica: 760 ao nível do mar; ~700 a 900 m; ~680 a 1.100 m (Brasília).</p>
      </details>
      <div class="res" data-out></div>
    </section>`;
    montaFicha(app, 'gaso', (r) => {
      const g = { ph: N(r, 'ph'), pco2: N(r, 'pco2'), hco3: N(r, 'hco3'), po2: N(r, 'po2'), fio2: N(r, 'fio2'), lact: N(r, 'lact'), na: N(r, 'na'), cl: N(r, 'cl'), alb: N(r, 'alb'), idade: N(r, 'idade'), glic: N(r, 'glic'), ureia: N(r, 'ureia'), osmMedida: N(r, 'osm'), patm: N(r, 'patm') || 760, tipo: R(r, 'tipo'), cronica: K(r, 'cronica'), lim: LIM() };
      if (!okn(g.ph) || !okn(g.pco2) || !okn(g.hco3)) return falta('Digite pH, pCO₂ e HCO₃.');
      if (g.ph < 6.5 || g.ph > 8) return st('perigo', 'pH fora da faixa possível. Confira (use vírgula ou ponto: 7,25).');
      const out = [];
      // coerência Henderson-Hasselbalch
      const hEsp = 24 * g.pco2 / g.hco3, hObs = Math.pow(10, 9 - g.ph);
      if (Math.abs(hObs - hEsp) / hEsp > 0.1) out.push(st('atencao', `pH, pCO₂ e HCO₃ não batem entre si (Henderson-Hasselbalch: H⁺ esperado ${fmt(hEsp, 0)} nmol/L, observado ${fmt(hObs, 0)}). Confira a digitação ou a amostra.`));
      const res = C.gasometria(g);
      const nivel = res.estado === 'normal' && res.primario === 'sem distúrbio ácido-base evidente' ? 'ok' : (g.ph < 7.2 || g.ph > 7.55 ? 'perigo' : 'atencao');
      out.unshift(st(nivel, `<b style="font-size:17px">${esc(res.resumo || res.primario)}</b>`, 'Conclusão'));
      out.push(`<ol class="steps">${res.passos.map((p) => `<li><div><b>${p.t}</b>${esc(p.v)}</div></li>`).join('')}</ol>`);
      res.alertas.forEach((a) => out.push(st('info', esc(a))));
      const chaves = Object.keys(DDX).filter((k) => (res.resumo || '').includes(k));
      if ((res.resumo || '').includes('acidose metabólica') && !chaves.some((k) => k.startsWith('acidose metabólica'))) chaves.unshift(res.agAlto ? 'acidose metabólica de AG elevado' : 'acidose metabólica de AG normal');
      if (chaves.length) out.push(st('info', ul(chaves.map((k) => `<b>${k}:</b> ${DDX[k]}`)), 'Causas a pensar'));
      // texto de evolução
      const v = [`pH ${fmt(g.ph, 2)}`, `pCO₂ ${fmt(g.pco2, 0)}`, `HCO₃ ${fmt(g.hco3, 1)}`];
      if (okn(g.po2)) v.push(`pO₂ ${fmt(g.po2, 0)}${g.fio2 ? ` (FiO₂ ${fmt(g.fio2, 0)}%)` : ''}`);
      if (okn(g.lact)) v.push(`Lac ${fmt(g.lact, 1)}`);
      const extra = [];
      if (res.comp && res.comp.nome === 'Winter') extra.push(`Winter ${fmt(res.comp.esperado[0], 0)}–${fmt(res.comp.esperado[1], 0)}: ${res.comp.conclusao.toLowerCase().replace(/\.$/, '')}`);
      else if (res.comp) extra.push(res.comp.conclusao.replace(/\.$/, ''));
      if (okn(res.ag)) extra.push(`AG ${fmt(res.ag, 0)}${okn(g.alb) ? ` (corrigido ${fmt(res.agc, 0)})` : ''}`);
      if (okn(res.deltaDelta) && res.agAlto) extra.push(`Δ/Δ ${fmt(res.deltaDelta, 1)}`);
      if (okn(res.pf)) extra.push(`P/F ${fmt(res.pf, 0)}`);
      out.push(rx(`Gaso ${g.tipo}: ${v.join(' | ')}\n→ ${res.resumo || res.primario}.\n${extra.join('; ')}.`, 'Para a evolução'));
      return out.join('');
    });
  };

  /* ================================================================
     ECG
     ================================================================ */
  const ECGSUB = [['calc', 'Calculadoras'], ['roteiro', 'Roteiro'], ['graves', 'Achados graves']];
  SECOES.ecg = (app, sub) => {
    const s = ECGSUB.some(([k]) => k === sub[0]) ? sub[0] : 'calc';
    app.innerHTML = segExames('ecg') + seg('ecg', ECGSUB, s) + '<div id="ficha"></div>';
    ({ calc: ecgCalc, roteiro: ecgRoteiro, graves: ecgGraves })[s]($('#ficha'));
  };
  function ecgCalc(el) {
    el.innerHTML = `<section class="card" id="c-fc">
      <h2>Frequência cardíaca</h2>
      <p class="lede">Papel a 25 mm/s: 1 quadradinho = 40 ms; 1 quadrado grande = 200 ms. Ritmo irregular: QRS em 10 s × 6.</p>
      <div class="grid">${inp('quad', 'Quadradinhos entre R-R', 'n')}${inp('rr', 'ou intervalo RR', 'ms')}${inp('qrs10', 'ou QRS em 10 s', 'n')}</div>
      <div class="res" data-out></div>
    </section>
    <section class="card" id="c-qt">
      <h2>QT corrigido</h2>
      <p class="lede">Meça o QT em DII ou V5 (maior QT), do início do QRS ao fim da T. Bazett superestima com FC alta; prefira Fridericia ou Framingham.</p>
      <div class="grid">${inp('qt', 'QT', 'ms', { ph: '400' })}${inp('fc', 'FC', 'bpm', { ph: '90' })}${inp('qrs', 'QRS (se ≥ 120)', 'ms')}${sel('sexo', 'Sexo', [['', '—'], ['F', 'Feminino'], ['M', 'Masculino']], { pac: 'sexo' })}</div>
      <div class="res" data-out></div>
    </section>
    <section class="card" id="c-eixo">
      <h2>Eixo elétrico</h2>
      <p class="lede">Polaridade predominante do QRS (área acima menos abaixo da linha de base).</p>
      <div class="grid">
        ${sel('di', 'DI', [['1', 'Positivo'], ['-1', 'Negativo'], ['0', 'Isodifásico']], { val: '1' })}
        ${sel('avf', 'aVF', [['1', 'Positivo'], ['-1', 'Negativo'], ['0', 'Isodifásico']], { val: '1' })}
        ${sel('dii', 'DII', [['1', 'Positivo'], ['-1', 'Negativo'], ['0', 'Isodifásico']], { val: '1' })}
      </div>
      <div class="res" data-out></div>
    </section>`;
    montaFicha($('#c-fc', el), 'ecg-fc', (r) => {
      const q = N(r, 'quad'), rr = N(r, 'rr'), q10 = N(r, 'qrs10');
      let fc, como;
      if (okn(q) && q > 0) { fc = 1500 / q; como = `1500 / ${fmt(q)} quadradinhos`; }
      else if (okn(rr) && rr > 0) { fc = C.fcPorRR(rr); como = `60000 / ${fmt(rr, 0)} ms`; }
      else if (okn(q10)) { fc = q10 * 6; como = `${fmt(q10, 0)} QRS × 6`; }
      else return falta('Preencha um dos campos.');
      const n = fc < 50 ? 'atencao' : fc > 100 ? 'atencao' : 'ok';
      return `<div class="big"><b>${fmt(fc, 0)}</b><span class="u">bpm · ${como}</span></div>` + (n !== 'ok' ? st('atencao', fc < 50 ? 'Bradicardia.' : 'Taquicardia. FC ≈ 150 regular: pense em flutter 2:1.') : '');
    });
    montaFicha($('#c-qt', el), 'ecg-qt', (r) => {
      const qt = N(r, 'qt'), fc = N(r, 'fc'), qrs = N(r, 'qrs'), sexo = V(r, 'sexo');
      if (!okn(qt) || !okn(fc) || fc <= 0) return falta('Digite QT e FC.');
      const q = C.qtc(qt, fc);
      const cls = C.classificaQTc(q.fridericia, sexo || 'M');
      const out = [kv([['Bazett', fmt(q.bazett, 0) + ' ms'], ['Fridericia', fmt(q.fridericia, 0) + ' ms'], ['Framingham', fmt(q.framingham, 0) + ' ms'], ['Hodges', fmt(q.hodges, 0) + ' ms']])];
      out.push(st(cls.nivel, `Fridericia ${fmt(q.fridericia, 0)} ms: ${cls.texto}${!sexo ? ' (sexo não informado: limite masculino de 450 ms)' : ''}`));
      if (okn(qrs) && qrs >= 120) {
        const qtm = C.qtModificadoQRSLargo(qt, qrs);
        const q2 = C.qtc(qtm, fc);
        out.push(st('info', `QRS largo: QT modificado (QT − 0,5 × QRS) = ${fmt(qtm, 0)} ms → QTc Fridericia ${fmt(q2.fridericia, 0)} ms. Use este para decidir.`));
      }
      out.push(st('info', 'Fármacos comuns que prolongam QT: haloperidol, ondansetrona, domperidona, azitromicina, claritromicina, levofloxacino, moxifloxacino, fluconazol, amiodarona, sotalol, metadona, citalopram, escitalopram, quetiapina, hidroxicloroquina. Corrija K⁺ ≥ 4 e Mg ≥ 2.', 'QT longo'));
      return out.join('');
    });
    montaFicha($('#c-eixo', el), 'ecg-eixo', (r) => {
      const e = C.eixo(Number(V(r, 'di')), Number(V(r, 'avf')), Number(V(r, 'dii')));
      return st(e.nivel, `Eixo ${e.faixa}.`, 'Eixo');
    });
  }
  const ROTEIRO_ECG = [
    ['Identificação e técnica', 'Nome, data, hora, calibração (10 mm/mV, 25 mm/s), artefato, troca de eletrodos (DI negativo com aVR positivo = braços trocados).'],
    ['Ritmo', 'Sinusal: P antes de cada QRS, positiva em DI, DII e aVF, negativa em aVR. Regular ou irregular? Irregularmente irregular sem P = FA.'],
    ['Frequência', '300 / quadrados grandes ou 1500 / quadradinhos. Normal 50–100 bpm.'],
    ['Eixo', 'DI e aVF positivos = normal. Use a calculadora.'],
    ['Onda P', 'Duração < 120 ms, amplitude < 2,5 mm. P pulmonale (DII alta) ou mitrale (bífida, larga).'],
    ['Intervalo PR', '120–200 ms. Longo: BAV 1º grau. Curto + onda delta: pré-excitação. Infra de PR difuso: pericardite.'],
    ['QRS', '< 120 ms. Largo: BRD (rSR\' em V1), BRE (R larga em V6, sem q em DI/V6), ritmo ventricular, hipercalemia, marca-passo. Amplitude: HVE (Sokolow S V1 + R V5/V6 ≥ 35 mm), baixa voltagem.'],
    ['Ondas Q', 'Patológica: ≥ 40 ms ou ≥ 25% do R, em derivações contíguas.'],
    ['Segmento ST', 'Supra ou infra em derivações contíguas? Compare com ECG prévio. Veja Achados graves.'],
    ['Onda T', 'Apiculada (hipercalemia, IAM hiperagudo), invertida (isquemia, Wellens, sobrecarga, TEP), achatada (hipocalemia).'],
    ['QT/QTc e onda U', 'QTc pela calculadora. Onda U proeminente: hipocalemia.'],
    ['Conclusão', 'Ritmo, FC, eixo, alterações, comparação com o prévio, conduta.']
  ];
  function checklist(lista, chave) {
    const m = (MEMO[chave] = MEMO[chave] || {});
    const html = `<ul class="check">${lista.map(([t, d], i) => `<li><label><input type="checkbox" name="c${i}" ${m['c' + i] ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label></li>`).join('')}</ul>
      <p style="margin-top:10px"><button class="btn ghost sm" type="button" data-zera>Desmarcar tudo</button></p>`;
    return html;
  }
  function bindChecklist(el, chave) {
    el.addEventListener('change', () => lembrar(chave, el));
    const z = el.querySelector('[data-zera]');
    if (z) z.addEventListener('click', () => { $$('input[type=checkbox]', el).forEach((i) => { i.checked = false; }); lembrar(chave, el); });
  }
  function ecgRoteiro(el) {
    el.innerHTML = `<section class="card"><h2>Leitura sistemática do ECG</h2><p class="lede">Marque à medida que lê. Fica salvo só nesta sessão.</p>${checklist(ROTEIRO_ECG, 'ecg-rot')}</section>`;
    bindChecklist(el, 'ecg-rot');
  }
  const GRAVES_ECG = [
    ['perigo', 'IAM com supra de ST', `<p>Supra de ST novo no ponto J em ≥ 2 derivações contíguas:</p><ul class="list"><li>≥ 1 mm em todas, exceto V2–V3;</li><li>V2–V3: ≥ 2 mm em homens ≥ 40 anos; ≥ 2,5 mm em homens &lt; 40; ≥ 1,5 mm em mulheres.</li></ul><p>Imagem em espelho reforça. Paredes: inferior DII, DIII, aVF (faça V3R/V4R: VD); anterior V1–V4; lateral DI, aVL, V5–V6.</p>`],
    ['perigo', 'Equivalentes de IAM com supra', `<ul class="list"><li><b>Posterior:</b> infra de ST V1–V3 com R alta → faça V7–V9 (supra ≥ 0,5 mm).</li><li><b>BRE ou marca-passo:</b> critérios de Sgarbossa modificados (Smith): supra concordante ≥ 1 mm; infra concordante ≥ 1 mm em V1–V3; supra discordante com ST/S ≤ −0,25.</li><li><b>De Winter:</b> infra ascendente do ponto J em V1–V6 com T altas e simétricas.</li><li><b>Supra em aVR com infra difuso:</b> lesão de tronco/multiarterial ou isquemia subendocárdica difusa.</li></ul>`],
    ['atencao', 'Wellens', '<p>T profundamente invertida ou bifásica em V2–V3, sem dor no momento: estenose crítica da DA proximal. Não fazer teste de esforço.</p>'],
    ['perigo', 'Hipercalemia', '<p>Progressão: T apiculada → PR longo, P achatada → QRS largo → ritmo sinusoidal → FV/assistolia. O ECG pode ser normal mesmo com K⁺ alto. Trate em Reposição › Hipercalemia.</p>'],
    ['atencao', 'Hipocalemia', '<p>T achatada, onda U proeminente, infra de ST, QT(U) longo; arritmias, sobretudo com digoxina.</p>'],
    ['atencao', 'Cálcio', '<p>Hipercalcemia: QT curto, onda de Osborn rara. Hipocalcemia: QT longo à custa do ST.</p>'],
    ['perigo', 'Bloqueios AV', '<ul class="list"><li>1º grau: PR &gt; 200 ms, todas conduzem.</li><li>2º grau Mobitz I: PR aumenta até uma P bloqueada (geralmente nodal, benigno).</li><li>2º grau Mobitz II: P bloqueada súbita com PR fixo → risco de BAVT; marca-passo.</li><li>BAVT: dissociação AV, escape. Instável: atropina, marca-passo transcutâneo, dopamina ou adrenalina.</li></ul>'],
    ['perigo', 'Taquicardia de QRS largo', '<p>Trate como TV até prova em contrário, sobretudo com cardiopatia estrutural. Favorecem TV: dissociação AV, batimentos de captura/fusão, concordância precordial, eixo extremo. Instável: cardioversão sincronizada.</p>'],
    ['atencao', 'FA e flutter', '<p>FA: irregularmente irregular, sem P. Flutter: ondas F em serra (DII, DIII, aVF), FC ≈ 150 com condução 2:1. Calcule CHA₂DS₂-VA em Escores.</p>'],
    ['atencao', 'TEP', '<p>Taquicardia sinusal (mais comum), S1Q3T3, BRD novo, inversão de T V1–V4 e DIII, desvio do eixo para a direita. ECG normal não afasta.</p>'],
    ['atencao', 'Pericardite', '<p>Supra de ST difuso côncavo, infra de PR (supra de PR em aVR), sem imagem em espelho (exceto aVR e V1). Derrame: baixa voltagem, alternância elétrica.</p>'],
    ['atencao', 'Brugada tipo 1', '<p>Supra de ST ≥ 2 mm em V1–V2 em "barbatana" com T negativa. Febre e fármacos podem desmascarar. Síncope: avaliar cardiologia.</p>'],
    ['atencao', 'Pré-excitação (WPW)', '<p>PR curto, onda delta, QRS largo. FA pré-excitada (irregular, QRS largo e variável): evite bloqueadores do nó AV; cardioversão ou procainamida.</p>']
  ];
  function ecgGraves(el) {
    el.innerHTML = `<section class="card"><h2>Achados graves</h2><p class="lede">Padrões que mudam a conduta no plantão.</p></section>` +
      GRAVES_ECG.map(([n, t, d]) => `<details class="acc"><summary><span class="dot ${n}"></span>${t}</summary><div>${d}</div></details>`).join('');
  }

  /* ================================================================
     RAIO X
     ================================================================ */
  const RXSUB = [['roteiro', 'Roteiro'], ['dispositivos', 'Dispositivos'], ['padroes', 'Padrões']];
  SECOES.rx = (app, sub) => {
    const s = RXSUB.some(([k]) => k === sub[0]) ? sub[0] : 'roteiro';
    app.innerHTML = segExames('rx') + seg('rx', RXSUB, s) + '<div id="ficha"></div>';
    ({ roteiro: rxRoteiro, dispositivos: rxDisp, padroes: rxPadroes })[s]($('#ficha'));
  };
  const ROTEIRO_RX = [
    ['Identificação', 'Paciente certo, data, lado (marcador D/E), comparação com exame prévio.'],
    ['Incidência', 'PA (em pé) ou AP (no leito). No AP o coração parece maior e derrame/pneumotórax se espalham.'],
    ['Inspiração', 'Boa: 9–10 arcos costais posteriores (ou 6 anteriores) acima do diafragma direito.'],
    ['Rotação', 'Processos espinhosos equidistantes das extremidades mediais das clavículas.'],
    ['Penetração', 'Corpos vertebrais apenas visíveis atrás do coração.'],
    ['Dispositivos', 'TOT, cateter venoso central, sonda, dreno, marca-passo. Veja a aba Dispositivos.'],
    ['A — via aérea', 'Traqueia centrada? Desviada para o lado de atelectasia ou contra pneumotórax hipertensivo/derrame volumoso.'],
    ['B — pulmões e pleura', 'Compare os dois lados, de cima para baixo. Consolidação, broncograma aéreo, sinal da silhueta, vidro fosco, nódulos, padrão intersticial. Linha pleural sem trama periférica = pneumotórax. Seios costofrênicos livres?'],
    ['C — coração e mediastino', 'Índice cardiotorácico > 0,5 só vale em PA. Mediastino alargado (AP superestima). Contornos: aorta, hilos.'],
    ['D — diafragma', 'Direito ~2 cm mais alto. Ar sob as cúpulas (RX em pé) = pneumoperitônio. Elevação unilateral.'],
    ['E — o resto', 'Ossos (fraturas de costela, lesões líticas), partes moles, enfisema subcutâneo, ápices, retrocardíaco, abaixo do diafragma.'],
    ['Conclusão', 'Achados, comparação com o prévio e a pergunta clínica respondida.']
  ];
  function rxRoteiro(el) {
    el.innerHTML = `<section class="card"><h2>Leitura sistemática do RX de tórax</h2><p class="lede">Técnica primeiro; depois ABCDE. Olhe "áreas de revisão": ápices, retrocardíaco, hilos, abaixo das cúpulas.</p>${checklist(ROTEIRO_RX, 'rx-rot')}</section>`;
    bindChecklist(el, 'rx-rot');
  }
  function rxDisp(el) {
    el.innerHTML = `<section class="card"><h2>Posição de dispositivos</h2>
      <div class="tw"><table><thead><tr><th>Dispositivo</th><th>Posição adequada</th><th>Problemas</th></tr></thead><tbody>
      <tr><td><b>Tubo orotraqueal</b></td><td>Ponta 3–5 cm acima da carina (cabeça neutra), ~ nível das clavículas.</td><td>Seletivo à direita (atelectasia à esquerda); alto demais (extubação).</td></tr>
      <tr><td><b>Cateter venoso central</b> (jugular/subclávia)</td><td>Ponta na veia cava superior ou junção cavoatrial, ~ nível da carina ou até 2 vértebras abaixo.</td><td>No átrio (arritmia), na jugular contralateral, arterial (trajeto atípico). Sempre procure pneumotórax.</td></tr>
      <tr><td><b>Sonda nasogástrica/enteral</b></td><td>Desce na linha média, cruza o diafragma, ponta à esquerda no estômago ≥ 10 cm além da junção esofagogástrica.</td><td>Na via aérea (segue um brônquio): não use. Enrolada no esôfago. Confirme por RX antes de dieta.</td></tr>
      <tr><td><b>Dreno torácico</b></td><td>Todos os orifícios dentro do tórax; pneumotórax: ápice anterior; derrame: base posterior.</td><td>Orifício lateral fora da pleura (enfisema subcutâneo), dentro da fissura.</td></tr>
      <tr><td><b>Marca-passo/CDI</b></td><td>Eletrodos no átrio direito e ápice/septo do VD.</td><td>Deslocamento, fratura de eletrodo.</td></tr>
      </tbody></table></div></section>`;
  }
  function rxPadroes(el) {
    el.innerHTML = `<section class="card"><h2>Sinal da silhueta</h2><p class="lede">Uma opacidade que apaga uma borda está em contato com ela.</p>
      <div class="tw"><table><thead><tr><th>Borda apagada</th><th>Lobo provável</th></tr></thead><tbody>
      <tr><td>Borda cardíaca direita</td><td>Lobo médio</td></tr>
      <tr><td>Borda cardíaca esquerda</td><td>Língula</td></tr>
      <tr><td>Hemicúpula diafragmática</td><td>Lobo inferior (do mesmo lado)</td></tr>
      <tr><td>Botão aórtico</td><td>Lobo superior esquerdo (segmento apicoposterior)</td></tr>
      <tr><td>Aorta descendente</td><td>Lobo inferior esquerdo</td></tr>
      <tr><td>Borda paratraqueal direita</td><td>Lobo superior direito</td></tr>
      </tbody></table></div></section>` +
      [
        ['Congestão e edema pulmonar', '<ul class="list"><li>Cefalização da trama (vasos dos ápices mais calibrosos), 2ª fase.</li><li>Linhas B de Kerley, espessamento peribrônquico e de fissuras (intersticial).</li><li>Opacidades alveolares peri-hilares "em asa de borboleta" (alveolar).</li><li>Derrame pleural bilateral, cardiomegalia.</li></ul>'],
        ['Pneumotórax', '<ul class="list"><li>Linha pleural visceral fina sem trama além dela.</li><li>Em decúbito (AP no leito): sinal do sulco profundo, hipertransparência basal.</li><li>Hipertensivo: desvio do mediastino para o lado oposto, cúpula rebaixada → descompressão imediata, sem esperar RX.</li><li>Prega cutânea imita: continua além do tórax, tem borda larga.</li></ul>'],
        ['Derrame pleural', '<ul class="list"><li>Em pé: velamento do seio costofrênico com menisco (≥ 200 mL no PA; ~50 mL no perfil).</li><li>No leito: aumento difuso da densidade do hemitórax, com trama visível.</li><li>Volumoso: desvia o mediastino para o lado oposto. Opaco sem desvio: pense em atelectasia associada ou tumor.</li><li>POCUS é mais sensível.</li></ul>'],
        ['Atelectasia × consolidação', '<ul class="list"><li>Atelectasia: perda de volume (fissura deslocada, traqueia e mediastino puxados, cúpula elevada).</li><li>Consolidação: volume preservado, broncograma aéreo.</li></ul>'],
        ['Pneumoperitônio', '<p>Ar sob as cúpulas em RX em pé (ou decúbito lateral esquerdo). Sinal de Rigler (as duas faces da alça visíveis) no supino. Emergência cirúrgica, exceto pós-operatório recente.</p>'],
        ['Armadilhas', '<ul class="list"><li>AP no leito aumenta coração e mediastino.</li><li>Expiração simula congestão e cardiomegalia.</li><li>Mamas e mamilos simulam opacidades/nódulos.</li><li>RX normal não afasta TEP, pneumonia precoce ou pneumotórax pequeno em supino.</li></ul>']
      ].map(([t, d]) => `<details class="acc"><summary>${t}</summary><div>${d}</div></details>`).join('');
  }

  /* ================================================================
     ESCORES
     ================================================================ */
  const ESC = {};
  const ESC_LISTA = [
    ['soro', 'Soro e protocolos', 'Manutenção, hipercalcemia, ferro EV, contraste, colonoscopia', 'Infusões e doses', '#/soro'],
    ['bomba', 'Drogas em infusão', 'Dose ↔ mL/h, com a diluição do serviço', 'Infusões e doses'],
    ['doses', 'Doses e diluições', 'Ajuste renal e como diluir os EV mais usados', 'Infusões e doses', '#/doses'],
    ['renal', 'Função renal', 'CKD-EPI 2021 e Cockcroft-Gault', 'Infusões e doses'],
    ['correcoes', 'Correções', 'Ca, Na pela glicose, osmolaridade, peso ideal', 'Infusões e doses'],
    ['news2', 'NEWS2', 'Deterioração clínica na enfermaria', 'Escores'],
    ['qsofa', 'qSOFA', 'Risco em suspeita de infecção', 'Escores'],
    ['curb65', 'CURB-65', 'Pneumonia comunitária', 'Escores'],
    ['wellstep', 'Wells TEP', 'Probabilidade pré-teste de TEP', 'Escores'],
    ['wellstvp', 'Wells TVP', 'Probabilidade pré-teste de TVP', 'Escores'],
    ['padua', 'Pádua', 'Risco de TEV: profilaxia', 'Escores'],
    ['chads', 'CHA₂DS₂-VA', 'FA: anticoagulação', 'Escores'],
    ['hasbled', 'HAS-BLED', 'FA: risco de sangramento', 'Escores'],
    ['child', 'Child-Pugh', 'Cirrose: gravidade', 'Escores'],
    ['meld', 'MELD-Na', 'Cirrose: prognóstico', 'Escores'],
    ['glasgow', 'Glasgow', 'Nível de consciência', 'Escores'],
    ['cortico', 'Corticoides', 'Equivalência de doses', 'Conversões'],
    ['opioide', 'Opioides', 'Conversão por equivalente de morfina', 'Conversões']
  ];
  SECOES.escores = (app, sub) => {
    const id = sub[0];
    if (id && ESC[id]) {
      const [, t] = ESC_LISTA.find(([k]) => k === id);
      app.innerHTML = `<a class="back" href="#/escores">‹ Escores</a><section class="card"><h2>${t}</h2><div id="ef"></div><div class="res" data-out></div></section>`;
      ESC[id]($('.card', app));
      return;
    }
    const grupos = [];
    ESC_LISTA.forEach((e) => { const g = e[3] || 'Escores'; if (!grupos.includes(g)) grupos.push(g); });
    app.innerHTML = grupos.map((g) => `<h2 class="grupo">${g}</h2><div class="tiles">${ESC_LISTA.filter((e) => (e[3] || 'Escores') === g).map(([k, t, d, , href]) => `<a class="tile" href="${href || '#/escores/' + k}"><b>${t}</b><small>${d}</small></a>`).join('')}</div>`).join('');
  };
  const sexoSel = () => sel('sexo', 'Sexo', [['', '—'], ['F', 'Feminino'], ['M', 'Masculino']], { pac: 'sexo' });
  function ficha(card, chave, formHtml, calcular, lede) {
    $('#ef', card).innerHTML = (lede ? `<p class="lede">${lede}</p>` : '') + formHtml;
    montaFicha(card, chave, calcular);
  }
  const big = (v, u, extra = '') => `<div class="big"><b>${v}</b><span class="u">${u}</span>${extra}</div>`;

  /* ---------- drogas em bomba ---------- */
  const uDose = (u) => u.replace('mcg', 'µg');
  ESC.bomba = (c) => {
    const d0 = INF.DROGAS[0];
    const grupos = [];
    INF.DROGAS.forEach((d) => { if (!grupos.includes(d.grupo)) grupos.push(d.grupo); });
    const opts = `<select id="droga" name="droga">${grupos.map((g) => `<optgroup label="${g}">${INF.DROGAS.filter((d) => d.grupo === g).map((d) => `<option value="${d.id}">${d.nome}</option>`).join('')}</optgroup>`).join('')}</select>`;
    $('#ef', c).innerHTML = `<p class="lede">Confira a apresentação e a diluição com a farmácia: os campos são editáveis.</p>
      <label class="f"><span>Droga</span><span class="in">${opts}</span></label>
      <div class="grid" style="margin-top:8px">
        ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
        ${inp('amassa', 'Massa por ampola', d0.unidadeMassa, { val: d0.massaAmp })}
        ${inp('aml', 'Volume da ampola', 'mL', { val: d0.mlAmp })}
        ${inp('namp', 'Ampolas', 'n', { val: d0.ampolas })}
        ${inp('dil', 'Diluente', 'mL', { val: d0.diluenteMl })}
      </div>
      <div class="grid dupla" style="margin-top:8px">
        ${inp('dose', 'Dose', uDose(d0.unidade), { val: String(d0.usual).replace('.', ',') })}
        ${inp('mlh', 'ou velocidade', 'mL/h')}
      </div>`;
    montaFicha(c, 'e-bomba', (r, ev) => {
      const id = V(r, 'droga');
      const d = INF.DROGAS.find((x) => x.id === id) || d0;
      const alvo = ev && ev.target ? ev.target.id : '';
      if (alvo === 'droga') {
        [['amassa', d.massaAmp], ['aml', d.mlAmp], ['namp', d.ampolas], ['dil', d.diluenteMl], ['dose', d.usual]]
          .forEach(([k, v]) => setVal(r, k, String(v).replace('.', ',')));
        setVal(r, 'mlh', '');
      }
      const um = r.querySelector('#amassa').closest('.in').querySelector('.u');
      if (um) um.textContent = d.unidadeMassa;
      const ud = r.querySelector('#dose').closest('.in').querySelector('.u');
      if (ud) ud.textContent = uDose(d.unidade);

      const peso = N(r, 'peso'), massa = N(r, 'amassa'), mlAmp = N(r, 'aml'), namp = N(r, 'namp'), dil = N(r, 'dil');
      const precisaPeso = /kg/.test(d.unidade);
      if (!okn(massa) || !okn(mlAmp) || !okn(namp) || !okn(dil)) return falta('Preencha o preparo da solução.');
      if (precisaPeso && !okn(peso)) return falta('Para esta droga a dose é por quilo: preencha o peso.');
      const cc = C.concentracao({ massaAmp: massa, ampolas: namp, mlAmp, diluenteMl: dil });
      if (!(cc.porMl > 0)) return falta('Volume total inválido.');

      let dose = N(r, 'dose'), mlh = N(r, 'mlh');
      if (alvo === 'mlh' && okn(mlh)) { dose = C.mlhParaDose({ mlh, unidade: d.unidade, peso, concPorMl: cc.porMl }); setVal(r, 'dose', fmt(dose, 3)); }
      else if (okn(dose)) { mlh = C.doseParaMlh({ dose, unidade: d.unidade, peso, concPorMl: cc.porMl }); setVal(r, 'mlh', fmt(mlh, 2)); }
      else return falta('Digite a dose ou a velocidade.');

      const concTxt = d.unidadeMassa === 'UI'
        ? `${fmt(cc.porMl, 2)} UI/mL`
        : `${fmt(cc.porMl * 1000, 1)} µg/mL (${fmt(cc.porMl, 3)} mg/mL)`;
      const concCurta = d.unidadeMassa === 'UI' ? `${fmt(cc.porMl, 2)} UI/mL` : `${fmt(cc.porMl * 1000, 1)} µg/mL`;
      const horas = mlh > 0 ? cc.volTotal / mlh : NaN;
      const fora = okn(dose) && (dose < d.min || dose > d.max);
      const out = [];
      out.push(`<div class="big"><b>${fmt(mlh, 1)}</b><span class="u">mL/h · ${fmt(dose, 3)} ${uDose(d.unidade)}</span></div>`);
      out.push(kv([
        ['Solução', `${fmt(namp, 0)} × ${fmt(massa, 2)} ${d.unidadeMassa} + ${fmt(dil, 0)} mL de ${d.soro}`],
        ['Volume total', fmt(cc.volTotal, 0) + ' mL'],
        ['Concentração', concTxt],
        ['Faixa usual', `${fmt(d.min, 3)}–${fmt(d.max, 2)} ${uDose(d.unidade)}`],
        ['Bolsa dura', okn(horas) ? (horas >= 1 ? fmt(horas, 1) + ' h' : fmt(horas * 60, 0) + ' min') : '—']
      ]));
      if (fora) out.push(st('atencao', `Dose fora da faixa usual (${fmt(d.min, 3)}–${fmt(d.max, 2)} ${uDose(d.unidade)}). Confirme antes de prescrever.`));
      out.push(rx(`${d.nome}: ${fmt(namp, 0)} ampola(s) de ${fmt(massa, 2)} ${d.unidadeMassa} + ${d.soro} ${fmt(dil, 0)} mL (${concCurta})\nEV em bomba de infusão contínua a ${fmt(mlh, 1)} mL/h = ${fmt(dose, 3)} ${uDose(d.unidade)}${precisaPeso ? ' (peso ' + fmt(peso, 1) + ' kg)' : ''}\nTitular conforme a resposta; faixa usual ${fmt(d.min, 3)}–${fmt(d.max, 2)} ${uDose(d.unidade)}`));
      out.push(st('info', ul(d.notas)));
      return out.join('');
    });
  };

  ESC.renal = (c) => ficha(c, 'e-renal', `<div class="grid">${inp('cr', 'Creatinina', 'mg/dL', { pac: 'cr' })}${inp('idade', 'Idade', 'anos', { pac: 'idade' })}${inp('peso', 'Peso', 'kg', { pac: 'peso' })}${sexoSel()}${inp('altura', 'Altura (peso ideal)', 'cm', { pac: 'altura' })}</div>`, (r) => {
    const cr = N(r, 'cr'), idade = N(r, 'idade'), peso = N(r, 'peso'), sexo = V(r, 'sexo'), alt = N(r, 'altura');
    if (!okn(cr) || !okn(idade) || !sexo) return falta('Preencha creatinina, idade e sexo.');
    const e = C.ckdEpi2021(cr, idade, sexo);
    const out = [];
    const est = e >= 90 ? 'G1' : e >= 60 ? 'G2' : e >= 45 ? 'G3a' : e >= 30 ? 'G3b' : e >= 15 ? 'G4' : 'G5';
    out.push(kv([['CKD-EPI 2021', fmt(e, 0) + ' mL/min/1,73 m²'], ['Estágio KDIGO', est]]));
    if (okn(peso)) {
      const cg = C.cockcroftGault(idade, peso, cr, sexo);
      const pares = [['Cockcroft-Gault (peso real)', fmt(cg, 0) + ' mL/min']];
      if (okn(alt)) {
        const pi = C.pesoIdeal(alt, sexo), pa = C.pesoAjustado(peso, pi);
        pares.push(['C-G peso ideal', fmt(C.cockcroftGault(idade, Math.min(peso, pi), cr, sexo), 0) + ' mL/min']);
        if (peso > 1.2 * pi) pares.push(['C-G peso ajustado', fmt(C.cockcroftGault(idade, pa, cr, sexo), 0) + ' mL/min']);
      }
      out.push(kv(pares));
    }
    out.push(st('info', ul(['Fórmulas pressupõem creatinina estável: em IRA superestimam a função.', 'Bulas de ajuste de dose costumam usar Cockcroft-Gault. Em obesos (> 120% do peso ideal), use o peso ajustado.', 'Massa muscular baixa (idoso frágil, amputado, cirrótico) superestima a função.'])));
    return out.join('');
  });

  ESC.correcoes = (c) => ficha(c, 'e-corr', `<div class="grid">${inp('ca', 'Ca total', 'mg/dL')}${inp('alb', 'Albumina', 'g/dL')}${inp('na', 'Na⁺', 'mEq/L')}${inp('glic', 'Glicose', 'mg/dL')}${inp('ureia', 'Ureia', 'mg/dL')}${inp('peso', 'Peso', 'kg', { pac: 'peso' })}${inp('altura', 'Altura', 'cm', { pac: 'altura' })}${sexoSel()}</div>`, (r) => {
    const ca = N(r, 'ca'), alb = N(r, 'alb'), na = N(r, 'na'), glic = N(r, 'glic'), ureia = N(r, 'ureia'), peso = N(r, 'peso'), alt = N(r, 'altura'), sexo = V(r, 'sexo');
    const p = [];
    if (okn(ca) && okn(alb)) p.push(['Ca corrigido', fmt(C.calcioCorrigido(ca, alb), 1) + ' mg/dL']);
    if (okn(na) && okn(glic)) { const s = C.sodioCorrigidoGlicose(na, glic); p.push(['Na corrigido (1,6)', fmt(s.katz, 1)]); p.push(['Na corrigido (2,4)', fmt(s.hillier, 1)]); }
    if (okn(na) && okn(glic) && okn(ureia)) p.push(['Osm calculada', fmt(C.osmolaridade(na, glic, ureia), 0) + ' mOsm/L']);
    if (okn(na) && okn(glic)) p.push(['Osm efetiva', fmt(2 * na + glic / 18, 0) + ' mOsm/L']);
    if (okn(peso) && okn(alt)) p.push(['IMC', fmt(C.imc(peso, alt), 1) + ' kg/m²']);
    if (okn(alt) && sexo) { const pi = C.pesoIdeal(alt, sexo); p.push(['Peso ideal', fmt(pi, 1) + ' kg']); if (okn(peso)) p.push(['Peso ajustado', fmt(C.pesoAjustado(peso, pi), 1) + ' kg']); }
    if (!p.length) return falta('Preencha os pares: Ca + albumina; Na + glicose (+ ureia); peso + altura + sexo.');
    return kv(p) + st('info', ul(['Ca corrigido = Ca + 0,8 × (4 − albumina). Prefira Ca iônico em doentes graves.', 'Na corrigido: +1,6 (Katz) ou +2,4 (Hillier) a cada 100 mg/dL de glicose acima de 100.', 'Osm = 2Na + glicose/18 + ureia/6. Peso ideal: Devine; peso ajustado = ideal + 0,4 × (real − ideal).']));
  });

  ESC.news2 = (c) => ficha(c, 'e-news', `<div class="grid">${inp('fr', 'FR', 'irpm')}${inp('spo2', 'SpO₂', '%')}${inp('pas', 'PAS', 'mmHg')}${inp('fc', 'FC', 'bpm')}${inp('temp', 'Temperatura', '°C')}</div>
    <div class="chks">${chk('o2', 'Em O₂ suplementar')}${chk('conf', 'Confusão nova, ou responde só à voz/dor, ou não responde')}${chk('esc2', 'Alvo de SpO₂ 88–92% (retentor de CO₂): escala 2')}</div>`, (r) => {
    const p = { fr: N(r, 'fr'), spo2: N(r, 'spo2'), pas: N(r, 'pas'), fc: N(r, 'fc'), temp: N(r, 'temp'), o2: K(r, 'o2'), alerta: !K(r, 'conf'), escala2: K(r, 'esc2') };
    if (![p.fr, p.spo2, p.pas, p.fc, p.temp].every(okn)) return falta('Preencha os cinco sinais vitais.');
    const s = C.news2(p);
    return big(s.total, 'pontos') + sti(s.nivel, `Risco ${s.risco}.`) + kv(s.det.map(([k, v]) => [k, v]));
  }, 'Royal College of Physicians, 2017.');

  ESC.qsofa = (c) => ficha(c, 'e-qsofa', `<div class="grid">${inp('fr', 'FR', 'irpm')}${inp('pas', 'PAS', 'mmHg')}</div><div class="chks">${chk('mental', 'Alteração do estado mental (Glasgow < 15)')}</div>`, (r) => {
    const fr = N(r, 'fr'), pas = N(r, 'pas');
    if (!okn(fr) || !okn(pas)) return falta('Preencha FR e PAS.');
    const s = C.qsofa({ fr, pas, mental: K(r, 'mental') });
    return big(s.total, 'de 3') + sti(s.nivel, s.texto);
  }, 'Sepsis-3 (Singer et al., 2016). Um ponto para cada: FR ≥ 22, PAS ≤ 100, alteração mental.');

  ESC.curb65 = (c) => ficha(c, 'e-curb', `<div class="grid">${inp('ureia', 'Ureia', 'mg/dL')}${inp('fr', 'FR', 'irpm')}${inp('pas', 'PAS', 'mmHg')}${inp('pad', 'PAD', 'mmHg')}${inp('idade', 'Idade', 'anos', { pac: 'idade' })}</div><div class="chks">${chk('confusao', 'Confusão mental nova')}</div>`, (r) => {
    const p = { ureia: N(r, 'ureia'), fr: N(r, 'fr'), pas: N(r, 'pas'), pad: N(r, 'pad'), idade: N(r, 'idade'), confusao: K(r, 'confusao') };
    if (![p.ureia, p.fr, p.pas, p.pad, p.idade].every(okn)) return falta('Preencha todos os campos.');
    const s = C.curb65(p);
    return big(s.total, 'de 5') + sti(s.nivel, s.texto) + st('info', 'Ureia > 43 mg/dL (≈ BUN > 19 mg/dL ou 7 mmol/L).');
  }, 'Lim et al., Thorax 2003.');

  ESC.wellstep = (c) => ficha(c, 'e-wtep', `<div class="chks">${chk('tvp', 'Sinais clínicos de TVP (3)')}${chk('altMenos', 'TEP é o diagnóstico mais provável (3)')}${chk('fc100', 'FC > 100 (1,5)')}${chk('imob', 'Imobilização ≥ 3 dias ou cirurgia nas últimas 4 semanas (1,5)')}${chk('previo', 'TVP ou TEP prévio (1,5)')}${chk('hemoptise', 'Hemoptise (1)')}${chk('cancer', 'Câncer ativo (1)')}</div>`, (r) => {
    const s = C.wellsTEP({ tvp: K(r, 'tvp'), altMenos: K(r, 'altMenos'), fc100: K(r, 'fc100'), imob: K(r, 'imob'), previo: K(r, 'previo'), hemoptise: K(r, 'hemoptise'), cancer: K(r, 'cancer') });
    return big(fmt(s.total, 1), 'pontos') + sti(s.nivel, `${s.dois}. Probabilidade em 3 níveis: ${s.tres}.`) + st('info', 'Improvável com D-dímero normal (ajustado à idade se > 50 anos: idade × 10 µg/L) afasta TEP.');
  }, 'Wells et al., 2000.');

  ESC.wellstvp = (c) => ficha(c, 'e-wtvp', `<div class="chks">${chk('cancer', 'Câncer ativo')}${chk('paralisia', 'Paralisia, paresia ou imobilização gessada recente de MMII')}${chk('acamado', 'Acamado ≥ 3 dias ou cirurgia maior nas últimas 12 semanas')}${chk('dorTrajeto', 'Dor localizada no trajeto do sistema venoso profundo')}${chk('edemaMembro', 'Edema de todo o membro')}${chk('panturrilha3', 'Panturrilha > 3 cm maior que a contralateral')}${chk('cacifo', 'Edema com cacifo só no membro sintomático')}${chk('colaterais', 'Veias superficiais colaterais (não varicosas)')}${chk('previa', 'TVP prévia documentada')}${chk('altTao', 'Diagnóstico alternativo tão ou mais provável (−2)')}</div>`, (r) => {
    const keys = ['cancer', 'paralisia', 'acamado', 'dorTrajeto', 'edemaMembro', 'panturrilha3', 'cacifo', 'colaterais', 'previa', 'altTao'];
    const p = {}; keys.forEach((k) => { p[k] = K(r, k); });
    const s = C.wellsTVP(p);
    return big(s.total, 'pontos') + sti(s.nivel, s.texto + '.');
  }, 'Wells et al., NEJM 2003.');

  const PADUA_ITENS = [['cancer', 'Câncer ativo (3)'], ['tevPrevio', 'TEV prévio, exceto trombose superficial (3)'], ['mobilidade', 'Mobilidade reduzida ≥ 3 dias (3)'], ['trombofilia', 'Trombofilia conhecida (3)'], ['trauma', 'Trauma ou cirurgia no último mês (2)'], ['idade70', 'Idade ≥ 70 anos (1)'], ['icIr', 'Insuficiência cardíaca ou respiratória (1)'], ['iamAvc', 'IAM ou AVC isquêmico agudo (1)'], ['infeccao', 'Infecção aguda ou doença reumatológica (1)'], ['obesidade', 'Obesidade, IMC ≥ 30 (1)'], ['hormonio', 'Terapia hormonal em curso (1)']];
  ESC.padua = (c) => ficha(c, 'e-padua', `<div class="chks">${PADUA_ITENS.map(([k, t]) => chk(k, t)).join('')}</div>`, (r) => {
    const p = {}; PADUA_ITENS.forEach(([k]) => { p[k] = K(r, k); });
    const s = C.padua(p);
    return big(s.total, 'pontos') + sti(s.nivel, s.alto ? 'Alto risco (≥ 4): profilaxia indicada se não houver contraindicação.' : 'Baixo risco (< 4): profilaxia farmacológica não indicada; estimule deambulação.') +
      `<p class="small" style="margin-top:8px"><a href="#/condutas/profilaxia-tev">Doses e contraindicações › Condutas</a></p>`;
  }, 'Barbar S et al. J Thromb Haemost 2010.');

  ESC.chads = (c) => ficha(c, 'e-chads', `<div class="grid">${inp('idade', 'Idade', 'anos', { pac: 'idade' })}${sexoSel()}</div><div class="chks">${chk('ic', 'Insuficiência cardíaca ou FE reduzida')}${chk('has', 'Hipertensão')}${chk('dm', 'Diabetes')}${chk('avc', 'AVC, AIT ou tromboembolismo prévio (2)')}${chk('vasc', 'Doença vascular (IAM, DAP, placa aórtica)')}</div>`, (r) => {
    const idade = N(r, 'idade');
    if (!okn(idade)) return falta('Digite a idade.');
    const s = C.cha2ds2va({ idade, sexo: V(r, 'sexo'), ic: K(r, 'ic'), has: K(r, 'has'), dm: K(r, 'dm'), avc: K(r, 'avc'), vasc: K(r, 'vasc') });
    return big(s.va, 'CHA₂DS₂-VA', `<span class="u">· CHA₂DS₂-VASc ${s.vasc}</span>`) + sti(s.nivel, s.texto + '.');
  }, 'Diretriz ESC 2024 de FA: CHA₂DS₂-VA (sem o critério sexo).');

  ESC.hasbled = (c) => ficha(c, 'e-hasbled', `<div class="chks">${chk('has', 'Hipertensão não controlada (PAS > 160)')}${chk('renal', 'Função renal alterada (diálise, transplante, Cr ≥ 2,3)')}${chk('hepatica', 'Função hepática alterada (cirrose ou bilirrubina > 2× e TGO/TGP > 3×)')}${chk('avc', 'AVC prévio')}${chk('sangramento', 'Sangramento prévio ou predisposição')}${chk('inrLabil', 'INR lábil (tempo na faixa < 60%)')}${chk('idoso', 'Idade > 65 anos')}${chk('drogas', 'Antiplaquetário ou AINE')}${chk('alcool', 'Álcool ≥ 8 doses por semana')}</div>`, (r) => {
    const keys = ['has', 'renal', 'hepatica', 'avc', 'sangramento', 'inrLabil', 'idoso', 'drogas', 'alcool'];
    const p = {}; keys.forEach((k) => { p[k] = K(r, k); });
    const s = C.hasbled(p);
    return big(s.total, 'de 9') + sti(s.nivel, s.texto);
  }, 'Pisters et al., Chest 2010.');

  ESC.child = (c) => ficha(c, 'e-child', `<div class="grid">${inp('bili', 'Bilirrubina total', 'mg/dL')}${inp('alb', 'Albumina', 'g/dL')}${inp('inr', 'INR', '')}${sel('ascite', 'Ascite', [['1', 'Ausente'], ['2', 'Leve'], ['3', 'Moderada a grave']], { val: '1' })}${sel('encef', 'Encefalopatia', [['1', 'Ausente'], ['2', 'Grau I–II'], ['3', 'Grau III–IV']], { val: '1' })}</div>`, (r) => {
    const p = { bili: N(r, 'bili'), alb: N(r, 'alb'), inr: N(r, 'inr'), ascite: Number(V(r, 'ascite')), encef: Number(V(r, 'encef')) };
    if (![p.bili, p.alb, p.inr].every(okn)) return falta('Preencha bilirrubina, albumina e INR.');
    const s = C.childPugh(p);
    return big('Child ' + s.classe, s.total + ' pontos') + sti(s.nivel, { A: 'A (5–6): doença compensada.', B: 'B (7–9): comprometimento significativo.', C: 'C (10–15): descompensada.' }[s.classe]);
  }, 'Pugh et al., 1973.');

  ESC.meld = (c) => ficha(c, 'e-meld', `<div class="grid">${inp('cr', 'Creatinina', 'mg/dL', { pac: 'cr' })}${inp('bili', 'Bilirrubina total', 'mg/dL')}${inp('inr', 'INR', '')}${inp('na', 'Na⁺', 'mEq/L')}</div><div class="chks">${chk('dialise', 'Diálise ≥ 2× na última semana')}</div>`, (r) => {
    const p = { cr: N(r, 'cr'), bili: N(r, 'bili'), inr: N(r, 'inr'), na: N(r, 'na'), dialise: K(r, 'dialise') };
    if (![p.cr, p.bili, p.inr, p.na].every(okn)) return falta('Preencha creatinina, bilirrubina, INR e Na⁺.');
    const s = C.meldNa(p);
    return big(s.meldNa, 'MELD-Na', `<span class="u">· MELD ${s.meld}</span>`) + st(s.meldNa >= 30 ? 'perigo' : s.meldNa >= 20 ? 'atencao' : 'info', 'Valores mínimos de 1 para Cr, bilirrubina e INR; Cr máxima 4; Na limitado a 125–137.');
  }, 'Kim et al., NEJM 2008 (fórmula OPTN).');

  ESC.glasgow = (c) => ficha(c, 'e-gcs', `<div class="grid">
    ${sel('o', 'Abertura ocular', [['4', '4 Espontânea'], ['3', '3 Ao som'], ['2', '2 À pressão'], ['1', '1 Nenhuma']], { val: '4' })}
    ${sel('v', 'Resposta verbal', [['5', '5 Orientada'], ['4', '4 Confusa'], ['3', '3 Palavras'], ['2', '2 Sons'], ['1', '1 Nenhuma']], { val: '5' })}
    ${sel('m', 'Resposta motora', [['6', '6 Obedece'], ['5', '5 Localiza'], ['4', '4 Flexão normal'], ['3', '3 Flexão anormal'], ['2', '2 Extensão'], ['1', '1 Nenhuma']], { val: '6' })}</div>`, (r) => {
    const s = C.glasgow(Number(V(r, 'o')), Number(V(r, 'v')), Number(V(r, 'm')));
    return big(s.total, 'de 15', `<span class="u">· O${V(r, 'o')} V${V(r, 'v')} M${V(r, 'm')}</span>`) + sti(s.nivel, s.texto);
  });

  ESC.cortico = (c) => {
    const ops = Object.entries(C.CORTICOIDES).map(([k, v]) => [k, v.nome]);
    ficha(c, 'e-cort', `<div class="grid">${inp('dose', 'Dose', 'mg')}${sel('de', 'De', ops, { val: 'prednisona' })}${sel('para', 'Para', ops, { val: 'dexametasona' })}</div>`, (r) => {
      const d = N(r, 'dose');
      if (!okn(d)) return falta('Digite a dose.');
      const v = C.converteCorticoide(d, V(r, 'de'), V(r, 'para'));
      return big(fmt(v, 2), 'mg de ' + C.CORTICOIDES[V(r, 'para')].nome.toLowerCase()) +
        `<div class="tw"><table><thead><tr><th>Corticoide</th><th>Dose equivalente</th><th>Mineralocorticoide</th></tr></thead><tbody>
        <tr><td>Hidrocortisona</td><td>20 mg</td><td>Sim</td></tr><tr><td>Prednisona / prednisolona</td><td>5 mg</td><td>Pouco</td></tr><tr><td>Metilprednisolona</td><td>4 mg</td><td>Mínimo</td></tr><tr><td>Dexametasona</td><td>0,75 mg</td><td>Nenhum</td></tr></tbody></table></div>`;
    }, 'Equivalência anti-inflamatória (glicocorticoide). Não considera duração de ação.');
  };

  ESC.opioide = (c) => {
    const ops = Object.entries(C.OPIOIDES).map(([k, v]) => [k, v.nome]);
    ficha(c, 'e-opi', `<div class="grid">${inp('dose', 'Dose total em 24 h', '')}${sel('de', 'De', ops, { val: 'morfinaEV' })}${sel('para', 'Para', ops, { val: 'morfinaVO' })}${inp('red', 'Reduzir por tolerância cruzada', '%', { val: '30' })}</div>`, (r) => {
      const d = N(r, 'dose'), red = N(r, 'red');
      if (!okn(d)) return falta('Digite a dose total diária.');
      const v = C.converteOpioide(d, V(r, 'de'), V(r, 'para'), okn(red) ? red / 100 : 0.3);
      const un = V(r, 'para') === 'fentanilTD' ? 'µg/h' : 'mg/dia';
      return big(fmt(v.ajustado, 1), un, `<span class="u">· sem redução ${fmt(v.bruto, 1)} · ${fmt(v.mme, 0)} mg de morfina VO/dia</span>`) +
        st('atencao', ul(['Reduza 25–50% ao trocar de opioide (tolerância cruzada incompleta) e titule pela dor.', 'Metadona: não use esta tabela (conversão não linear e QT longo).', 'Fentanil transdérmico demora 12–24 h para efeito: mantenha cobertura até lá.', 'Idoso, DRC ou hepatopatia: comece mais baixo.']), 'Cuidado');
    }, 'Fatores de conversão do guia CDC 2022 (equivalente de morfina oral).');
  };

  /* ================================================================
     AJUSTES
     ================================================================ */
  const CFG_CAMPOS = [
    ['Apresentações', [
      ['kcl191.mEqPorMl', 'KCl 19,1%', 'mEq/mL'], ['kcl10.mEqPorMl', 'KCl 10%', 'mEq/mL'],
      ['kclXarope.mEqPorMl', 'KCl xarope', 'mEq/mL'], ['kclXarope.doseMl', 'Xarope por tomada', 'mL'], ['kclCp.mEqPorCp', 'KCl comprimido', 'mEq/cp'],
      ['mgso4_50.gPorMl', 'MgSO₄ 50%', 'g/mL'], ['mgso4_10.gPorMl', 'MgSO₄ 10%', 'g/mL'],
      ['gluconatoCa.mgCaElemPorMl', 'Gluconato de Ca 10%', 'mg Ca/mL'],
      ['glicofosfato.mmolPPorMl', 'Glicerofosfato: fosfato', 'mmol/mL'], ['glicofosfato.mEqNaPorMl', 'Glicerofosfato: sódio', 'mEq/mL']
    ]],
    ['Limites de segurança', [
      ['limites.kPerifConcOk', 'K⁺ periférico: concentração usual até', 'mEq/L'], ['limites.kPerifConcMax', 'K⁺ periférico: concentração máxima', 'mEq/L'],
      ['limites.kPerifVelMax', 'K⁺ periférico: velocidade máxima', 'mEq/h'], ['limites.kCentralVelOk', 'K⁺ central: sem monitor até', 'mEq/h'],
      ['limites.kCentralVelMax', 'K⁺ central: velocidade máxima', 'mEq/h'], ['limites.kCentralConcMax', 'K⁺ central: concentração máxima', 'mEq/L'],
      ['limites.naLimite24h', 'Na⁺: limite de correção em 24 h', 'mEq/L'], ['limites.naLimite24hAltoRisco', 'Na⁺: limite em alto risco', 'mEq/L'],
      ['limites.agNormal', 'Ânion gap normal do laboratório', 'mEq/L']
    ]]
  ];
  const getP = (o, p) => p.split('.').reduce((a, k) => a && a[k], o);
  const setP = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); ks.reduce((a, k) => (a[k] = a[k] || {}), o)[last] = v; };
  /* ================================================================
     CONDUTAS
     ================================================================ */
  const semAcento = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const VER = {
    'dor-toracica': [['#/ecg/graves', 'ECG: achados graves'], ['#/escores/wellstep', 'Wells TEP']],
    'dispneia-eap': [['#/gaso', 'Gasometria'], ['#/rx/padroes', 'Raio X: padrões']],
    'choque-sepse': [['#/escores/qsofa', 'qSOFA'], ['#/escores/news2', 'NEWS2'], ['#/atb', 'Antibiótico por foco']],
    'rebaixamento': [['#/escores/glasgow', 'Glasgow'], ['#/gaso', 'Gasometria'], ['#/reposicao/na', 'Sódio']],
    'convulsao': [['#/reposicao/na', 'Sódio'], ['#/reposicao/mg', 'Magnésio'], ['#/reposicao/ca', 'Cálcio']],
    'hipoglicemia': [['#/condutas/insulina', 'Insulina na enfermaria']],
    'hiperglicemia-cad': [['#/gaso', 'Gasometria'], ['#/escores/correcoes', 'Na corrigido e osmolalidade'], ['#/reposicao/k', 'Reposição de K⁺']],
    'fa-alta-resposta': [['#/escores/chads', 'CHA₂DS₂-VA'], ['#/escores/hasbled', 'HAS-BLED'], ['#/reposicao/mg', 'Magnésio']],
    'hda': [['#/condutas/anticoagulacao', 'Reversão de anticoagulação'], ['#/condutas/transfusao', 'Transfusão'], ['#/escores/child', 'Child-Pugh']],
    'febre': [['#/escores/news2', 'NEWS2'], ['#/condutas/choque-sepse', 'Sepse'], ['#/atb', 'Antibiótico por foco']],
    'dor': [['#/escores/opioide', 'Conversão de opioides'], ['#/escores/renal', 'Função renal']],
    'delirium': [['#/escores/glasgow', 'Glasgow']],
    'antibioticos': [['#/escores/renal', 'Função renal'], ['#/escores/curb65', 'CURB-65']],
    'insulina': [['#/condutas/hipoglicemia', 'Hipoglicemia'], ['#/condutas/hiperglicemia-cad', 'CAD e EHH']],
    'anticoagulacao': [['#/escores/renal', 'Função renal'], ['#/escores/hasbled', 'HAS-BLED']],
    'profilaxia-tev': [['#/escores/padua', 'Pádua'], ['#/escores/renal', 'Função renal']],
    'transfusao': [['#/condutas/anticoagulacao', 'Reversão de anticoagulação']]
  };
  const iaCard = (tema) => IA_URL ? (tema
    ? `<a class="tile ia" href="${IA_URL}" target="_blank" rel="noopener" data-ia="${esc(tema)}"><b>Perguntar à IA sobre isto ↗</b><small>Copia o tema e os dados do paciente; é só colar na caixa e completar a dúvida.</small></a>`
    : `<a class="tile ia" href="${IA_URL}" target="_blank" rel="noopener"><b>Perguntar à IA ↗</b><small>Caso, foto de ECG, raio X ou gasometria. Abre no claude.ai.</small></a>`) : '';
  const condTile = (c) => `<a class="tile" href="${c.id === 'antibioticos' ? '#/atb' : '#/condutas/' + c.id}"><b>${c.titulo}</b><small>${c.resumo}</small></a>`;
  let BUSCA = '';
  SECOES.busca = (app) => SECOES.condutas(app, [], true);
  SECOES.condutas = (app, sub, foca) => {
    if (sub[0] === 'antibioticos') return SECOES.atb(app, []);
    const c = sub[0] && CD.CONDUTAS.find((x) => x.id === sub[0]);
    if (c) return condutaDetalhe(app, c);
    app.innerHTML = `<label class="f busca"><span class="sr">Buscar em tudo</span><span class="in"><input id="busca" type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar em tudo: sepse, vancomicina, K, Pádua…"></span></label>
      <div id="clista"></div>`;
    const input = $('#busca', app), lista = $('#clista', app);
    input.value = BUSCA;
    if (foca) setTimeout(() => input.focus(), 50);
    const desenha = () => {
      BUSCA = input.value;
      const q = semAcento(BUSCA.trim());
      if (q) {
        const achou = buscaTudo(q);
        lista.innerHTML = achou.length
          ? `<p class="small mut" style="margin:0 2px 8px">${achou.length === 30 ? 'Os 30 mais próximos' : achou.length + (achou.length === 1 ? ' resultado' : ' resultados')}</p><div class="tiles">${achou.map((x) => `<a class="tile" href="${x.h}"${x.dose ? ` data-dose="${esc(x.dose)}"` : ''}><small class="tipo">${x.tipo}</small><b>${x.t}</b><small>${x.d}</small></a>`).join('')}</div>`
          : `<p class="mut">Nada encontrado para “${esc(BUSCA)}”.</p>${IA_URL ? `<div class="tiles">${iaCard()}</div>` : ''}`;
        return;
      }
      lista.innerHTML = `<h2 class="grupo">Chamado da enfermagem</h2><div class="tiles chamados">${CH.CHAMADOS.map((x) => `<a class="tile destaque" href="#/chamado/${x.id}"><b>${x.titulo}</b><small>${x.resumo}</small></a>`).join('')}</div>` +
        atalhosHtml() +
        Object.keys(CD.GRUPOS).map((g) => `<h2 class="grupo">${CD.GRUPOS[g]}</h2><div class="tiles">${CD.CONDUTAS.filter((x) => x.grupo === g).map(condTile).join('')}</div>`).join('') +
        (IA_URL ? `<h2 class="grupo">Dúvida fora da lista</h2><div class="tiles">${iaCard()}</div>` : '') +
        `<p class="small mut" style="margin-top:14px">Conteúdo próprio, escrito a partir de diretrizes publicadas (referência em cada tema). Adulto, sem gestação. Confira com o protocolo do serviço.</p>`;
    };
    input.addEventListener('input', desenha);
    desenha();
  };
  function condutaDetalhe(app, c) { temaDetalhe(app, c, '#/condutas', 'Condutas', CD.GRUPOS[c.grupo]); }
  function temaDetalhe(app, c, voltarHref, voltarNome, etiqueta) {
    const ver = VER[c.id] || [];
    app.innerHTML = `<a class="back" href="${voltarHref}">‹ ${voltarNome}</a>
      <section class="card conduta">
        <p class="small mut grupo-tag">${etiqueta}</p>
        <h2>${c.titulo}</h2>
        <p class="lede">${c.resumo}</p>
        ${c.secoes.map(([t, itens]) => `<h3>${t}</h3><ul class="list">${itens.map((i) => `<li>${i}</li>`).join('')}</ul>`).join('')}
      </section>
      ${c.alarme && c.alarme.length ? st('perigo', ul(c.alarme), 'Sinais de alarme') : ''}
      ${c.rx ? rx(c.rx, 'Prescrição exemplo · ajuste ao paciente') : ''}
      ${ver.length ? `<section class="card"><h3>Ver também</h3><p class="ver">${ver.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</p></section>` : ''}
      ${IA_URL ? `<div class="tiles" style="margin-bottom:12px">${iaCard(c.titulo)}</div>` : ''}
      <p class="small mut ref"><b>Base:</b> ${esc(c.ref)}</p>`;
  }

  /* ================================================================
     DOENÇAS E ROTINA
     ================================================================ */
  VER.drc = [['#/escores/renal', 'Função renal'], ['#/reposicao/hiperk', 'Hipercalemia'], ['#/gaso', 'Gasometria']];
  VER.ic = [['#/condutas/dispneia-eap', 'Dispneia e EAP'], ['#/reposicao/k', 'Reposição de K⁺'], ['#/condutas/fa-alta-resposta', 'FA com alta resposta']];
  VER.dpoc = [['#/gaso', 'Gasometria'], ['#/condutas/dispneia-eap', 'Dispneia e EAP'], ['#/rx/padroes', 'Raio X: padrões']];
  VER.dm = [['#/condutas/insulina', 'Insulina na enfermaria'], ['#/condutas/hipoglicemia', 'Hipoglicemia'], ['#/condutas/hiperglicemia-cad', 'CAD e EHH']];
  VER.has = [['#/condutas/pa-elevada', 'PA elevada sem emergência'], ['#/escores/renal', 'Função renal']];
  VER.cirrose = [['#/escores/child', 'Child-Pugh'], ['#/escores/meld', 'MELD-Na'], ['#/condutas/hda', 'Sangramento digestivo'], ['#/reposicao/na', 'Sódio']];
  VER.avc = [['#/condutas/rebaixamento', 'Rebaixamento'], ['#/escores/glasgow', 'Glasgow'], ['#/condutas/profilaxia-tev', 'Profilaxia de TEV']];
  VER.idoso = [['#/condutas/delirium', 'Agitação e delirium'], ['#/condutas/dor', 'Dor e analgesia'], ['#/doencas/paliativos', 'Cuidados paliativos']];
  VER.abstinencia = [['#/condutas/convulsao', 'Crise convulsiva'], ['#/reposicao/mg', 'Magnésio'], ['#/reposicao/p', 'Fósforo']];
  VER.anemia = [['#/condutas/transfusao', 'Transfusão'], ['#/condutas/hda', 'Sangramento digestivo']];
  VER.tireoide = [['#/condutas/fa-alta-resposta', 'FA com alta resposta'], ['#/ecg/calc', 'ECG: FC e QTc']];
  VER.hiv = [['#/atb', 'Antibiótico por foco'], ['#/gaso', 'Gasometria'], ['#/escores/curb65', 'CURB-65']];
  VER.paliativos = [['#/escores/opioide', 'Conversão de opioides'], ['#/condutas/dor', 'Dor e analgesia'], ['#/condutas/delirium', 'Agitação e delirium']];
  SECOES.doencas = (app, sub) => {
    const r = sub[0] && RT.ROTINAS.find((x) => x.id === sub[0]);
    if (r) return rotinaTela(app, r);
    const d = sub[0] && DO.DOENCAS.find((x) => x.id === sub[0]);
    if (d) return temaDetalhe(app, d, '#/doencas', 'Enfermaria', 'Doença crônica na enfermaria');
    app.innerHTML = `<h2 class="grupo">Rotinas do dia</h2>
      <div class="tiles"><a class="tile destaque" href="#/passagem"><b>Passagem de plantão</b><small>Prévia · leitos, pendências e texto pronto para copiar</small></a>${RT.ROTINAS.map((x) => `<a class="tile destaque" href="#/doencas/${x.id}"><b>${x.titulo} ✓</b><small>${x.resumo}</small></a>`).join('')}</div>
      <h2 class="grupo">Doenças prevalentes</h2>
      <div class="tiles">${DO.DOENCAS.map((x) => `<a class="tile" href="#/doencas/${x.id}"><b>${x.titulo}</b><small>${x.resumo}</small></a>`).join('')}</div>
      <p class="small mut" style="margin-top:14px">Conteúdo próprio, escrito a partir de diretrizes publicadas (referência em cada tema). Adulto, sem gestação. Confira com o protocolo do serviço.</p>`;
  };
  function rotinaTela(app, r) {
    app.innerHTML = `<a class="back" href="#/doencas">‹ Enfermaria</a>
      <section class="card"><h2>${r.titulo}</h2><p class="lede">${r.resumo}${r.nota ? ' ' + r.nota : ''}</p></section>` +
      r.grupos.map((g, i) => `<section class="card" data-rot="${i}"><h3>${g[0]}</h3>${checklist(g[1].map((t) => [t, '']), r.id + i)}</section>`).join('') +
      (r.rx ? rx(r.rx, 'Modelo para copiar e adaptar') : '');
    $$('[data-rot]', app).forEach((el, i) => bindChecklist(el, r.id + i));
  }

  /* ================================================================
     BUSCA EM TUDO
     ================================================================ */
  const semTag = (t) => String(t).replace(/<[^>]+>/g, ' ');
  const REPO_NOME = { k: 'Potássio (K⁺)', mg: 'Magnésio', na: 'Sódio', ca: 'Cálcio', p: 'Fósforo', hiperk: 'Hipercalemia' };
  let INDICE = null;
  function indiceBusca() {
    if (INDICE) return INDICE;
    const it = [];
    const add = (tipo, t, d, h, alvo, dose) => it.push({ tipo, t, d, h, dose, a: semAcento(t), b: semAcento(semTag([d, alvo || ''].join(' '))) });
    const secoes = (x) => (x.secoes || []).map(([t, i]) => t + ' ' + i.join(' ')).join(' ');
    CH.CHAMADOS.forEach((x) => add('Chamado', x.titulo, x.resumo, '#/chamado/' + x.id, x.telefone.concat(x.chegar).join(' ')));
    CD.CONDUTAS.filter((x) => x.id !== 'antibioticos').forEach((x) => add('Conduta', x.titulo, x.resumo, '#/condutas/' + x.id, x.busca + ' ' + secoes(x)));
    ATB.FOCOS.forEach((x) => add('Antibiótico', x.titulo, x.resumo, '#/atb/' + x.id, 'antibiotico atb ' + x.busca + ' ' + x.cenarios.map((c) => [c.nome, c.primeira, c.alergia, c.vo].join(' ')).join(' ')));
    DO.DOENCAS.forEach((x) => add('Doença', x.titulo, x.resumo, '#/doencas/' + x.id, (x.busca || '') + ' ' + secoes(x)));
    RT.ROTINAS.forEach((x) => add('Rotina', x.titulo, x.resumo, '#/doencas/' + x.id, x.grupos.map((g) => g[1].join(' ')).join(' ')));
    ESC_LISTA.forEach(([k, t, d, g, href]) => add('Cálculo', t, d, href || '#/escores/' + k, g + ' escore calculadora'));
    REPO.forEach(([k]) => add('Reposição', REPO_NOME[k] || k, 'Reposição e correção', '#/reposicao/' + k, 'reposicao eletrolito'));
    SORO_SUB.forEach(([k, t]) => add('Soro', t, 'Soro e protocolos', '#/soro/' + k, 'soro hidratacao protocolo preparo'));
    EXAMES.forEach(([k, t]) => add('Exame', t, 'Interpretação passo a passo', '#/' + k, 'exame interpretacao'));
    DS.MEDS.forEach((m) => add('Dose', m.nome, m.classe, '#/doses', [m.busca || '', m.dose, (m.renal || []).length ? 'renal ajuste ' + m.renal.map((r) => r.join(' ')).join(' ') : '', m.ev ? 'ev diluicao ' + Object.values(m.ev).join(' ') : ''].join(' '), m.nome));
    add('Enfermaria', 'Passagem de plantão', 'Leitos, pendências e texto para copiar', '#/passagem', 'passagem plantao pendencias leito');
    add('Paciente', 'Dados do paciente', 'Peso, idade, sexo, altura, creatinina', '#/paciente', 'peso idade creatinina');
    return (INDICE = it);
  }
  function buscaTudo(q) {
    const termos = q.split(/\s+/).filter(Boolean);
    return indiceBusca().map((x) => {
      let n = 0;
      for (const t of termos) {
        if (t.length < 3) { if (x.a.split(/[^a-z0-9]+/).some((w) => w === t || (t.length === 2 && w.startsWith(t)))) { n += 4; continue; } return null; }
        if (x.a.includes(t)) n += x.a.split(/\s+/).some((w) => w.startsWith(t)) ? 4 : 3;
        else if (x.b.includes(t)) n += 1;
        else return null;
      }
      if (x.a.startsWith(termos[0])) n += 3;
      return { x, n };
    }).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 30).map((r) => r.x);
  }

  /* ================================================================
     ANTIBIÓTICO POR FOCO
     ================================================================ */
  SECOES.atb = (app, sub) => {
    const f = sub[0] && ATB.FOCOS.find((x) => x.id === sub[0]);
    if (f) return atbFoco(app, f);
    app.innerHTML = `<a class="back" href="#/condutas">‹ Condutas</a>
      <section class="card"><h2>Antibiótico por foco</h2><p class="lede">Esquema empírico usual, alternativa para alergia a betalactâmico, duração e quando passar para VO. Adulto, função renal normal: ajuste em Doses e diluições. Confirme com a padronização e a CCIH do hospital.</p></section>
      <div class="tiles">${ATB.FOCOS.map((x) => `<a class="tile" href="#/atb/${x.id}"><b>${x.titulo}</b><small>${x.resumo}</small></a>`).join('')}</div>
      <details class="acc" style="margin-top:12px"><summary>Quando passar de EV para VO</summary><div>${ul(ATB.TROCA_VO)}</div></details>
      <details class="acc"><summary>Sempre, em qualquer foco</summary><div>${ul(['Culturas antes da 1ª dose, sem atrasá-la.', 'Reavalie em 48–72 h: descalone pela cultura, troque para VO e marque o dia de parar na prescrição.', 'Ajuste à função renal e confira interações (varfarina, QT longo, anticonvulsivantes).', 'Alergia a penicilina relatada: pergunte qual reação. Exantema antigo e tardio raramente contraindica cefalosporina.'])}</div></details>`;
  };
  function atbFoco(app, f) {
    const chave = 'pcm.atb.' + f.id;
    const linha = (t, v) => v ? `<div class="atbl"><dt>${t}</dt><dd>${v}</dd></div>` : '';
    app.innerHTML = `<a class="back" href="#/atb">‹ Antibiótico por foco</a>
      <section class="card"><p class="small mut grupo-tag">Antibiótico por foco</p><h2>${f.titulo}</h2><p class="lede" style="margin:0">${f.resumo}</p></section>
      ${f.cenarios.map((c) => `<section class="card"><h3>${c.nome}</h3><dl class="atb">
        ${linha('1ª escolha', c.primeira)}${linha('Alergia a betalactâmico', c.alergia)}${linha('Duração', c.duracao)}${linha('Passar para VO', c.vo)}
      </dl>${c.obs ? ul(c.obs).replace('<ul>', '<ul class="list small">') : ''}</section>`).join('')}
      ${f.sempre ? st('atencao', ul(f.sempre), 'Não esqueça') : ''}
      <section class="card"><h3>Padrão do meu hospital</h3><p class="small mut">Escreva o que a CCIH do seu serviço recomenda para este foco. Fica só neste aparelho.</p>
        <label class="f"><span class="sr">Padrão do hospital</span><textarea class="ta" id="atbnota" placeholder="ex.: PAC: ceftriaxona + claritromicina; ESBL alto na UTI 3"></textarea></label></section>
      <section class="card"><h3>Ver também</h3><p class="ver"><a href="#/doses">Doses e ajuste renal</a><a href="#/escores/renal">Função renal</a><a href="#/soro/atb">Infusão estendida</a><a href="#/condutas/choque-sepse">Sepse</a></p></section>
      ${IA_URL ? `<div class="tiles" style="margin-bottom:12px">${iaCard('antibiótico para ' + f.titulo)}</div>` : ''}
      <p class="small mut ref"><b>Base:</b> ${esc(f.ref)}</p>`;
    const ta = $('#atbnota', app);
    ta.value = load(chave, '');
    ta.addEventListener('input', () => save(chave, ta.value));
  }

  /* ================================================================
     CHAMADO DA ENFERMAGEM
     ================================================================ */
  SECOES.chamado = (app, sub) => {
    const c = CH.CHAMADOS.find((x) => x.id === sub[0]);
    if (!c) { location.hash = '#/condutas'; return; }
    app.innerHTML = `<a class="back" href="#/condutas">‹ Condutas</a>
      <section class="card"><p class="small mut grupo-tag">Chamado da enfermagem</p><h2>${c.titulo}</h2><p class="lede" style="margin:0">${c.resumo}</p></section>
      <section class="card fone"><h3>Pelo telefone, antes de ir</h3><ol class="passos">${c.telefone.map((t) => `<li>${t}</li>`).join('')}</ol></section>
      <section class="card"><h3>Ao chegar, veja</h3><ol class="passos">${c.chegar.map((t) => `<li>${t}</li>`).join('')}</ol></section>
      <section class="card"><h3>Conduta completa</h3><p class="ver">${c.ver.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</p></section>
      ${IA_URL ? `<div class="tiles" style="margin-bottom:12px">${iaCard('chamado da enfermagem: ' + c.titulo.toLowerCase())}</div>` : ''}`;
  };

  /* ================================================================
     PASSAGEM DE PLANTÃO (prévia)
     ================================================================ */
  const ESTADOS = [['grave', 'Instável'], ['atencao', 'Vigiar'], ['estavel', 'Estável']];
  SECOES.passagem = (app) => {
    let L = load('pcm.passagem', []);
    const guarda = () => save('pcm.passagem', L);
    const leitoHtml = (x, i) => `<section class="card leito ${x.estado || 'estavel'}" data-i="${i}">
        <div class="lhead"><label class="f"><span>Leito</span><span class="in"><input data-k="leito" value="${esc(x.leito || '')}" placeholder="ex.: 12B" autocomplete="off" inputmode="text"></span></label>
          <button class="btn ghost sm" type="button" data-tira>Tirar</button></div>
        <div class="radios" role="radiogroup" aria-label="Estado">${ESTADOS.map(([v, t]) => `<label><input type="radio" name="est${i}" data-k="estado" value="${v}" ${ (x.estado || 'estavel') === v ? 'checked' : ''}>${t}</label>`).join('')}</div>
        <label class="f"><span>Quadro em uma linha</span><textarea class="ta" data-k="quadro" rows="2" placeholder="ex.: 78 a, PAC D3 de ceftriaxona, melhorando; DM2, IC">${esc(x.quadro || '')}</textarea></label>
        <label class="f"><span>Pendências (uma por linha)</span><textarea class="ta" data-k="pend" rows="3" placeholder="ex.: ver K das 22 h&#10;hemocultura pendente">${esc(x.pend || '')}</textarea></label>
        <label class="f"><span>Se… então…</span><textarea class="ta" data-k="se" rows="2" placeholder="ex.: se febre, colher hemocultura e trocar para cefepima">${esc(x.se || '')}</textarea></label>
      </section>`;
    const desenha = () => {
      app.innerHTML = `<section class="card"><p class="small mut grupo-tag">Prévia</p><h2>Passagem de plantão</h2>
          <p class="lede">Um cartão por leito. No fim, gere o texto e cole onde a equipe passa o plantão.</p>
          ${st('atencao', 'Só leito e quadro clínico: <b>sem nome, prontuário ou data de nascimento</b>. Fica só neste aparelho. Apague ao sair do plantão.', 'Sem identificação')}</section>
        <div id="leitos">${L.map(leitoHtml).join('')}</div>
        <p class="acoes"><button class="btn" type="button" id="maisleito">+ Leito</button><button class="btn" type="button" id="gerar" ${L.length ? '' : 'disabled'}>Gerar passagem</button><button class="btn ghost" type="button" id="apaga" ${L.length ? '' : 'disabled'}>Apagar tudo</button></p>
        <div id="saida"></div>`;
      $('#maisleito', app).addEventListener('click', () => { L.push({ estado: 'estavel' }); guarda(); desenha(); const ult = $$('.leito input[data-k="leito"]', app).pop(); if (ult) ult.focus(); });
      $('#gerar', app).addEventListener('click', () => { $('#saida', app).innerHTML = rx(textoPassagem(L), 'Passagem para copiar'); });
      const apaga = $('#apaga', app);
      apaga.addEventListener('click', () => {
        if (apaga.dataset.conf) { L = []; guarda(); desenha(); toast('Apagado'); return; }
        apaga.dataset.conf = '1'; apaga.textContent = 'Toque de novo para apagar';
        setTimeout(() => { if (apaga.isConnected) { delete apaga.dataset.conf; apaga.textContent = 'Apagar tudo'; } }, 3000);
      });
      const box = $('#leitos', app);
      const muda = (e) => {
        const card = e.target.closest('[data-i]'), k = e.target.dataset.k;
        if (!card || !k) return;
        const i = +card.dataset.i;
        L[i][k] = e.target.value; guarda();
        if (k === 'estado') { card.classList.remove('grave', 'atencao', 'estavel'); card.classList.add(e.target.value); }
      };
      box.addEventListener('input', muda);
      box.addEventListener('change', muda);
      box.addEventListener('click', (e) => {
        if (!e.target.closest('[data-tira]')) return;
        L.splice(+e.target.closest('[data-i]').dataset.i, 1); guarda(); desenha();
      });
    };
    desenha();
  };
  function textoPassagem(L) {
    const agora = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const ordem = { grave: 0, atencao: 1, estavel: 2 };
    const nome = Object.fromEntries(ESTADOS);
    const blocos = L.slice().sort((a, b) => (ordem[a.estado] ?? 2) - (ordem[b.estado] ?? 2)).map((x) => {
      const pend = String(x.pend || '').split('\n').map((t) => t.trim()).filter(Boolean);
      return [`LEITO ${String(x.leito || '?').trim().toUpperCase()} · ${(nome[x.estado] || 'Estável').toUpperCase()}`,
        x.quadro ? String(x.quadro).trim() : '',
        pend.length ? 'Pendências:\n' + pend.map((t) => '- ' + t).join('\n') : 'Sem pendências.',
        x.se ? 'Plano se piorar: ' + String(x.se).trim() : ''].filter(Boolean).join('\n');
    });
    return `PASSAGEM DE PLANTÃO · ${agora}\n${L.length} leito(s)\n\n` + blocos.join('\n\n');
  }

  SECOES.paciente = (app) => {
    app.innerHTML = `<section class="card">
        <h2>Paciente</h2>
        <p class="lede">Preenchido aqui, entra sozinho nas calculadoras. Fica só neste aparelho. <b>Não digite nome nem prontuário.</b></p>
        <div class="grid" id="pacform">${pacFormHtml()}</div>
        <p style="margin-top:12px"><button class="btn ghost" type="button" id="paclimpa">Limpar paciente</button></p>
      </section>
      <section class="card"><h3>Onde é usado</h3><p class="ver"><a href="#/escores/renal">Função renal</a><a href="#/reposicao/k">Reposição de K⁺</a><a href="#/reposicao/mg">Magnésio</a><a href="#/reposicao/na">Sódio</a><a href="#/reposicao/p">Fósforo</a><a href="#/escores/correcoes">Correções</a></p></section>`;
    const form = $('#pacform', app);
    syncPacInputs(form);
    const guarda = (e) => { const k = e.target.dataset.pac; if (k) setPac(k, e.target.value); };
    form.addEventListener('input', guarda);
    form.addEventListener('change', guarda);
    $('#paclimpa', app).addEventListener('click', () => { PAC = {}; save('pcm.pac', PAC); pacResumo(); syncPacInputs(form); toast('Paciente limpo'); });
  };

  /* ================================================================
     SOROS E GOTEJAMENTO
     ================================================================ */
  const SORO_SUB = [['manutencao', 'Manutenção'], ['hipercalcemia', 'Hipercalcemia'], ['ferro', 'Ferro EV'], ['atb', 'Antibiótico estendido'], ['contraste', 'Contraste'], ['colono', 'Colonoscopia']];
  SECOES.soro = (app, sub) => {
    const k = SORO_SUB.some(([x]) => x === sub[0]) ? sub[0] : 'manutencao';
    app.innerHTML = seg('soro', SORO_SUB, k) + '<div id="ficha"></div>';
    ({ manutencao: soroManutencao, hipercalcemia: soroHiperCa, ferro: soroFerro, atb: soroAtb, contraste: soroContraste, colono: soroColono })[k]($('#ficha', app));
  };
  const gtt = (mlh) => `${fmt(mlh, 0)} mL/h (${fmt(C.gotas(mlh).macro, 0)} gotas/min)`;

  function soroManutencao(app) {
    app.innerHTML = `<section class="card" id="c-man">
        <h2>Soro de manutenção</h2>
        <p class="lede">Para quem não está comendo nem bebendo. Quem se alimenta não precisa de soro: hidratação desnecessária congestiona, dilui o sódio e prende no leito.</p>
        <div class="grid">
          ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
          ${sel('base', 'Solução', [['sg', 'SG 5% com eletrólitos'], ['sf', 'SF 0,9%'], ['rl', 'Ringer lactato']], { val: 'sg' })}
          ${sel('bolsa', 'Bolsa', [['500', '500 mL'], ['1000', '1.000 mL']], { val: '1000' })}
        </div>
        <div class="chks">${chk('restr', 'Restrição: IC, DRC, cirrose, hiponatremia ou idoso frágil')}${chk('semk', 'Sem potássio (K⁺ alto, DRC ou anúria)')}</div>
        <div class="res" data-out></div>
      </section>
      <section class="card"><h3>Reposição de eletrólitos</h3><p class="small mut" style="margin-bottom:6px">Com cálculo de velocidade, concentração e limite por acesso.</p><p class="ver"><a href="#/reposicao/k">Hipocalemia</a><a href="#/reposicao/hiperk">Hipercalemia</a><a href="#/reposicao/mg">Magnésio</a><a href="#/reposicao/na">Sódio</a><a href="#/reposicao/ca">Cálcio</a><a href="#/reposicao/p">Fósforo</a></p></section>
      <section class="card" id="c-vel">
        <h2>Velocidade e gotejamento</h2>
        <p class="lede">Equipo comum: 20 gotas por mL. Microgotas: 60 por mL, e aí gotas/min é o mesmo número de mL/h.</p>
        <div class="grid">
          ${inp('vol', 'Volume', 'mL', { ph: '500' })}
          ${inp('horas', 'Correr em', 'h', { ph: '8' })}
          ${inp('mlh', 'ou velocidade', 'mL/h')}
        </div>
        <div class="res" data-out></div>
      </section>`;

    montaFicha($('#c-man', app), 'soro-man', (r) => {
      const peso = N(r, 'peso');
      if (!okn(peso) || peso <= 0) return falta('Preencha o peso.');
      const base = V(r, 'base'), bolsa = N(r, 'bolsa'), restr = K(r, 'restr'), semk = K(r, 'semk');
      const m = C.manutencaoHidrica(peso);
      const alvoMin = restr ? peso * 20 : m.regraMin;
      const alvoMax = restr ? peso * 25 : m.regraMax;
      const alvo = (alvoMin + alvoMax) / 2;
      const volTotal = Math.round(alvo / 100) * 100;
      const mlh = volTotal / 24;
      const g = C.gotas(mlh);
      const horasBolsa = bolsa / mlh;
      const bolsasDia = volTotal / bolsa;
      const naAlvo = peso * 1.5, kAlvo = semk ? 0 : peso * 0.75;
      const naPorBolsa = naAlvo / bolsasDia, kPorBolsa = kAlvo / bolsasDia;
      const mlNacl = Math.round(naPorBolsa / CFG.nacl20.mEqPorMl);
      const mlKcl = Math.round(kPorBolsa / CFG.kcl191.mEqPorMl);
      const naSolucao = base === 'sf' ? 154 : base === 'rl' ? 130 : 0;
      const naDaSolucao = naSolucao * volTotal / 1000;

      const out = [];
      out.push(`<div class="big"><b>${fmt(mlh, 0)}</b><span class="u">mL/h · ${fmt(g.macro, 0)} gotas/min · ${fmt(volTotal, 0)} mL/dia</span></div>`);
      out.push(kv([
        ['Necessidade', `${fmt(alvoMin, 0)}–${fmt(alvoMax, 0)} mL/dia (${restr ? '20–25' : '25–30'} mL/kg)`],
        ['Holliday-Segar', fmt(m.hollidaySegar, 0) + ' mL/dia'],
        ['Volume do dia', `${fmt(volTotal, 0)} mL`],
        ['Programação', `bolsa de ${fmt(bolsa, 0)} mL trocada a cada ${fmt(horasBolsa, 1)} h (${fmt(bolsasDia, 1)} por dia)`],
        ['Sódio', base === 'sg' ? `${fmt(naAlvo, 0)} mEq/dia (1–2 mEq/kg) = NaCl 20% ${fmt(mlNacl, 0)} mL por bolsa` : `${fmt(naDaSolucao, 0)} mEq/dia vindos da própria solução`],
        ['Potássio', semk ? 'sem potássio' : `${fmt(kAlvo, 0)} mEq/dia (0,5–1 mEq/kg) = KCl 19,1% ${fmt(mlKcl, 0)} mL por bolsa`]
      ]));
      let texto;
      if (base === 'sg') {
        const itens = [`SG 5% ${fmt(bolsa, 0)} mL`];
        if (naPorBolsa > 0) itens.push(`NaCl 20% ${fmt(mlNacl, 0)} mL`);
        if (kPorBolsa > 0) itens.push(`KCl 19,1% ${fmt(mlKcl, 0)} mL`);
        texto = `${itens.join(' + ')}\nEV a ${fmt(mlh, 0)} mL/h (${fmt(g.macro, 0)} gotas/min) — trocar a bolsa a cada ${fmt(horasBolsa, 1)} h, total de ${fmt(volTotal, 0)} mL em 24 h`;
      } else {
        const nome = base === 'sf' ? 'SF 0,9%' : 'Ringer lactato';
        texto = `${nome} ${fmt(bolsa, 0)} mL${kPorBolsa > 0 ? ` + KCl 19,1% ${fmt(mlKcl, 0)} mL` : ''}\nEV a ${fmt(mlh, 0)} mL/h (${fmt(g.macro, 0)} gotas/min) — trocar a bolsa a cada ${fmt(horasBolsa, 1)} h, total de ${fmt(volTotal, 0)} mL em 24 h`;
      }
      out.push(rx(texto));
      const avisos = [];
      if (base === 'sf' && naDaSolucao > peso * 2) avisos.push(`Esse volume de SF leva ${fmt(naDaSolucao, 0)} mEq de sódio por dia, acima da necessidade (${fmt(peso * 2, 0)} mEq). Para manutenção, prefira SG 5% com eletrólitos; deixe o SF para reposição de perdas e expansão.`);
      if (base === 'rl') avisos.push('Ringer lactato é para expansão e reposição de perdas, não para manutenção: tem pouco potássio para o dia e não tem glicose.');
      if (!semk && kPorBolsa / bolsa * 1000 > CFG.limites.kPerifConcOk) avisos.push(`A concentração de potássio passa de ${fmt(CFG.limites.kPerifConcOk, 0)} mEq/L: use acesso central ou divida em mais bolsas.`);
      if (avisos.length) out.push(st('atencao', ul(avisos)));
      out.push(st('info', ul([
        'Reavalie o soro todos os dias: assim que a pessoa come e bebe, suspenda.',
        'Isto é manutenção. Perdas (vômito, diarreia, dreno, febre, poliúria) e desidratação se repõem à parte, com SF 0,9% ou Ringer lactato.',
        'Só prescreva potássio com diurese presente e K⁺ sérico conhecido.',
        'SG 5% isolado, sem eletrólitos, é água livre: causa hiponatremia.'
      ])));
      return out.join('');
    });

    montaFicha($('#c-vel', app), 'soro-vel', (r, ev) => {
      const alvo = ev && ev.target ? ev.target.id : '';
      const vol = N(r, 'vol');
      let horas = N(r, 'horas'), mlh = N(r, 'mlh');
      if (!okn(vol)) return falta('Digite o volume.');
      if (alvo === 'mlh' && okn(mlh)) { horas = C.tempoInfusao({ volume: vol, mlh }); setVal(r, 'horas', fmt(horas, 1)); }
      else if (okn(horas)) { mlh = C.velocidade({ volume: vol, horas }); setVal(r, 'mlh', fmt(mlh, 0)); }
      else return falta('Digite o tempo ou a velocidade.');
      const g = C.gotas(mlh);
      return `<div class="big"><b>${fmt(mlh, 0)}</b><span class="u">mL/h</span></div>` + kv([
        ['Macrogotas (equipo de 20 gotas/mL)', fmt(g.macro, 0) + ' gotas/min'],
        ['Microgotas (60 por mL)', fmt(g.micro, 0) + ' microgotas/min'],
        ['Tempo total', fmt(horas, 1) + ' h'],
        ['Termina em', horas >= 24 ? fmt(horas / 24, 1) + ' dia(s)' : fmt(horas * 60, 0) + ' min']
      ]) + st('info', 'Por gravidade, gotas/min ≈ mL/h ÷ 3. Confira o gotejamento à beira do leito: a velocidade muda com a posição do braço e a altura do frasco.');
    });
  }

  /* ---------- hipercalcemia ---------- */
  function soroHiperCa(app) {
    app.innerHTML = `<section class="card" id="c-hca">
        <h2>Hidratação na hipercalcemia</h2>
        <p class="lede">A hipercalcemia causa poliúria e desidratação, e a desidratação piora a hipercalcemia. Soro é o primeiro passo; o bisfosfonato é o que resolve, mas demora 2–4 dias.</p>
        <div class="grid">
          ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
          ${inp('ca', 'Ca total', 'mg/dL', { ph: '13,2' })}
          ${inp('alb', 'Albumina', 'g/dL', { ph: '3,2' })}
          ${inp('cr', 'Creatinina', 'mg/dL', { pac: 'cr' })}
        </div>
        <div class="chks">${chk('ic', 'IC, DRC ou idoso frágil (hidratar mais devagar)')}${chk('sint', 'Sintomática: confusão, vômito, desidratação, arritmia')}</div>
        <div class="res" data-out></div>
      </section>`;
    montaFicha($('#c-hca', app), 'soro-hca', (r) => {
      const peso = N(r, 'peso'), ca = N(r, 'ca'), alb = N(r, 'alb'), cr = N(r, 'cr');
      const ic = K(r, 'ic'), sint = K(r, 'sint');
      if (!okn(peso) || !okn(ca)) return falta('Preencha peso e cálcio total.');
      const cac = okn(alb) ? C.calcioCorrigido(ca, alb) : ca;
      const grave = cac >= 14, moderada = cac >= 12;
      const taxa = ic ? 125 : (grave || sint ? 275 : 200);
      const calc = peso * 4;
      const out = [];
      out.push(kv([
        ['Ca corrigido', okn(alb) ? fmt(cac, 1) + ' mg/dL' : fmt(ca, 1) + ' mg/dL (sem albumina)'],
        ['Gravidade', grave ? 'Grave (≥ 14)' : moderada ? 'Moderada (12–14)' : 'Leve (< 12)'],
        ['Hidratação', gtt(taxa)],
        ['Alvo', 'diurese 100–150 mL/h']
      ]));
      if (!moderada && !sint) {
        out.push(sti('ok', 'Hipercalcemia leve e assintomática: hidratação por via oral, suspender o que a causa (tiazídico, carbonato de cálcio, vitamina D, lítio) e investigar. Não precisa de soro em bomba nem de bisfosfonato de urgência.'));
      } else {
        out.push(sti(grave ? 'perigo' : 'atencao', `${grave ? 'Hipercalcemia grave' : 'Hipercalcemia moderada sintomática'}: hidrate, acrescente calcitonina para as primeiras 48 h e bisfosfonato para a resposta duradoura.`));
        out.push(rx(`SF 0,9% EV contínuo a ${gtt(taxa)} nas primeiras 24–48 h (alvo de diurese 100–150 mL/h)\nCalcitonina ${fmt(calc, 0)} UI (4 UI/kg) SC ou IM 12/12 h por 48 h\nÁcido zoledrônico 4 mg + SF 0,9% 100 mL EV em 15 min${okn(cr) && cr > 1.5 ? ' — reduzir a dose ou preferir denosumabe 60 mg SC se ClCr < 30' : ''}\nSuspender tiazídico, carbonato de cálcio, vitamina D, lítio e dieta rica em cálcio\nBalanço hídrico e diurese horária; Ca, Na, K, Mg, fósforo e creatinina de 12/12 h`));
      }
      out.push(st('info', ul([
        'Furosemida só se houver sobrecarga de volume: não é tratamento da hipercalcemia e piora a desidratação se usada cedo.',
        'Hemodiálise se hipercalcemia grave com insuficiência renal ou IC que impede hidratar.',
        'Corticoide (prednisona 20–40 mg/dia) serve na hipercalcemia por linfoma, mieloma, sarcoidose ou intoxicação por vitamina D.',
        'Causas: malignidade (a mais comum no internado, costuma ser aguda e alta) e hiperparatireoidismo (crônica e mais branda). Peça PTH.',
        'ECG: QT curto; cuidado com digoxina, que fica mais tóxica.'
      ])));
      return out.join('');
    });
  }

  /* ---------- ferro EV ---------- */
  function soroFerro(app) {
    app.innerHTML = `<section class="card" id="c-fe">
        <h2>Reposição de ferro EV</h2>
        <p class="lede">Dose total pela fórmula de Ganzoni. Ferro EV quando há intolerância ou falha do oral, má absorção, DRC, IC, perda contínua ou necessidade rápida.</p>
        <div class="grid">
          ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
          ${inp('hb', 'Hb atual', 'g/dL', { ph: '8,4' })}
          ${inp('alvo', 'Hb alvo', 'g/dL', { val: '13' })}
          ${sel('apres', 'Apresentação', [['sacarato', 'Sacarato (200 mg por sessão)'], ['carboxi', 'Carboximaltose (até 1.000 mg)']], { val: 'sacarato' })}
        </div>
        <div class="res" data-out></div>
      </section>`;
    montaFicha($('#c-fe', app), 'soro-fe', (r) => {
      const peso = N(r, 'peso'), hb = N(r, 'hb'), alvo = N(r, 'alvo'), apres = V(r, 'apres');
      if (!okn(peso) || !okn(hb) || !okn(alvo)) return falta('Preencha peso, Hb atual e Hb alvo.');
      const total = Math.round(C.ferroGanzoni(peso, hb, alvo) / 50) * 50;
      const porSessao = apres === 'carboxi' ? Math.min(1000, Math.round(peso * 20 / 100) * 100) : 200;
      const n = Math.max(1, Math.ceil(total / porSessao));
      const out = [];
      out.push(`<div class="big"><b>${fmt(total, 0)}</b><span class="u">mg de ferro no total</span></div>`);
      out.push(kv([
        ['Fórmula', `${fmt(peso, 0)} kg × (${fmt(alvo, 1)} − ${fmt(hb, 1)}) × 2,4 + ${peso < 35 ? fmt(peso * 15, 0) : '500'} mg de reserva`],
        ['Por aplicação', fmt(porSessao, 0) + ' mg'],
        ['Aplicações', `${n} (sacarato: até 3 por semana)`]
      ]));
      out.push(rx(apres === 'carboxi'
        ? `Ferro carboximaltose ${fmt(porSessao, 0)} mg + SF 0,9% 250 mL EV em 15–30 min\nRepetir em 7 dias se faltar dose para completar ${fmt(total, 0)} mg\nObservar 30 min após a infusão`
        : `Ferro sacarato 200 mg + SF 0,9% 200 mL EV em 30 min\n${n} aplicação(ões), até 3 vezes por semana (total de ${fmt(total, 0)} mg)\nObservar 30 min após a infusão; não diluir em soro glicosado`));
      out.push(st('info', ul([
        'Não use em infecção ativa se der para adiar; não misture em soro glicosado.',
        'Reação de hipersensibilidade é rara mas existe: observe os primeiros 30 min e tenha adrenalina por perto.',
        'Não dose ferritina na semana seguinte à infusão: vem falsamente alta. Reavalie hemograma e ferritina em 4 semanas.',
        'Toda anemia ferropriva em adulto precisa de investigação da causa, mesmo tratando o ferro.',
        'Hb alvo usual: 12 g/dL na mulher, 13 g/dL no homem; na DRC, 10–11,5 g/dL.'
      ])));
      return out.join('');
    });
  }

  /* ---------- antibiótico em infusão estendida ---------- */
  function soroAtb(app) {
    app.innerHTML = `<section class="card">
        <h2>Antibiótico em infusão estendida</h2>
        <p class="lede">Betalactâmico mata pelo tempo acima da CIM: correr em 3–4 h, em vez de 30 min, aumenta esse tempo sem mudar a dose.</p>
        <ul class="list">${PR.ATB_ESTENDIDA.map(([n, t]) => `<li><b>${n}.</b> ${t}</li>`).join('')}</ul>
        ${st('info', ul(PR.ATB_NOTAS))}
      </section>
      <section class="card" id="c-atbv">
        <h2>Velocidade da infusão</h2>
        <div class="grid">${inp('vol', 'Volume', 'mL', { val: '100' })}${inp('horas', 'Correr em', 'h', { val: '4' })}</div>
        <div class="res" data-out></div>
      </section>`;
    montaFicha($('#c-atbv', app), 'soro-atbv', (r) => {
      const vol = N(r, 'vol'), horas = N(r, 'horas');
      if (!okn(vol) || !okn(horas) || horas <= 0) return falta('Preencha volume e tempo.');
      const mlh = C.velocidade({ volume: vol, horas });
      return `<div class="big"><b>${fmt(mlh, 0)}</b><span class="u">mL/h · ${fmt(C.gotas(mlh).macro, 0)} gotas/min</span></div>` +
        rx(`Piperacilina-tazobactam 4,5 g + SF 0,9% ${fmt(vol, 0)} mL EV em ${fmt(horas, 1)} h, a ${gtt(mlh)}, a cada 8 h\nPrimeira dose: 4,5 g + SF 0,9% 100 mL EV em 30 min`, 'Exemplo de prescrição');
    });
  }

  /* ---------- contraste ---------- */
  function soroContraste(app) {
    app.innerHTML = `<section class="card" id="c-ct">
        <h2>Hidratação antes do contraste</h2>
        <p class="lede">Só o soro tem evidência. N-acetilcisteína e bicarbonato não são mais recomendados. Exame urgente e necessário não se adia por causa do rim.</p>
        <div class="grid">
          ${inp('peso', 'Peso', 'kg', { pac: 'peso' })}
          ${inp('tfg', 'TFG estimada', 'mL/min/1,73 m²', { ph: '38' })}
        </div>
        <div class="chks">${chk('ic', 'IC ou congestão (hidratar com cautela)')}${chk('urg', 'Exame hoje: tempo curto para hidratar')}${chk('metf', 'Usa metformina')}</div>
        <div class="res" data-out></div>
      </section>`;
    montaFicha($('#c-ct', app), 'soro-ct', (r) => {
      const peso = N(r, 'peso'), tfg = N(r, 'tfg'), ic = K(r, 'ic'), urg = K(r, 'urg'), metf = K(r, 'metf');
      if (!okn(peso)) return falta('Preencha o peso (e a TFG, se tiver).');
      const risco = okn(tfg) ? (tfg < 30 ? 'alto' : tfg < 45 ? 'intermediário' : 'baixo') : 'desconhecido';
      const out = [];
      if (risco === 'baixo') {
        out.push(sti('ok', 'TFG ≥ 45: risco baixo. Hidratação oral e evitar outros nefrotóxicos bastam na maioria dos casos.'));
      } else {
        const taxa = ic ? peso * 0.5 : peso * 1;
        const taxaUrg = ic ? peso * 1.5 : peso * 3;
        out.push(kv([
          ['Risco de nefropatia', risco + (okn(tfg) ? ` (TFG ${fmt(tfg, 0)})` : '')],
          ['Esquema programado', `${gtt(taxa)} por 6–12 h antes e 6–12 h depois`],
          ['Se o exame é hoje', `${gtt(taxaUrg)} na hora anterior, depois ${gtt(taxa)} por 4–6 h`]
        ]));
        out.push(rx(urg
          ? `SF 0,9% EV a ${gtt(taxaUrg)} na hora que antecede o exame\nDepois SF 0,9% EV a ${gtt(taxa)} por 4–6 h\nSuspender AINE e outros nefrotóxicos\nCreatinina 48 h após o contraste`
          : `SF 0,9% EV a ${gtt(taxa)} por 6–12 h antes do exame e por 6–12 h depois\nSuspender AINE e outros nefrotóxicos\nCreatinina 48 h após o contraste`));
      }
      const notas = [
        'Suspenda AINE, aminoglicosídeo e outros nefrotóxicos; não é preciso suspender iECA ou BRA de rotina, mas não inicie agora.',
        'Creatinina 48 h depois em quem tem TFG < 45 ou outro fator de risco.',
        'Vigie congestão durante a hidratação em IC: pare ao primeiro sinal.',
        'N-acetilcisteína, bicarbonato e furosemida profilática não previnem nefropatia por contraste.'
      ];
      if (metf) notas.unshift('Metformina: suspenda no dia do exame e por 48 h depois se TFG < 30 ou se houver lesão renal aguda; retome com a creatinina conferida.');
      out.push(st('info', ul(notas)));
      return out.join('');
    });
  }

  /* ---------- colonoscopia ---------- */
  function soroColono(app) {
    app.innerHTML = `<section class="card"><h2>Preparo para colonoscopia</h2><p class="lede">No internado, o preparo desidrata e mexe com eletrólitos: ele é parte da prescrição, não só do exame.</p></section>` +
      PR.COLONO.map((g, i) => `<section class="card" data-rot="${i}"><h3>${g[0]}</h3>${checklist(g[1].map((t) => [t, '']), 'colono' + i)}</section>`).join('') +
      rx('Preparo com PEG (modelo — siga a rotina da endoscopia do serviço)\nDieta sem resíduos a partir de ____; líquidos claros a partir da véspera\nPolietilenoglicol: metade do volume às 18 h da véspera e metade 4–6 h antes do exame, 250 mL a cada 15 min\nOndansetrona 4 mg VO 30 min antes de cada etapa do preparo, se náusea\nSF 0,9% 1.000 mL EV durante o preparo (idoso, DRC, IC ou baixa aceitação de líquidos)\nJejum de sólidos 6–8 h; líquidos claros até 2 h antes\nSuspender: sulfato ferroso (5 dias antes), iSGLT2 (3 dias antes), ____\nInsulina: ____ (metade da basal, sem prandial no jejum)\nNa, K e creatinina na manhã seguinte ao exame', 'Modelo para copiar e adaptar') +
      st('atencao', 'Fosfato de sódio: evite em idoso, DRC, IC, cirrose e em uso de iECA, BRA ou diurético. Manitol: evite em DRC e IC, e confirme com a endoscopia se haverá polipectomia com eletrocautério.');
    $$('[data-rot]', app).forEach((el, i) => bindChecklist(el, 'colono' + i));
  }

  /* ================================================================
     DOSES E DILUIÇÕES
     ================================================================ */
  let BUSCA_DOSE = '';
  function medHtml(m) {
    const partes = [`<p><b>Dose usual.</b> ${m.dose}</p>`];
    if (m.renal) partes.push(`<p><b>Função renal</b> (ClCr, mL/min)</p>${kv(m.renal.map(([f, t]) => [f, t]))}`);
    if (m.ev) partes.push(`<p><b>Diluição EV.</b> ${m.ev.diluente}${m.ev.volume && m.ev.volume !== '—' ? ', ' + m.ev.volume : ''} — correr em ${m.ev.tempo}.</p>`);
    if (m.obs && m.obs.length) partes.push(ul(m.obs));
    return partes.join('');
  }
  SECOES.doses = (app) => {
    app.innerHTML = `<section class="card"><h2>Doses e diluições</h2><p class="lede">Ajuste renal e preparo dos EV mais usados na enfermaria. É um lembrete, não a bula: confira a apresentação e a compatibilidade com a farmácia do serviço.</p></section>
      <label class="f busca"><span class="sr">Buscar medicamento</span><span class="in"><input id="bdose" type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar: vancomicina, renal, EV…"></span></label>
      <p class="small mut" style="margin:0 2px 8px">Procura no nome, na classe e no texto.</p>
      <div id="dlista"></div>`;
    const input = $('#bdose', app), lista = $('#dlista', app);
    input.value = BUSCA_DOSE;
    const desenha = () => {
      BUSCA_DOSE = input.value;
      const q = semAcento(BUSCA_DOSE.trim());
      const termos = q ? q.split(/\s+/) : [];
      const casa = (m) => {
        if (!termos.length) return true;
        const alvo = semAcento([m.nome, m.classe, m.busca || '', m.dose, (m.renal || []).map((r) => r.join(' ')).join(' '), m.ev ? Object.values(m.ev).join(' ') : '', (m.obs || []).join(' ')].join(' '));
        return termos.every((t) => alvo.includes(t));
      };
      const achou = DS.MEDS.filter(casa);
      if (!achou.length) { lista.innerHTML = `<p class="mut">Nada encontrado para “${esc(BUSCA_DOSE)}”.</p>`; return; }
      const classes = [];
      achou.forEach((m) => { if (!classes.includes(m.classe)) classes.push(m.classe); });
      lista.innerHTML = classes.map((cl) => `<h2 class="grupo">${cl}</h2>` +
        achou.filter((m) => m.classe === cl).map((m) => `<details class="acc" ${termos.length ? 'open' : ''}><summary>${m.nome}</summary><div>${medHtml(m)}</div></details>`).join('')).join('');
    };
    input.addEventListener('input', desenha);
    desenha();
  };

  SECOES.ajustes = (app) => {
    const tema = load('pcm.tema', 'auto');
    app.innerHTML = `<section class="card"><h2>Aparência</h2>${radios('tema', [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']], tema, 'Tema')}</section>
      ${CFG_CAMPOS.map(([t, campos]) => `<section class="card"><h2>${t}</h2><p class="lede">${t === 'Apresentações' ? 'Ajuste ao que a farmácia do seu hospital fornece.' : 'Os alertas usam estes valores. Ajuste ao protocolo do serviço.'}</p><div class="grid">${campos.map(([p, l, u]) => inp('cfg-' + p.replace('.', '-'), l, u, { val: fmt(getP(CFG, p), 3) })).join('')}</div></section>`).join('')}
      <section class="card"><p><button class="btn ghost" type="button" id="cfg-reset">Restaurar valores padrão</button></p><p class="small mut" id="cfg-msg"></p></section>
      <section class="card"><h2>Sobre</h2>
        <p>Ferramenta de apoio para plantão de enfermaria de clínica médica. Versão ${VERSAO}. Funciona sem internet depois da primeira abertura. Nada é enviado para servidor: paciente, ajustes e marcações ficam só neste aparelho.</p>
        <p>A página <a href="${IA_URL}" target="_blank" rel="noopener">Plantão CM IA</a> é separada: abre no claude.ai com a sua conta e envia ao Claude o que você digitar ou fotografar. Não identifique o paciente. As condutas deste app são conteúdo próprio, escrito a partir de diretrizes publicadas; não reproduzem UpToDate nem outros materiais pagos.</p>
        ${st('atencao', 'Apoio à decisão para profissionais de saúde. Não substitui o julgamento clínico nem os protocolos da instituição. Confira doses, apresentações e diluições com a farmácia antes de prescrever.', 'Aviso')}
        <h3 style="margin-top:12px">Fontes</h3>
        <ul class="list small">
          <li>Kardalas E et al. Hypokalemia: a clinical update. Endocr Connect 2018.</li>
          <li>UK Kidney Association. Clinical Practice Guidelines: Treatment of Acute Hyperkalaemia in Adults, 2023.</li>
          <li>Spasovski G et al. Clinical practice guideline on diagnosis and treatment of hyponatraemia. Eur J Endocrinol 2014.</li>
          <li>Verbalis JG et al. Diagnosis, evaluation, and treatment of hyponatremia: expert panel recommendations. Am J Med 2013.</li>
          <li>Adrogué HJ, Madias NE. Hyponatremia; Hypernatremia. N Engl J Med 2000.</li>
          <li>Berend K, de Vries APJ, Gans ROB. Physiological approach to assessment of acid–base disturbances. N Engl J Med 2014.</li>
          <li>Thygesen K et al. Fourth Universal Definition of Myocardial Infarction, 2018. Smith SW et al. Modified Sgarbossa criteria. Ann Emerg Med 2012.</li>
          <li>Bogossian H et al. New formula for evaluation of the QT interval in patients with left bundle branch block. Heart Rhythm 2014.</li>
          <li>Royal College of Physicians. National Early Warning Score (NEWS) 2, 2017. Singer M et al. Sepsis-3. JAMA 2016.</li>
          <li>Lim WS et al. CURB-65. Thorax 2003. Wells PS et al. Thromb Haemost 2000; N Engl J Med 2003.</li>
          <li>Van Gelder IC et al. 2024 ESC Guidelines for the management of atrial fibrillation. Pisters R et al. HAS-BLED. Chest 2010.</li>
          <li>Pugh RN et al. Br J Surg 1973. Kim WR et al. MELD-Na. N Engl J Med 2008.</li>
          <li>Inker LA et al. CKD-EPI 2021. N Engl J Med 2021. Cockcroft DW, Gault MH. Nephron 1976.</li>
          <li>Dowell D et al. CDC Clinical Practice Guideline for Prescribing Opioids for Pain, 2022.</li>
        </ul>
      </section>`;
    $$('input[name="tema"]', app).forEach((i) => i.addEventListener('change', () => { save('pcm.tema', i.value); aplicaTema(); }));
    app.addEventListener('input', (e) => {
      const id = e.target.id; if (!id || !id.startsWith('cfg-')) return;
      const p = id.slice(4).replace('-', '.');
      const v = num(e.target.value);
      const over = load('pcm.cfg', {});
      if (okn(v) && v > 0) { setP(over, p, v); save('pcm.cfg', over); CFG = deepMerge(C.DEFAULTS, over); $('#cfg-msg').textContent = 'Salvo.'; }
      else $('#cfg-msg').textContent = 'Valor inválido: não salvo.';
    });
    $('#cfg-reset', app).addEventListener('click', () => {
      if (!confirm('Restaurar apresentações e limites padrão?')) return;
      localStorage.removeItem('pcm.cfg'); CFG = deepMerge(C.DEFAULTS, {}); SECOES.ajustes(app);
    });
  };
  function aplicaTema() {
    const t = load('pcm.tema', 'auto');
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }

  /* ================= início ================= */
  aplicaTema();
  pacResumo();
  const fb0 = $('#favbtn'); if (fb0) fb0.addEventListener('click', alternaFavorito);
  window.addEventListener('hashchange', rota);
  rota();
})();
