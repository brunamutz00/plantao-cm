/* Plantão CM — doenças prevalentes da enfermaria e rotina da visita.
   Conteúdo próprio, escrito a partir de diretrizes públicas (referência em cada tema).
   Foco no que muda a conduta do internado: o que checar todo dia, o que ajustar na prescrição,
   como reconhecer e tratar a descompensação, e o que não esquecer na alta. */
(function (root) {
  'use strict';

  /* Rotina: o que conferir em todo paciente, todo dia. */
  const ROTINA = [
    ['Antes de entrar no quarto', [
      'Motivo da internação e qual é o problema do dia (não repita a lista de diagnósticos).',
      'Sinais vitais das últimas 24 h, incluindo os piores valores e a tendência; NEWS2 se piorou.',
      'Balanço hídrico, diurese e peso diário.',
      'Febre, glicemias, episódios do plantão anterior.',
      'Exames que voltaram e exames pendentes.'
    ]],
    ['No leito', [
      'Ausculta, perfusão, edema, turgência jugular, nível de consciência e dor.',
      'Dispositivos: acesso venoso (data, flebite), sonda vesical (ainda precisa?), SNE, dreno, O₂ (precisa da mesma FiO₂?).',
      'Pele: lesão por pressão, panturrilhas.',
      'Pergunte: dor, sono, náusea, evacuação, diurese, apetite, se está conseguindo levantar.'
    ]],
    ['Prescrição, linha por linha', [
      'Dieta certa (consistência, restrição de sal, contagem de carboidratos, jejum para exame?).',
      'Profilaxia de TEV prescrita ou justificada por escrito.',
      'Profilaxia de úlcera de estresse só com indicação (ventilação mecânica, coagulopatia, sangramento prévio); IBP sem indicação sai.',
      'Antibiótico: qual o dia de tratamento, até quando vai, dá para descalonar ou passar para VO?',
      'Doses ajustadas à função renal de hoje.',
      'Medicação habitual: o que foi suspenso na admissão e ainda não voltou?',
      'Analgesia fixa, com resgate e com laxativo se opioide.',
      'Medicação que faz mal ao idoso: benzodiazepínico, anticolinérgico, AINE, prometazina.',
      'Algo que já pode sair: soro em quem come, O₂ em quem satura bem, sonda, monitor.'
    ]],
    ['Toda a internação', [
      'Mobilização e fisioterapia; sentar fora do leito.',
      'Risco de queda, de delirium e de broncoaspiração.',
      'Nutrição: aceitação da dieta, necessidade de suplemento ou de via alternativa.',
      'Vacinação pendente (influenza, pneumocócica, COVID-19) e rastreios atrasados.',
      'Conversa com a família: expectativa, plano, diretivas antecipadas e código de reanimação.',
      'Plano de alta desde o primeiro dia: o que falta para ir para casa, quem cuida, receita e retorno.'
    ]]
  ];

  const DOENCAS = [
  {
    id: 'drc', titulo: 'Doença renal crônica',
    resumo: 'Ajuste doses, proteja o rim, vigie K⁺ e acidose, e saiba quando é diálise.',
    busca: 'drc renal creatinina clearance tfg dialise ira nefro hipercalemia acidose anemia',
    secoes: [
      ['Todo dia', [
        'Creatinina e ureia de hoje; recalcule a TFG (Escores › Função renal) e reajuste as doses.',
        'K⁺, bicarbonato, Na⁺, cálcio e fósforo.',
        'Diurese, peso, balanço, sinais de congestão.',
        'A creatinina subiu? Compare com a basal: aumento ≥ 0,3 mg/dL em 48 h ou ≥ 1,5 × a basal é IRA sobre DRC.'
      ]],
      ['Proteja o rim', [
        'Suspenda AINE, revise contraste e aminoglicosídeo, ajuste ou suspenda o que for nefrotóxico.',
        'Evite hipotensão e hipovolemia: a maior parte da IRA na enfermaria é pré-renal.',
        'Em IRA, suspenda temporariamente iECA/BRA, iSGLT2, diurético, metformina. Em DRC estável sem IRA, mantenha iECA/BRA e iSGLT2 (são proteção renal), aceitando aumento de até 30% da creatinina.',
        'Sempre afaste pós-renal: globo vesical, POCUS de rins e bexiga.'
      ]],
      ['Ajustes que mais pegam', [
        'Enoxaparina: profilaxia 20 mg/dia e dose plena 1 mg/kg 1x/dia se ClCr < 30.',
        'Metformina: suspenda se TFG < 30 ou doença aguda; contraste: suspenda no dia.',
        'Gabapentina, pregabalina, morfina, tramadol, colchicina, alopurinol, digoxina: reduza. Morfina em DRC acumula metabólito (prefira outro opioide).',
        'Antibióticos: cefepima e carbapenêmico sem ajuste causam rebaixamento e convulsão. Vancomicina por nível.',
        'Não ajuste pelo CKD-EPI se a creatinina está mudando: use o julgamento clínico.'
      ]],
      ['Complicações', [
        'Hipercalemia: ver Condutas › Reposição › Hipercalemia. Suspenda iECA/BRA, espironolactona e dieta rica em K⁺.',
        'Acidose metabólica com HCO₃ < 18: bicarbonato de sódio VO 500 mg–1 g 8/8 h.',
        'Anemia: avalie ferro (ferritina e saturação) antes de pensar em eritropoetina; alvo Hb 10–11,5.',
        'Hiperfosfatemia: quelante junto das refeições (carbonato de cálcio).',
        'Sobrecarga: furosemida em dose maior (DRC avançada precisa de mais para chegar ao túbulo).'
      ]],
      ['Chame a nefrologia', [
        'Indicações de diálise de urgência: hipercalemia refratária, acidose grave, sobrecarga com hipoxemia refratária, uremia sintomática (pericardite, encefalopatia), intoxicação dialisável.',
        'Também: IRA sem causa definida, suspeita de glomerulopatia, DRC estágio 4–5 sem acompanhamento.'
      ]]
    ],
    rx: 'DRC estágio 4 (ClCr 22), internado:\nSuspender AINE e metformina\nEnoxaparina 20 mg SC 1x/dia (profilaxia)\nBicarbonato de sódio 500 mg VO 8/8 h (se HCO₃ < 18)\nCarbonato de cálcio 500 mg VO às refeições (se P alto)\nCreatinina, ureia, Na, K, gasometria venosa, Ca e P diários\nBalanço hídrico e peso diário',
    alarme: ['K⁺ > 6,5 ou alteração no ECG, pH < 7,1, anúria, uremia sintomática, sobrecarga com hipoxemia.'],
    ref: 'KDIGO 2024 Clinical Practice Guideline for CKD. KDIGO 2012 AKI Guideline.'
  },
  {
    id: 'ic', titulo: 'Insuficiência cardíaca',
    resumo: 'Descongestione com furosemida EV titulada, depois otimize as 4 classes antes da alta.',
    busca: 'ic icc insuficiencia cardiaca fe reduzida congestao furosemida bnp betabloqueador sacubitril dapagliflozina',
    secoes: [
      ['Todo dia', [
        'Peso em jejum, sempre na mesma balança, e balanço hídrico das 24 h: é o melhor termômetro.',
        'Congestão: turgência jugular, estertores, edema, hepatomegalia, ortopneia; POCUS com linhas B e VCI.',
        'Perfusão: PA, extremidades, nível de consciência, diurese, lactato se dúvida.',
        'Função renal e K⁺ (diurético derruba K⁺ e Mg; iECA/BRA e espironolactona sobem).',
        'Qual é o fenótipo: quente e úmido (a maioria), frio e úmido, quente e seco.'
      ]],
      ['Descongestão', [
        'Furosemida EV, nunca VO enquanto houver congestão (o intestino edemaciado não absorve).',
        'Dose: 40 mg EV se virgem de diurético; se já usa, 1 a 2,5 × a dose oral diária, em dose dividida 12/12 h ou 8/8 h.',
        'Avalie a resposta em 2 h: diurese < 100–150 mL/h ou Na urinário < 50–70 mEq/L significa dose insuficiente — dobre.',
        'Alvo: 3–5 L de balanço negativo em 24 h quando muito congesto, com a função renal tolerando.',
        'Resistência ao diurético: some tiazídico (hidroclorotiazida 25–50 mg VO ou clortalidona) 30 min antes da furosemida. Reavalie K⁺ e Na⁺ em 24 h.',
        'Aumento da creatinina durante a descongestão, sem sinais de baixa perfusão, não é motivo para parar.'
      ]],
      ['As quatro classes (FE ≤ 40%)', [
        'iSGLT2 (dapagliflozina 10 mg ou empagliflozina 10 mg 1x/dia): comece já, não precisa titular; suspenda se jejum prolongado ou doença aguda grave.',
        'iECA/BRA, de preferência sacubitril-valsartana: só com PAS ≥ 100 e função renal estável; 36 h sem iECA antes do sacubitril.',
        'Betabloqueador (carvedilol, bisoprolol, succinato de metoprolol): mantenha o que já usa, salvo em choque; comece ou aumente só depois de descongestionar.',
        'Espironolactona 25 mg/dia: se K⁺ < 5,0 e TFG > 30.',
        'Comece todas em doses baixas durante a internação e titule no ambulatório: a alta sem essas classes é a maior perda de oportunidade.'
      ]],
      ['Procure o gatilho e evite pioras', [
        'Isquemia, FA ou outra arritmia, crise hipertensiva, infecção, anemia, tireoide, má adesão, excesso de sal e líquido, AINE, corticoide, bloqueador de canal de cálcio não di-hidropiridínico.',
        'ICFEp (FE ≥ 50%): descongestione igual, use iSGLT2, controle PA, FC e FA; evite depletar demais.'
      ]],
      ['Antes da alta', [
        'Sem congestão em repouso, VO há ≥ 24 h, função renal e K⁺ estáveis, peso seco definido e anotado.',
        'Receita com as classes otimizadas, restrição de sódio, orientação de pesar todo dia e consulta em 7–14 dias.'
      ]]
    ],
    rx: 'ICFEr descompensada, congestão, usa furosemida 40 mg VO/dia:\nFurosemida 40 mg EV 12/12 h (reavaliar em 2 h; dobrar se diurese baixa)\nDapagliflozina 10 mg VO 1x/dia\nManter carvedilol na dose habitual (sem baixo débito)\nEspironolactona 25 mg VO 1x/dia (K 4,1, ClCr 55)\nDieta hipossódica; restrição hídrica 1.000–1.500 mL/dia se hiponatremia\nPeso diário, balanço hídrico, diurese\nNa, K, ureia e creatinina diários',
    alarme: ['PAS < 90 com má perfusão, hipoxemia que não melhora, oligúria apesar do diurético, EAP: ver Condutas › Dispneia e EAP.'],
    ref: 'McDonagh TA et al. 2021 ESC Heart Failure Guidelines, atualização focada 2023. Heidenreich PA et al. 2022 AHA/ACC/HFSA HF Guideline.'
  },
  {
    id: 'dpoc', titulo: 'DPOC',
    resumo: 'Exacerbação: broncodilatador, corticoide 5 dias, antibiótico se purulência, O₂ alvo 88–92% e VNI.',
    busca: 'dpoc enfisema bronquite exacerbacao broncodilatador salbutamol ipratropio prednisona vni oxigenio retentor',
    secoes: [
      ['Todo dia', [
        'FR, SpO₂ com a FiO₂ em uso, esforço, nível de consciência (sonolência pode ser carbonarcose).',
        'Gasometria se desconforto, sonolência ou SpO₂ difícil de manter: o pH é o que decide VNI.',
        'Ausculta: broncoespasmo, estertores, assimetria (pneumotórax é comum no enfisematoso).',
        'Técnica inalatória de verdade: a maioria usa o dispositivo errado. Espaçador sempre.'
      ]],
      ['Oxigênio: a parte mais perigosa', [
        'Alvo 88–92% no retentor de CO₂. O₂ em excesso causa hipercapnia e rebaixamento.',
        'Prefira cateter nasal de baixo fluxo ou máscara de Venturi, com FiO₂ conhecida.',
        'Depois de qualquer aumento de O₂, reavalie a gasometria em 30–60 min.'
      ]],
      ['Exacerbação', [
        'Salbutamol 4–8 jatos com espaçador a cada 20 min na primeira hora, depois 4/4–6/6 h; + ipratrópio 4–8 jatos 6/6 h. Nebulização é alternativa, não superior.',
        'Prednisona 40 mg VO 1x/dia por 5 dias (não precisa desmame).',
        'Antibiótico se dois dos três: mais dispneia, mais escarro, escarro purulento — ou se precisar de suporte ventilatório. Amoxicilina-clavulanato, azitromicina ou doxiciclina por 5 dias; ceftriaxona se internação por quadro grave.',
        '<b>VNI</b> se pH < 7,35 com pCO₂ > 45: reduz intubação e mortalidade. Comece cedo, não espere piorar.',
        'IOT se rebaixamento, parada iminente, falha ou intolerância à VNI.'
      ]],
      ['Não esqueça', [
        'Procure o que não é DPOC: pneumonia, IC, TEP (comum e perdido), pneumotórax, arritmia.',
        'Betabloqueador cardiosseletivo não é contraindicado e não deve ser suspenso sem motivo.',
        'Risco de desnutrição, osteoporose por corticoide e depressão.'
      ]],
      ['Antes da alta', [
        'Revise a técnica inalatória com o paciente demonstrando.',
        'Terapia de manutenção: LAMA ou LAMA+LABA; CI associado se exacerbações repetidas ou eosinófilos ≥ 300.',
        'Cessação do tabagismo (a única medida que muda a história), vacinas, reabilitação pulmonar, avaliação de O₂ domiciliar se hipoxemia persistente.'
      ]]
    ],
    rx: 'Exacerbação de DPOC, pH 7,33, pCO₂ 58:\nO₂ por cateter nasal 1–2 L/min, alvo SpO₂ 88–92%\nVNI: BiPAP IPAP 14 / EPAP 5, reavaliar gasometria em 1 h\nSalbutamol spray 100 µg, 6 jatos com espaçador 4/4 h\nBrometo de ipratrópio 6 jatos com espaçador 6/6 h\nPrednisona 40 mg VO 1x/dia por 5 dias\nAmoxicilina + clavulanato 875/125 mg VO 12/12 h por 5 dias (escarro purulento)\nEnoxaparina 40 mg SC 1x/dia',
    alarme: ['pH < 7,25, rebaixamento, FR caindo com esforço mantido, SpO₂ < 88% com VNI, instabilidade.'],
    ref: 'GOLD 2025 Global Strategy for COPD.'
  },
  {
    id: 'dm', titulo: 'Diabetes no internado',
    resumo: 'Basal-bolus pelo peso, alvo 140–180, HGT antes das refeições e às 22 h, orais suspensos.',
    busca: 'diabetes dm glicemia hgt insulina basal bolus metformina corticoide alvo pe diabetico',
    secoes: [
      ['Todo dia', [
        'Todas as glicemias das 24 h, não só a última: veja o padrão (jejum alto? pós-prandial? madrugada?).',
        'Houve hipoglicemia? Qualquer valor < 70 exige mudar o esquema e procurar a causa.',
        'Aceitação da dieta: insulina prandial em quem não come é a principal causa de hipoglicemia.',
        'Função renal (muda a dose), uso de corticoide, dieta enteral, jejum para exames.',
        'Pés: inspecione em todo diabético internado, todo dia, sobretudo se neuropatia.'
      ]],
      ['Esquema', [
        'Alvo 140–180 mg/dL; 110–140 se jovem e estável sem risco de hipoglicemia; mais frouxo em idoso frágil ou cuidados paliativos.',
        'Suspenda metformina (IRA, contraste, instabilidade), sulfonilureia (hipoglicemia) e iSGLT2 (cetoacidose euglicêmica).',
        'Esquema completo em Condutas › Insulina na enfermaria: dose total, basal, prandial e correção.',
        'Só correção ("escala móvel" isolada) é o erro mais comum: controla mal e oscila.',
        'Corticoide pela manhã eleva a glicemia da tarde e da noite: reforce a NPH da manhã.',
        'Peça HbA1c se não tiver das últimas 3 meses: orienta o esquema da alta.'
      ]],
      ['Situações', [
        'Jejum ou exame: mantenha a basal (reduzida em 20–25%), suspenda a prandial, HGT 6/6 h, SG 5% se jejum prolongado.',
        'Dieta enteral contínua: basal + regular 6/6 h. Se a dieta parar, risco imediato de hipoglicemia.',
        'HGT > 250 persistente com náusea ou taquipneia: cheque cetose (ver Condutas › CAD e EHH).'
      ]],
      ['Antes da alta', [
        'Reavalie o esquema domiciliar com base no que foi preciso no hospital e na HbA1c.',
        'Se tem doença cardiovascular, IC ou DRC: iSGLT2 ou GLP-1 entram na receita.',
        'Ensine a aplicar a insulina, a usar o glicosímetro e a tratar hipoglicemia; receita e retorno em 7–14 dias.'
      ]]
    ],
    rx: 'DM2 internado, 80 kg, comendo, sem DRC:\nDieta para diabético\nInsulina NPH 14 UI SC 7 h e 6 UI SC 22 h\nInsulina regular 6 UI SC 30 min antes de café, almoço e jantar\nInsulina regular conforme escala de correção antes das refeições e às 22 h\nHGT antes das refeições, às 22 h e se sintomas\nSuspender metformina e dapagliflozina durante a internação\nHbA1c se não houver das últimas 12 semanas',
    alarme: ['Hipoglicemia < 70 (ver Condutas › Hipoglicemia), HGT > 300 persistente, cetose, pé com úlcera ou sinal flogístico.'],
    ref: 'ElSayed NA et al. ADA Standards of Care in Diabetes 2025, seção 16 (Diabetes Care in the Hospital).'
  },
  {
    id: 'has', titulo: 'Hipertensão',
    resumo: 'No internado, trate a causa antes do número; retome a medicação habitual e não use nifedipina SL.',
    busca: 'hipertensao has pressao alta pa anti-hipertensivo captopril anlodipino losartana urgencia emergencia',
    secoes: [
      ['Todo dia', [
        'Tendência da PA, não um valor isolado; confira manguito e técnica (manguito pequeno superestima).',
        'A medicação habitual voltou? Suspender na admissão e esquecer de reintroduzir é a causa mais comum de PA alta no internado.',
        'Função renal e K⁺ se usa iECA/BRA, diurético ou espironolactona.',
        'Procure a causa aguda do pico: dor, ansiedade, retenção urinária, abstinência, hipoxemia, constipação.'
      ]],
      ['Pico de PA no plantão', [
        'A conduta depende de haver lesão de órgão-alvo, não do número (ver Condutas › PA elevada sem emergência).',
        'Sem lesão: trate a causa, reavalie com repouso, ajuste a medicação VO ao longo de 24–48 h.',
        '<b>Nunca nifedipina sublingual.</b> Captopril, clonidina e hidralazina em bolus geram picos e quedas; use com critério.',
        'Com lesão de órgão-alvo: emergência hipertensiva, EV em ambiente monitorizado, redução de até 25% da PAM na primeira hora.'
      ]],
      ['Escolha das classes', [
        'Base: iECA ou BRA + bloqueador de canal de cálcio + tiazídico (clortalidona ou indapamida melhores que hidroclorotiazida).',
        'Negro ou idoso sem outra indicação: comece por cálcio e tiazídico.',
        'DRC com proteinúria ou diabetes: iECA ou BRA.',
        'IC com FE reduzida: as quatro classes da IC (ver Insuficiência cardíaca).',
        'Coronariopatia: betabloqueador + iECA.',
        'Resistente (3 classes, uma delas diurético): acrescente espironolactona 25 mg, se K⁺ e TFG permitirem.',
        'Nunca combine iECA com BRA.'
      ]],
      ['Antes da alta', [
        'Meta usual < 130/80 se tolerado; idoso frágil, meta mais alta e cuidado com hipotensão postural.',
        'Meça a PA em pé em idoso e em quem usa muitas classes (queda e síncope).',
        'Receita clara, de preferência em dose única diária, e consulta de reavaliação em 2–4 semanas.'
      ]]
    ],
    rx: 'HAS, medicação habitual não reintroduzida, PA 168/96 sem lesão de órgão-alvo:\nRetomar losartana 50 mg VO 12/12 h e anlodipino 5 mg VO 1x/dia\nAnalgesia se dor; checar globo vesical e constipação\nAferir PA 3x/dia com manguito adequado, e em pé 1x/dia\nNa, K, ureia e creatinina em 48 h',
    alarme: ['Dor torácica, dispneia, déficit neurológico, confusão, alteração visual, IRA, gestação: emergência hipertensiva.'],
    ref: 'Unger T et al. 2020 ISH Global Hypertension Practice Guidelines. Barroso WKS et al. Diretrizes Brasileiras de Hipertensão Arterial 2020.'
  },
  {
    id: 'paliativos', titulo: 'Cuidados paliativos',
    resumo: 'Defina metas de cuidado, controle sintoma com dose titulada e escreva o que não fazer.',
    busca: 'paliativo paliativos terminal conforto morfina dispneia secrecao sedacao diretivas reanimacao ressuscitacao fim de vida',
    secoes: [
      ['Quando pensar nisso (não é só no fim)', [
        'Doença avançada e progressiva, internações repetidas, perda funcional, desnutrição, demência avançada, câncer metastático, IC ou DPOC terminal, DRC sem diálise.',
        'A pergunta surpresa: "eu me surpreenderia se este paciente morresse nos próximos 12 meses?" Se não, inicie a conversa.',
        'Cuidado paliativo não é parar de tratar: é tratar o que traz benefício e deixar de fazer o que só prolonga sofrimento.'
      ]],
      ['A conversa', [
        'Pergunte o que a pessoa (ou a família) já entendeu do quadro antes de informar.',
        'Pergunte o que é importante para ela, o que não aceitaria passar, e o que mais teme.',
        'Ofereça recomendação, não um cardápio: "diante disso, recomendo que foquemos em conforto".',
        'Registre em prontuário: quem participou, o que foi decidido e o código de reanimação.',
        'Escreva no plano o que NÃO será feito (reanimação, IOT, UTI, diálise, hemotransfusão, antibiótico) com a mesma clareza do que será.'
      ]],
      ['Sintomas: comece baixo e titule', [
        '<b>Dor</b>: morfina 2,5–5 mg VO 4/4 h (ou 1–2 mg EV/SC 4/4 h) em quem nunca usou opioide, com resgate de 10% da dose diária a cada 1 h. Titule pela dose de resgate usada. Sempre com laxativo.',
        '<b>Dispneia</b>: morfina na mesma lógica, em dose menor; ventilador no rosto, cabeceira elevada. O₂ só se hipoxêmico — não alivia dispneia com SpO₂ normal.',
        '<b>Secreção de via aérea alta (ronco da morte)</b>: reduza a hidratação, decúbito lateral, escopolamina 20 mg SC/EV 6/6 h. Incomoda mais a família que o paciente: explique.',
        '<b>Náusea</b>: haloperidol 0,5–1 mg VO/SC 8/8 h (opioide, uremia); metoclopramida se gastroparesia; dimenidrinato se vestibular.',
        '<b>Agitação terminal</b>: afaste causa reversível (dor, bexiga cheia, fecaloma, abstinência); haloperidol 0,5–2 mg; midazolam 2,5–5 mg SC se refratária.',
        '<b>Boca seca</b>: cuidado oral de hora em hora é o que mais alivia a sede — mais que soro.',
        'Via subcutânea resolve quase tudo quando não há VO nem acesso: morfina, haloperidol, midazolam, escopolamina, dipirona.'
      ]],
      ['O que retirar', [
        'Estatina, anti-hipertensivo, antidiabético oral, vitaminas, bisfosfonato, anticoagulante profilático: sem benefício no fim de vida.',
        'Glicemia: afrouxe o alvo e reduza punções; hipoglicemia sim precisa ser evitada.',
        'Hidratação e nutrição artificiais no fim de vida não prolongam a vida nem aliviam sintoma, e podem piorar secreção e edema. Converse antes de iniciar ou manter.',
        'Monitor, sinais vitais de 4/4 h, exames de rotina e punções que não mudam a conduta: suspenda.'
      ]],
      ['A família e a equipe', [
        'Explique o que esperar nas próximas horas ou dias, em linguagem simples.',
        'Libere visita, acompanhante e presença; pergunte por necessidade espiritual.',
        'Avise a enfermagem do plano e de quem chamar. Deixe prescrito, se necessário, o resgate para dor, dispneia, agitação e secreção, para não depender de uma nova avaliação de madrugada.'
      ]]
    ],
    rx: 'Conforto, paciente sem via oral, virgem de opioide, 60 kg:\nMorfina 2 mg SC 4/4 h fixa\nMorfina 2 mg SC se dor ou dispneia, até 1/1 h (resgate)\nHaloperidol 1 mg SC 8/8 h se náusea ou agitação\nEscopolamina (butilbrometo) 20 mg SC 6/6 h se secreção\nDipirona 1 g SC/EV 6/6 h se dor leve ou febre\nCuidado oral de 1/1 h com gaze úmida\nSuspender: estatina, anti-hipertensivos, insulina de correção, enoxaparina, coleta de exames de rotina, sinais vitais de rotina\nNão reanimar / não intubar, conforme decidido com a família em (data)',
    alarme: ['Sintoma que não cede com a dose titulada, sofrimento refratário, conflito familiar sobre o plano: acione a equipe de cuidados paliativos.'],
    ref: 'WHO Guidelines for the Pharmacological and Radiotherapeutic Management of Cancer Pain 2018. Kelley AS, Morrison RS. Palliative Care for the Seriously Ill. N Engl J Med 2015. ANCP, Manual de Cuidados Paliativos 2023.'
  }
  ];

  const api = { ROTINA, DOENCAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Doencas = api;
})(typeof self !== 'undefined' ? self : this);
