/* Plantão CM — condutas de enfermaria de clínica médica.
   Conteúdo próprio, escrito a partir de diretrizes públicas (referência em cada tema).
   Adulto, função renal e hepática preservadas, salvo quando dito. Confira o protocolo do serviço.
   Formato: grupo, titulo, resumo, busca (sinônimos), secoes [[título, [itens]]], rx (prescrição exemplo), alarme, ref. */
(function (root) {
  'use strict';
  const G = { graves: 'Intercorrências graves', queixas: 'Queixas do plantão', prescricao: 'Prescrição' };

  const CONDUTAS = [
  /* ===================== INTERCORRÊNCIAS GRAVES ===================== */
  {
    id: 'dor-toracica', grupo: 'graves', titulo: 'Dor torácica',
    resumo: 'ECG em 10 min; afaste as 5 causas fatais antes de pensar em benignas.',
    busca: 'iam sca infarto angina supra dissecção aorta tep troponina',
    secoes: [
      ['Avalie já', [
        'Sinais vitais, SpO₂, monitor. <b>ECG em até 10 min</b> e compare com o prévio; repita se a dor mudar.',
        'Troponina ultrassensível 0 h e 1–3 h (conforme o kit do laboratório). RX de tórax.',
        'Exame dirigido: PA nos dois braços e pulsos (dissecção), MV abolido e desvio de traqueia (pneumotórax), turgência jugular e abafamento de bulhas (tamponamento), sinais de TVP.'
      ]],
      ['Pense primeiro', [
        'SCA, dissecção de aorta, TEP, pneumotórax hipertensivo, tamponamento, ruptura de esôfago.',
        'Depois: pericardite, pneumonia, DRGE e espasmo esofágico, dor musculoesquelética (reprodutível à palpação), herpes-zóster, ansiedade.'
      ]],
      ['Conduta', [
        '<b>Supra de ST ou equivalente</b> (ver ECG › Achados graves): acione a cardiologia/hemodinâmica para angioplastia primária. Se não houver em até 120 min, trombólise em até 30 min, se não houver contraindicação. AAS 300 mg mastigado + clopidogrel (600 mg para angioplastia; 300 mg com trombolítico se ≤ 75 anos; 75 mg se > 75) + anticoagulação conforme estratégia.',
        '<b>SCA sem supra</b>: AAS 300 mg mastigado; enoxaparina 1 mg/kg SC 12/12 h (ClCr < 30: 1 mg/kg 1x/dia); estatina de alta potência; segundo antiplaquetário conforme a estratégia invasiva combinada com a cardiologia.',
        'Nitrato SL se dor e PAS > 90 mmHg. Não use se inibidor de PDE-5 nas últimas 24–48 h ou suspeita de IAM de VD (supra em DII, DIII, aVF: faça V3R/V4R).',
        'Betabloqueador VO nas primeiras 24 h se não houver IC, sinais de baixo débito, BAV ou broncoespasmo.',
        'O₂ só se SpO₂ < 90%. Morfina só para dor refratária (2–4 mg EV).',
        '<b>Suspeita de dissecção</b> (dor lancinante para o dorso, assimetria de pulsos, mediastino alargado): não antiagregue nem anticoagule. Controle FC < 60 e PAS 100–120 (betabloqueador EV primeiro), angio-TC de aorta, cirurgia vascular.',
        '<b>Suspeita de TEP</b>: Wells (Escores); se alta probabilidade e baixo risco de sangramento, anticoagule enquanto aguarda a imagem.'
      ]]
    ],
    rx: 'SCA sem supra, sem contraindicações (70 kg):\nAAS 100 mg: 3 cp VO mastigados agora; depois 100 mg VO 1x/dia\nEnoxaparina 70 mg SC 12/12 h\nDinitrato de isossorbida 5 mg SL se dor (PAS > 90), até 3 doses com 5 min de intervalo\nAtorvastatina 80 mg VO à noite\nMetoprolol 25 mg VO 12/12 h (se FC > 60, PAS > 100, sem IC)\nMonitor cardíaco; ECG seriado e troponina 0 h e 1–3 h',
    alarme: ['Instabilidade hemodinâmica, arritmia, dor que persiste apesar do tratamento, sinais de IC, supra novo: UTI/unidade coronariana.'],
    ref: 'Byrne RA et al. 2023 ESC Guidelines for acute coronary syndromes. Isselbacher EM et al. 2022 ACC/AHA Aortic Disease Guideline.'
  },
  {
    id: 'dispneia-eap', grupo: 'graves', titulo: 'Dispneia aguda e edema agudo de pulmão',
    resumo: 'O₂ com alvo, POCUS e VNI cedo; no EAP, nitrato e diurético.',
    busca: 'eap congestão ic insuficiência cardíaca dpoc asma broncoespasmo vni hipoxemia',
    secoes: [
      ['Avalie já', [
        'SpO₂, FR, uso de musculatura acessória, consciência, PA. Ausculta. Glicemia.',
        'POCUS (linhas B, derrame, VCI, função do VE), ECG, RX de tórax, gasometria (CO₂), BNP/NT-proBNP se disponível.',
        'Diferenciais: EAP/IC, broncoespasmo (DPOC, asma), pneumonia, TEP, pneumotórax, derrame volumoso, aspiração, anafilaxia, acidose metabólica (Kussmaul), anemia grave.'
      ]],
      ['Medidas gerais', [
        'Cabeceira elevada. O₂ para SpO₂ 92–96% (88–92% se retentor de CO₂).',
        '<b>VNI</b> se desconforto importante ou hipercapnia com pH < 7,35 (DPOC) e no EAP com esforço. IOT se rebaixamento, instabilidade, falha da VNI ou incapacidade de proteger via aérea.'
      ]],
      ['EAP / IC descompensada congestiva', [
        'PAS > 110: nitrato. Dinitrato de isossorbida 5 mg SL a cada 5–10 min, ou nitroglicerina EV 10–20 µg/min, subindo 10–20 µg/min a cada 3–5 min até alívio ou PAS ≈ 100.',
        'Furosemida EV: 40 mg (sem uso prévio) ou 1–2,5 × a dose oral diária. Em 2 h, diurese < 100–150 mL/h ou Na urinário < 50–70 mEq/L: dobre a dose.',
        'VNI (CPAP 8–10 cmH₂O ou BiPAP) reduz a necessidade de IOT.',
        'PAS < 90 com congestão ou má perfusão: choque cardiogênico; UTI, noradrenalina e/ou dobutamina. Evite nitrato.',
        'Busque o gatilho: isquemia, FA, crise hipertensiva, infecção, má adesão, sal e água, AINE, IRA.'
      ]],
      ['DPOC ou asma exacerbada', [
        'Broncodilatador: salbutamol spray 100 µg 4–8 jatos com espaçador a cada 20 min por 1 h, + ipratrópio 4–8 jatos (ou nebulização com fenoterol + ipratrópio).',
        'Prednisona 40 mg VO 1x/dia por 5 dias (ou metilprednisolona 40 mg EV se VO impossível).',
        'DPOC: antibiótico se escarro purulento + aumento da dispneia ou do volume do escarro (amoxicilina-clavulanato, ou azitromicina; ceftriaxona se internado e grave).',
        'Asma grave: sulfato de magnésio 2 g EV em 20 min.'
      ]]
    ],
    rx: 'EAP hipertensivo (PAS 170):\nCabeceira a 45°; O₂ para SpO₂ ≥ 92%\nVNI: CPAP 8–10 cmH₂O (ou BiPAP IPAP 12 / EPAP 6)\nDinitrato de isossorbida 5 mg SL agora; repetir a cada 10 min se PAS > 110 (até 3x)\nFurosemida 40 mg EV agora; reavaliar diurese em 2 h\nBalanço hídrico, peso diário; K⁺ e Mg em 6 h',
    alarme: ['Rebaixamento, cansaço com FR caindo, pH < 7,25, SpO₂ < 90% com O₂ e VNI, hipotensão: UTI e via aérea.'],
    ref: '2026 ESC Guidelines for the management of heart failure. GOLD 2026. GINA 2026.'
  },
  {
    id: 'choque-sepse', grupo: 'graves', titulo: 'Hipotensão, choque e sepse',
    resumo: 'Classifique o choque à beira-leito; na sepse, culturas, antibiótico em 1 h, volume e noradrenalina.',
    busca: 'hipotensão choque séptico sepse lactato noradrenalina vasopressor anafilaxia volume',
    secoes: [
      ['Avalie já', [
        'PAM, perfusão periférica (enchimento capilar > 3 s, livedo, extremidades frias), consciência, diurese, lactato.',
        'POCUS: VCI, função do VE, derrame pericárdico, pneumotórax, líquido livre. ECG. Procure sangramento.',
        'Tipo: hipovolêmico (sangramento, desidratação), distributivo (sepse, anafilaxia, insuficiência adrenal), cardiogênico (IAM, arritmia), obstrutivo (TEP, tamponamento, pneumotórax).'
      ]],
      ['Sepse: primeira hora', [
        'Lactato; 2 pares de hemoculturas antes do antibiótico, sem atrasá-lo.',
        '<b>Antibiótico em até 1 h</b> no choque ou sepse provável (ver Antibióticos por foco). Sepse possível sem choque: até 3 h, investigando.',
        'Hipotensão ou lactato ≥ 4: cristaloide 30 mL/kg nas primeiras 3 h, preferindo solução balanceada (Ringer lactato), em alíquotas de 500 mL com reavaliação (ausculta, SpO₂, POCUS).',
        '<b>Noradrenalina</b> se PAM < 65 apesar do volume (ou durante, se muito baixa). Pode começar em veia periférica calibrosa enquanto se obtém acesso central. Início 0,05–0,1 µg/kg/min, na diluição do serviço.',
        'Noradrenalina ≥ 0,25 µg/kg/min por ≥ 4 h: hidrocortisona 50 mg EV 6/6 h.',
        'Repita o lactato em 2–4 h se inicial > 2. Controle do foco (drenar abscesso, retirar cateter infectado, desobstruir via urinária).',
        'Betalactâmico em <b>infusão prolongada ou contínua</b> depois da dose de ataque (recomendado na diretriz de 2026): ver Cálculos › Soro e protocolos › Antibiótico estendido.',
        'Passada a fase de ressuscitação, com sinais de sobrecarga: <b>retire volume</b> com diurético. Reavalie a cada alíquota, com ausculta, SpO₂ e POCUS, para não encharcar.'
      ]],
      ['Anafilaxia', [
        '<b>Adrenalina 0,5 mg IM</b> (1 mg/mL: 0,5 mL) no vasto lateral da coxa; repita a cada 5–15 min se necessário.',
        'Volume rápido (1–2 L), O₂, retirar o agente. Anti-histamínico e corticoide são adjuvantes, nunca no lugar da adrenalina.'
      ]],
      ['Outros', [
        'Hemorrágico: 2 acessos calibrosos, hemácias e reversão de anticoagulante (ver Sangramento digestivo e Anticoagulação).',
        'Suspeita de insuficiência adrenal (uso crônico de corticoide): hidrocortisona 100 mg EV.'
      ]]
    ],
    rx: 'Choque séptico, 70 kg:\nHemoculturas 2 pares + lactato agora\nAntibiótico conforme foco, primeira dose em até 1 h\nRinger lactato 500 mL EV rápido; repetir até 2.100 mL (30 mL/kg) em 3 h, reavaliando a cada alíquota\nNoradrenalina EV contínua na diluição do serviço, iniciar 0,1 µg/kg/min, titular para PAM ≥ 65\nSonda vesical; diurese horária\nLactato de controle em 2 h',
    alarme: ['Choque, lactato ≥ 4, necessidade de vasopressor, rebaixamento, insuficiência respiratória: UTI.'],
    ref: 'Surviving Sepsis Campaign International Guidelines 2026 (atualiza Evans L et al., 2021). World Allergy Organization Anaphylaxis Guidance 2020.'
  },
  {
    id: 'rebaixamento', grupo: 'graves', titulo: 'Rebaixamento do nível de consciência',
    resumo: 'Via aérea, glicemia capilar já, fármacos, CO₂, sódio, e TC se focal.',
    busca: 'coma sonolência confusão glasgow avc encefalopatia hepática naloxona hipercapnia',
    secoes: [
      ['Avalie já', [
        'ABC, sinais vitais, <b>glicemia capilar imediata</b>, Glasgow e pupilas, sinais focais, rigidez de nuca, sinais de trauma.',
        'Revise a prescrição: opioide, benzodiazepínico, antipsicótico, anti-histamínico, gabapentinoide.',
        'Gasometria (hipercapnia), Na, Ca, glicose, ureia/creatinina, amônia se hepatopata, hemograma, ECG. TC de crânio se déficit focal, trauma, anticoagulado ou sem causa clara.'
      ]],
      ['Conduta', [
        'Glasgow ≤ 8 ou incapaz de proteger via aérea: considere IOT. Decúbito lateral se vomitando.',
        'Glicemia < 70: glicose 50% 50 mL EV; em etilista ou desnutrido, tiamina 300 mg EV junto.',
        'Suspeita de opioide (FR baixa, miose): naloxona 0,04–0,1 mg EV a cada 2–3 min até FR adequada (até 0,4 mg). Doses pequenas evitam abstinência e dor intensa. A naloxona dura menos que muitos opioides: observe.',
        'Benzodiazepínico: suporte. Flumazenil não é rotina (risco de convulsão em usuário crônico).',
        'Hipercapnia: VNI se pH < 7,35; IOT se não protege via aérea.',
        '<b>Déficit focal súbito</b>: código AVC. Hora em que foi visto bem pela última vez, glicemia, TC sem contraste (+ angio-TC). Trombólise até 4,5 h se elegível, com alteplase ou tenecteplase 0,25 mg/kg (máximo 25 mg) — as duas têm a mesma recomendação. PA: só reduza se > 220/120 sem trombólise; para trombolisar, < 185/110, e < 180/105 nas 24 h seguintes.',
        'Encefalopatia hepática: lactulose 20–30 mL VO/SNG a cada 1–2 h até evacuar, depois 2–4x/dia para 2–3 evacuações pastosas; procure o precipitante (infecção, sangramento, constipação, distúrbio eletrolítico, sedativo). Rifaximina 550 mg VO 12/12 h entra junto da lactulose para evitar a recidiva, não como primeira droga isolada. Amônia isolada não faz diagnóstico nem guia a dose.'
      ]]
    ],
    rx: 'Glicemia capilar agora\nSe HGT < 70: glicose 50% 50 mL EV em bolus; tiamina 300 mg EV antes (etilista ou desnutrido)\nSe suspeita de opioide: naloxona 0,4 mg diluída em 10 mL de SF (0,04 mg/mL): 1–2 mL EV a cada 2–3 min até FR ≥ 12\nGasometria, Na, Ca, ureia, creatinina, hemograma, ECG\nCabeceira a 30°, decúbito lateral, monitor e oximetria',
    alarme: ['Glasgow ≤ 8, queda de 2 ou mais pontos, anisocoria, déficit focal novo, convulsão: neurologia/UTI.'],
    ref: '2026 AHA/ASA Guideline for the Early Management of Patients With Acute Ischemic Stroke. Stroke 2026. ACG Clinical Guideline: Hepatic Encephalopathy, 2026.'
  },
  {
    id: 'convulsao', grupo: 'graves', titulo: 'Crise convulsiva e estado de mal',
    resumo: '≥ 5 min é estado de mal: benzodiazepínico, depois 2ª linha aos 20 min.',
    busca: 'convulsão epilepsia estado de mal diazepam midazolam fenitoína levetiracetam valproato',
    secoes: [
      ['0–5 min', [
        'Proteja contra trauma, decúbito lateral, O₂, monitor, acesso venoso. Anote a hora de início.',
        'Glicemia capilar: se < 60, tiamina 100 mg EV + glicose 50% 50 mL EV.'
      ]],
      ['5–20 min: 1ª linha', [
        '<b>Diazepam 10 mg EV</b> (0,15–0,2 mg/kg, máx. 10 mg/dose); pode repetir 1x após 5 min.',
        'Sem acesso: midazolam 10 mg IM (> 40 kg).'
      ]],
      ['20–40 min: 2ª linha (escolha uma)', [
        'Levetiracetam 60 mg/kg EV (máx. 4.500 mg) em 10–15 min.',
        'Fenitoína 20 mg/kg EV em SF, até 50 mg/min, com monitor (hipotensão, bradiarritmia).',
        'Ácido valproico 40 mg/kg EV (máx. 3.000 mg) em 10 min. Evite em hepatopatia e gestação.'
      ]],
      ['> 40 min: refratário', [
        'IOT, infusão contínua de midazolam ou propofol, EEG contínuo se disponível, UTI.'
      ]],
      ['Depois da crise', [
        'Procure a causa: Na, Ca, Mg, glicose, ureia, abstinência (álcool, benzodiazepínico), fármacos que baixam o limiar (tramadol, cefepima e carbapenêmicos em DRC, bupropiona, meperidina), infecção do SNC, AVC, TC de crânio.',
        'Crise única, breve, que cessou sozinha: não precisa de benzodiazepínico. Se não recupera a consciência em 30–60 min, pense em estado de mal não convulsivo (EEG).'
      ]]
    ],
    rx: 'Crise > 5 min, 70 kg:\nDiazepam 10 mg EV em 2 min; repetir 1x em 5 min se persistir\nSe persistir após 2ª dose: levetiracetam 4.000 mg (≈ 60 mg/kg; máx. 4.500) + SF 0,9% 100 mL EV em 15 min\nO₂, monitor, glicemia capilar, decúbito lateral\nNa, Ca, Mg, glicose, função renal; TC de crânio após estabilizar',
    alarme: ['Crise > 5 min, crises repetidas sem recuperar a consciência entre elas, hipoxemia, crise com trauma de crânio ou em anticoagulado.'],
    ref: 'Glauser T et al. Evidence-Based Guideline: Treatment of Convulsive Status Epilepticus. Epilepsy Curr 2016. Kapur J et al. ESETT. N Engl J Med 2019.'
  },
  {
    id: 'hipoglicemia', grupo: 'graves', titulo: 'Hipoglicemia',
    resumo: '< 70 mg/dL: carboidrato VO se deglute; glicose EV se não. Revise a insulina.',
    busca: 'hipoglicemia glicose 50 glucagon insulina sulfonilureia hgt',
    secoes: [
      ['Conduta', [
        'Consciente e deglute: 15–20 g de carboidrato VO (150–200 mL de suco ou 1 colher de sopa de açúcar em água). Repita a glicemia em 15 min e repita o carboidrato se < 70.',
        'Não deglute ou rebaixado: <b>glicose 50% 30–50 mL EV</b> (15–25 g). Sem acesso: glucagon 1 mg IM ou SC, se disponível.',
        'Etilista ou desnutrido: tiamina 100 mg EV antes ou junto da glicose.',
        'Glicemia a cada 15 min até > 100, depois de 1/1 h. Ofereça refeição assim que puder comer.'
      ]],
      ['Depois', [
        'Sulfonilureia, insulina de ação longa ou DRC: risco de recorrência por horas. Mantenha SG 10% 50–100 mL/h e observação ≥ 24 h.',
        'Ajuste o esquema: reduza a insulina em 10–20% (ou a dose responsável). Hipoglicemia sem causa: investigue sepse, insuficiência adrenal, hepatopatia, jejum prolongado.'
      ]]
    ],
    rx: 'HGT < 70 sem via oral:\nGlicose 50% 40 mL (4 ampolas de 10 mL) EV em bolus\nTiamina 100 mg EV (etilista ou desnutrido)\nHGT em 15 min; repetir glicose 50% se < 70\nSe sulfonilureia ou DRC: SG 10% 500 mL EV a 80 mL/h e HGT de 1/1 h',
    alarme: ['Hipoglicemia recorrente, rebaixamento que não melhora com glicose, convulsão.'],
    ref: 'American Diabetes Association Professional Practice Committee. ADA Standards of Care in Diabetes 2026, seções 6 e 16.'
  },
  {
    id: 'hiperglicemia-cad', grupo: 'graves', titulo: 'Hiperglicemia, cetoacidose e estado hiperosmolar',
    resumo: 'Na CAD: volume, potássio antes da insulina, insulina EV 0,1 UI/kg/h e SG quando < 250.',
    busca: 'cad cetoacidose ehh hiperosmolar hiperglicemia insulina contínua bomba',
    secoes: [
      ['Avalie', [
        'HGT > 250 com náusea, vômito, dor abdominal, taquipneia ou rebaixamento: gasometria, cetonemia (ou cetonúria), Na, K, Cl, ânion gap, ureia, creatinina, osmolalidade.',
        '<b>CAD</b>: glicemia ≥ 200 (ou DM conhecido), cetonemia ≥ 3 mmol/L (ou cetonúria ≥ 2+), pH < 7,3 e/ou HCO₃ < 18. Cetoacidose euglicêmica com iSGLT2 (glicemia normal!).',
        '<b>EHH</b>: glicemia > 600, osmolalidade efetiva > 300, sem acidose importante. Use o Na corrigido (Escores › Correções).',
        'Procure o gatilho: infecção, IAM, AVC, pancreatite, má adesão, corticoide, iSGLT2.'
      ]],
      ['CAD: tratamento', [
        '<b>Volume</b>: SF 0,9% ou Ringer lactato 1–1,5 L na 1ª hora, depois 250–500 mL/h conforme volemia.',
        '<b>Potássio antes da insulina</b>: K < 3,5 → reponha e adie a insulina; K 3,5–5,0 → 20–30 mEq de KCl em cada litro de soro (alvo 4–5); K > 5,0 → sem K, dose a cada 2 h.',
        '<b>Insulina regular EV contínua 0,1 UI/kg/h</b> (preparo: 100 UI em 100 mL de SF = 1 UI/mL). Alvo de queda da glicemia de 50–75 mg/dL/h.',
        'Glicemia < 250: acrescente SG 5% (com NaCl 0,45%) e reduza a insulina para 0,02–0,05 UI/kg/h. Não desligue a insulina antes de a acidose resolver.',
        'Resolução: cetonemia (β-hidroxibutirato) &lt; 0,6 mmol/L <b>ou</b> pH ≥ 7,3 com HCO₃ ≥ 18. Onde não há cetonemia, use o ânion gap normalizado.',
        '<b>Bicarbonato não é mais recomendado</b>, nem com pH &lt; 7,0 (consenso ADA/EASD 2024): não melhora desfecho e atrasa a queda da cetonemia. Se o serviço ainda usa, é decisão caso a caso em acidose extrema.',
        'Transição: insulina basal SC 1–2 h antes de desligar a bomba (ou basal desde o início), depois basal-bolus.',
        'HGT de 1/1 h; Na, K e gasometria venosa a cada 2–4 h.'
      ]],
      ['EHH', [
        'Volume é o principal: SF 0,9% 1–1,5 L na 1ª hora, depois conforme Na corrigido e volemia.',
        'Insulina só depois de iniciado o volume e com K ≥ 3,5: 0,05 UI/kg/h. Queda da glicemia 50–75 mg/dL/h e da osmolalidade ≤ 3–8 mOsm/kg/h.',
        'Profilaxia de TEV (alto risco de trombose).'
      ]]
    ],
    rx: 'CAD, 70 kg, K 4,2:\nSF 0,9% 1.000 mL EV em 1 h; depois SF 0,9% 1.000 mL + KCl 19,1% 10 mL EV a 250 mL/h\nInsulina regular 100 UI + SF 0,9% 100 mL (1 UI/mL) EV em bomba a 7 mL/h (0,1 UI/kg/h)\nQuando HGT < 250: SG 5% 1.000 mL + NaCl 20% 20 mL + KCl 19,1% 10 mL a 150 mL/h e insulina a 2–3 mL/h\nHGT 1/1 h; gasometria venosa, Na, K de 2/2 h nas primeiras 6 h',
    alarme: ['pH < 7,0, K < 3,3, rebaixamento, choque, osmolalidade > 320 com confusão: UTI.'],
    ref: 'Umpierrez GE et al. Hyperglycemic Crises in Adults With Diabetes: A Consensus Report. Diabetes Care 2024.'
  },
  {
    id: 'fa-alta-resposta', grupo: 'graves', titulo: 'FA ou flutter com alta resposta',
    resumo: 'Instável: cardioversão elétrica. Estável: trate a causa e controle a FC.',
    busca: 'fibrilação atrial flutter taquicardia arritmia metoprolol diltiazem amiodarona deslanosídeo cardioversão',
    secoes: [
      ['Avalie já', [
        '<b>Instável</b> (hipotensão, choque, isquemia, EAP, rebaixamento) causado pela arritmia: cardioversão elétrica sincronizada com sedação (FA 120–200 J bifásico; flutter 50–100 J).',
        'Estável: ECG de 12 derivações (pré-excitação? flutter?), K, Mg, TSH, função renal, sinais de infecção, volemia, dor, abstinência.',
        'FA "secundária" (sepse, hipovolemia, febre, dor, hipóxia) melhora tratando a causa; baixar a FC de um choque séptico pode piorar.'
      ]],
      ['Controle de FC (alvo < 110 em repouso)', [
        'FE preservada, sem hipotensão: <b>metoprolol 5 mg EV</b> em 2–5 min, repetir a cada 5 min até 15 mg; ou diltiazem 0,25 mg/kg EV em 2 min (≈ 20 mg), repetir 0,35 mg/kg em 15 min se necessário. Depois, a mesma classe VO.',
        'IC com FE reduzida ou PA limítrofe: amiodarona 300 mg em 250 mL de SG 5% EV em 1 h, depois 900 mg/24 h; ou deslanosídeo 0,4 mg EV (até 1,2 mg/24 h).',
        'Pré-excitação (WPW): não use betabloqueador, diltiazem, digital ou amiodarona; cardioversão ou procainamida.',
        'Sulfato de magnésio 2 g EV ajuda no controle; corrija K ≥ 4 e Mg ≥ 2.'
      ]],
      ['Ritmo e anticoagulação', [
        'Cardioversão eletiva só se FA < 48 h com baixo risco, ou anticoagulado ≥ 3 semanas, ou ETE sem trombo.',
        'Calcule CHA₂DS₂-VA e HAS-BLED (Escores). Anticoagule se CHA₂DS₂-VA ≥ 2 e sem contraindicação.'
      ]]
    ],
    rx: 'FA estável, FC 140, FE preservada, PA 130/80:\nMetoprolol 5 mg EV em 5 min; repetir a cada 5 min até FC < 110 (máx. 15 mg)\nDepois: metoprolol 25–50 mg VO 12/12 h\nSulfato de magnésio 2 g + SF 0,9% 100 mL EV em 30 min\nK⁺, Mg, TSH, função renal; monitor',
    alarme: ['Hipotensão, dor torácica, EAP, rebaixamento, QRS largo irregular (FA pré-excitada).'],
    ref: 'Van Gelder IC et al. 2024 ESC Guidelines for the management of atrial fibrillation. Joglar JA et al. 2023 ACC/AHA/ACCP/HRS AF Guideline.'
  },
  {
    id: 'hda', grupo: 'graves', titulo: 'Sangramento digestivo',
    resumo: 'Ressuscitação, transfusão restritiva, IBP EV e EDA em 24 h; no cirrótico, terlipressina e ceftriaxona.',
    busca: 'hda hdb hemorragia digestiva melena hematêmese varizes cirrose terlipressina omeprazol pantoprazol eda',
    secoes: [
      ['Avalie já', [
        'Sinais de choque, hematêmese ou melena, Hb, plaquetas, INR, tipagem e prova cruzada, ureia (sobe no sangramento alto).',
        'Anticoagulante, antiplaquetário, AINE? Cirrose? Glasgow-Blatchford ≤ 1: baixo risco.'
      ]],
      ['Conduta', [
        '2 acessos calibrosos, jejum, cristaloide sem excessos.',
        'Hemácias se Hb < 7 g/dL (< 8 se coronariopatia ou instabilidade). Sangramento maciço: guie pela clínica.',
        '<b>IBP</b>: omeprazol ou pantoprazol 80 mg EV em bolus, depois 40 mg EV 12/12 h até a EDA.',
        'EDA em até 24 h (antes, se instável após ressuscitação). Eritromicina 250 mg EV 30–120 min antes da EDA melhora a visualização, se disponível.',
        'Reverta anticoagulação se sangramento grave (ver Anticoagulação). Suspenda AINE e anticoagulante; AAS de prevenção secundária: discuta, geralmente retomar cedo.'
      ]],
      ['Cirrótico (suspeita de varizes)', [
        '<b>Terlipressina 2 mg EV 4/4 h</b> (1 mg se < 50 kg) por 2–5 dias, ou octreotida 50 µg EV em bolus + 50 µg/h.',
        '<b>Ceftriaxona 1 g EV 1x/dia</b> por até 7 dias (reduz infecção e mortalidade).',
        'Hb alvo 7–8: hiper-hidratar e transfundir demais aumentam o ressangramento.',
        'EDA com ligadura em até 12 h. Lactulose para prevenir encefalopatia.'
      ]]
    ],
    rx: 'HDA, cirrótico, 70 kg:\nJejum; 2 acessos calibrosos\nTerlipressina 2 mg EV agora e 4/4 h\nCeftriaxona 1 g EV 1x/dia\nOmeprazol 80 mg EV agora, depois 40 mg EV 12/12 h até a EDA\nHemácias se Hb < 7\nHemograma de 6/6 h; INR; tipagem e prova cruzada; EDA em até 12 h',
    alarme: ['Choque, hematêmese volumosa, queda de Hb ≥ 2 g/dL, ressangramento: UTI e EDA de urgência.'],
    ref: 'Laine L et al. ACG Clinical Guideline: Upper GI and Ulcer Bleeding 2021. de Franchis R et al. Baveno VII 2022.'
  },

  /* ===================== QUEIXAS DO PLANTÃO ===================== */
  {
    id: 'febre', grupo: 'queixas', titulo: 'Febre no paciente internado',
    resumo: 'Procure o foco e sinais de sepse; neutropenia febril é emergência.',
    busca: 'febre hipertermia hemocultura neutropenia febril cateter infecção hospitalar',
    secoes: [
      ['Avalie', [
        'Sinais vitais, NEWS2/qSOFA (Escores). Sepse? Vá para Hipotensão, choque e sepse.',
        'Focos: cateter (flebite, secreção), pulmão (aspiração), urina (sonda), ferida e lesão por pressão, abdome, diarreia com antibiótico (C. difficile), meninges, articulações.',
        'Não infecciosas: TVP/TEP, febre por fármaco, reação transfusional, flebite química, gota, abstinência, tireotoxicose.'
      ]],
      ['Neutropenia febril', [
        'Neutrófilos < 500 (ou queda prevista) + T ≥ 38,3 ou ≥ 38 por 1 h: <b>hemoculturas e cefepima 2 g EV 8/8 h em até 1 h</b>. Acrescente vancomicina se instabilidade, infecção de cateter ou pele, ou mucosite grave.'
      ]],
      ['Conduta', [
        'Hemoculturas 2 pares (periférica + cateter se houver); urina tipo 1 e urocultura se sintomas ou sonda; RX de tórax se respiratório.',
        'Antibiótico empírico se sepse, instabilidade ou neutropenia. Estável e sem foco: observe, colha culturas, reavalie; nem toda febre pede antibiótico.',
        'Antitérmico para conforto: dipirona 1 g EV/VO 6/6 h ou paracetamol 750 mg VO 6/6 h (máx. 3 g/dia; 2 g em hepatopata ou etilista).'
      ]]
    ],
    rx: 'Febre sem instabilidade:\nHemoculturas 2 pares (1 periférica + 1 do cateter, se houver)\nUrina tipo 1 e urocultura\nDipirona 1 g EV se T ≥ 37,8 °C, até 6/6 h\nReavaliar em 1 h; NEWS2 a cada 4 h',
    alarme: ['Hipotensão, rebaixamento, lactato > 2, neutropenia, rigidez de nuca, petéquias.'],
    ref: 'O’Grady NP et al. Guidelines for Evaluation of New Fever in Adult Patients in the ICU. Crit Care Med 2023. Freifeld AG et al. IDSA Febrile Neutropenia 2011.'
  },
  {
    id: 'dor', grupo: 'queixas', titulo: 'Dor e analgesia',
    resumo: 'Escada analgésica, laxativo junto com opioide, cuidado em idoso e DRC.',
    busca: 'dor analgesia dipirona paracetamol tramadol morfina opioide aine neuropática',
    secoes: [
      ['Avalie', [
        'Escala 0–10, dor nova ou crônica, características. Dor nova pode ser complicação: abdome agudo, isquemia, síndrome compartimental, TVP.',
        'Função renal e hepática, idade, risco de queda e de depressão respiratória.'
      ]],
      ['Escada', [
        '<b>Leve</b>: dipirona 1 g VO/EV 6/6 h e/ou paracetamol 750 mg–1 g VO 6/6 h (máx. 4 g/dia; 2–3 g se hepatopata, etilista ou desnutrido).',
        '<b>Moderada</b>: + tramadol 50–100 mg VO/EV 6/6–8/8 h (máx. 400 mg/dia; > 75 anos máx. 300; ClCr < 30: 12/12 h, máx. 200). Evite com ISRS (serotoninérgico) e epilepsia; dá náusea.',
        '<b>Forte</b>: morfina 2–4 mg EV 4/4 h fixa + resgate 1–2 mg até 1/1 h; VO 5–10 mg 4/4 h. Idoso: metade. DRC: evite morfina (metabólito acumula), prefira oxicodona, hidromorfona ou fentanil.',
        'Todo opioide: laxativo junto (bisacodil ou lactulose), antiemético se náusea, naloxona disponível. Conversões em Escores › Opioides.'
      ]],
      ['Adjuvantes', [
        'AINE: evite em DRC, IC, sangramento, idoso, uso de anticoagulante. Se usar, curto (cetoprofeno 100 mg EV 12/12 h por até 3 dias).',
        'Neuropática: gabapentina 300 mg à noite, aumentar (ajuste renal); pregabalina; amitriptilina 12,5–25 mg à noite (evite em idoso e cardiopata).',
        'Espasmo e cólica: escopolamina 20 mg EV 8/8 h.'
      ]]
    ],
    rx: 'Dor moderada, função renal normal:\nDipirona 1 g EV 6/6 h fixo\nTramadol 50 mg EV 8/8 h se dor ≥ 4\nOndansetrona 4 mg EV se náusea, até 8/8 h\nBisacodil 5 mg VO à noite enquanto usar opioide',
    alarme: ['Dor desproporcional ao exame (isquemia mesentérica, compartimental), sedação excessiva com FR < 10 (naloxona).'],
    ref: 'Dowell D et al. CDC Clinical Practice Guideline for Prescribing Opioids for Pain 2022. American Geriatrics Society Beers Criteria 2023.'
  },
  {
    id: 'nausea', grupo: 'queixas', titulo: 'Náuseas e vômitos',
    resumo: 'Procure a causa (fármaco, obstrução, metabólica, IAM inferior) e escolha o antiemético por ela.',
    busca: 'náusea vômito enjoo ondansetrona metoclopramida bromoprida dimenidrinato haloperidol',
    secoes: [
      ['Avalie', [
        'Fármacos (opioide, antibiótico, metformina, digoxina, quimioterapia), obstrução intestinal (distensão, parada de eliminação de gases), gastroparesia, hipercalcemia, uremia, CAD, hiponatremia, hipertensão intracraniana, IAM inferior, gestação.',
        'Volemia, K, Na, ECG (QTc antes de ondansetrona ou haloperidol).'
      ]],
      ['Escolha', [
        'Ondansetrona 4–8 mg EV/VO 8/8 h: geral, quimioterapia. Prolonga QT; constipa.',
        'Metoclopramida 10 mg EV 8/8 h ou bromoprida 10 mg EV 8/8 h: procinético, gastroparesia. Evite na obstrução e no Parkinson; risco extrapiramidal; até 5 dias.',
        'Dimenidrinato 30–50 mg EV 6/6 h: vestibular. Sedação, anticolinérgico (evite em idoso).',
        'Haloperidol 0,5–1 mg EV/SC 8/8 h: por opioide ou uremia, paliativo. QT.',
        'Obstrução: jejum, SNG aberta, hidratação, cirurgia. Não use procinético.'
      ]]
    ],
    rx: 'Náusea sem obstrução, QTc normal:\nOndansetrona 4 mg EV 8/8 h se náusea\nSe persistir: bromoprida 10 mg EV 8/8 h\nSF 0,9% 500 mL EV se desidratado; K⁺ de controle',
    alarme: ['Vômitos fecaloides ou distensão (obstrução), hematêmese, rebaixamento, dor torácica.'],
    ref: 'Gan TJ et al. Fourth Consensus Guidelines for PONV 2020. Hesketh PJ et al. ASCO Antiemetics 2020.'
  },
  {
    id: 'delirium', grupo: 'queixas', titulo: 'Agitação e delirium',
    resumo: 'Trate a causa e use medidas não farmacológicas; antipsicótico em dose baixa só se risco.',
    busca: 'delirium agitação confusão haloperidol quetiapina abstinência alcoólica contenção',
    secoes: [
      ['Avalie', [
        'Delirium: início agudo, flutuante, desatenção (CAM). Hipoativo é o mais comum e o mais perdido.',
        'Causas: infecção, hipoxemia, hipoglicemia, retenção urinária, fecaloma, dor, fármacos (benzodiazepínico, anticolinérgico, opioide, corticoide), abstinência (álcool 6–72 h após a última dose), Na, Ca, ureia, AVC, privação de sono.'
      ]],
      ['Primeiro sem remédio', [
        'Reorientação, acompanhante, óculos e aparelho auditivo, luz de dia e escuro à noite, mobilização, sono protegido. Evite contenção.'
      ]],
      ['Remédio só se houver risco para si ou outros', [
        'Haloperidol 0,5–1 mg VO/IM/EV (idoso 0,25–0,5 mg); repetir a cada 30–60 min; máx. ~5 mg/dia no idoso. ECG antes (QT).',
        'Parkinson ou demência com corpos de Lewy: quetiapina 12,5–25 mg VO (evite haloperidol).',
        'Agitação noturna recorrente: quetiapina 25 mg VO à noite.',
        'Agitação grave em adulto não idoso: haloperidol 5 mg + prometazina 50 mg IM, com monitorização.',
        'Não use benzodiazepínico no delirium, exceto na abstinência alcoólica ou de benzodiazepínico.'
      ]],
      ['Abstinência alcoólica', [
        'Diazepam 10–20 mg VO a cada 1–2 h guiado pela escala CIWA-Ar (lorazepam 1–2 mg se hepatopata ou idoso).',
        'Tiamina 300 mg EV/dia por 3–5 dias, antes de soro glicosado. Corrija Mg, K, P.'
      ]]
    ],
    rx: 'Delirium hiperativo em idoso, com risco de queda/retirada de dispositivos:\nMedidas não farmacológicas; acompanhante\nHaloperidol 0,5 mg EV ou IM se agitação com risco; repetir em 30 min se necessário (máx. 3 mg/dia)\nECG (QTc); glicemia; urina; gasometria; Na, Ca; revisar prescrição (suspender anticolinérgicos e benzodiazepínicos)',
    alarme: ['Febre com rigidez (síndrome neuroléptica maligna), déficit focal, rebaixamento, delirium tremens.'],
    ref: 'NICE CG103 Delirium 2023. Devlin JW et al. PADIS Guidelines. Crit Care Med 2018.'
  },
  {
    id: 'insonia', grupo: 'queixas', titulo: 'Insônia',
    resumo: 'Corrija a causa e o ambiente; evite benzodiazepínico e anti-histamínico em idoso.',
    busca: 'insônia sono trazodona zolpidem dormir',
    secoes: [
      ['Avalie', [
        'Causa: dor, dispneia, nictúria (diurético à noite), ruído e luz, ansiedade, delirium começando, abstinência, corticoide à noite, cafeína.'
      ]],
      ['Conduta', [
        'Agrupe cuidados noturnos, reduza ruído e luz, ajuste horários de diurético e corticoide para a manhã.',
        'Se precisar, por curto prazo: trazodona 25–50 mg VO à noite; zolpidem 5 mg VO à noite pontualmente (risco de queda e confusão).',
        'Idoso: evite benzodiazepínico, prometazina, hidroxizina e difenidramina (Beers).'
      ]]
    ],
    rx: 'Insônia sem delirium:\nHigiene do sono; sinalizar à enfermagem para agrupar cuidados\nTrazodona 50 mg VO às 22 h se não dormir (idoso: 25 mg)',
    alarme: ['Insônia com agitação, desatenção e flutuação: é delirium, não insônia.'],
    ref: 'American Geriatrics Society Beers Criteria 2023. Sateia MJ et al. AASM Clinical Practice Guideline for Insomnia 2017.'
  },
  {
    id: 'constipacao', grupo: 'queixas', titulo: 'Constipação',
    resumo: 'Afaste obstrução e fecaloma; laxativo osmótico ou estimulante.',
    busca: 'constipação intestino preso lactulose bisacodil fecaloma enema',
    secoes: [
      ['Avalie', [
        'Dias sem evacuar, distensão, ruídos, dor (obstrução ou íleo: não dê laxativo; RX ou TC). Toque retal (fecaloma).',
        'Causas: opioide, anticolinérgico, ferro, bloqueador de canal de cálcio, hipocalemia, hipercalcemia, hipotireoidismo, imobilidade.'
      ]],
      ['Conduta', [
        'Hidratação, mobilização, fibras se boa ingestão hídrica.',
        'Lactulose 15–30 mL VO 1–2x/dia (gases); bisacodil 5–10 mg VO à noite (efeito em 6–12 h); macrogol se disponível.',
        'Fecaloma: supositório de glicerina ou enema (evite enema de fosfato em DRC e idoso desidratado), depois desimpactação.',
        'Opioide: laxativo estimulante desde o início.'
      ]]
    ],
    rx: 'Constipação sem sinais de obstrução:\nLactulose 20 mL VO 12/12 h\nBisacodil 10 mg VO às 22 h\nSe 3 dias sem evacuar: supositório de glicerina via retal',
    alarme: ['Distensão com vômitos, parada de eliminação de gases, dor intensa, sangramento.'],
    ref: 'Bharucha AE, Lacy BE. Mechanisms, Evaluation, and Management of Chronic Constipation. Gastroenterology 2020.'
  },
  {
    id: 'retencao', grupo: 'queixas', titulo: 'Retenção urinária',
    resumo: 'Confirme com POCUS ou bladder scan; sondagem de alívio; remova a causa.',
    busca: 'retenção urinária globo vesical sondagem sonda anúria tansulosina',
    secoes: [
      ['Avalie', [
        'Globo vesical, POCUS ou bladder scan (> 300–400 mL).',
        'Causas: anticolinérgico, opioide, anti-histamínico, HPB, constipação, dor, pós-operatório. <b>Déficit motor, anestesia em sela e retenção</b>: compressão medular (RM de urgência).'
      ]],
      ['Conduta', [
        'Sondagem de alívio se > 400 mL ou desconforto; de demora se recorrente.',
        'HPB: tansulosina 0,4 mg VO 1x/dia antes de tentar retirar a sonda.',
        'Remova a causa (fármaco, fecaloma).',
        'Diurese pós-obstrutiva (> 200 mL/h): acompanhe volemia, Na e K.'
      ]]
    ],
    rx: 'Retenção aguda (POCUS 650 mL):\nSondagem vesical de alívio\nTansulosina 0,4 mg VO 1x/dia (HPB)\nSuspender anticolinérgicos; tratar constipação\nReavaliar volume vesical em 6 h; se > 400 mL, sonda de demora',
    alarme: ['Retenção com déficit neurológico nos membros inferiores ou anestesia perineal.'],
    ref: 'Serlin DC et al. Urinary Retention in Adults: Evaluation and Initial Management. Am Fam Physician 2018.'
  },
  {
    id: 'pa-elevada', grupo: 'queixas', titulo: 'PA elevada sem emergência',
    resumo: 'Procure lesão de órgão-alvo; sem ela, trate a causa e ajuste a medicação VO. Nada de nifedipina SL.',
    busca: 'hipertensão urgência emergência hipertensiva pa alta captopril clonidina hidralazina',
    secoes: [
      ['Avalie', [
        '<b>Lesão de órgão-alvo</b>? Dor torácica, dispneia/EAP, déficit neurológico, confusão, cefaleia intensa com vômitos, alteração visual, IRA, gestação. Se sim: emergência hipertensiva, UTI e anti-hipertensivo EV.',
        'Sem lesão: causa provável? Dor, ansiedade, retenção urinária, abstinência, medicação habitual suspensa, manguito pequeno. Repita após 15 min de repouso.'
      ]],
      ['Conduta sem lesão de órgão-alvo', [
        'Não é preciso normalizar no plantão: reduza ao longo de 24–48 h.',
        'Retome ou ajuste a medicação habitual VO.',
        'Se persistir ≥ 180/110 após tratar a causa: captopril 25 mg VO (cuidado em hipercalemia e IRA), clonidina 0,1–0,2 mg VO (rebote, sedação) ou anlodipino 5 mg VO.',
        '<b>Não use nifedipina sublingual</b>: queda brusca, isquemia cerebral e miocárdica.'
      ]],
      ['Emergência hipertensiva (resumo)', [
        'Reduza a PAM em até 25% na 1ª hora, depois para 160/100 em 2–6 h.',
        'Exceções: dissecção de aorta (PAS < 120 em 20 min), AVC isquêmico (ver Rebaixamento), EAP (nitroglicerina).',
        'Nitroprussiato, nitroglicerina ou betabloqueador EV, conforme o órgão.'
      ]]
    ],
    rx: 'PA 190/105 assintomática, sem lesão de órgão-alvo:\nAnalgesia se dor; checar globo vesical\nReavaliar PA em 30 min com manguito adequado\nSe persistir ≥ 180/110: captopril 25 mg VO; reavaliar em 1 h\nRetomar anti-hipertensivos habituais',
    alarme: ['Qualquer sinal de lesão de órgão-alvo.'],
    ref: 'Unger T et al. 2020 ISH Global Hypertension Practice Guidelines. Diretrizes Brasileiras de Hipertensão Arterial 2020.'
  },

  /* ===================== PRESCRIÇÃO ===================== */
  {
    id: 'antibioticos', grupo: 'prescricao', titulo: 'Antibióticos por foco',
    resumo: 'Esquemas empíricos usuais; ajuste à CCIH, às culturas e à função renal.',
    busca: 'antibiótico atb pneumonia pac itu pielonefrite celulite erisipela abdome pbe sepse meningite c difficile vancomicina',
    secoes: [
      ['Pneumonia', [
        '<b>Comunitária, enfermaria</b>: ceftriaxona 1–2 g EV 1x/dia + azitromicina 500 mg VO/EV 1x/dia (3 dias), ou levofloxacino 750 mg 1x/dia isolado. Mínimo 5 dias, com estabilidade clínica ≥ 48 h.',
        'Aspirativa: ampicilina-sulbactam 3 g EV 6/6 h ou amoxicilina-clavulanato 1 g EV 8/8 h. Anaeróbio só se abscesso ou empiema.',
        '<b>Hospitalar</b> (≥ 48 h de internação): cefepima 2 g EV 8/8 h ou piperacilina-tazobactam 4,5 g EV 6/6 h; + vancomicina se risco de MRSA ou choque. Conforme perfil local.'
      ]],
      ['Urinário', [
        'Cistite: nitrofurantoína 100 mg VO 6/6 h por 5 dias (ClCr > 30) ou fosfomicina 3 g VO dose única.',
        'Pielonefrite comunitária: ceftriaxona 1 g EV 1x/dia; total de 7 dias (ajuste pela urocultura).',
        'Associada a sonda ou hospitalar: troque a sonda e colha urocultura; cefepima ou piperacilina-tazobactam conforme perfil local. Bacteriúria sem sintomas não se trata (exceto gestante e antes de procedimento urológico).'
      ]],
      ['Pele e partes moles', [
        'Celulite ou erisipela não purulenta: cefazolina 1–2 g EV 8/8 h ou oxacilina 2 g EV 4/4 h; VO: cefalexina 500 mg 6/6 h. 5–7 dias.',
        'Purulenta (abscesso): drenagem; sulfametoxazol-trimetoprima ou clindamicina se suspeita de MRSA comunitário.',
        'Fasciíte necrosante: cirurgia de urgência + piperacilina-tazobactam + vancomicina + clindamicina.'
      ]],
      ['Abdome', [
        'Intra-abdominal comunitária: ceftriaxona 2 g EV 1x/dia + metronidazol 500 mg EV 8/8 h. Grave ou hospitalar: piperacilina-tazobactam.',
        'Peritonite bacteriana espontânea: ceftriaxona 2 g EV 1x/dia por 5–7 dias + albumina 1,5 g/kg no D1 e 1 g/kg no D3 se Cr > 1, ureia > 60 ou bilirrubina > 4.',
        'C. difficile: vancomicina 125 mg VO 6/6 h por 10 dias.'
      ]],
      ['Sistêmico', [
        'Sepse sem foco, comunitária: ceftriaxona 2 g EV 1x/dia (+ cobertura conforme risco). Hospitalar: piperacilina-tazobactam ou cefepima ± vancomicina; meropenem se colonizado por ESBL.',
        'Neutropenia febril: cefepima 2 g EV 8/8 h (ver Febre).',
        'Meningite comunitária: dexametasona 10 mg EV 6/6 h (antes ou junto da 1ª dose, 4 dias) + ceftriaxona 2 g EV 12/12 h; + ampicilina 2 g EV 4/4 h se > 50 anos ou imunossuprimido (Listeria).',
        'Vancomicina: ataque 25 mg/kg em grave, depois 15–20 mg/kg EV 8/8–12/12 h, ajuste por nível (vale) ou AUC.'
      ]],
      ['Sempre', [
        'Culturas antes da 1ª dose, sem atrasá-la. Reavalie em 48–72 h: descalone pela cultura, troque para VO quando estável, defina a duração.',
        'Ajuste à função renal (Escores › Função renal) e às interações.'
      ]]
    ],
    rx: 'PAC em enfermaria, sem risco de multirresistente:\nCeftriaxona 1 g + SF 0,9% 100 mL EV 1x/dia\nAzitromicina 500 mg VO 1x/dia por 3 dias\nHemoculturas 2 pares antes da 1ª dose\nReavaliar em 48–72 h; programar 5 dias se estável',
    alarme: ['Sepse/choque, falha após 72 h, empiema ou abscesso, imunossupressão grave.'],
    ref: 'Metlay JP et al. ATS/IDSA Community-acquired Pneumonia 2019. Kalil AC et al. IDSA/ATS HAP/VAP 2016. Gupta K et al. IDSA Cystitis/Pyelonephritis 2011. Stevens DL et al. IDSA SSTI 2014. Solomkin JS et al. IDSA cIAI 2010. Biggins SW et al. AASLD Ascites 2021. Johnson S et al. IDSA C. difficile 2021.'
  },
  {
    id: 'insulina', grupo: 'prescricao', titulo: 'Insulina na enfermaria',
    resumo: 'Basal-bolus pelo peso; correção só como complemento; alvo 140–180 mg/dL.',
    busca: 'insulina basal bolus nph regular glargina escala correção hiperglicemia diabetes',
    secoes: [
      ['Princípios', [
        'Alvo 140–180 mg/dL. Escala móvel isolada (só correção) piora o controle: use basal + prandial + correção.',
        'Suspenda antidiabéticos orais na maioria: metformina (contraste, IRA, hipoxemia), sulfonilureia (hipoglicemia), iSGLT2 (cetoacidose euglicêmica na doença aguda).'
      ]],
      ['Dose total diária (DTD)', [
        '0,3 UI/kg/dia: idoso, ClCr < 30, magro, insulina-sensível.',
        '0,4–0,5 UI/kg/dia: padrão. 0,6 UI/kg ou mais: obeso, em corticoide.',
        'Já usava insulina em casa: 70–80% da dose domiciliar.'
      ]],
      ['Distribuição', [
        '<b>Comendo</b>: 50% basal (NPH em 2 doses, manhã e 22 h, ou glargina 1x/dia) + 50% prandial (insulina regular 30 min antes de café, almoço e jantar, ou ultrarrápida às refeições).',
        '<b>Jejum</b>: só a basal (reduza 20–25%) + correção 6/6 h.',
        '<b>Dieta enteral contínua</b>: basal + insulina regular 6/6 h.',
        '<b>Corticoide pela manhã</b>: NPH matinal ~0,1 UI/kg para cada 10 mg de prednisona (máx. 0,4 UI/kg).'
      ]],
      ['Correção (exemplo; use a escala do serviço)', [
        'Insulina regular SC antes das refeições, somada à prandial. Usual (sensível / resistente):',
        'HGT 181–220: 2 UI (1 / 4)',
        'HGT 221–260: 4 UI (2 / 6)',
        'HGT 261–300: 6 UI (3 / 8)',
        'HGT 301–350: 8 UI (4 / 10)',
        'HGT > 350: 10 UI (5 / 12) e avisar; > 400 investigue CAD/EHH.',
        'Às 22 h: metade da correção ou nenhuma.'
      ]],
      ['Ajuste diário', [
        'Jejum > 180: suba a basal 10–20%. Jejum < 100: reduza 10–20%. Qualquer < 70: reduza 20% e procure a causa.',
        'Pré-prandiais altas: suba a prandial da refeição anterior.'
      ]]
    ],
    rx: 'DM2, 80 kg, comendo, DTD 0,5 UI/kg = 40 UI:\nInsulina NPH 14 UI SC às 7 h e 6 UI SC às 22 h (basal 20 UI)\nInsulina regular 6 UI SC 30 min antes de café, almoço e jantar (prandial ~20 UI)\nCorreção com insulina regular conforme escala usual\nHGT antes das refeições e às 22 h\nSuspender metformina e iSGLT2 durante a internação',
    alarme: ['HGT > 300 persistente ou > 250 com cetose: avalie CAD. Hipoglicemia: ver Hipoglicemia.'],
    ref: 'American Diabetes Association Professional Practice Committee. ADA Standards of Care 2026, seção 16. Umpierrez GE et al. RABBIT 2 Trial. Diabetes Care 2007.'
  },
  {
    id: 'anticoagulacao', grupo: 'prescricao', titulo: 'Anticoagulação: doses e reversão',
    resumo: 'Doses terapêuticas e como reverter cada anticoagulante no sangramento grave.',
    busca: 'anticoagulação reversão enoxaparina heparina varfarina vitamina k ccp protamina doac rivaroxabana apixabana dabigatrana idarucizumabe',
    secoes: [
      ['Doses terapêuticas', [
        'Enoxaparina 1 mg/kg SC 12/12 h (ClCr < 30: 1 mg/kg 1x/dia; peso > 150 kg: dosar anti-Xa).',
        'HNF EV (DRC grave, alto risco de sangramento, procedimento próximo): 80 UI/kg em bolus + 18 UI/kg/h, ajustar pelo TTPa (1,5–2,5 × o controle) 6 h após cada mudança.',
        'TEV: rivaroxabana 15 mg VO 12/12 h por 21 dias, depois 20 mg/dia; apixabana 10 mg VO 12/12 h por 7 dias, depois 5 mg 12/12 h.',
        'FA: apixabana 5 mg 12/12 h (2,5 mg se ≥ 2 de: idade ≥ 80, peso ≤ 60 kg, Cr ≥ 1,5); rivaroxabana 20 mg/dia com refeição (15 mg se ClCr 15–49); dabigatrana 150 mg 12/12 h (110 mg se ≥ 80 anos ou alto risco de sangramento); varfarina com INR 2–3.'
      ]],
      ['Reversão no sangramento grave ou cirurgia urgente', [
        '<b>Varfarina</b>: vitamina K 10 mg EV lenta + complexo protrombínico (CCP) 25–50 UI/kg conforme o INR. Sem CCP: plasma 10–15 mL/kg.',
        '<b>HNF</b>: protamina 1 mg para cada 100 UI de heparina recebidas nas últimas 2–3 h (máx. 50 mg).',
        '<b>Enoxaparina</b>: protamina 1 mg por mg de enoxaparina se última dose < 8 h (0,5 mg/mg se 8–12 h). Reversão parcial.',
        '<b>Dabigatrana</b>: idarucizumabe 5 g EV.',
        '<b>Rivaroxabana, apixabana</b>: andexanet alfa se disponível; senão CCP 50 UI/kg (ou 2.000 UI).',
        'Antiplaquetário: transfusão de plaquetas não é rotina; considere só para neurocirurgia ou cirurgia de urgência.'
      ]],
      ['INR alto sem sangramento', [
        'INR 4,5–10: suspenda 1–2 doses, sem vitamina K rotineira. INR > 10: vitamina K 2,5–5 mg VO. Reavalie em 24 h.'
      ]]
    ],
    rx: 'Sangramento grave em uso de varfarina (INR 5, 70 kg):\nSuspender varfarina\nVitamina K 10 mg + SF 0,9% 50 mL EV em 30 min\nComplexo protrombínico 35 UI/kg = 2.450 UI EV (velocidade conforme bula)\nINR 30 min após o CCP e em 6 h',
    alarme: ['Sangramento intracraniano, instabilidade, queda de Hb ≥ 2 g/dL.'],
    ref: 'Tomaselli GF et al. 2020 ACC Expert Consensus on Management of Bleeding in Patients on Oral Anticoagulants. Stevens SM et al. CHEST Guideline VTE 2021.'
  },
  {
    id: 'profilaxia-tev', grupo: 'prescricao', titulo: 'Profilaxia de TEV',
    resumo: 'Pádua ≥ 4 sem contraindicação: enoxaparina 40 mg/dia (ajuste renal e por peso).',
    busca: 'profilaxia tev tvp trombose enoxaparina heparina padua',
    secoes: [
      ['Indicação', [
        'Calcule o risco pelo escore de Pádua (Escores). ≥ 4: alto risco, profilaxia indicada se não houver contraindicação.',
        'Já anticoagulado em dose plena: não prescreva profilaxia.'
      ]],
      ['Doses', [
        'Enoxaparina 40 mg SC 1x/dia. ClCr < 30: 20 mg/dia. IMC ≥ 40 ou peso > 120 kg: 40 mg 12/12 h (ou 0,5 mg/kg/dia).',
        'Heparina não fracionada 5.000 UI SC 8/8 h ou 12/12 h: alternativa em DRC grave ou se pode precisar reverter.',
        'Fondaparinux 2,5 mg SC 1x/dia: história de plaquetopenia induzida por heparina (HIT).'
      ]],
      ['Contraindicações', [
        'Sangramento ativo, plaquetas < 50 mil, coagulopatia (INR > 1,5 sem anticoagulante), AVC hemorrágico recente, neurocirurgia ou cirurgia ocular recente, punção lombar ou peridural nas próximas 12 h.',
        'Nesses casos, compressão pneumática intermitente (não use meia elástica isolada).'
      ]]
    ],
    rx: 'Paciente clínico acamado, Pádua 5, ClCr 70:\nEnoxaparina 40 mg SC 1x/dia\nDeambulação precoce quando possível\nHemograma a cada 2–3 dias (plaquetas)',
    alarme: ['Queda de plaquetas > 50% entre o 5º e o 10º dia de heparina: suspeite de HIT.'],
    ref: 'Schünemann HJ et al. ASH 2018 Guidelines: Prophylaxis for Hospitalized Medical Patients. Barbar S et al. Padua Prediction Score. J Thromb Haemost 2010.'
  },
  {
    id: 'transfusao', grupo: 'prescricao', titulo: 'Transfusão',
    resumo: 'Hemácias se Hb < 7 (< 8 em coronariopata), uma bolsa por vez; plaquetas e plasma só com indicação.',
    busca: 'transfusão hemácias concentrado plaquetas plasma crioprecipitado reação transfusional',
    secoes: [
      ['Hemácias (estratégia restritiva)', [
        'Hb &lt; 7 g/dL na maioria dos internados estáveis.',
        '<b>Infarto agudo do miocárdio: mudou.</b> A diretriz da AABB de 2025 passou a sugerir estratégia liberal, transfundindo com Hb &lt; 10 g/dL (antes era 8). Baseia-se nos estudos MINT e REALITY; é recomendação condicional, de certeza baixa.',
        'Hb &lt; 8 g/dL nas demais: coronariopatia crônica, cirurgia ortopédica ou cardíaca, ou sintomas de anemia.',
        'Sangramento ativo ou instabilidade: guie pela clínica, não pela Hb.',
        'Paciente estável: 1 bolsa e reavalie (cada bolsa sobe ~1 g/dL). Cada bolsa em até 4 h (habitualmente 1–2 h); em IC, mais devagar, com furosemida se necessário.'
      ]],
      ['Plaquetas', [
        '< 10 mil: profilática. < 50 mil: sangramento ativo ou procedimento invasivo maior. < 100 mil: sangramento no SNC ou neurocirurgia. Cateter venoso central: < 10–20 mil, conforme protocolo.',
        'Dose: 1 unidade randômica por 10 kg ou 1 aférese. Evite em PTT e HIT, salvo risco de vida.'
      ]],
      ['Plasma e crioprecipitado', [
        'Plasma 10–15 mL/kg: sangramento com coagulopatia (INR > 1,5–2) ou CIVD. Não use para corrigir INR sem sangramento. Varfarina: prefira CCP.',
        'Crioprecipitado 1 unidade/10 kg: fibrinogênio < 150–200 mg/dL com sangramento.'
      ]],
      ['Reações', [
        'Pare a transfusão em qualquer reação moderada ou grave, confira identificação e comunique o banco de sangue.',
        'Febre isolada: antitérmico, culturas. Urticária leve: anti-histamínico e pode retomar.',
        'Dispneia: TACO (sobrecarga; hipertensão, congestão: diurético) ou TRALI (hipoxemia em até 6 h, sem congestão: suporte). Hipotensão, dor lombar, hemoglobinúria: hemolítica aguda.'
      ]]
    ],
    rx: 'Anemia sintomática, Hb 6,4, estável:\nConcentrado de hemácias 1 unidade EV em 2 h\nHb de controle após a bolsa\nSe IC: furosemida 20 mg EV ao fim da bolsa',
    alarme: ['Febre alta, hipotensão, dor lombar, dispneia ou hipoxemia durante ou até 6 h após a transfusão.'],
    ref: 'Carson JL et al. AABB International Guidelines for RBC Transfusion. JAMA 2023. Carson JL et al. Red Cell Transfusion in Acute Myocardial Infarction: AABB International Clinical Practice Guidelines. Ann Intern Med 2025. Kaufman RM et al. AABB Platelet Transfusion. Ann Intern Med 2015.'
  }
  ];

  const api = { GRUPOS: G, CONDUTAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Condutas = api;
})(typeof self !== 'undefined' ? self : this);
