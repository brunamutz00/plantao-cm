// Testes do núcleo de cálculo. Rodar: node tests/calc.test.js
const assert = require('assert');
const C = require('../calc.js');

let n = 0, falhas = 0;
function t(nome, fn) {
  n++;
  try { fn(); } catch (e) { falhas++; console.error('✗', nome, '\n  ', e.message); }
}
const perto = (a, b, tol = 0.5, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} esperado ${b} ± ${tol}, obtido ${a}`);

/* Função renal */
t('Cockcroft-Gault homem 60a 70kg Cr 1', () => perto(C.cockcroftGault(60, 70, 1, 'M'), 77.8, 0.1));
t('Cockcroft-Gault mulher aplica 0,85', () => perto(C.cockcroftGault(60, 70, 1, 'F'), 66.1, 0.1));
t('CKD-EPI 2021 homem 50a Cr 1,0 ≈ 92', () => perto(C.ckdEpi2021(1.0, 50, 'M'), 91.7, 0.5));
t('CKD-EPI 2021 mulher 50a Cr 0,7 ≈ 104', () => perto(C.ckdEpi2021(0.7, 50, 'F'), 105.8, 1));

/* Correções */
t('Cálcio corrigido', () => perto(C.calcioCorrigido(7.6, 2.0), 9.2, 0.01));
t('Na corrigido pela glicose (Katz)', () => perto(C.sodioCorrigidoGlicose(130, 600).katz, 138, 0.01));
t('Osmolaridade', () => perto(C.osmolaridade(140, 90, 30), 290, 0.01));
t('Peso ideal homem 175 cm', () => perto(C.pesoIdeal(175, 'M'), 70.6, 0.1));

/* Potássio */
t('KCl 19,1% 25,6 mEq em 500 mL / 4 h periférico = ok', () => {
  const r = C.infusaoK({ mEq: 25.6, diluenteMl: 500, horas: 4, acesso: 'periferico' });
  perto(r.mlKcl, 10, 0.01); perto(r.conc, 50.2, 0.2); perto(r.vel, 6.4, 0.01);
  assert.strictEqual(r.nivel, 'ok');
});
t('KCl 38,4 mEq em 500 mL periférico (75 mEq/L) = atenção', () => {
  assert.strictEqual(C.infusaoK({ mEq: 38.4, diluenteMl: 500, horas: 6, acesso: 'periferico' }).nivel, 'atencao');
});
t('KCl 40 mEq em 100 mL / 1 h periférico = perigo', () => {
  const r = C.infusaoK({ mEq: 40, diluenteMl: 100, horas: 1, acesso: 'periferico' });
  assert.strictEqual(r.nivel, 'perigo');
});
t('KCl 20 mEq em 1000 mL / 4 h periférico = ok', () => {
  assert.strictEqual(C.infusaoK({ mEq: 20, diluenteMl: 1000, horas: 4, acesso: 'periferico' }).nivel, 'ok');
});
t('KCl central 20 mEq/h = atenção, 30 mEq/h = perigo', () => {
  assert.strictEqual(C.infusaoK({ mEq: 40, diluenteMl: 250, horas: 2, acesso: 'central' }).nivel, 'atencao');
  assert.strictEqual(C.infusaoK({ mEq: 60, diluenteMl: 250, horas: 2, acesso: 'central' }).nivel, 'perigo');
});
t('Faixas de K', () => {
  assert.strictEqual(C.sugestaoK(3.2).grau, 'leve');
  assert.strictEqual(C.sugestaoK(2.7).grau, 'moderada');
  assert.strictEqual(C.sugestaoK(2.3).grau, 'grave');
  assert.strictEqual(C.sugestaoK(4).mEq, 0);
});

/* Magnésio e fósforo */
t('MgSO₄ 50%: 2 g = 4 mL', () => perto(C.infusaoMg(2).ml, 4, 0.001));
t('MgSO₄ 10%: 2 g = 20 mL', () => perto(C.infusaoMg(2, C.DEFAULTS.mgso4_10).ml, 20, 0.001));
t('Mg 1,0 = grave', () => assert.strictEqual(C.sugestaoMg(1.0).grau, 'grave'));
t('Fósforo 0,8 mg/dL 70 kg', () => {
  const r = C.sugestaoFosforo(0.8, 70);
  assert.strictEqual(r.grau, 'grave'); perto(r.mmol[0], 11.2, 0.1); perto(r.mmol[1], 22.4, 0.1);
  assert.strictEqual(C.sugestaoFosforo(1.5, 70).grau, 'moderada');
});
t('Gluconato de Ca 20 mL = 186 mg Ca elementar', () => perto(C.calcioSintomatico().mgElem, 186, 0.1));

/* Sódio */
t('Adrogué: Na 110, homem 50a 70 kg, NaCl 3% ≈ +9,4/L', () => {
  perto(C.adrogue({ na: 110, peso: 70, sexo: 'M', idade: 50, solucao: 'nacl3' }).dPorL, 9.37, 0.02);
});
t('Hiponatremia: alto risco limita a 8', () => {
  const r = C.planoHiponatremia({ na: 110, peso: 70, sexo: 'M', idade: 50, solucao: 'nacl3', alvo24h: 12, altoRisco: true });
  assert.strictEqual(r.alvo, 8); perto(r.litros, 0.854, 0.01); perto(r.mlh, 35.6, 0.3);
});
t('Hiponatremia: SG 5% não eleva', () => {
  const r = C.planoHiponatremia({ na: 120, peso: 70, sexo: 'M', idade: 50, solucao: 'sg5', alvo24h: 6, altoRisco: false });
  assert.strictEqual(r.litros, null);
});
t('Receita NaCl 3% caseiro ≈ 3 g/100 mL', () => {
  const r = C.bolusSalina3().receita1000; perto((r.sf09 * 0.009 + r.nacl20 * 0.2) / 10, 3, 0.01);
});
t('Hipernatremia: Na 160 homem 70 kg 50a SG5%', () => {
  const r = C.planoHipernatremia({ na: 160, peso: 70, sexo: 'M', idade: 50 });
  perto(r.deficitAgua, 6, 0.01); perto(r.dPorL, -3.72, 0.01); perto(r.litros, 2.69, 0.02);
});

/* Gasometria */
t('Acidose metabólica AG alto compensada (CAD)', () => {
  const g = C.gasometria({ ph: 7.25, pco2: 26, hco3: 12, na: 140, cl: 104, alb: 4 });
  assert.strictEqual(g.primario, 'acidose metabólica');
  assert.ok(g.comp.conclusao.includes('adequada'));
  perto(g.ag, 24, 0.01); assert.ok(g.agAlto); perto(g.deltaDelta, 1, 0.01);
  assert.ok(g.resumo.startsWith('acidose metabólica de AG elevado'));
});
t('AG corrigido pela albumina', () => {
  const g = C.gasometria({ ph: 7.3, pco2: 30, hco3: 16, na: 140, cl: 112, alb: 2 });
  perto(g.ag, 12, 0.01); perto(g.agc, 17, 0.01); assert.ok(g.agAlto);
});
t('Acidose metabólica com acidose respiratória associada', () => {
  const g = C.gasometria({ ph: 7.1, pco2: 40, hco3: 12, na: 140, cl: 110 });
  assert.ok(g.disturbios.includes('acidose respiratória associada'));
});
t('Acidose hiperclorêmica (AG normal)', () => {
  const g = C.gasometria({ ph: 7.3, pco2: 31, hco3: 15, na: 138, cl: 113, alb: 4 });
  assert.strictEqual(g.agAlto, false); assert.strictEqual(g.resumo, 'acidose metabólica de AG normal');
});
t('Delta-delta > 2: alcalose metabólica associada', () => {
  const g = C.gasometria({ ph: 7.38, pco2: 34, hco3: 20, na: 140, cl: 90, alb: 4 });
  assert.ok(g.deltaDelta > 2); assert.ok(g.disturbios.includes('alcalose metabólica associada'));
});
t('Acidose respiratória aguda', () => {
  const g = C.gasometria({ ph: 7.24, pco2: 60, hco3: 26 });
  assert.strictEqual(g.primario, 'acidose respiratória'); perto(g.comp.aguda, 26, 0.01);
  assert.ok(g.comp.conclusao.includes('aguda'));
});
t('Acidose respiratória crônica (DPOC)', () => {
  const g = C.gasometria({ ph: 7.36, pco2: 60, hco3: 31, cronica: true });
  // pH 7,36 normal: classificado como alteração com pH normal
  assert.ok(g.primario.includes('misto') || g.primario.includes('pH normal'));
});
t('Alcalose metabólica compensada', () => {
  const g = C.gasometria({ ph: 7.5, pco2: 48, hco3: 36 });
  assert.strictEqual(g.primario, 'alcalose metabólica'); assert.ok(g.comp.conclusao.includes('adequada'));
});
t('Oxigenação: P/F e gradiente A-a em ar ambiente', () => {
  const g = C.gasometria({ ph: 7.45, pco2: 32, hco3: 22, po2: 60, fio2: 21, idade: 40 });
  perto(g.pf, 285.7, 0.1); perto(g.gradAa, 149.7 - 40 - 60, 0.2); // PAO2 = 0,21×713 − 40
});
t('Gap osmolar', () => {
  const g = C.gasometria({ ph: 7.2, pco2: 25, hco3: 10, na: 140, cl: 100, glic: 90, ureia: 30, osmMedida: 320 });
  perto(g.osmGap, 30, 0.01);
});

/* ECG */
t('QTc Bazett FC 60 = QT', () => perto(C.qtc(400, 60).bazett, 400, 0.01));
t('QTc Bazett FC 100', () => perto(C.qtc(400, 100).bazett, 516.4, 0.2));
t('QTc Fridericia FC 100', () => perto(C.qtc(400, 100).fridericia, 474.4, 0.2));
t('QTc Framingham FC 100', () => perto(C.qtc(400, 100).framingham, 461.6, 0.1));
t('Classifica QTc', () => {
  assert.strictEqual(C.classificaQTc(510, 'M').nivel, 'perigo');
  assert.strictEqual(C.classificaQTc(455, 'M').nivel, 'atencao');
  assert.strictEqual(C.classificaQTc(455, 'F').nivel, 'ok');
});
t('Eixo', () => {
  assert.ok(C.eixo(1, 1, 1).faixa.startsWith('normal'));
  assert.ok(C.eixo(1, -1, 1).faixa.startsWith('normal'));
  assert.ok(C.eixo(1, -1, -1).faixa.startsWith('desvio para a esquerda'));
  assert.ok(C.eixo(-1, 1, 1).faixa.startsWith('desvio para a direita'));
  assert.ok(C.eixo(-1, -1, -1).faixa.startsWith('eixo extremo'));
});
t('FC por RR 800 ms = 75', () => perto(C.fcPorRR(800), 75, 0.01));

/* Escores */
t('NEWS2 normal = 0', () => assert.strictEqual(C.news2({ fr: 16, spo2: 97, o2: false, pas: 120, fc: 80, alerta: true, temp: 37 }).total, 0));
t('NEWS2 grave', () => {
  const r = C.news2({ fr: 26, spo2: 90, o2: true, pas: 88, fc: 135, alerta: false, temp: 39.5 });
  assert.strictEqual(r.total, 3 + 3 + 2 + 3 + 3 + 3 + 2); assert.strictEqual(r.nivel, 'perigo');
});
t('NEWS2 escala 2: SpO₂ 90% em O₂ = 0', () => {
  const r = C.news2({ fr: 16, spo2: 90, o2: true, escala2: true, pas: 120, fc: 80, alerta: true, temp: 37 });
  assert.strictEqual(r.total, 2);
});
t('qSOFA 2', () => assert.strictEqual(C.qsofa({ fr: 24, pas: 95, mental: false }).total, 2));
t('CURB-65', () => assert.strictEqual(C.curb65({ confusao: true, ureia: 50, fr: 32, pas: 85, pad: 50, idade: 70 }).total, 5));
t('Wells TEP', () => assert.strictEqual(C.wellsTEP({ tvp: true, altMenos: true, fc100: true }).total, 7.5));
t('Wells TVP com diagnóstico alternativo', () => assert.strictEqual(C.wellsTVP({ cancer: true, edemaMembro: true, altTao: true }).total, 0));
t('CHA₂DS₂-VA / VASc', () => {
  const r = C.cha2ds2va({ ic: true, has: true, idade: 76, dm: false, avc: false, vasc: false, sexo: 'F' });
  assert.strictEqual(r.va, 4); assert.strictEqual(r.vasc, 5);
});
t('HAS-BLED', () => assert.strictEqual(C.hasbled({ has: true, idoso: true, drogas: true }).total, 3));
t('Child-Pugh B', () => {
  const r = C.childPugh({ bili: 2.5, alb: 3.0, inr: 1.5, ascite: 2, encef: 1 });
  assert.strictEqual(r.total, 8); assert.strictEqual(r.classe, 'B');
});
t('MELD mínimo = 6', () => assert.strictEqual(C.meldNa({ cr: 1, bili: 1, inr: 1, na: 140 }).meld, 6));
t('MELD-Na exemplo', () => {
  const r = C.meldNa({ cr: 2, bili: 3, inr: 1.5, na: 130 });
  assert.strictEqual(r.meld, 22); assert.strictEqual(r.meldNa, 26);
});
t('Glasgow 15', () => assert.strictEqual(C.glasgow(4, 5, 6).total, 15));

/* Conversões */
t('Prednisona 40 = dexametasona 6', () => perto(C.converteCorticoide(40, 'prednisona', 'dexametasona'), 6, 0.001));
t('Hidrocortisona 200 = metilprednisolona 40', () => perto(C.converteCorticoide(200, 'hidrocortisona', 'metilprednisolona'), 40, 0.001));
t('Morfina EV 10 mg/dia → oxicodona VO 20 mg bruto', () => {
  const r = C.converteOpioide(10, 'morfinaEV', 'oxicodonaVO', 0.3);
  perto(r.mme, 30, 0.001); perto(r.bruto, 20, 0.001); perto(r.ajustado, 14, 0.001);
});

/* Pádua */
t('Pádua: câncer + idade ≥ 70 = 4, alto risco', () => { const r = C.padua({ cancer: true, idade70: true }); assert.strictEqual(r.total, 4); assert.strictEqual(r.alto, true); });
t('Pádua: IC + infecção + obesidade = 3, baixo risco', () => { const r = C.padua({ icIr: true, infeccao: true, obesidade: true }); assert.strictEqual(r.total, 3); assert.strictEqual(r.alto, false); });
t('Pádua: todos = 20', () => assert.strictEqual(C.padua({ cancer: 1, tevPrevio: 1, mobilidade: 1, trombofilia: 1, trauma: 1, idade70: 1, icIr: 1, iamAvc: 1, infeccao: 1, obesidade: 1, hormonio: 1 }).total, 20));

/* Conteúdo das condutas: estrutura */
const CD = require('../condutas.js');
t('Condutas: ids únicos, grupo válido, campos obrigatórios', () => {
  const ids = new Set();
  for (const c of CD.CONDUTAS) {
    if (ids.has(c.id)) throw new Error('id repetido ' + c.id); ids.add(c.id);
    if (!CD.GRUPOS[c.grupo]) throw new Error('grupo inválido ' + c.id);
    for (const k of ['titulo', 'resumo', 'busca', 'rx', 'ref']) if (!c[k]) throw new Error(k + ' vazio em ' + c.id);
    if (!c.secoes.length || c.secoes.some(([t, it]) => !t || !it.length)) throw new Error('seção vazia em ' + c.id);
  }
  for (const g of Object.keys(CD.GRUPOS)) if (!CD.CONDUTAS.some((c) => c.grupo === g)) throw new Error('grupo sem conduta ' + g);
});

/* Ferro */
t('Ganzoni: 70 kg, Hb 8 para 13, reserva 500 = 1.340 mg', () => {
  perto(C.ferroGanzoni(70, 8, 13), 1340, 0.01);
});
t('Ganzoni: peso < 35 kg usa reserva de 15 mg/kg', () => {
  perto(C.ferroGanzoni(30, 9, 13, null), 30 * 4 * 2.4 + 450, 0.01);
});
t('Ganzoni: Hb já no alvo devolve só a reserva', () => {
  perto(C.ferroGanzoni(70, 13, 13), 500, 0.01);
});

/* Soros */
t('Manutenção 70 kg: Holliday-Segar 2.500 mL/dia e 25–30 mL/kg = 1.750–2.100', () => {
  const m = C.manutencaoHidrica(70);
  perto(m.hollidaySegar, 2500, 0.01); perto(m.regraMin, 1750, 0.01); perto(m.regraMax, 2100, 0.01);
  perto(m.mlhMin, 72.9, 0.1);
});
t('Manutenção: eletrólitos 1–2 mEq/kg de Na e 0,5–1 de K', () => {
  const m = C.manutencaoHidrica(60);
  perto(m.naMin, 60, 0.01); perto(m.naMax, 120, 0.01); perto(m.kMin, 30, 0.01); perto(m.kMax, 60, 0.01);
});
t('Gotejamento: 90 mL/h = 30 macrogotas/min = 90 microgotas/min', () => {
  const g = C.gotas(90); perto(g.macro, 30, 0.001); perto(g.micro, 90, 0.001);
});
t('Velocidade e tempo: 1.000 mL em 8 h = 125 mL/h e volta', () => {
  perto(C.velocidade({ volume: 1000, horas: 8 }), 125, 0.001);
  perto(C.tempoInfusao({ volume: 1000, mlh: 125 }), 8, 0.001);
});

/* Infusões */
t('Noradrenalina 4 amp de 4 mg em 250 mL: concentração 64 µg/mL', () => {
  const c = C.concentracao({ massaAmp: 4, ampolas: 4, mlAmp: 4, diluenteMl: 234 });
  perto(c.volTotal, 250, 0.001); perto(c.porMl * 1000, 64, 0.01);
});
t('Noradrenalina 0,1 µg/kg/min, 70 kg, 64 µg/mL = 6,56 mL/h', () => {
  perto(C.doseParaMlh({ dose: 0.1, unidade: 'mcg/kg/min', peso: 70, concPorMl: 64 / 1000 }), 6.5625, 0.01);
});
t('Ida e volta: mL/h -> dose devolve a dose original', () => {
  const conc = 64 / 1000;
  const mlh = C.doseParaMlh({ dose: 0.35, unidade: 'mcg/kg/min', peso: 82, concPorMl: conc });
  perto(C.mlhParaDose({ mlh, unidade: 'mcg/kg/min', peso: 82, concPorMl: conc }), 0.35, 0.0001);
});
t('Dobutamina 250 mg em 250 mL = 1.000 µg/mL; 5 µg/kg/min, 60 kg = 18 mL/h', () => {
  const c = C.concentracao({ massaAmp: 250, ampolas: 1, mlAmp: 20, diluenteMl: 230 });
  perto(c.porMl * 1000, 1000, 0.01);
  perto(C.doseParaMlh({ dose: 5, unidade: 'mcg/kg/min', peso: 60, concPorMl: c.porMl }), 18, 0.01);
});
t('Nitroglicerina 200 µg/mL, 20 µg/min = 6 mL/h', () => {
  perto(C.doseParaMlh({ dose: 20, unidade: 'mcg/min', peso: 70, concPorMl: 0.2 }), 6, 0.01);
});
t('Insulina 1 UI/mL: 4 UI/h = 4 mL/h', () => {
  perto(C.doseParaMlh({ dose: 4, unidade: 'UI/h', peso: 70, concPorMl: 1 }), 4, 0.0001);
});
t('Heparina 100 UI/mL, 18 UI/kg/h, 80 kg = 14,4 mL/h', () => {
  perto(C.doseParaMlh({ dose: 18, unidade: 'UI/kg/h', peso: 80, concPorMl: 100 }), 14.4, 0.01);
});
t('Vasopressina 0,2 UI/mL, 0,03 UI/min = 9 mL/h', () => {
  perto(C.doseParaMlh({ dose: 0.03, unidade: 'UI/min', peso: 70, concPorMl: 0.2 }), 9, 0.01);
});
t('Midazolam 1 mg/mL, 0,05 mg/kg/h, 70 kg = 3,5 mL/h', () => {
  perto(C.doseParaMlh({ dose: 0.05, unidade: 'mg/kg/h', peso: 70, concPorMl: 1 }), 3.5, 0.001);
});
t('Amiodarona 900 mg em 500 mL (1,8 mg/mL), 37,5 mg/h = 20,8 mL/h', () => {
  perto(C.doseParaMlh({ dose: 37.5, unidade: 'mg/h', peso: 70, concPorMl: 1.8 }), 20.83, 0.02);
});

const DOEN = require('../doencas.js');
t('Doenças: ids únicos e campos obrigatórios', () => {
  const ids = new Set();
  for (const d of DOEN.DOENCAS) {
    if (ids.has(d.id)) throw new Error('id repetido ' + d.id); ids.add(d.id);
    for (const k of ['titulo', 'resumo', 'busca', 'rx', 'ref']) if (!d[k]) throw new Error(k + ' vazio em ' + d.id);
    if (!d.secoes.length || d.secoes.some(([t2, it]) => !t2 || !it.length)) throw new Error('seção vazia em ' + d.id);
  }
});
const DOS = require('../doses.js');
t('Doses: campos obrigatórios e faixas renais preenchidas', () => {
  const nomes = new Set();
  for (const m of DOS.MEDS) {
    if (nomes.has(m.nome)) throw new Error('medicamento repetido: ' + m.nome); nomes.add(m.nome);
    for (const k of ['nome', 'classe', 'dose']) if (!m[k]) throw new Error(k + ' vazio em ' + m.nome);
    if (!m.renal || !m.renal.length) throw new Error('sem orientação renal: ' + m.nome);
    for (const par of m.renal) if (par.length !== 2 || !par[0] || !par[1]) throw new Error('faixa renal inválida em ' + m.nome);
    if (m.ev && (!m.ev.diluente || !m.ev.tempo)) throw new Error('diluição incompleta em ' + m.nome);
  }
});

const ROT = require('../rotinas.js');

/* Faixas de ajuste renal */
t('faixaRenal entende >, <, ≥, ≤ e intervalos', () => {
  assert.deepStrictEqual(C.faixaRenal('> 50'), { min: 50, max: Infinity, minEx: true });
  assert.deepStrictEqual(C.faixaRenal('≥ 30'), { min: 30, max: Infinity });
  assert.deepStrictEqual(C.faixaRenal('< 30'), { min: 0, max: 30, maxEx: true });
  assert.deepStrictEqual(C.faixaRenal('≤ 50'), { min: 0, max: 50 });
  assert.deepStrictEqual(C.faixaRenal('30–60'), { min: 30, max: 60 });
  assert.strictEqual(C.faixaRenal('Qualquer'), null);
});
t('casaFaixa respeita limites abertos e fechados', () => {
  assert.strictEqual(C.casaFaixa('> 50', 50), false);
  assert.strictEqual(C.casaFaixa('> 50', 50.1), true);
  assert.strictEqual(C.casaFaixa('< 30', 30), false);
  assert.strictEqual(C.casaFaixa('< 30', 29.9), true);
  assert.strictEqual(C.casaFaixa('30–60', 30), true);
  assert.strictEqual(C.casaFaixa('30–60', 60), true);
  assert.strictEqual(C.casaFaixa('30–60', 60.5), false);
});
t('escolheFaixa arredonda para baixo quando há buraco entre faixas', () => {
  const f = [['> 50', 'a'], ['26–50', 'b'], ['10–25', 'c'], ['< 10', 'd']];
  assert.strictEqual(C.escolheFaixa(f, 80), 0);
  assert.strictEqual(C.escolheFaixa(f, 50), 1);
  assert.strictEqual(C.escolheFaixa(f, 25.5), 2);
  assert.strictEqual(C.escolheFaixa(f, 5), 3);
  assert.strictEqual(C.faixaNormal(f), 0);
});
t('toda faixa numérica de doses.js é reconhecida', () => {
  const DOSES = require('../doses.js');
  for (const m of DOSES.MEDS) {
    for (const [rotulo] of (m.renal || [])) {
      const temNumero = /\d/.test(rotulo);
      const simbolo = /^[\s]*[<>≤≥\d]/.test(rotulo);
      if (temNumero && simbolo && !C.faixaRenal(rotulo)) throw new Error('faixa não entendida em ' + m.nome + ': ' + rotulo);
    }
  }
});
t('cada medicamento com faixas numéricas tem uma faixa para clearance 10, 35 e 90', () => {
  const DOSES = require('../doses.js');
  for (const m of DOSES.MEDS) {
    const faixas = m.renal || [];
    if (!faixas.some(([r]) => C.faixaRenal(r))) continue;
    for (const clcr of [10, 35, 90]) {
      if (C.escolheFaixa(faixas, clcr) < 0) throw new Error(m.nome + ' sem faixa para clearance ' + clcr);
    }
  }
});
t('Rotinas: as seis do dia, com grupos preenchidos', () => {
  const ids = ROT.ROTINAS.map((r) => r.id);
  for (const k of ['admissao', 'sequencia', 'retirar', 'evolucao', 'deprescrever', 'alta']) if (!ids.includes(k)) throw new Error('falta rotina ' + k);
  for (const r of ROT.ROTINAS) {
    if (!r.titulo || !r.resumo || !r.grupos.length) throw new Error('rotina incompleta: ' + r.id);
    for (const [t2, itens] of r.grupos) if (!t2 || !itens.length) throw new Error('grupo vazio em ' + r.id);
  }
});

console.log(`${n - falhas}/${n} testes passaram`);
if (falhas) process.exit(1);
