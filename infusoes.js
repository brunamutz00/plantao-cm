/* Plantão CM — drogas em infusão contínua.
   Enfermaria primeiro; as vasoativas ficam por último, para quando o caso virar e estiver
   aguardando vaga na UTI. Diluições usuais no Brasil, editáveis na tela: confira SEMPRE com a farmácia.
   massaAmp em mg (ou UI, quando unidade é UI/...); mlAmp = volume da ampola.
   O volume total soma as ampolas ao diluente (somaAmpolas: false para quem usa a droga pura). */
(function (root) {
  'use strict';

  const DROGAS = [
    {
      id: 'amiodarona', nome: 'Amiodarona', grupo: 'Usadas na enfermaria',
      rotuloAmp: 'ampola de 150 mg / 3 mL', massaAmp: 150, mlAmp: 3, unidadeMassa: 'mg',
      ampolas: 6, diluenteMl: 482, soro: 'SG 5%',
      unidade: 'mg/h', min: 15, usual: 60, max: 90, passo: 5,
      notas: [
        'Esquema usual: ataque 150–300 mg em 100 mL de SG 5% em 20–60 min; depois 1 mg/min (60 mg/h) por 6 h e 0,5 mg/min (30 mg/h) por 18 h.',
        'Só em SG 5%, nunca em SF. Flebite é frequente: prefira acesso central se for manter.',
        'Hipotensão e bradicardia se correr rápido. Vigie QT, TSH e função hepática no uso prolongado.'
      ]
    },
    {
      id: 'furosemida', nome: 'Furosemida contínua', grupo: 'Usadas na enfermaria',
      rotuloAmp: 'ampola de 20 mg / 2 mL', massaAmp: 20, mlAmp: 2, unidadeMassa: 'mg',
      ampolas: 10, diluenteMl: 180, soro: 'SF 0,9%',
      unidade: 'mg/h', min: 2, usual: 10, max: 40, passo: 2,
      notas: [
        'Alternativa ao bolus na IC congestiva resistente; dê um bolus antes de iniciar a contínua.',
        'A evidência não mostra superioridade clara sobre o bolus intermitente: use o que o serviço domina.',
        'Vigie K⁺, Mg, Na⁺, função renal e diurese horária.'
      ]
    },
    {
      id: 'insulina', nome: 'Insulina regular', grupo: 'Usadas na enfermaria',
      rotuloAmp: 'frasco de 100 UI / mL', massaAmp: 100, mlAmp: 1, unidadeMassa: 'UI',
      ampolas: 1, diluenteMl: 99, soro: 'SF 0,9%', somaAmpolas: true,
      unidade: 'UI/h', min: 0.5, usual: 5, max: 20, passo: 0.5,
      notas: [
        'Preparo usual: 100 UI em 100 mL de SF (1 UI/mL). Purgue 20 mL do equipo antes, porque a insulina adere ao plástico.',
        'CAD: 0,1 UI/kg/h. Confira o K⁺ antes de iniciar: se < 3,5, reponha primeiro.',
        'HGT de 1/1 h. Quando a glicemia cair abaixo de 250, acrescente soro glicosado e reduza a infusão, sem desligar antes de a acidose resolver.'
      ]
    },
    {
      id: 'heparina', nome: 'Heparina não fracionada', grupo: 'Usadas na enfermaria',
      rotuloAmp: 'frasco de 5.000 UI / mL (5 mL)', massaAmp: 25000, mlAmp: 5, unidadeMassa: 'UI',
      ampolas: 1, diluenteMl: 245, soro: 'SF 0,9%',
      unidade: 'UI/kg/h', min: 5, usual: 18, max: 25, passo: 1,
      notas: [
        'Dose plena: bolus 80 UI/kg (máx. 5.000) e manutenção 18 UI/kg/h; na SCA, 60 UI/kg e 12 UI/kg/h.',
        'TTPa 6 h após o início e 6 h após cada ajuste; alvo 1,5–2,5 × o controle (ou conforme o laboratório).',
        'Hemograma a cada 2–3 dias: queda de plaquetas > 50% entre o 5º e o 10º dia sugere HIT.'
      ]
    },
    {
      id: 'midazolam', nome: 'Midazolam', grupo: 'Conforto e paliativo',
      rotuloAmp: 'ampola de 50 mg / 10 mL', massaAmp: 50, mlAmp: 10, unidadeMassa: 'mg',
      ampolas: 2, diluenteMl: 80, soro: 'SF 0,9%',
      unidade: 'mg/kg/h', min: 0.01, usual: 0.05, max: 0.2, passo: 0.01,
      notas: [
        'Sedação em ventilação mecânica, estado de mal refratário e sedação paliativa.',
        'Acumula em idoso, obeso, hepatopata e no uso prolongado: reavalie a dose todo dia e faça pausa diária quando possível.',
        'Em cuidados paliativos pode ser usado por via subcutânea.'
      ]
    },
    {
      id: 'morfina', nome: 'Morfina', grupo: 'Conforto e paliativo',
      rotuloAmp: 'ampola de 10 mg / 1 mL', massaAmp: 10, mlAmp: 1, unidadeMassa: 'mg',
      ampolas: 5, diluenteMl: 95, soro: 'SF 0,9%',
      unidade: 'mg/h', min: 0.5, usual: 2, max: 10, passo: 0.5,
      notas: [
        'Dor e dispneia refratárias, sobretudo em cuidados paliativos; pode correr por via subcutânea.',
        'Comece baixo em quem nunca usou opioide e titule pela dose de resgate consumida em 24 h.',
        'Acumula metabólito em DRC: prefira outro opioide se a função renal for ruim.'
      ]
    },
    {
      id: 'noradrenalina', nome: 'Noradrenalina', grupo: 'Se piorar, enquanto aguarda vaga na UTI',
      rotuloAmp: 'ampola de 4 mg / 4 mL', massaAmp: 4, mlAmp: 4, unidadeMassa: 'mg',
      ampolas: 4, diluenteMl: 234, soro: 'SG 5%',
      unidade: 'mcg/kg/min', min: 0.01, usual: 0.1, max: 3, passo: 0.02,
      notas: [
        'Primeira escolha no choque séptico e na maioria dos choques com vasoplegia.',
        'Preferir acesso central. Pode iniciar em veia periférica calibrosa e bem posicionada, por pouco tempo, enquanto se obtém o central; vigie extravasamento (se ocorrer: fentolamina local).',
        'Titule pela PAM (alvo usual ≥ 65), não pela dose.',
        'Confira a ampola do seu serviço: existe apresentação rotulada em base e em hemitartarato, com massas diferentes.'
      ]
    },
    {
      id: 'adrenalina', nome: 'Adrenalina', grupo: 'Se piorar, enquanto aguarda vaga na UTI',
      rotuloAmp: 'ampola de 1 mg / 1 mL', massaAmp: 1, mlAmp: 1, unidadeMassa: 'mg',
      ampolas: 6, diluenteMl: 94, soro: 'SG 5%',
      unidade: 'mcg/kg/min', min: 0.01, usual: 0.05, max: 1, passo: 0.01,
      notas: [
        'Choque refratário à noradrenalina, choque cardiogênico, bradicardia instável, anafilaxia refratária.',
        'Na anafilaxia, a primeira dose é 0,5 mg IM na coxa, não em infusão.',
        'Eleva lactato e glicemia por efeito próprio: não interprete como piora da perfusão isoladamente.'
      ]
    },
    {
      id: 'dobutamina', nome: 'Dobutamina', grupo: 'Se piorar, enquanto aguarda vaga na UTI',
      rotuloAmp: 'frasco de 250 mg / 20 mL', massaAmp: 250, mlAmp: 20, unidadeMassa: 'mg',
      ampolas: 1, diluenteMl: 230, soro: 'SG 5%',
      unidade: 'mcg/kg/min', min: 2.5, usual: 5, max: 20, passo: 2.5,
      notas: [
        'Baixo débito com congestão: inotrópico, não vasopressor. Pode baixar a PA.',
        'Taquicardia e arritmia são comuns; vigie o monitor.',
        'Em choque cardiogênico com hipotensão, associe noradrenalina.'
      ]
    },
    {
      id: 'nitroglicerina', nome: 'Nitroglicerina', grupo: 'Se piorar, enquanto aguarda vaga na UTI',
      rotuloAmp: 'ampola de 50 mg / 10 mL', massaAmp: 50, mlAmp: 10, unidadeMassa: 'mg',
      ampolas: 1, diluenteMl: 240, soro: 'SG 5%',
      unidade: 'mcg/min', min: 5, usual: 20, max: 200, passo: 5,
      notas: [
        'EAP hipertensivo e isquemia: comece em 10–20 µg/min e suba 10–20 µg/min a cada 3–5 min.',
        'Não use se PAS < 90, inibidor de PDE-5 nas últimas 24–48 h ou suspeita de IAM de ventrículo direito.',
        'Tolerância em 24–48 h de uso contínuo. Equipo de PVC absorve o fármaco; use equipo de poliuretano se o serviço indicar.'
      ]
    },
    {
      id: 'nitroprussiato', nome: 'Nitroprussiato de sódio', grupo: 'Se piorar, enquanto aguarda vaga na UTI',
      rotuloAmp: 'ampola de 50 mg / 2 mL', massaAmp: 50, mlAmp: 2, unidadeMassa: 'mg',
      ampolas: 1, diluenteMl: 248, soro: 'SG 5%',
      unidade: 'mcg/kg/min', min: 0.3, usual: 0.5, max: 10, passo: 0.25,
      notas: [
        'Emergência hipertensiva, inclusive dissecção de aorta (depois do betabloqueador).',
        'Proteja a bolsa e o equipo da luz. Troque a solução a cada 24 h.',
        'Intoxicação por cianeto e tiocianato: risco maior em dose alta, uso prolongado e DRC. Prefira outra droga se houver alternativa.'
      ]
    },
    {
      id: 'vasopressina', nome: 'Vasopressina', grupo: 'Se piorar, enquanto aguarda vaga na UTI',
      rotuloAmp: 'ampola de 20 UI / 1 mL', massaAmp: 20, mlAmp: 1, unidadeMassa: 'UI',
      ampolas: 1, diluenteMl: 99, soro: 'SF 0,9%',
      unidade: 'UI/min', min: 0.01, usual: 0.03, max: 0.04, passo: 0.01,
      notas: [
        'Segunda droga no choque séptico, associada à noradrenalina, para poupar catecolamina.',
        'Dose fixa: não se titula como a noradrenalina. Acima de 0,04 UI/min, risco de isquemia digital e mesentérica.',
        'Retire antes da noradrenalina ao desmamar, com cuidado: pode haver queda da PA.'
      ]
    },
    {
      id: 'fentanil', nome: 'Fentanil', grupo: 'Se piorar, enquanto aguarda vaga na UTI',
      rotuloAmp: 'ampola de 0,5 mg / 10 mL (50 µg/mL)', massaAmp: 0.5, mlAmp: 10, unidadeMassa: 'mg',
      ampolas: 2, diluenteMl: 80, soro: 'SF 0,9%',
      unidade: 'mcg/kg/min', min: 0.005, usual: 0.02, max: 0.05, passo: 0.005,
      notas: [
        'Analgesia em ventilação mecânica e conforto; 0,02 µg/kg/min equivale a cerca de 1,2 µg/kg/h.',
        'Analgesia antes de sedação: muita agitação é dor.',
        'Rigidez torácica em bolus rápido; acumula no uso prolongado.'
      ]
    }
  ];

  const api = { DROGAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Infusoes = api;
})(typeof self !== 'undefined' ? self : this);
