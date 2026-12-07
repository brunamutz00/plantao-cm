/* Plantão CM — núcleo de cálculo.
   Funções puras, sem acesso à tela, para poderem ser testadas (tests/calc.test.js).
   Unidades brasileiras: mg/dL, mEq/L, g/dL, mmHg. */
(function (root) {
  'use strict';

  const r1 = (x) => Math.round(x * 10) / 10;
  const r0 = (x) => Math.round(x);
  const b1 = (x) => String(r1(x)).replace('.', ','); // texto em pt-BR
  const b2 = (x) => x.toFixed(2).replace('.', ',');
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const ok = (x) => typeof x === 'number' && isFinite(x);

  /* ---------- Apresentações (padrão; editáveis na tela Ajustes) ---------- */
  const DEFAULTS = {
    kcl191: { nome: 'KCl 19,1%', mEqPorMl: 2.56, ampolaMl: 10 },
    kcl10: { nome: 'KCl 10%', mEqPorMl: 1.34, ampolaMl: 10 },
    kclXarope: { nome: 'KCl xarope 6%', mEqPorMl: 0.8, doseMl: 15 },
    kclCp: { nome: 'KCl comprimido 600 mg', mEqPorCp: 8 },
    mgso4_50: { nome: 'MgSO₄ 50%', gPorMl: 0.5, ampolaMl: 10 },
    mgso4_10: { nome: 'MgSO₄ 10%', gPorMl: 0.1, ampolaMl: 10 },
    gluconatoCa: { nome: 'Gluconato de cálcio 10%', ampolaMl: 10, mgCaElemPorMl: 9.3 },
    glicofosfato: { nome: 'Glicerofosfato de sódio', mmolPPorMl: 1, mEqNaPorMl: 2, ampolaMl: 20 },
    nacl20: { nome: 'NaCl 20%', mEqPorMl: 3.4, ampolaMl: 10 },
    limites: {
      kPerifConcOk: 60, kPerifConcMax: 80, kPerifVelMax: 10,
      kCentralVelOk: 10, kCentralVelMax: 20, kCentralConcMax: 200,
      naLimite24hAltoRisco: 8, naLimite24h: 10,
      agNormal: 12
    }
  };

  /* ---------- Básicos ---------- */
  function aguaCorporalTotal(peso, sexo, idade) {
    // Fator: 0,6 homem <65; 0,5 homem ≥65 e mulher <65; 0,45 mulher ≥65
    let f;
    if (sexo === 'M') f = idade >= 65 ? 0.5 : 0.6;
    else f = idade >= 65 ? 0.45 : 0.5;
    return { act: peso * f, fator: f };
  }

  function pesoIdeal(alturaCm, sexo) {
    // Devine
    const base = sexo === 'M' ? 50 : 45.5;
    return base + 0.91 * (alturaCm - 152.4);
  }
  function pesoAjustado(pesoReal, ideal) { return ideal + 0.4 * (pesoReal - ideal); }
  function imc(peso, alturaCm) { const m = alturaCm / 100; return peso / (m * m); }

  function cockcroftGault(idade, peso, creat, sexo) {
    let v = ((140 - idade) * peso) / (72 * creat);
    if (sexo === 'F') v *= 0.85;
    return v;
  }

  function ckdEpi2021(creat, idade, sexo) {
    const fem = sexo === 'F';
    const k = fem ? 0.7 : 0.9;
    const a = fem ? -0.241 : -0.302;
    const s = creat / k;
    let v = 142 * Math.pow(Math.min(s, 1), a) * Math.pow(Math.max(s, 1), -1.2) * Math.pow(0.9938, idade);
    if (fem) v *= 1.012;
    return v;
  }

  function calcioCorrigido(ca, albumina) { return ca + 0.8 * (4 - albumina); }
  function sodioCorrigidoGlicose(na, glicose) {
    const ex = Math.max(0, glicose - 100) / 100;
    return { katz: na + 1.6 * ex, hillier: na + 2.4 * ex };
  }
  function osmolaridade(na, glicose, ureia) { return 2 * na + glicose / 18 + ureia / 6; }

  /* ---------- Potássio ---------- */
  function sugestaoK(k) {
    // Faixas didáticas usuais; o total depende de perdas, função renal e magnésio.
    if (!ok(k)) return null;
    if (k >= 3.5) return { grau: 'normal', texto: 'Sem indicação de reposição pelo valor isolado.', mEq: 0, via: '-' };
    if (k >= 3.0) return { grau: 'leve', texto: 'Hipocalemia leve: preferir via oral.', mEq: 40, faixa: '40–60 mEq/dia', via: 'VO' };
    if (k >= 2.5) return { grau: 'moderada', texto: 'Hipocalemia moderada: VO se tolerar; EV se não puder ou se sintomática.', mEq: 60, faixa: '40–80 mEq', via: 'VO ou EV' };
    return { grau: 'grave', texto: 'Hipocalemia grave: EV com monitor cardíaco, de preferência em acesso central.', mEq: 80, faixa: '80–120 mEq em 24 h, reavaliando', via: 'EV' };
  }

  function infusaoK({ mEq, diluenteMl, horas, acesso, apresentacao, lim }) {
    lim = lim || DEFAULTS.limites;
    apresentacao = apresentacao || DEFAULTS.kcl191;
    const mlKcl = mEq / apresentacao.mEqPorMl;
    const volTotal = diluenteMl + mlKcl;
    const conc = (mEq / volTotal) * 1000; // mEq/L
    const vel = mEq / horas; // mEq/h
    const mlh = volTotal / horas;
    const alertas = [];
    let nivel = 'ok';
    const sobe = (n) => { const ord = { ok: 0, atencao: 1, perigo: 2 }; if (ord[n] > ord[nivel]) nivel = n; };
    if (acesso === 'periferico') {
      if (conc > lim.kPerifConcMax) { alertas.push(`Concentração ${r0(conc)} mEq/L acima de ${lim.kPerifConcMax} mEq/L em veia periférica: aumente o diluente ou use acesso central.`); sobe('perigo'); }
      else if (conc > lim.kPerifConcOk) { alertas.push(`Concentração ${r0(conc)} mEq/L: acima de ${lim.kPerifConcOk} mEq/L em veia periférica costuma causar dor e flebite. Confira o protocolo do serviço.`); sobe('atencao'); }
      if (vel > lim.kPerifVelMax) { alertas.push(`Velocidade ${b1(vel)} mEq/h acima de ${lim.kPerifVelMax} mEq/h em veia periférica.`); sobe('perigo'); }
    } else {
      if (vel > lim.kCentralVelMax) { alertas.push(`Velocidade ${b1(vel)} mEq/h acima de ${lim.kCentralVelMax} mEq/h: só em situação de risco de vida, com monitor contínuo e protocolo de UTI.`); sobe('perigo'); }
      else if (vel > lim.kCentralVelOk) { alertas.push(`Velocidade ${b1(vel)} mEq/h: acima de ${lim.kCentralVelOk} mEq/h exige monitor cardíaco contínuo.`); sobe('atencao'); }
      if (conc > lim.kCentralConcMax) { alertas.push(`Concentração ${r0(conc)} mEq/L acima de ${lim.kCentralConcMax} mEq/L.`); sobe('perigo'); }
    }
    return { mlKcl, ampolas: mlKcl / (apresentacao.ampolaMl || 10), volTotal, conc, vel, mlh, alertas, nivel };
  }

  /* ---------- Magnésio ---------- */
  function sugestaoMg(mg, { emergencia } = {}) {
    // mg/dL. Normal ~1,7–2,4 (confira o laboratório).
    if (emergencia) return { grau: 'emergência', gramas: 2, horas: 0.25, texto: 'Torsades de pointes, arritmia ou convulsão: 2 g EV em 5–15 min; pode repetir.' };
    if (!ok(mg)) return null;
    if (mg >= 1.7) return { grau: 'normal', gramas: 0, horas: 0, texto: 'Sem indicação de reposição pelo valor isolado. Em hipocalemia refratária, alvo de Mg ≥ 2 mg/dL é comum.' };
    if (mg >= 1.2) return { grau: 'leve a moderada', gramas: 2, horas: 2, texto: 'Hipomagnesemia leve a moderada: 1–2 g EV em 1–2 h (ou VO se assintomática).' };
    return { grau: 'grave', gramas: 4, horas: 4, texto: 'Hipomagnesemia grave: 4–8 g EV ao longo de 12–24 h (até 1 g/h), reavaliando.' };
  }
  function infusaoMg(gramas, apresentacao) {
    apresentacao = apresentacao || DEFAULTS.mgso4_50;
    const ml = gramas / apresentacao.gPorMl;
    return { ml, ampolas: ml / apresentacao.ampolaMl, mEq: gramas * 8.12, mmol: gramas * 4.06 };
  }

  /* ---------- Fósforo ---------- */
  function sugestaoFosforo(p, peso) {
    // mg/dL; dose EV em mmol/kg. Faixas conservadoras para enfermaria (função renal preservada);
    // protocolos de UTI/nutrição usam doses maiores. Peso limitado a 120 kg.
    if (!ok(p)) return null;
    if (p >= 2.5) return { grau: 'normal', mmolKg: [0, 0], mmol: [0, 0], texto: 'Sem indicação de reposição pelo valor isolado.' };
    let f, grau, texto;
    if (p >= 1.0) { f = [0.08, 0.16]; grau = p >= 2.0 ? 'leve' : 'moderada'; texto = 'Preferir VO se tolerar. EV se não puder ou se sintomática, em 6 h.'; }
    else { f = [0.16, 0.32]; grau = 'grave'; texto = 'Hipofosfatemia grave (< 1 mg/dL): EV em 6 h, reavaliando P, Ca, K e Mg depois. Protocolos de UTI usam até 0,64 mmol/kg.'; }
    const pesoUsado = Math.min(peso, 120);
    return { grau, mmolKg: f, mmol: [f[0] * pesoUsado, f[1] * pesoUsado].map(r1), texto };
  }

  /* ---------- Cálcio ---------- */
  function calcioSintomatico(apresentacao) {
    apresentacao = apresentacao || DEFAULTS.gluconatoCa;
    const ml = 20; // 2 ampolas
    return { ml, mgElem: ml * apresentacao.mgCaElemPorMl };
  }

  /* ---------- Sódio: Adrogué-Madias ---------- */
  const SOLUCOES = {
    sg5: { nome: 'SG 5%', na: 0, k: 0 },
    sf045: { nome: 'NaCl 0,45%', na: 77, k: 0 },
    rl: { nome: 'Ringer lactato', na: 130, k: 4 },
    sf09: { nome: 'SF 0,9%', na: 154, k: 0 },
    nacl3: { nome: 'NaCl 3%', na: 513, k: 0 }
  };

  function adrogue({ na, peso, sexo, idade, solucao, kAdicionadoPorL = 0 }) {
    const s = SOLUCOES[solucao];
    const { act, fator } = aguaCorporalTotal(peso, sexo, idade);
    const dPorL = (s.na + s.k + kAdicionadoPorL - na) / (act + 1);
    return { act, fator, dPorL };
  }

  function planoHiponatremia({ na, peso, sexo, idade, solucao, alvo24h, altoRisco, lim }) {
    lim = lim || DEFAULTS.limites;
    const limite = altoRisco ? lim.naLimite24hAltoRisco : lim.naLimite24h;
    const a = adrogue({ na, peso, sexo, idade, solucao });
    const alertas = [];
    const alvo = Math.min(alvo24h, limite);
    if (alvo24h > limite) alertas.push(`Alvo reduzido para ${limite} mEq/L em 24 h (limite ${altoRisco ? 'para alto risco de desmielinização' : 'usual'}).`);
    let litros = null, mlh = null;
    if (a.dPorL <= 0) alertas.push('Esta solução não eleva o sódio deste paciente (Na da solução ≤ Na sérico). Escolha outra.');
    else { litros = alvo / a.dPorL; mlh = (litros * 1000) / 24; }
    if (solucao === 'sf09' || solucao === 'rl') alertas.push('Se houver SIADH, SF 0,9% pode piorar o sódio. Use solução isotônica só se hipovolêmico.');
    alertas.push('A fórmula não considera diurese nem outras infusões. Dose sódio a cada 2–4 h no início (a cada 4–6 h depois).');
    alertas.push('Após corrigir a hipovolemia, a diurese aquosa pode corrigir rápido demais: vigie o débito urinário.');
    return { ...a, limite, alvo, litros, mlh, alertas };
  }

  function bolusSalina3() {
    // NaCl 3% caseiro: 890 mL SF 0,9% + 110 mL NaCl 20% ≈ 3%
    return { receita1000: { sf09: 890, nacl20: 110 }, receita150: { sf09: 133.5, nacl20: 16.5 }, receita100: { sf09: 89, nacl20: 11 } };
  }

  function planoHipernatremia({ na, peso, sexo, idade, solucao = 'sg5', alvoQueda24h = 10, perdasMlDia = 0 }) {
    const a = adrogue({ na, peso, sexo, idade, solucao });
    const deficitAgua = a.act * (na / 140 - 1); // litros
    const alertas = [];
    let litros = null, mlh = null;
    if (a.dPorL >= 0) alertas.push('Esta solução não reduz o sódio deste paciente. Escolha uma mais hipotônica.');
    else {
      litros = alvoQueda24h / -a.dPorL;
      const totalL = litros + perdasMlDia / 1000;
      mlh = (totalL * 1000) / 24;
    }
    alertas.push('Se a hipernatremia é crônica (> 48 h) ou de duração desconhecida, não reduza mais de 10–12 mEq/L em 24 h.');
    alertas.push('Some as perdas que continuam (diurese, perdas insensíveis ~800–1000 mL/dia, febre, diarreia).');
    return { ...a, deficitAgua, litros, mlh, alertas };
  }

  /* ---------- Gasometria ---------- */
  function gasometria(g) {
    const { ph, pco2, hco3, na, cl, alb, lact, po2, fio2, idade, patm = 760, tipo = 'arterial', cronica, glic, ureia, osmMedida } = g;
    const out = { passos: [], disturbios: [], alertas: [] };
    const lim = g.lim || DEFAULTS.limites;

    // 1. pH
    let estado;
    if (ph < 7.35) estado = 'acidemia';
    else if (ph > 7.45) estado = 'alcalemia';
    else estado = 'normal';
    out.estado = estado;
    out.passos.push({ t: 'pH', v: estado === 'normal' ? `pH ${b2(ph)}: dentro da faixa normal (7,35–7,45). Se pCO₂ ou HCO₃ estão alterados, pense em distúrbio misto.` : `pH ${b2(ph)}: ${estado}.` });

    // 2. Distúrbio primário
    const acMet = hco3 < 22, alcMet = hco3 > 26, acResp = pco2 > 45, alcResp = pco2 < 35;
    let primario = null;
    if (estado === 'acidemia') {
      if (acMet && acResp) primario = 'misto: acidose metabólica + respiratória';
      else if (acMet) primario = 'acidose metabólica';
      else if (acResp) primario = 'acidose respiratória';
    } else if (estado === 'alcalemia') {
      if (alcMet && alcResp) primario = 'misto: alcalose metabólica + respiratória';
      else if (alcMet) primario = 'alcalose metabólica';
      else if (alcResp) primario = 'alcalose respiratória';
    } else {
      if (acMet && alcResp) primario = 'misto: acidose metabólica + alcalose respiratória (pH normal)';
      else if (alcMet && acResp) primario = 'misto: alcalose metabólica + acidose respiratória (pH normal)';
      else if (!acMet && !alcMet && !acResp && !alcResp) primario = 'sem distúrbio ácido-base evidente';
      else primario = 'alteração isolada com pH normal: avalie distúrbio misto ou compensado';
    }
    out.primario = primario;
    out.passos.push({ t: 'Distúrbio primário', v: primario || 'indeterminado: confira os valores digitados.' });

    // 3. Compensação
    let comp = null;
    if (primario === 'acidose metabólica' || (primario && primario.startsWith('misto: acidose metabólica + alcalose'))) {
      const esp = 1.5 * hco3 + 8;
      comp = { nome: 'Winter', esperado: [esp - 2, esp + 2] };
      if (pco2 > esp + 2) { comp.conclusao = 'pCO₂ acima do esperado: acidose respiratória associada.'; out.disturbios.push('acidose respiratória associada'); }
      else if (pco2 < esp - 2) { comp.conclusao = 'pCO₂ abaixo do esperado: alcalose respiratória associada.'; out.disturbios.push('alcalose respiratória associada'); }
      else comp.conclusao = 'Compensação respiratória adequada.';
      comp.texto = `pCO₂ esperado (Winter: 1,5 × HCO₃ + 8 ± 2) = ${r0(esp - 2)}–${r0(esp + 2)} mmHg.`;
    } else if (primario === 'alcalose metabólica') {
      const esp = 0.7 * hco3 + 21;
      comp = { nome: 'Alcalose metabólica', esperado: [esp - 2, esp + 2] };
      comp.texto = `pCO₂ esperado (0,7 × HCO₃ + 21 ± 2) = ${r0(esp - 2)}–${r0(esp + 2)} mmHg.`;
      if (pco2 > esp + 2) { comp.conclusao = 'pCO₂ acima do esperado: acidose respiratória associada.'; out.disturbios.push('acidose respiratória associada'); }
      else if (pco2 < esp - 2) { comp.conclusao = 'pCO₂ abaixo do esperado: alcalose respiratória associada.'; out.disturbios.push('alcalose respiratória associada'); }
      else comp.conclusao = 'Compensação respiratória adequada.';
    } else if (primario === 'acidose respiratória') {
      const aguda = 24 + 0.1 * (pco2 - 40), cron = 24 + 0.35 * (pco2 - 40);
      comp = { nome: 'Acidose respiratória', aguda, cronica: cron };
      comp.texto = `HCO₃ esperado: aguda ≈ ${b1(aguda)} (↑1 a cada 10 mmHg); crônica ≈ ${b1(cron)} (↑3,5 a cada 10 mmHg).`;
      const alvo = cronica ? cron : aguda;
      if (hco3 > alvo + 2) { comp.conclusao = `HCO₃ acima do esperado para quadro ${cronica ? 'crônico' : 'agudo'}: alcalose metabólica associada${cronica ? '' : ' ou quadro crônico'}.`; if (cronica) out.disturbios.push('alcalose metabólica associada'); }
      else if (hco3 < alvo - 2) { comp.conclusao = `HCO₃ abaixo do esperado: acidose metabólica associada${cronica ? ' ou quadro agudo sobre crônico' : ''}.`; out.disturbios.push('acidose metabólica associada'); }
      else comp.conclusao = `Compatível com acidose respiratória ${cronica ? 'crônica' : 'aguda'}.`;
    } else if (primario === 'alcalose respiratória') {
      const aguda = 24 - 0.2 * (40 - pco2), cron = 24 - 0.4 * (40 - pco2);
      comp = { nome: 'Alcalose respiratória', aguda, cronica: cron };
      comp.texto = `HCO₃ esperado: aguda ≈ ${b1(aguda)} (↓2 a cada 10 mmHg); crônica ≈ ${b1(cron)} (↓4 a cada 10 mmHg).`;
      const alvo = cronica ? cron : aguda;
      if (hco3 < alvo - 2) { comp.conclusao = `HCO₃ abaixo do esperado para quadro ${cronica ? 'crônico' : 'agudo'}: acidose metabólica associada${cronica ? '' : ' ou quadro crônico'}.`; if (cronica) out.disturbios.push('acidose metabólica associada'); }
      else if (hco3 > alvo + 2) { comp.conclusao = 'HCO₃ acima do esperado: alcalose metabólica associada.'; out.disturbios.push('alcalose metabólica associada'); }
      else comp.conclusao = `Compatível com alcalose respiratória ${cronica ? 'crônica' : 'aguda'}.`;
    }
    out.comp = comp;
    if (comp) out.passos.push({ t: 'Compensação', v: comp.texto + ' ' + comp.conclusao });

    // 4. Ânion gap
    if (ok(na) && ok(cl)) {
      const ag = na - (cl + hco3);
      const agc = ok(alb) ? ag + 2.5 * (4 - alb) : ag;
      const agN = lim.agNormal;
      out.ag = ag; out.agc = agc;
      let txt = `AG = Na − (Cl + HCO₃) = ${b1(ag)}`;
      if (ok(alb)) txt += `; corrigido pela albumina (+2,5 por g/dL abaixo de 4) = ${b1(agc)}`;
      txt += ` (normal ≈ ${agN}; confira o laboratório).`;
      if (!ok(alb)) txt += ' Sem albumina, o AG pode estar subestimado em hipoalbuminêmicos.';
      const alto = agc > agN + 2;
      out.agAlto = alto;
      if (alto) {
        txt += ' AG elevado.';
        const dd = (agc - agN) / (24 - hco3);
        out.deltaDelta = dd;
        if (hco3 < 24) {
          txt += ` Delta-delta = (AGc − ${agN}) / (24 − HCO₃) = ${b1(dd)}: `;
          if (dd < 1) { txt += 'abaixo de 1, acidose de AG normal (hiperclorêmica) associada.'; out.disturbios.push('acidose metabólica de AG normal associada'); }
          else if (dd > 2) { txt += 'acima de 2, alcalose metabólica associada.'; out.disturbios.push('alcalose metabólica associada'); }
          else txt += 'entre 1 e 2, acidose de AG elevado isolada.';
        } else {
          txt += ' AG elevado com HCO₃ normal ou alto: considere acidose de AG alto + alcalose metabólica.';
          out.disturbios.push('acidose de AG elevado mascarada por alcalose metabólica');
        }
      } else if (acMet) txt += ' Acidose metabólica de AG normal (hiperclorêmica).';
      out.passos.push({ t: 'Ânion gap', v: txt });
    }

    // 5. Osmolar gap
    if (ok(osmMedida) && ok(na) && ok(glic) && ok(ureia)) {
      const calc = osmolaridade(na, glic, ureia);
      const gap = osmMedida - calc;
      out.osmGap = gap;
      out.passos.push({ t: 'Gap osmolar', v: `Osm calculada = 2Na + glicose/18 + ureia/6 = ${r0(calc)}; gap = ${r0(gap)}${gap > 10 ? ': elevado (> 10). Pense em álcoois tóxicos (metanol, etilenoglicol), etanol, manitol.' : ' (normal até ~10).'}` });
    }

    // 6. Oxigenação
    if (tipo === 'arterial' && ok(po2) && ok(fio2)) {
      const fi = fio2 > 1 ? fio2 / 100 : fio2;
      const pf = po2 / fi;
      const pao2 = fi * (patm - 47) - pco2 / 0.8;
      const grad = pao2 - po2;
      out.pf = pf; out.gradAa = grad;
      let t = `P/F = ${r0(pf)}`;
      if (pf <= 100) t += ' (≤ 100: hipoxemia grave)';
      else if (pf <= 200) t += ' (101–200: moderada)';
      else if (pf <= 300) t += ' (201–300: leve)';
      t += '.';
      if (ok(idade)) {
        const esp = idade / 4 + 4;
        out.gradEsperado = esp;
        t += ` Gradiente A-a = ${r0(grad)} mmHg (esperado ≈ idade/4 + 4 = ${r0(esp)}${fi > 0.21 ? '; com FiO₂ alta o gradiente sobe e perde precisão' : ''}).`;
        if (grad > esp + 5 && fi <= 0.21) t += ' Aumentado: distúrbio V/Q, shunt ou difusão.';
        else if (fi <= 0.21 && pco2 > 45) t += ' Normal com hipercapnia: hipoventilação.';
      } else t += ` Gradiente A-a = ${r0(grad)} mmHg.`;
      out.passos.push({ t: 'Oxigenação', v: t });
    }
    if (tipo === 'venosa') out.alertas.push('Gasometria venosa: pH ~0,03–0,04 menor e HCO₃ ~1–2 maior que o arterial; pCO₂ venoso só ajuda para afastar hipercapnia (se ≤ 45); pO₂ venoso não avalia oxigenação.');

    // 7. Lactato
    if (ok(lact)) {
      out.passos.push({ t: 'Lactato', v: lact >= 4 ? `Lactato ${b1(lact)} mmol/L: muito elevado (≥ 4).` : lact > 2 ? `Lactato ${b1(lact)} mmol/L: elevado (> 2).` : `Lactato ${b1(lact)} mmol/L: normal.` });
    }

    // Resumo
    const partes = [];
    if (primario) partes.push(primario);
    if (out.agAlto && primario && primario.includes('acidose metabólica')) partes[0] = partes[0].replace('acidose metabólica', 'acidose metabólica de AG elevado');
    else if (out.ag !== undefined && !out.agAlto && primario === 'acidose metabólica') partes[0] = 'acidose metabólica de AG normal';
    for (const d of out.disturbios) if (!partes.some((p) => p.includes(d))) partes.push(d);
    out.resumo = partes.join(' + ');
    return out;
  }

  /* ---------- ECG ---------- */
  function fcPorRR(rrMs) { return 60000 / rrMs; }
  function qtc(qtMs, fc) {
    const rr = 60 / fc; // s
    return {
      bazett: qtMs / Math.sqrt(rr),
      fridericia: qtMs / Math.cbrt(rr),
      framingham: qtMs + 154 * (1 - rr),
      hodges: qtMs + 1.75 * (fc - 60)
    };
  }
  function qtModificadoQRSLargo(qtMs, qrsMs) { return qtMs - 0.5 * qrsMs; } // Bogossian
  function classificaQTc(v, sexo) {
    const lim = sexo === 'F' ? 460 : 450;
    if (v >= 500) return { nivel: 'perigo', texto: '≥ 500 ms: alto risco de torsades. Suspenda fármacos que prolongam QT, corrija K e Mg.' };
    if (v > lim) return { nivel: 'atencao', texto: `Prolongado (> ${lim} ms).` };
    if (v < 340) return { nivel: 'atencao', texto: 'Curto (< 340 ms): pense em hipercalcemia, digital, QT curto congênito.' };
    return { nivel: 'ok', texto: 'Normal.' };
  }
  function eixo(di, avf, dii) {
    // polaridade predominante: +1, -1 (0 = isodifásico)
    if (di > 0 && avf >= 0) return { faixa: 'normal (0 a +90°)', nivel: 'ok' };
    if (di > 0 && avf < 0) {
      if (dii >= 0) return { faixa: 'normal (0 a −30°)', nivel: 'ok' };
      return { faixa: 'desvio para a esquerda (< −30°): BDAS, IAM inferior, HVE', nivel: 'atencao' };
    }
    if (di < 0 && avf > 0) return { faixa: 'desvio para a direita (> +90°): BDPI, sobrecarga de VD, TEP, inversão de eletrodos', nivel: 'atencao' };
    if (di < 0 && avf < 0) return { faixa: 'eixo extremo (−90 a ±180°): ritmo ventricular, troca de eletrodos', nivel: 'perigo' };
    return { faixa: 'indeterminado (derivação isodifásica): procure a derivação isodifásica; o eixo é perpendicular a ela', nivel: 'atencao' };
  }

  /* ---------- Escores ---------- */
  function news2(p) {
    let s = 0; const det = []; let algum3 = false;
    const add = (nome, v) => { s += v; det.push([nome, v]); if (v === 3) algum3 = true; };
    const fr = p.fr; add('FR', fr <= 8 ? 3 : fr <= 11 ? 1 : fr <= 20 ? 0 : fr <= 24 ? 2 : 3);
    const sp = p.spo2;
    if (p.escala2) {
      let v;
      if (sp <= 83) v = 3; else if (sp <= 85) v = 2; else if (sp <= 87) v = 1;
      else if (sp <= 92) v = 0;
      else if (!p.o2) v = 0;
      else v = sp <= 94 ? 1 : sp <= 96 ? 2 : 3;
      add('SpO₂ (escala 2)', v);
    } else add('SpO₂', sp <= 91 ? 3 : sp <= 93 ? 2 : sp <= 95 ? 1 : 0);
    add('O₂ suplementar', p.o2 ? 2 : 0);
    const pas = p.pas; add('PAS', pas <= 90 ? 3 : pas <= 100 ? 2 : pas <= 110 ? 1 : pas <= 219 ? 0 : 3);
    const fc = p.fc; add('FC', fc <= 40 ? 3 : fc <= 50 ? 1 : fc <= 90 ? 0 : fc <= 110 ? 1 : fc <= 130 ? 2 : 3);
    add('Consciência', p.alerta ? 0 : 3);
    const t = p.temp; add('Temperatura', t <= 35 ? 3 : t <= 36 ? 1 : t <= 38 ? 0 : t <= 39 ? 1 : 2);
    let risco;
    if (s >= 7) risco = 'alto: avaliação de emergência, considerar UTI';
    else if (s >= 5) risco = 'médio: avaliação médica urgente';
    else if (algum3) risco = 'baixo-médio (um parâmetro com 3): avaliação médica urgente';
    else risco = 'baixo';
    return { total: s, det, risco, nivel: s >= 7 ? 'perigo' : (s >= 5 || algum3) ? 'atencao' : 'ok' };
  }

  function qsofa(p) { const s = (p.fr >= 22) + (p.pas <= 100) + (!!p.mental); return { total: s, nivel: s >= 2 ? 'perigo' : 'ok', texto: s >= 2 ? '≥ 2: maior risco de desfecho ruim; investigue disfunção orgânica (SOFA). Não serve como triagem isolada de sepse.' : '< 2: não afasta sepse.' }; }

  function curb65(p) {
    // ureia em mg/dL (> 43 mg/dL ≈ 7 mmol/L)
    const s = (!!p.confusao) + (p.ureia > 43) + (p.fr >= 30) + (p.pas < 90 || p.pad <= 60) + (p.idade >= 65);
    const t = s <= 1 ? 'baixo risco: considerar tratamento ambulatorial' : s === 2 ? 'risco intermediário: considerar internação' : 'alto risco: internação; 4–5 considerar UTI';
    return { total: s, texto: t, nivel: s >= 3 ? 'perigo' : s === 2 ? 'atencao' : 'ok' };
  }

  function wellsTEP(p) {
    const s = (p.tvp ? 3 : 0) + (p.altMenos ? 3 : 0) + (p.fc100 ? 1.5 : 0) + (p.imob ? 1.5 : 0) + (p.previo ? 1.5 : 0) + (p.hemoptise ? 1 : 0) + (p.cancer ? 1 : 0);
    return { total: s, dois: s > 4 ? 'TEP provável (> 4): angiotomografia' : 'TEP improvável (≤ 4): D-dímero', tres: s > 6 ? 'alta' : s >= 2 ? 'moderada' : 'baixa', nivel: s > 4 ? 'atencao' : 'ok' };
  }

  function wellsTVP(p) {
    const itens = ['cancer', 'paralisia', 'acamado', 'dorTrajeto', 'edemaMembro', 'panturrilha3', 'cacifo', 'colaterais', 'previa'];
    let s = itens.reduce((a, k) => a + (p[k] ? 1 : 0), 0);
    if (p.altTao) s -= 2;
    return { total: s, texto: s >= 2 ? 'TVP provável (≥ 2): Doppler' : 'TVP improvável (< 2): D-dímero', nivel: s >= 2 ? 'atencao' : 'ok' };
  }

  /* Pádua (risco de TEV no paciente clínico internado). ≥ 4: alto risco. */
  const PADUA_PESOS = { cancer: 3, tevPrevio: 3, mobilidade: 3, trombofilia: 3, trauma: 2, idade70: 1, icIr: 1, iamAvc: 1, infeccao: 1, obesidade: 1, hormonio: 1 };
  function padua(p) {
    const total = Object.keys(PADUA_PESOS).reduce((a, k) => a + (p[k] ? PADUA_PESOS[k] : 0), 0);
    return { total, alto: total >= 4, nivel: total >= 4 ? 'atencao' : 'ok' };
  }

  /* Déficit total de ferro (Ganzoni): peso × (Hb alvo − Hb atual) × 2,4 + reserva.
     Reserva: 500 mg no adulto (15 mg/kg se peso < 35 kg). */
  function ferroGanzoni(peso, hbAtual, hbAlvo, reserva) {
    if (!(peso > 0) || !(hbAtual >= 0) || !(hbAlvo > 0)) return NaN;
    const res = reserva != null ? reserva : (peso < 35 ? peso * 15 : 500);
    return Math.max(0, peso * (hbAlvo - hbAtual) * 2.4 + res);
  }

  /* Faixas de ajuste renal escritas como '> 50', '< 30', '30–60', '≥ 30'.
     Devolve {min, max} em mL/min, com minEx/maxEx para os limites abertos, ou null. */
  function faixaRenal(rotulo) {
    const t = String(rotulo == null ? '' : rotulo).replace(',', '.');
    let m = t.match(/^\s*([<>\u2264\u2265])\s*(\d+(?:\.\d+)?)/);
    if (m) {
      const v = Number(m[2]);
      if (m[1] === '>') return { min: v, max: Infinity, minEx: true };
      if (m[1] === '\u2265') return { min: v, max: Infinity };
      if (m[1] === '<') return { min: 0, max: v, maxEx: true };
      return { min: 0, max: v };
    }
    m = t.match(/^\s*(\d+(?:\.\d+)?)\s*[\u2013-]\s*(\d+(?:\.\d+)?)/);
    if (m) return { min: Number(m[1]), max: Number(m[2]) };
    return null;
  }
  function casaFaixa(rotulo, clcr) {
    const f = faixaRenal(rotulo);
    if (!f || !(clcr >= 0)) return false;
    if (f.minEx ? clcr <= f.min : clcr < f.min) return false;
    if (f.maxEx ? clcr >= f.max : clcr > f.max) return false;
    return true;
  }
  /* Índice da faixa que vale para este clearance. Sem encaixe exato, arredonda
     para baixo (dose mais conservadora). Devolve -1 se nenhuma faixa numérica serve. */
  function escolheFaixa(faixas, clcr) {
    if (!Array.isArray(faixas) || !(clcr >= 0)) return -1;
    const rotulos = faixas.map((f) => (Array.isArray(f) ? f[0] : f));
    let i = rotulos.findIndex((r) => casaFaixa(r, clcr));
    if (i < 0) i = rotulos.findIndex((r) => casaFaixa(r, Math.floor(clcr)));
    return i;
  }
  /* Índice da faixa de função renal normal: a de maior limite inferior. */
  function faixaNormal(faixas) {
    let melhor = -1, alvo = -Infinity;
    (faixas || []).forEach((f, i) => {
      const r = faixaRenal(Array.isArray(f) ? f[0] : f);
      if (r && r.min > alvo) { alvo = r.min; melhor = i; }
    });
    return melhor;
  }

  /* ---------------- soros e gotejamento ----------------
     Necessidade hídrica de manutenção no adulto. Holliday-Segar (regra 100/50/20 por dia)
     e a regra prática de 25–30 mL/kg/dia, que costuma ser menor e mais segura em adulto.
     Eletrólitos de manutenção: Na 1–2 mEq/kg/dia, K 0,5–1 mEq/kg/dia (se diurese e K séricos normais). */
  function manutencaoHidrica(peso) {
    if (!(peso > 0)) return null;
    let hs;
    if (peso <= 10) hs = peso * 100;
    else if (peso <= 20) hs = 1000 + (peso - 10) * 50;
    else hs = 1500 + (peso - 20) * 20;
    return {
      hollidaySegar: hs,
      regraMin: peso * 25,
      regraMax: peso * 30,
      mlhHS: hs / 24,
      mlhMin: peso * 25 / 24,
      mlhMax: peso * 30 / 24,
      naMin: peso * 1, naMax: peso * 2,
      kMin: peso * 0.5, kMax: peso * 1
    };
  }

  /* Gotejamento por gravidade: equipo macrogotas 20 gotas/mL, microgotas 60 gotas/mL. */
  function gotas(mlh) {
    return { macro: mlh / 3, micro: mlh };
  }
  function velocidade({ volume, horas }) {
    if (!(horas > 0)) return NaN;
    return volume / horas;
  }
  function tempoInfusao({ volume, mlh }) {
    if (!(mlh > 0)) return NaN;
    return volume / mlh;
  }

  /* ---------------- infusões contínuas ----------------
     Concentração em µg/mL (ou UI/mL para insulina, heparina e vasopressina).
     Unidades aceitas: mcg/kg/min, mcg/min, mg/h, mg/kg/h, UI/h, UI/min, UI/kg/h. */
  const UNIDADES = {
    'mcg/kg/min': { porHora: (d, peso) => d * peso * 60, ui: false },
    'mcg/min': { porHora: (d) => d * 60, ui: false },
    'mg/h': { porHora: (d) => d * 1000, ui: false },
    'mg/kg/h': { porHora: (d, peso) => d * peso * 1000, ui: false },
    'UI/h': { porHora: (d) => d, ui: true },
    'UI/min': { porHora: (d) => d * 60, ui: true },
    'UI/kg/h': { porHora: (d, peso) => d * peso, ui: true }
  };

  /* Concentração da solução: massa total (mg, ou UI) em volume total (mL).
     volumeTotal = diluente + volume das ampolas, quando o preparo soma as ampolas ao soro. */
  function concentracao({ massaAmp, ampolas, mlAmp, diluenteMl, somaAmpolas = true }) {
    const massa = massaAmp * ampolas;                       // mg (ou UI)
    const vol = diluenteMl + (somaAmpolas ? mlAmp * ampolas : 0);
    if (!(vol > 0)) return { volTotal: 0, porMl: NaN };
    return { volTotal: vol, porMl: massa / vol, massa };     // mg/mL (ou UI/mL)
  }

  /* dose -> mL/h. concPorMl em mg/mL para fármacos em massa, UI/mL para os em unidade. */
  function doseParaMlh({ dose, unidade, peso, concPorMl }) {
    const u = UNIDADES[unidade];
    if (!u || !(concPorMl > 0)) return NaN;
    const porHora = u.porHora(dose, peso);                   // µg/h ou UI/h
    const concHora = u.ui ? concPorMl : concPorMl * 1000;    // UI/mL ou µg/mL
    return porHora / concHora;
  }

  /* mL/h -> dose, na mesma unidade. */
  function mlhParaDose({ mlh, unidade, peso, concPorMl }) {
    const u = UNIDADES[unidade];
    if (!u || !(concPorMl > 0)) return NaN;
    const concHora = u.ui ? concPorMl : concPorMl * 1000;
    const porHora = mlh * concHora;
    if (unidade === 'mcg/kg/min') return porHora / (peso * 60);
    if (unidade === 'mcg/min') return porHora / 60;
    if (unidade === 'mg/h') return porHora / 1000;
    if (unidade === 'mg/kg/h') return porHora / (peso * 1000);
    if (unidade === 'UI/h') return porHora;
    if (unidade === 'UI/min') return porHora / 60;
    if (unidade === 'UI/kg/h') return porHora / peso;
    return NaN;
  }

  function cha2ds2va(p) {
    const s = (p.ic ? 1 : 0) + (p.has ? 1 : 0) + (p.idade >= 75 ? 2 : p.idade >= 65 ? 1 : 0) + (p.dm ? 1 : 0) + (p.avc ? 2 : 0) + (p.vasc ? 1 : 0);
    const vasc = s + (p.sexo === 'F' ? 1 : 0);
    return { va: s, vasc, texto: s >= 2 ? 'CHA₂DS₂-VA ≥ 2: anticoagulação recomendada' : s === 1 ? 'CHA₂DS₂-VA = 1: considerar anticoagulação' : 'CHA₂DS₂-VA = 0: anticoagulação não indicada pelo escore', nivel: s >= 2 ? 'atencao' : 'ok' };
  }

  function hasbled(p) {
    const k = ['has', 'renal', 'hepatica', 'avc', 'sangramento', 'inrLabil', 'idoso', 'drogas', 'alcool'];
    const s = k.reduce((a, x) => a + (p[x] ? 1 : 0), 0);
    return { total: s, texto: s >= 3 ? 'Alto risco de sangramento (≥ 3): corrija fatores modificáveis e reavalie com frequência. Não contraindica anticoagulação por si só.' : 'Risco não elevado pelo escore.', nivel: s >= 3 ? 'atencao' : 'ok' };
  }

  function childPugh(p) {
    const b = p.bili < 2 ? 1 : p.bili <= 3 ? 2 : 3;
    const a = p.alb > 3.5 ? 1 : p.alb >= 2.8 ? 2 : 3;
    const i = p.inr < 1.7 ? 1 : p.inr <= 2.3 ? 2 : 3;
    const s = b + a + i + p.ascite + p.encef; // ascite/encef: 1,2,3
    const cls = s <= 6 ? 'A' : s <= 9 ? 'B' : 'C';
    return { total: s, classe: cls, nivel: cls === 'C' ? 'perigo' : cls === 'B' ? 'atencao' : 'ok' };
  }

  function meldNa(p) {
    let cr = p.dialise ? 4 : clamp(p.cr, 1, 4);
    const bili = Math.max(1, p.bili), inr = Math.max(1, p.inr);
    let meld = 0.957 * Math.log(cr) + 0.378 * Math.log(bili) + 1.12 * Math.log(inr) + 0.643;
    meld = Math.round(meld * 10); // OPTN: arredonda a 1 casa e multiplica por 10
    let final = meld;
    if (meld > 11) {
      const na = clamp(p.na, 125, 137);
      final = meld + 1.32 * (137 - na) - 0.033 * meld * (137 - na);
    }
    return { meld, meldNa: Math.round(final) };
  }

  function glasgow(o, v, m) { const s = o + v + m; return { total: s, nivel: s <= 8 ? 'perigo' : s <= 12 ? 'atencao' : 'ok', texto: s <= 8 ? '≤ 8: grave; considere proteção de via aérea.' : s <= 12 ? '9–12: moderado.' : '13–15: leve.' }; }

  /* ---------- Conversões ---------- */
  const CORTICOIDES = {
    hidrocortisona: { nome: 'Hidrocortisona', eq: 20 },
    prednisona: { nome: 'Prednisona', eq: 5 },
    prednisolona: { nome: 'Prednisolona', eq: 5 },
    metilprednisolona: { nome: 'Metilprednisolona', eq: 4 },
    dexametasona: { nome: 'Dexametasona', eq: 0.75 }
  };
  function converteCorticoide(dose, de, para) { return (dose / CORTICOIDES[de].eq) * CORTICOIDES[para].eq; }

  // Fatores em equivalentes de morfina oral (CDC 2022). Metadona fora: conversão não linear.
  const OPIOIDES = {
    morfinaVO: { nome: 'Morfina VO (mg)', f: 1 },
    morfinaEV: { nome: 'Morfina EV/SC (mg)', f: 3 },
    oxicodonaVO: { nome: 'Oxicodona VO (mg)', f: 1.5 },
    tramadolVO: { nome: 'Tramadol VO (mg)', f: 0.2 },
    codeinaVO: { nome: 'Codeína VO (mg)', f: 0.15 },
    hidromorfonaVO: { nome: 'Hidromorfona VO (mg)', f: 5 },
    tapentadolVO: { nome: 'Tapentadol VO (mg)', f: 0.4 },
    fentanilTD: { nome: 'Fentanil transdérmico (µg/h)', f: 2.4 }
  };
  function converteOpioide(doseDia, de, para, reducao = 0.3) {
    const mme = doseDia * OPIOIDES[de].f;
    const bruto = mme / OPIOIDES[para].f;
    return { mme, bruto, ajustado: bruto * (1 - reducao) };
  }

  const Calc = {
    DEFAULTS, SOLUCOES, CORTICOIDES, OPIOIDES,
    r0, r1, clamp,
    aguaCorporalTotal, pesoIdeal, pesoAjustado, imc, cockcroftGault, ckdEpi2021,
    calcioCorrigido, sodioCorrigidoGlicose, osmolaridade,
    sugestaoK, infusaoK, sugestaoMg, infusaoMg, sugestaoFosforo, calcioSintomatico,
    adrogue, planoHiponatremia, bolusSalina3, planoHipernatremia,
    gasometria,
    fcPorRR, qtc, qtModificadoQRSLargo, classificaQTc, eixo,
    news2, qsofa, curb65, wellsTEP, wellsTVP, padua,
    UNIDADES, concentracao, doseParaMlh, mlhParaDose,
    manutencaoHidrica, gotas, velocidade, tempoInfusao, ferroGanzoni,
    faixaRenal, casaFaixa, escolheFaixa, faixaNormal, cha2ds2va, hasbled, childPugh, meldNa, glasgow,
    converteCorticoide, converteOpioide
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Calc;
  else root.Calc = Calc;
})(typeof self !== 'undefined' ? self : this);
