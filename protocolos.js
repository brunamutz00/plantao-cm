/* Plantão CM — textos dos protocolos de hidratação e preparo da enfermaria.
   Os cálculos ficam em app.js; aqui está o que não é conta.
   Conteúdo próprio, a partir de diretrizes públicas. Confira o protocolo da instituição. */
(function (root) {
  'use strict';

  /* Antibióticos que se beneficiam de infusão estendida ou contínua (betalactâmicos:
     o que mata é o tempo acima da CIM). Estabilidade conforme a farmácia do serviço. */
  const ATB_ESTENDIDA = [
    ['Piperacilina-tazobactam', '4,5 g em 100–150 mL de SF 0,9%, em <b>4 h</b>, a cada 8 h. Primeira dose em 30 min (dose de ataque) e só depois comece o esquema estendido.'],
    ['Meropenem', '1–2 g em 100 mL de SF 0,9%, em <b>3 h</b>, a cada 8 h. Primeira dose em 30 min.'],
    ['Cefepima', '2 g em 100 mL de SF 0,9%, em <b>3–4 h</b>, a cada 8 h. Primeira dose em 30 min.'],
    ['Ceftazidima', '2 g em 100 mL de SF 0,9%, em <b>3–4 h</b>, a cada 8 h.'],
    ['Oxacilina', 'Infusão contínua (8–12 g em 24 h) é alternativa em endocardite, conforme o serviço.'],
    ['Vancomicina', 'Não é betalactâmico: não se faz estendida. A infusão contínua existe, mas é decisão do serviço; o usual é 1 g por hora de infusão, com nível de vale.']
  ];

  const ATB_NOTAS = [
    'Faz diferença sobretudo em infecção grave, germe com CIM alta (pseudomonas) e paciente crítico ou com clearance aumentado.',
    'A bomba fica ocupada 4 h a cada 8 h: combine com a enfermagem e garanta uma segunda via, ou um lúmen, para o resto da prescrição.',
    'Confira a estabilidade em temperatura ambiente com a farmácia antes de prescrever: nem toda apresentação permite 4 h de infusão.',
    'Não atrase a primeira dose para montar a infusão estendida: na sepse, a primeira dose é na primeira hora, rápida.',
    'Compatibilidade na mesma via: cheque antes de correr junto com outra droga.'
  ];

  const COLONO = [
    ['Dias antes', [
      'Dieta sem resíduos (sem verdura, fruta com casca, grãos, cereais integrais) por 2–3 dias.',
      'Suspenda sulfato ferroso 5 dias antes: escurece e gruda na mucosa.',
      'Revise antiagregante e anticoagulante com quem indicou o exame: AAS costuma ser mantido; DOAC suspenso 24–48 h antes conforme a função renal; varfarina conforme o risco, às vezes com ponte.',
      'Diabético: combine o ajuste da insulina e suspenda antidiabético oral no dia (sobretudo iSGLT2, 3 dias antes, pelo risco de cetoacidose).'
    ]],
    ['Véspera e dia do exame', [
      'Dieta líquida clara no dia anterior; nada vermelho nem roxo.',
      'Preparo em duas tomadas (metade na véspera, metade 4–6 h antes) limpa melhor que tudo de uma vez.',
      'Líquido claro liberado até 2 h antes do exame; jejum de sólidos de 6–8 h.',
      'Medicação habitual da manhã com um gole de água, exceto a que foi suspensa.'
    ]],
    ['Qual preparo', [
      '<b>PEG (polietilenoglicol)</b> 3–4 L, ou PEG com ácido ascórbico 2 L: é o mais seguro em idoso, DRC, IC e cirrose. Beber 250 mL a cada 15 min.',
      '<b>Manitol 10% 500–1.000 mL VO</b> com líquidos claros: muito usado no Brasil, barato, mas desidrata, dá náusea e produz hidrogênio — se houver polipectomia com eletrocautério, o serviço precisa ter rotina de troca de gás. Evite em DRC e IC.',
      '<b>Fosfato de sódio: evite</b> em idoso, DRC, IC, cirrose e em uso de iECA, BRA ou diurético (nefropatia aguda por fosfato).',
      'Antiemético (ondansetrona ou metoclopramida) 30 min antes ajuda quem vomita o preparo.'
    ]],
    ['No internado, não esqueça', [
      'Hidratação EV durante o preparo em idoso, DRC, IC e em quem não bebe o suficiente: o preparo desidrata e precipita lesão renal.',
      'Reavalie Na⁺, K⁺ e função renal no dia seguinte ao preparo.',
      'Suspenda o soro de manutenção enquanto a pessoa bebe o preparo, para não somar volume sem necessidade.',
      'Registre quem acompanha, o jejum e a última dose de anticoagulante na prescrição, para o plantão noturno.'
    ]]
  ];

  const api = { ATB_ESTENDIDA, ATB_NOTAS, COLONO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Protocolos = api;
})(typeof self !== 'undefined' ? self : this);
