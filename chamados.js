/* Plantão CM — "a enfermagem chamou": o que pedir pelo telefone e o que ver ao chegar.
   Porta de entrada curta; a conduta completa fica na aba Condutas.
   Conteúdo próprio, a partir das mesmas diretrizes das condutas. */
(function (root) {
  'use strict';

  const CHAMADOS = [
    {
      id: 'febre', titulo: 'Febre', resumo: 'Pico febril em internado',
      telefone: ['Sinais vitais completos, saturação e glicemia agora.', 'Está confuso, hipotenso ou com FR > 22? Se sim, vou já.', 'Dipirona 1 g EV se não houver alergia e a PA estiver boa.', 'Já colher 2 pares de hemocultura antes de qualquer antibiótico novo.'],
      chegar: ['NEWS2 e qSOFA: há sepse?', 'Procure o foco: pulmão, urina, pele, acesso venoso, sonda, ferida operatória, abdome, diarreia.', 'Neutropênico? Antibiótico na primeira hora, sem esperar exame.', 'Febre sem foco e estável: hemoculturas, urina, RX e observe. Nem toda febre pede antibiótico.'],
      ver: [['#/condutas/febre', 'Febre'], ['#/condutas/choque-sepse', 'Sepse'], ['#/atb', 'Antibiótico por foco']]
    },
    {
      id: 'hipotensao', titulo: 'PA baixa', resumo: 'Hipotensão ou PA caindo',
      telefone: ['PA de novo, em outro manguito, e FC, FR, saturação, temperatura, glicemia, diurese das últimas horas.', 'Deite com as pernas elevadas.', 'Acesso calibroso; deixe SF 0,9% 500 mL pronto.', 'Suspenda anti-hipertensivo, diurético e sedativo da próxima dose.'],
      chegar: ['Perfusão: enchimento capilar, extremidades, consciência, diurese, lactato.', 'Qual choque? Sepse, sangramento (melena, queda de Hb), desidratação, cardiogênico (congestão), anafilaxia, TEP.', 'Prova de volume em quem não está congesto: 500 mL em 15–30 min e reavalie.', 'Sem resposta após 30 mL/kg ou com lactato alto: chame a UTI enquanto mantém.'],
      ver: [['#/condutas/choque-sepse', 'Choque e sepse'], ['#/condutas/hda', 'Sangramento digestivo'], ['#/escores/news2', 'NEWS2']]
    },
    {
      id: 'pa-alta', titulo: 'PA alta', resumo: 'PA ≥ 180/110 em internado',
      telefone: ['Repetir após 5 min sentado, manguito do tamanho certo.', 'Tem dor no peito, falta de ar, déficit motor, confusão ou cefaleia forte? Se sim, vou já.', 'Tomou a medicação habitual? Está com dor, retenção urinária, ansioso?'],
      chegar: ['Sem sintoma de órgão-alvo, não é emergência: trate a causa (dor, bexiga cheia, abstinência) e ajuste o anti-hipertensivo oral.', 'Não baixe rápido com nifedipina sublingual nem captopril "se PA alta".', 'Com lesão de órgão-alvo (EAP, dissecção, AVC, encefalopatia, SCA): emergência, controle EV e UTI.'],
      ver: [['#/condutas/pa-elevada', 'PA elevada'], ['#/condutas/dispneia-eap', 'EAP']]
    },
    {
      id: 'saturacao', titulo: 'Queda de saturação', resumo: 'SpO₂ caiu ou dispneia nova',
      telefone: ['Cabeceira a 45°, O₂ para SpO₂ 92–96% (88–92% no DPOC retentor).', 'Confira o oxímetro (dedo frio, esmalte) e a fonte de O₂.', 'FR, FC, PA, temperatura e nível de consciência.'],
      chegar: ['Ausculta: estertores (congestão, pneumonia), sibilos (broncoespasmo), murmúrio abolido (derrame, pneumotórax).', 'Pense em: congestão por volume, broncoaspiração, pneumonia, TEP, broncoespasmo, rolha de secreção.', 'Gasometria se sonolento ou DPOC; RX no leito; ECG.', 'Esforço respiratório, FR > 30 ou SpO₂ < 90% com O₂: chame a UTI.'],
      ver: [['#/condutas/dispneia-eap', 'Dispneia e EAP'], ['#/gaso', 'Gasometria'], ['#/escores/wellstep', 'Wells TEP']]
    },
    {
      id: 'dor-toracica', titulo: 'Dor torácica', resumo: 'Dor no peito em internado',
      telefone: ['ECG de 12 derivações agora, antes de eu chegar.', 'Sinais vitais e saturação.', 'Monitorize se possível.'],
      chegar: ['ECG em até 10 min: supra de ST ou equivalente é emergência (hemodinâmica ou trombólise).', 'Troponina agora e repetir conforme o protocolo.', 'Pense em: SCA, TEP, dissecção (dor rasgando, assimetria de pulso), pericardite, pneumotórax.', 'AAS 300 mg mastigado se SCA provável e sem contraindicação.'],
      ver: [['#/condutas/dor-toracica', 'Dor torácica'], ['#/ecg', 'ECG']]
    },
    {
      id: 'glicemia', titulo: 'Glicemia alterada', resumo: 'Hipo ou hiperglicemia',
      telefone: ['Glicemia < 70 e acordado: 15 g de carboidrato VO; sem via oral: glicose 50% 40 mL EV. Repita a glicemia em 15 min.', 'Glicemia > 300: tem náusea, dor abdominal, taquipneia ou confusão? Peça cetonemia ou cetonúria e gasometria venosa.'],
      chegar: ['Hipo: por quê? Insulina sem dieta, sulfonilureia, função renal piorando, sepse. Ajuste a prescrição para não repetir.', 'Hiper sem cetose e sem sintoma: corrija com insulina rápida e ajuste a basal no dia seguinte.', 'CAD ou estado hiperosmolar: protocolo e, em geral, UTI.'],
      ver: [['#/condutas/hipoglicemia', 'Hipoglicemia'], ['#/condutas/hiperglicemia-cad', 'CAD e EHH'], ['#/condutas/insulina', 'Insulina']]
    },
    {
      id: 'agitacao', titulo: 'Agitação', resumo: 'Confuso, agitado, retirou acesso',
      telefone: ['Glicemia, saturação e temperatura agora.', 'Acompanhante perto, luz acesa, contenção só se risco imediato.', 'Retirou acesso? Ver se precisa mesmo repuncionar à noite.'],
      chegar: ['É delirium: procure a causa (hipóxia, hipoglicemia, infecção, retenção urinária, fecaloma, dor, abstinência, droga nova).', 'Revise a prescrição: benzodiazepínico, anticolinérgico, opioide, corticoide.', 'Medicação só se risco para si ou outros: haloperidol 0,5–1 mg (idoso) — evite benzodiazepínico, exceto abstinência alcoólica.'],
      ver: [['#/condutas/delirium', 'Agitação e delirium'], ['#/doencas/abstinencia', 'Abstinência'], ['#/doencas/idoso', 'Idoso']]
    },
    {
      id: 'queda', titulo: 'Queda do leito', resumo: 'Paciente caiu',
      telefone: ['Não levante sem avaliar: bateu a cabeça? perdeu a consciência? dor ao mexer o quadril?', 'Sinais vitais e glicemia.', 'Usa anticoagulante ou antiagregante?'],
      chegar: ['Exame neurológico e Glasgow; examine coluna, quadril e punho.', 'TC de crânio se anticoagulado, rebaixado, vômitos, amnésia, déficit ou ≥ 65 anos com trauma craniano.', 'Por que caiu? Hipotensão postural, hipoglicemia, arritmia, delirium, sedativo, diurético à noite.', 'Notifique o evento e ajuste a prevenção (grade, cama baixa, acompanhante).'],
      ver: [['#/escores/glasgow', 'Glasgow'], ['#/condutas/rebaixamento', 'Rebaixamento'], ['#/condutas/delirium', 'Delirium']]
    }
  ];

  const api = { CHAMADOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Chamados = api;
})(typeof self !== 'undefined' ? self : this);
