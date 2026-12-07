/* Plantão CM — doenças prevalentes da enfermaria (as rotinas estão em rotinas.js).
   Conteúdo próprio, escrito a partir de diretrizes públicas (referência em cada tema).
   Foco no que muda a conduta do internado: o que checar todo dia, o que ajustar na prescrição,
   como reconhecer e tratar a descompensação, e o que não esquecer na alta. */
(function (root) {
  'use strict';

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
      ['As quatro classes (FE < 50%)', [
        'iSGLT2 (dapagliflozina 10 mg ou empagliflozina 10 mg 1x/dia): comece já, não precisa titular; suspenda se jejum prolongado ou doença aguda grave.',
        'iECA/BRA, de preferência sacubitril-valsartana: só com PAS ≥ 100 e função renal estável; 36 h sem iECA antes do sacubitril.',
        'Betabloqueador (carvedilol, bisoprolol, succinato de metoprolol): mantenha o que já usa, salvo em choque; comece ou aumente só depois de descongestionar.',
        'Espironolactona 25 mg/dia: se K⁺ < 5,0 e TFG > 30. Na diretriz europeia de 2026 o antagonista de aldosterona passou a ser recomendação forte em qualquer fração de ejeção, não só na reduzida.',
        'Comece todas em doses baixas durante a internação e titule no ambulatório: a alta sem essas classes é a maior perda de oportunidade.'
      ]],
      ['Procure o gatilho e evite pioras', [
        'Isquemia, FA ou outra arritmia, crise hipertensiva, infecção, anemia, tireoide, má adesão, excesso de sal e líquido, AINE, corticoide, bloqueador de canal de cálcio não di-hidropiridínico.',
        'ICFEp (FE ≥ 50%): descongestione igual, use iSGLT2, controle PA, FC e FA; evite depletar demais. Com obesidade, semaglutida ou tirzepatida entraram como opção razoável. A diretriz de 2026 acabou com a faixa intermediária: ICFEr é FE &lt; 50% e ICFEp é FE ≥ 50%.'
      ]],
      ['Antes da alta', [
        'Sem congestão em repouso, VO há ≥ 24 h, função renal e K⁺ estáveis, peso seco definido e anotado.',
        'Receita com as classes otimizadas, restrição de sódio, orientação de pesar todo dia e consulta em 7–14 dias.'
      ]]
    ],
    rx: 'ICFEr descompensada, congestão, usa furosemida 40 mg VO/dia:\nFurosemida 40 mg EV 12/12 h (reavaliar em 2 h; dobrar se diurese baixa)\nDapagliflozina 10 mg VO 1x/dia\nManter carvedilol na dose habitual (sem baixo débito)\nEspironolactona 25 mg VO 1x/dia (K 4,1, ClCr 55)\nDieta hipossódica; restrição hídrica 1.000–1.500 mL/dia se hiponatremia\nPeso diário, balanço hídrico, diurese\nNa, K, ureia e creatinina diários',
    alarme: ['PAS < 90 com má perfusão, hipoxemia que não melhora, oligúria apesar do diurético, EAP: ver Condutas › Dispneia e EAP.'],
    ref: '2026 ESC Guidelines for the management of heart failure. Eur Heart J 2026. Heidenreich PA et al. 2022 AHA/ACC/HFSA HF Guideline.'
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
    ref: 'GOLD 2026 Global Strategy for COPD.'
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
    ref: 'American Diabetes Association Professional Practice Committee. ADA Standards of Care in Diabetes 2026, seção 16 (Diabetes Care in the Hospital).'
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
  ,
  {
    id: 'cirrose', titulo: 'Cirrose e suas complicações',
    resumo: 'Procure o descompensador; albumina em PBE e paracentese, profilaxia e nada de nefrotóxico.',
    busca: 'cirrose hepatopatia ascite pbe peritonite varizes encefalopatia hepatorrenal child meld albumina lactulose',
    secoes: [
      ['Todo dia', [
        'Nível de consciência e flapping: encefalopatia é o que mais passa batido.',
        'Perímetro abdominal, peso, diurese e balanço; edema de membros.',
        'Na⁺, K⁺, creatinina (a basal do cirrótico é baixa: creatinina de 1,2 já pode ser lesão renal), INR, bilirrubina, albumina, hemograma.',
        'Sinais de sangramento: melena, hematêmese, queda de Hb.',
        'Calcule Child-Pugh e MELD-Na (Cálculos) na admissão e quando piorar.'
      ]],
      ['Descompensou? Procure a causa', [
        'Infecção (PBE, urina, pulmão, pele), sangramento varicoso, constipação, distúrbio eletrolítico, sedativo, álcool recente, trombose de porta, hepatocarcinoma, AINE ou diurético em excesso.',
        'Em toda internação de cirrótico com ascite: <b>paracentese diagnóstica</b>, mesmo sem febre nem dor.'
      ]],
      ['Ascite e PBE', [
        'Ascite: restrição de sódio (2 g/dia), espironolactona 100 mg + furosemida 40 mg VO pela manhã, subindo na proporção 100:40 (máx. 400:160). Alvo de perda: 0,5 kg/dia sem edema, 1 kg/dia com edema.',
        'Paracentese de alívio > 5 L: albumina 6–8 g por litro retirado.',
        '<b>PBE</b>: polimorfonucleares ≥ 250/mm³ no líquido. Ceftriaxona 2 g EV 1x/dia por 5–7 dias + albumina 1,5 g/kg no D1 e 1 g/kg no D3 se creatinina > 1, ureia > 60 ou bilirrubina > 4.',
        'Profilaxia secundária após PBE: norfloxacino 400 mg VO 1x/dia (ou sulfametoxazol-trimetoprima), indefinidamente.',
        'Suspenda betabloqueador se ascite refratária com hipotensão, PBE ou hepatorrenal.'
      ]],
      ['Encefalopatia e sangramento', [
        'Encefalopatia: lactulose 20–30 mL VO/SNG a cada 1–2 h até evacuar, depois ajustada para 2–3 evacuações pastosas por dia; rifaximina 550 mg 12/12 h se recorrente. Trate o precipitante. Não restrinja proteína.',
        'Hemorragia varicosa: terlipressina + ceftriaxona + EDA em 12 h (ver Condutas › Sangramento digestivo).',
        'Profilaxia primária de sangramento: betabloqueador não seletivo (carvedilol 6,25 mg/dia) ou ligadura.'
      ]],
      ['Rim e o que evitar', [
        'Síndrome hepatorrenal: creatinina subindo sem outra causa, após suspender diurético e expandir com albumina 1 g/kg/dia por 2 dias. Tratamento: terlipressina + albumina; avalie transplante.',
        'Evite AINE, aminoglicosídeo, contraste sem necessidade e soro fisiológico em excesso.',
        'Hiponatremia costuma ser dilucional: restrinja água (1–1,5 L/dia) em vez de repor sódio.',
        'Plaquetas baixas e INR alargado não significam proteção contra trombose: faça profilaxia de TEV, salvo sangramento ativo ou plaquetas < 50 mil.'
      ]]
    ],
    rx: 'Cirrótico com ascite e PBE (70 kg, creatinina 1,4):\nCeftriaxona 2 g EV 1x/dia por 5–7 dias\nAlbumina humana 20% 105 g EV hoje (1,5 g/kg) e 70 g no 3º dia (1 g/kg)\nSuspender diurético e betabloqueador enquanto houver instabilidade ou lesão renal\nLactulose 20 mL VO 8/8 h, ajustar para 2–3 evacuações pastosas\nDieta com 2 g de sódio por dia; restrição hídrica se Na < 125\nNa, K, ureia, creatinina diários; perímetro abdominal e peso diários',
    alarme: ['Encefalopatia com rebaixamento, hematêmese, creatinina subindo, hipotensão, Na < 120.'],
    ref: 'Biggins SW et al. AASLD Guidance: Ascites, SBP and Hepatorenal Syndrome 2021. de Franchis R et al. Baveno VII 2022. EASL Clinical Practice Guidelines on Decompensated Cirrhosis 2018.'
  },
  {
    id: 'avc', titulo: 'AVC na enfermaria',
    resumo: 'Déficit novo é código AVC; depois, disfagia, PA, glicemia, profilaxia e reabilitação.',
    busca: 'avc derrame isquemico hemorragico trombolise deficit disfagia hemiparesia nihss antiagregacao',
    secoes: [
      ['Déficit novo agora', [
        'Hora em que foi visto bem pela última vez, glicemia capilar, sinais vitais, NIHSS se souber aplicar.',
        'TC de crânio sem contraste imediata (+ angio-TC se disponível); acione o protocolo do hospital.',
        'Trombólise até 4,5 h se elegível, com alteplase ou tenecteplase 0,25 mg/kg (máximo 25 mg); trombectomia até 24 h em casos selecionados com oclusão de grande vaso, inclusive da artéria basilar.',
        'PA: para trombolisar, < 185/110, e < 180/105 nas 24 h seguintes. Sem trombólise, só trate se > 220/120. Não force a pressão para baixo de 140 depois de reperfundir: não melhora o desfecho.',
        'Não dê antiagregante antes da TC. Corrija hipoglicemia; trate hiperglicemia acima de 180, mas sem alvo apertado de 80–130, que só aumenta hipoglicemia.'
      ]],
      ['Nas primeiras 48 h', [
        '<b>Teste de deglutição antes de qualquer coisa pela boca</b>, inclusive remédio e água. Em caso de falha: dieta zero e sonda enteral.',
        'Cabeceira a 30°; decúbito a 0° só em casos selecionados.',
        'Febre: investigue e trate; antitérmico para T ≥ 37,5.',
        'Monitorização cardíaca por pelo menos 24 h: procure FA.',
        'Antiagregação: AAS 100–300 mg em 24–48 h. AVC menor ou AIT de alto risco: dupla antiagregação (AAS + clopidogrel) por 21 dias e depois um só.',
        'Estatina de alta potência. Anticoagulação na FA entra depois, conforme o tamanho do infarto (geralmente entre o 3º e o 14º dia).',
        'AVC hemorrágico: PAS alvo 130–140, reverter anticoagulante, neurocirurgia avisada, sem antiagregante.'
      ]],
      ['O resto da internação', [
        'Profilaxia de TEV: compressão pneumática desde o início; enoxaparina a partir de 24–48 h no isquêmico (no hemorrágico, após 48 h com sangramento estável).',
        'Fisioterapia, fonoaudiologia e terapia ocupacional precoces.',
        'Prevenção de broncoaspiração, de lesão por pressão, de delirium e de constipação.',
        'Investigação etiológica: ECG e Holter, ecocardiograma, Doppler de carótidas, perfil lipídico, HbA1c.',
        'Humor e cognição: depressão pós-AVC é comum e tratável.'
      ]]
    ],
    rx: 'AVC isquêmico, 2º dia, sem trombólise:\nDieta conforme avaliação fonoaudiológica (zero até o teste de deglutição)\nCabeceira a 30°\nAAS 100 mg VO 1x/dia\nAtorvastatina 80 mg VO à noite\nEnoxaparina 40 mg SC 1x/dia\nGlicemia capilar 6/6 h; tratar se > 180; dipirona se T ≥ 37,5 °C\nMonitorização cardíaca por 24 h; ECG diário\nFisioterapia motora e fonoaudiologia',
    alarme: ['Piora do déficit, rebaixamento, cefaleia intensa com vômitos, anisocoria: TC de urgência.'],
    ref: '2026 AHA/ASA Guideline for the Early Management of Patients With Acute Ischemic Stroke. Stroke 2026. Greenberg SM et al. 2022 AHA/ASA Spontaneous ICH Guideline.'
  },
  {
    id: 'idoso', titulo: 'Idoso frágil e demência',
    resumo: 'Menos remédio, mais mobilidade; previna delirium, queda e perda funcional.',
    busca: 'idoso fragil demencia delirium queda polifarmacia beers funcional imobilidade disfagia sarcopenia',
    secoes: [
      ['Avalie o que importa', [
        'Funcionalidade antes da internação: andava? tomava banho sozinho? quem cuida? Isso define metas e alta.',
        'Cognição prévia e se houve mudança aguda (delirium se instalou sobre a demência).',
        'Risco de queda, de lesão por pressão, de broncoaspiração e de desnutrição.',
        'Medicações: cada uma precisa de indicação atual. Idoso internado perde massa muscular e função a cada dia de cama.'
      ]],
      ['Prevenir delirium (vale mais que tratar)', [
        'Óculos, aparelho auditivo, relógio e luz natural de dia; sono protegido à noite.',
        'Acompanhante e reorientação; mobilização desde o primeiro dia.',
        'Retire o que não precisa: sonda, acesso, monitor, contenção.',
        'Dor tratada, intestino funcionando, bexiga esvaziando, hidratação boa.',
        'Se precisar de medicação, ver Condutas › Agitação e delirium.'
      ]],
      ['Prescrição no idoso', [
        'Evite (Beers): benzodiazepínico, prometazina, difenidramina, hidroxizina, amitriptilina, AINE, relaxante muscular, antiespasmódico, sulfonilureia de ação longa.',
        'Comece baixo e vá devagar; ajuste tudo à função renal, lembrando que a creatinina normal engana com pouca massa muscular.',
        'Revise se ainda faz sentido: estatina em prevenção primária no muito idoso, anti-hipertensivo em quem tem hipotensão postural, antidiabético com meta apertada, IBP crônico, bisfosfonato.',
        'Meça a PA em pé: hipotensão postural causa queda e síncope.'
      ]],
      ['Demência avançada', [
        'Recusa alimentar e perda de peso fazem parte da doença: sonda enteral não prolonga a vida nem previne aspiração. Ofereça alimentação assistida por via oral, com conforto.',
        'Pneumonia aspirativa de repetição e disfagia marcam fase avançada: discuta metas de cuidado (ver Cuidados paliativos).',
        'Agitação: procure causa (dor, bexiga cheia, constipação, fome, medo); medida ambiental antes de antipsicótico, que aumenta mortalidade nessa população.'
      ]],
      ['Antes da alta', [
        'Compare a função atual com a de antes: se piorou, a alta precisa de reabilitação ou de mais suporte.',
        'Receita enxuta, em letra legível, com horários claros; explique para quem cuida.',
        'Combine quem administra a medicação, quem leva ao retorno e o que vigiar em casa.'
      ]]
    ],
    rx: 'Idoso de 86 anos, internado por pneumonia, com risco de delirium:\nMobilização e sentar fora do leito 3x/dia; fisioterapia\nÓculos e aparelho auditivo em uso; acompanhante liberado dia e noite\nSuspender: clonazepam, prometazina, AINE\nDipirona 1 g VO 6/6 h fixo se dor\nBisacodil 5 mg VO à noite se 2 dias sem evacuar\nAvaliar retirada de sonda vesical e de acesso venoso hoje\nPA deitada e em pé 1x/dia; escala de risco de queda',
    alarme: ['Delirium novo, queda, broncoaspiração, recusa alimentar persistente, perda funcional rápida.'],
    ref: 'American Geriatrics Society Beers Criteria 2023. NICE CG103 Delirium 2023. Mitchell SL. Advanced Dementia. N Engl J Med 2015.'
  },
  {
    id: 'abstinencia', titulo: 'Abstinência alcoólica',
    resumo: 'Tiamina antes da glicose, benzodiazepínico guiado por escala, e vigie as 72 h.',
    busca: 'abstinencia alcool alcoolica delirium tremens ciwa tiamina wernicke diazepam convulsao etilista',
    secoes: [
      ['Linha do tempo', [
        'Tremor, ansiedade, sudorese, taquicardia, náusea: 6–24 h após a última dose.',
        'Convulsão tônico-clônica: 12–48 h.',
        'Alucinose alcoólica (alucinações com sensório preservado): 12–24 h.',
        'Delirium tremens (confusão, agitação, febre, instabilidade autonômica): 48–96 h, mortalidade relevante. Pergunte sempre quando foi a última dose.'
      ]],
      ['Tratamento', [
        '<b>Tiamina 300 mg EV/dia por 3–5 dias</b> (dose maior se suspeita de Wernicke), sempre <b>antes</b> de soro glicosado. Depois, 300 mg VO/dia.',
        'Reponha magnésio, potássio e fósforo; vigie a síndrome de realimentação no desnutrido.',
        'Benzodiazepínico guiado por sintomas (escala CIWA-Ar): diazepam 10–20 mg VO a cada 1–2 h enquanto houver sintomas. Hepatopata grave, idoso ou risco respiratório: lorazepam 1–2 mg.',
        'Esquema fixo (ex.: diazepam 10 mg 6/6 h no 1º dia, reduzindo) se não houver como aplicar a escala.',
        'Delirium tremens: doses altas e frequentes de benzodiazepínico, ambiente monitorizado, UTI se refratário. Haloperidol só como adjuvante, porque baixa o limiar convulsivo.',
        'Hidratação conforme a clínica; não force volume.'
      ]],
      ['Não esqueça', [
        'Procure o que a bebida esconde: trauma de crânio, hematoma subdural, infecção, pancreatite, hepatopatia, sangramento digestivo, distúrbio eletrolítico, hipoglicemia.',
        'A internação é uma oportunidade: ofereça tratamento para o transtorno por uso de álcool e encaminhe (CAPS AD, grupo, ambulatório).'
      ]]
    ],
    rx: 'Abstinência alcoólica, último uso há 18 h:\nTiamina 300 mg EV 1x/dia por 3 dias (antes de qualquer soro glicosado)\nDiazepam 10 mg VO a cada 1 h se CIWA-Ar ≥ 8 (reavaliar antes de cada dose)\nSulfato de magnésio 2 g + SF 0,9% 100 mL EV em 1 h\nÁcido fólico 5 mg VO 1x/dia; complexo B\nK, Mg, P, Na, glicemia; reposição conforme resultado\nMonitor se instabilidade; precauções contra queda e convulsão',
    alarme: ['Convulsão, delirium tremens, febre alta, instabilidade autonômica, rebaixamento: considere UTI.'],
    ref: 'The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management 2020.'
  },
  {
    id: 'anemia', titulo: 'Anemia no internado',
    resumo: 'Defina o mecanismo antes de transfundir; a maioria não precisa de bolsa.',
    busca: 'anemia hemoglobina transfusao ferro ferropriva b12 folato hemolise reticulocito vcm sangramento',
    secoes: [
      ['Primeiro, dois dados', [
        'É aguda ou crônica? Compare com hemogramas anteriores. Queda rápida significa sangramento ou hemólise até prova em contrário.',
        'Reticulócitos: baixos indicam falha de produção; altos, perda ou destruição.',
        'VCM: micro (ferro, talassemia, doença crônica), normo (doença crônica, renal, sangramento agudo, medular), macro (B12, folato, álcool, hipotireoidismo, mielodisplasia, fármacos).'
      ]],
      ['Investigação inicial', [
        'Hemograma com plaquetas e leucócitos, reticulócitos, ferritina, saturação de transferrina, B12, ácido fólico, função renal, TSH.',
        'Hemólise: LDH alto, haptoglobina baixa, bilirrubina indireta alta, Coombs direto, esquizócitos no esfregaço.',
        'Sangue oculto nas fezes e toque retal; pense em perda digestiva no idoso e em quem usa AAS, anticoagulante ou AINE.',
        'Cuidado com a anemia iatrogênica: coleta diária desnecessária tira muito sangue ao longo da internação.'
      ]],
      ['Tratamento', [
        'Ferropriva: sulfato ferroso 40–60 mg de ferro elementar VO em dias alternados (absorve melhor que diariamente), longe de leite, café e IBP, por 3 meses após normalizar. Ferro EV se intolerância, má absorção, DRC, IC ou necessidade rápida.',
        'Toda anemia ferropriva em adulto pede investigação da causa; no homem e na mulher pós-menopausa, endoscopia e colonoscopia.',
        'B12 ou folato: reponha e procure a causa (gastrite atrófica, metformina, álcool, pós-cirurgia bariátrica).',
        'Doença renal: corrija o ferro antes de pensar em eritropoetina; alvo Hb 10–11,5.',
        'Transfusão: restritiva, Hb < 7 (< 8 em coronariopatia) — ver Condutas › Transfusão. Uma bolsa por vez, reavaliando.'
      ]]
    ],
    rx: 'Anemia ferropriva (Hb 8,9, ferritina 8), estável:\nSulfato ferroso 40 mg de ferro elementar VO em dias alternados, em jejum, com suco cítrico\nSuspender IBP sem indicação; evitar café e leite junto do ferro\nPesquisa de sangue oculto nas fezes; programar endoscopia e colonoscopia\nHemograma e reticulócitos em 2 semanas\nSem indicação de transfusão no momento',
    alarme: ['Queda rápida de Hb, instabilidade, sangramento ativo, pancitopenia, esquizócitos (microangiopatia).'],
    ref: 'Camaschella C. Iron Deficiency. Blood 2019. Carson JL et al. AABB RBC Transfusion Guidelines. JAMA 2023.'
  },
  {
    id: 'tireoide', titulo: 'Tireoide no internado',
    resumo: 'TSH isolado no doente agudo engana; trate tireotoxicose grave e mixedema, não o exame.',
    busca: 'tireoide tsh t4 hipotireoidismo hipertireoidismo tireotoxicose crise tireotoxica mixedema levotiroxina amiodarona',
    secoes: [
      ['Quando pedir', [
        'FA de início recente, taquicardia sem explicação, IC descompensada sem causa, emagrecimento, delirium, hipotermia inexplicada, uso de amiodarona ou lítio.',
        'Não peça de rotina em todo internado: a doença aguda altera os exames (síndrome do doente eutireoidiano, com T3 baixo e TSH variável). Se possível, repita depois da alta.'
      ]],
      ['Hipotireoidismo', [
        'Levotiroxina em jejum, 30–60 min antes do café, longe de ferro, cálcio, IBP e sonda enteral com dieta.',
        'Dose plena 1,6 µg/kg/dia; em idoso ou coronariopata, comece com 25–50 µg/dia e suba a cada 4–6 semanas.',
        'Não reavalie o TSH antes de 6 semanas: mudar a dose toda semana não funciona.',
        '<b>Coma mixedematoso</b> (raro e grave): hipotermia, bradicardia, hiponatremia, rebaixamento. Levotiroxina EV, hidrocortisona 100 mg EV 8/8 h antes do hormônio (insuficiência adrenal associada), aquecimento passivo, UTI.'
      ]],
      ['Tireotoxicose', [
        'Betabloqueador para sintomas: propranolol 20–40 mg VO 6/6 h (controla tremor, taquicardia e conversão periférica).',
        'Metimazol 10–30 mg/dia (primeira escolha); propiltiouracil no primeiro trimestre da gestação e na crise.',
        '<b>Crise tireotóxica</b> (febre, taquiarritmia, agitação ou rebaixamento, IC): propiltiouracil, iodo (Lugol) pelo menos 1 h depois da tionamida, betabloqueador e hidrocortisona 100 mg EV 8/8 h; UTI e procure o gatilho (infecção, cirurgia, contraste, suspensão do tratamento).',
        'Amiodarona pode causar tanto hipo quanto hipertireoidismo: avalie com endocrinologia antes de suspender.'
      ]]
    ],
    rx: 'Tireotoxicose sintomática com FA de alta resposta:\nPropranolol 40 mg VO 8/8 h (se sem broncoespasmo e sem IC descompensada)\nMetimazol 20 mg VO 1x/dia\nTSH, T4 livre, T3; hemograma e função hepática antes da tionamida\nECG e monitorização; avaliar anticoagulação (CHA₂DS₂-VA)\nEncaminhar à endocrinologia',
    alarme: ['Febre com taquiarritmia e agitação (crise tireotóxica), hipotermia com rebaixamento (mixedema): UTI.'],
    ref: 'Ross DS et al. ATA Guidelines for Hyperthyroidism 2016. Jonklaas J et al. ATA Guidelines for Hypothyroidism Treatment 2014.'
  },
  {
    id: 'hiv', titulo: 'HIV na enfermaria',
    resumo: 'Não suspenda a TARV; o CD4 define o que procurar, e há armadilhas de interação.',
    busca: 'hiv aids tarv antirretroviral cd4 carga viral oportunista pneumocistose tuberculose criptococo toxoplasmose',
    secoes: [
      ['Na admissão', [
        'Está em uso de TARV? Qual esquema, há quanto tempo, com adesão? <b>Mantenha a TARV durante a internação</b>, salvo impossibilidade de via oral ou toxicidade grave — interromper gera resistência.',
        'Último CD4 e última carga viral: é o que orienta o diagnóstico diferencial.',
        'Profilaxias em uso (sulfametoxazol-trimetoprima) e vacinas.'
      ]],
      ['O que procurar por faixa de CD4', [
        'CD4 > 500: mesmas doenças da população geral; lembre de tuberculose em qualquer nível de CD4.',
        'CD4 200–500: tuberculose, pneumonia bacteriana de repetição, herpes-zóster, candidíase oral.',
        'CD4 < 200: pneumocistose, toxoplasmose cerebral, candidíase esofágica, criptococose.',
        'CD4 < 100: criptococo (meningite), citomegalovírus (retinite, colite), complexo Mycobacterium avium, leucoencefalopatia multifocal progressiva.',
        'Febre sem foco com CD4 baixo: hemocultura, hemocultura para micobactéria, radiografia e TC de tórax, fundo de olho, pesquisa de criptococo (antígeno sérico), TC de crânio antes da punção lombar se houver déficit focal.'
      ]],
      ['Quadros frequentes', [
        'Pneumocistose: dispneia aos esforços de instalação subaguda, radiografia pouco alterada com hipoxemia desproporcional, LDH alto. Sulfametoxazol-trimetoprima em dose alta por 21 dias; corticoide se PaO₂ < 70 mmHg em ar ambiente ou gradiente A-a > 35.',
        'Tuberculose: investigue sempre; o quadro pode ser atípico e extrapulmonar com CD4 baixo.',
        'Toxoplasmose cerebral: lesões com realce em anel; trate empiricamente e reavalie em 10–14 dias.',
        'Meningite criptocócica: punção com medida da pressão de abertura; punções de alívio repetidas salvam vida.',
        'Síndrome inflamatória de reconstituição imune: piora paradoxal semanas após iniciar a TARV; não é falha do tratamento.'
      ]],
      ['Armadilhas', [
        'Interações: rifampicina com inibidores de protease e com dolutegravir (ajuste de dose), antiácidos e cálcio reduzem a absorção de dolutegravir, estatinas, anticonvulsivantes, antifúngicos azólicos. Confira cada fármaco novo.',
        'Ajuste à função renal (tenofovir) e à hepática.',
        'Sigilo: só registre e comente o diagnóstico com quem cuida diretamente.',
        'Acione a infectologia cedo nos casos com CD4 baixo ou doença oportunista.'
      ]]
    ],
    rx: 'Pneumocistose provável, CD4 60, PaO₂ 62 mmHg (70 kg):\nSulfametoxazol-trimetoprima 15–20 mg/kg/dia de trimetoprima, EV ou VO, divididos 6/6 h, por 21 dias\nPrednisona 40 mg VO 12/12 h por 5 dias, depois 40 mg/dia por 5 dias e 20 mg/dia até o 21º dia\nManter a TARV em uso\nO₂ para SpO₂ ≥ 92%; gasometria arterial\nHemograma, função renal, K⁺ e LDH; investigar tuberculose\nAcionar infectologia',
    alarme: ['Hipoxemia progressiva, rebaixamento, déficit focal, cefaleia com rigidez de nuca, febre persistente sem foco.'],
    ref: 'Ministério da Saúde. Protocolo Clínico e Diretrizes Terapêuticas para Manejo da Infecção pelo HIV em Adultos, 2018 (atualizações). NIH/CDC/IDSA Guidelines for Opportunistic Infections in Adults with HIV, 2024.'
  }
  ];

  const api = { DOENCAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Doencas = api;
})(typeof self !== 'undefined' ? self : this);
