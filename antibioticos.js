/* Plantão CM — antibiótico por foco, na enfermaria.
   Esquema empírico usual para adulto com função renal normal, sem gestação.
   Conteúdo próprio, a partir de diretrizes publicadas (referência em cada foco).
   O hospital tem padronização e perfil de resistência próprios: confirme com a CCIH. */
(function (root) {
  'use strict';

  /* Critérios gerais para passar de EV para VO */
  const TROCA_VO = [
    'Melhora clínica e sem febre há 24–48 h.',
    'Estável: PA, FC e FR controladas, sem necessidade de oxigênio em alta dose.',
    'Come e absorve: sem vômito, íleo, diarreia grave ou disfagia que impeça o comprimido.',
    'Foco controlado (abscesso drenado, cateter retirado, obstrução desfeita).',
    '<b>Não troque sem discutir</b> em endocardite, meningite, bacteremia por S. aureus, osteomielite recente, neutropenia febril e abscesso não drenado.'
  ];

  /* Cada foco: cenários com 1ª escolha, alergia a betalactâmico, duração, troca VO e notas. */
  const FOCOS = [
    {
      id: 'pac', titulo: 'Pneumonia comunitária', resumo: 'Internada na enfermaria, com ou sem risco de germe resistente.',
      busca: 'pac pneumonia comunitaria ceftriaxona azitromicina levofloxacino aspirativa broncoaspiracao',
      cenarios: [
        { nome: 'Sem risco de germe resistente', primeira: 'Ceftriaxona 1–2 g EV 1x/dia + azitromicina 500 mg VO ou EV 1x/dia por 3 dias.', alergia: 'Levofloxacino 750 mg EV ou VO 1x/dia, isolado.', duracao: 'Mínimo de 5 dias, e só pare com 48 h de estabilidade clínica. A atualização da ATS de 2025 sugere parar antes (3 a 5 dias) em quem estabilizou, mas a IDSA não assinou: 5 dias segue sendo o padrão seguro.', vo: 'Amoxicilina-clavulanato 875/125 mg 12/12 h, ou cefuroxima 500 mg 12/12 h. Levofloxacino VO tem a mesma absorção do EV.' },
        { nome: 'Risco de pseudomonas ou MRSA', primeira: 'Piperacilina-tazobactam 4,5 g EV 6/6 h ou cefepima 2 g EV 8/8 h, + azitromicina. Some vancomicina se houver risco de MRSA (colonização, cultura prévia, pneumonia necrotizante).', alergia: 'Levofloxacino 750 mg EV 1x/dia + aztreonam 2 g EV 8/8 h; discuta com a CCIH.', duracao: '7 dias na maioria; reveja pela cultura.', vo: 'Guiada pela cultura. Sem germe isolado e com boa evolução, discuta descalonar.', obs: ['Risco: pseudomonas ou MRSA isolados nos últimos 12 meses, ou internação com antibiótico EV nos últimos 90 dias.', 'Colha escarro e hemoculturas antes; a pesquisa nasal de MRSA negativa permite tirar a vancomicina.'] },
        { nome: 'Broncoaspiração', primeira: 'Ampicilina-sulbactam 3 g EV 6/6 h ou amoxicilina-clavulanato 1 g EV 8/8 h.', alergia: 'Levofloxacino 750 mg 1x/dia (+ clindamicina 600 mg EV 8/8 h se abscesso).', duracao: '5–7 dias. Abscesso ou empiema: semanas, com drenagem.', vo: 'Amoxicilina-clavulanato 875/125 mg 12/12 h.', obs: ['Pneumonite química (aspiração de conteúdo gástrico, melhora em 24–48 h) não precisa de antibiótico.'] }
      ],
      ref: 'Metlay JP et al. ATS/IDSA Community-acquired Pneumonia, 2019. ATS Clinical Practice Guideline on CAP, Am J Respir Crit Care Med 2025 (não endossada pela IDSA).'
    },
    {
      id: 'hap', titulo: 'Pneumonia hospitalar', resumo: 'Começou com 48 h ou mais de internação, fora da ventilação mecânica.',
      busca: 'pneumonia hospitalar nosocomial hap cefepima piperacilina tazobactam vancomicina meropenem',
      cenarios: [
        { nome: 'Sem choque e sem risco de multirresistente', primeira: 'Piperacilina-tazobactam 4,5 g EV 6/6 h ou cefepima 2 g EV 8/8 h.', alergia: 'Levofloxacino 750 mg EV 1x/dia ou aztreonam 2 g EV 8/8 h.', duracao: '7 dias.', vo: 'Pela cultura; levofloxacino VO quando sensível.' },
        { nome: 'Choque, ventilação ou antibiótico EV nos últimos 90 dias', primeira: 'Betalactâmico antipseudomonas (acima) + vancomicina 25 mg/kg de ataque, depois 15–20 mg/kg EV 8/8–12/12 h. Meropenem 1 g EV 8/8 h se colonizado por ESBL.', alergia: 'Aztreonam + vancomicina; discuta com a CCIH.', duracao: '7 dias, reavaliando em 48–72 h.', vo: 'Pela cultura.', obs: ['Este paciente provavelmente precisa de avaliação para UTI.'] }
      ],
      ref: 'Kalil AC et al. IDSA/ATS Hospital-acquired and Ventilator-associated Pneumonia, 2016.'
    },
    {
      id: 'dpoc', titulo: 'Exacerbação de DPOC', resumo: 'Quando o antibiótico ajuda e qual usar.',
      busca: 'dpoc exacerbacao bronquite escarro purulento amoxicilina clavulanato azitromicina doxiciclina',
      cenarios: [
        { nome: 'Escarro purulento (ou mais dispneia e mais escarro)', primeira: 'Amoxicilina-clavulanato 875/125 mg VO 12/12 h, ou azitromicina 500 mg 1x/dia por 3 dias, ou doxiciclina 100 mg 12/12 h.', alergia: 'Azitromicina ou doxiciclina.', duracao: '5 dias.', vo: 'Já é VO. Se precisou de EV: ceftriaxona 1 g 1x/dia e volte ao VO assim que melhorar.' },
        { nome: 'Grave ou com bronquiectasia, internações e antibióticos frequentes', primeira: 'Levofloxacino 750 mg 1x/dia ou cefepima 2 g EV 8/8 h, conforme cultura de escarro prévia (pseudomonas).', alergia: 'Levofloxacino.', duracao: '5–7 dias.', vo: 'Levofloxacino ou ciprofloxacino 750 mg 12/12 h pela cultura.' }
      ],
      ref: 'GOLD Report 2025.'
    },
    {
      id: 'itu', titulo: 'Infecção urinária', resumo: 'Cistite, pielonefrite e ITU associada a sonda.',
      busca: 'itu infeccao urinaria cistite pielonefrite sonda vesical urocultura nitrofurantoina fosfomicina ceftriaxona',
      cenarios: [
        { nome: 'Cistite (sem febre, sem dor lombar)', primeira: 'Nitrofurantoína 100 mg VO 6/6 h por 5 dias (contraindicada se TFG &lt; 45) ou fosfomicina 3 g VO dose única.', alergia: 'Já são opções sem betalactâmico.', duracao: '5 dias (nitrofurantoína) ou dose única (fosfomicina).', vo: 'Já é VO.' },
        { nome: 'Pielonefrite comunitária', primeira: 'Ceftriaxona 1 g EV 1x/dia.', alergia: 'Ciprofloxacino 400 mg EV 12/12 h ou gentamicina 5 mg/kg EV 1x/dia (evite em lesão renal).', duracao: 'Quem está melhorando: 5–7 dias com quinolona ou 7 dias com as demais classes. A diretriz de 2025 recomenda contra os 10–14 dias de rotina. Sem melhora rápida: procure foco para drenar antes de prolongar.', vo: 'Assim que estiver melhorando e aceitando VO, troque — não termine o tempo todo por veia. Pela urocultura: ciprofloxacino 500 mg 12/12 h, sulfametoxazol-trimetoprima 800/160 mg 12/12 h, ou amoxicilina-clavulanato 875/125 mg 12/12 h.', obs: ['Pielonefrite sem melhora em 48–72 h: imagem para afastar obstrução ou abscesso.'] },
        { nome: 'Associada a sonda ou hospitalar', primeira: 'Troque ou retire a sonda e colha urocultura da sonda nova. Cefepima 2 g EV 8/8 h ou piperacilina-tazobactam 4,5 g EV 6/6 h, conforme perfil local; meropenem se ESBL.', alergia: 'Aztreonam 2 g EV 8/8 h ou amicacina 15 mg/kg EV 1x/dia; discuta com a CCIH.', duracao: '7 dias se melhora rápida; 10–14 dias se resposta lenta.', vo: 'Pela urocultura.' }
      ],
      sempre: ['Bacteriúria sem sintomas não se trata (exceto gestante e antes de procedimento urológico). Urina turva ou com cheiro não é sintoma.', 'Idoso com delirium e urocultura positiva: procure outra causa antes de culpar a urina.', 'A diretriz de 2025 redefiniu os termos: infecção limitada à bexiga é não complicada, inclusive no homem sem febre; complicada é a que passou da bexiga. Sexo e sonda, sozinhos, não tornam a infecção complicada.'],
      ref: 'IDSA 2025 Guidelines on Management and Treatment of Complicated Urinary Tract Infections. Gupta K et al. IDSA Acute Uncomplicated Cystitis and Pyelonephritis in Women, 2011. Nicolle LE et al. IDSA Asymptomatic Bacteriuria, 2019.'
    },
    {
      id: 'pele', titulo: 'Pele e partes moles', resumo: 'Celulite, erisipela, abscesso e pé diabético.',
      busca: 'pele partes moles celulite erisipela abscesso pe diabetico fasciite cefazolina oxacilina cefalexina clindamicina',
      cenarios: [
        { nome: 'Celulite ou erisipela, sem pus', primeira: 'Cefazolina 1–2 g EV 8/8 h ou oxacilina 2 g EV 4/4 h.', alergia: 'Clindamicina 600 mg EV 8/8 h, ou vancomicina se grave.', duracao: '5 dias; estenda se ainda não melhorou.', vo: 'Cefalexina 500 mg 6/6 h (alergia: clindamicina 300–450 mg 8/8 h).', obs: ['Marque a borda com caneta para acompanhar. Eleve o membro.', 'Trate a porta de entrada (intertrigo, tinha interdigital).'] },
        { nome: 'Purulenta ou abscesso', primeira: 'Drenagem é o tratamento. Antibiótico se maior que 2 cm, celulite em volta, febre ou imunossupressão: sulfametoxazol-trimetoprima 800/160 mg 1–2 cp 12/12 h ou clindamicina (cobrem MRSA comunitário).', alergia: 'Mesmas opções.', duracao: '5–7 dias após a drenagem.', vo: 'Sulfametoxazol-trimetoprima ou clindamicina VO.' },
        { nome: 'Pé diabético infectado', primeira: 'Leve: cefalexina ou amoxicilina-clavulanato VO. Moderada ou grave: ampicilina-sulbactam 3 g EV 6/6 h; com risco de pseudomonas ou uso recente de antibiótico, piperacilina-tazobactam 4,5 g EV 6/6 h; + vancomicina se risco de MRSA.', alergia: 'Ciprofloxacino ou levofloxacino + clindamicina.', duracao: 'Partes moles: 1–2 semanas. Osteomielite: 6 semanas, ou menos após ressecção do osso.', vo: 'Amoxicilina-clavulanato 875/125 mg 12/12 h, ou pela cultura de fragmento profundo (não de swab).', obs: ['Sonde o osso, faça RX e peça avaliação vascular e cirúrgica.'] }
      ],
      sempre: ['Dor desproporcional, bolhas hemorrágicas, crepitação ou toxemia: fasciíte necrosante até prova em contrário. Cirurgia de urgência + piperacilina-tazobactam + vancomicina + clindamicina.'],
      ref: 'Stevens DL et al. IDSA Skin and Soft Tissue Infections, 2014. Senneville É et al. IWGDF/IDSA Diabetes-related Foot Infections, 2023.'
    },
    {
      id: 'abdome', titulo: 'Abdome e vias biliares', resumo: 'Intra-abdominal, colangite, PBE, profilaxia na HDA do cirrótico e C. difficile.',
      busca: 'abdome intra abdominal colangite colecistite apendicite diverticulite pbe peritonite espontanea cirrose hda profilaxia clostridioides difficile diarreia metronidazol',
      cenarios: [
        { nome: 'Intra-abdominal comunitária (diverticulite, colecistite, apendicite)', primeira: 'Ceftriaxona 2 g EV 1x/dia + metronidazol 500 mg EV 8/8 h.', alergia: 'Ciprofloxacino 400 mg EV 12/12 h + metronidazol 500 mg EV 8/8 h.', duracao: '4 dias após o controle do foco (drenagem ou cirurgia).', vo: 'Amoxicilina-clavulanato 875/125 mg 12/12 h, ou ciprofloxacino 500 mg 12/12 h + metronidazol 500 mg 8/8 h.' },
        { nome: 'Grave ou hospitalar', primeira: 'Piperacilina-tazobactam 4,5 g EV 6/6 h; meropenem 1 g EV 8/8 h se ESBL.', alergia: 'Aztreonam + metronidazol + vancomicina; discuta com a CCIH.', duracao: '4 dias após o controle do foco.', vo: 'Pela cultura.' },
        { nome: 'Colangite', primeira: 'Ceftriaxona 2 g EV 1x/dia + metronidazol, ou piperacilina-tazobactam se grave. A drenagem biliar (CPRE) é o que resolve.', alergia: 'Ciprofloxacino + metronidazol.', duracao: '4–7 dias após a drenagem.', vo: 'Amoxicilina-clavulanato ou ciprofloxacino + metronidazol.' },
        { nome: 'Peritonite bacteriana espontânea', primeira: 'Ceftriaxona 2 g EV 1x/dia (hospitalar ou uso recente de quinolona: piperacilina-tazobactam). + Albumina 1,5 g/kg no D1 e 1 g/kg no D3 se Cr > 1, ureia > 60 ou bilirrubina > 4.', alergia: 'Ciprofloxacino 400 mg EV 12/12 h, se não estava em profilaxia com quinolona.', duracao: '5–7 dias.', vo: 'Depois: profilaxia secundária com norfloxacino 400 mg 1x/dia ou ciprofloxacino 500 mg 1x/dia, por tempo indeterminado.', obs: ['PBE: polimorfonucleares no líquido ascítico ≥ 250/mm³.'] },
        { nome: 'Profilaxia na HDA do cirrótico', primeira: 'Ceftriaxona 1 g EV 1x/dia.', alergia: 'Ciprofloxacino 400 mg EV 12/12 h.', duracao: 'Até 7 dias.', vo: 'Ciprofloxacino 500 mg 12/12 h quando voltar a comer.' },
        { nome: 'Diarreia por C. difficile', primeira: 'Fidaxomicina 200 mg VO 12/12 h é a preferida na diretriz (menos recorrência); na prática, vancomicina 125 mg VO 6/6 h pelo custo e pela disponibilidade. Metronidazol só se não houver nenhuma das duas. Fulminante (choque, íleo, megacólon): vancomicina 500 mg VO ou por sonda 6/6 h + metronidazol 500 mg EV 8/8 h, e cirurgia avaliando.', alergia: 'Sem relação com betalactâmico.', duracao: '10 dias.', vo: 'Já é VO.', obs: ['Suspenda o antibiótico que desencadeou, se possível, e os inibidores de bomba sem indicação.', 'Não peça teste de cura.'] }
      ],
      ref: 'Solomkin JS et al. SIS/IDSA Complicated Intra-abdominal Infection, 2010. Sawyer RG et al. STOP-IT, N Engl J Med 2015. Kiriyama S et al. Tokyo Guidelines, 2018. Biggins SW et al. AASLD Ascites, 2021. Johnson S et al. IDSA/SHEA C. difficile, 2021.'
    },
    {
      id: 'sepse', titulo: 'Sepse sem foco definido', resumo: 'Enquanto procura o foco: primeira hora.',
      busca: 'sepse sem foco choque septico febre primeira hora ceftriaxona piperacilina meropenem vancomicina',
      cenarios: [
        { nome: 'Comunitária', primeira: 'Ceftriaxona 2 g EV 1x/dia; some cobertura conforme o foco suspeito (azitromicina se pulmão, metronidazol se abdome).', alergia: 'Levofloxacino 750 mg EV 1x/dia; discuta com a CCIH.', duracao: 'Defina quando achar o foco; reavalie em 48–72 h.', vo: 'Pelo foco e pela cultura.' },
        { nome: 'Hospitalar ou com choque', primeira: 'Piperacilina-tazobactam 4,5 g EV 6/6 h ou cefepima 2 g EV 8/8 h, ± vancomicina. Meropenem 1 g EV 8/8 h se colonizado por ESBL ou uso recente de cefalosporina de 3ª geração.', alergia: 'Aztreonam + vancomicina ± amicacina.', duracao: 'Pelo foco.', vo: 'Pelo foco e pela cultura.', obs: ['Infusão estendida de betalactâmico ajuda no grave: veja Cálculos › Soro e protocolos › Antibiótico estendido.'] }
      ],
      sempre: ['Hemoculturas (2 pares) antes, sem atrasar a dose. Antibiótico na primeira hora.', 'Lactato, cristaloide 30 mL/kg se hipotensão ou lactato ≥ 4, e chame a equipe da UTI se não responder.'],
      ref: 'Surviving Sepsis Campaign International Guidelines 2026 (atualiza Evans L et al., 2021).'
    },
    {
      id: 'neutropenia', titulo: 'Neutropenia febril', resumo: 'Neutrófilos < 500 (ou caindo) e febre ≥ 38,3 °C ou ≥ 38 °C por 1 h.',
      busca: 'neutropenia febril quimioterapia oncologico cefepima piperacilina meropenem',
      cenarios: [
        { nome: 'Alto risco, internado', primeira: 'Cefepima 2 g EV 8/8 h ou piperacilina-tazobactam 4,5 g EV 6/6 h, na primeira hora. Meropenem 1 g EV 8/8 h se ESBL prévio. + Vancomicina se instável, suspeita de cateter, pele, pneumonia ou colonização por MRSA.', alergia: 'Alergia não grave: meropenem costuma ser tolerado. Anafilaxia: aztreonam + vancomicina.', duracao: 'Até recuperar neutrófilos (> 500) e ficar afebril por 48 h, ou pelo foco encontrado.', vo: 'Só no baixo risco (MASCC ≥ 21), com o oncologista: ciprofloxacino 500 mg 12/12 h + amoxicilina-clavulanato 875/125 mg 12/12 h.', obs: ['Febre persistente por 4–7 dias: pense em fungo e discuta com infecto.'] }
      ],
      ref: 'Freifeld AG et al. IDSA Febrile Neutropenia, 2010. Taplitz RA et al. ASCO/IDSA Outpatient Management of Fever and Neutropenia, 2018.'
    },
    {
      id: 'cateter', titulo: 'Infecção de cateter', resumo: 'Cateter venoso central, PICC ou flebite com febre.',
      busca: 'cateter venoso central picc flebite bacteremia infeccao corrente sanguinea vancomicina staphylococcus',
      cenarios: [
        { nome: 'Suspeita de infecção de cateter central', primeira: 'Hemoculturas pareadas (do cateter e periférica). Vancomicina 25 mg/kg de ataque, depois 15–20 mg/kg EV 8/8–12/12 h. + Cefepima 2 g EV 8/8 h se grave, neutropênico ou cateter femoral.', alergia: 'Vancomicina já não é betalactâmico; para gram-negativo, aztreonam.', duracao: 'Pelo germe: estafilococo coagulase-negativo 5–7 dias; S. aureus ≥ 14 dias após hemocultura negativa (mais se complicado); gram-negativo 7–14 dias.', vo: 'Não troque em S. aureus sem discutir com infecto.', obs: ['Retire o cateter se sepse grave, S. aureus, pseudomonas, fungo, tromboflebite supurativa ou túnel infectado.', 'S. aureus no sangue: ecocardiograma e hemoculturas de controle sempre.'] }
      ],
      ref: 'Mermel LA et al. IDSA Intravascular Catheter-related Infection, 2009.'
    },
    {
      id: 'meningite', titulo: 'Meningite (até transferir)', resumo: 'Não espere a punção para a primeira dose.',
      busca: 'meningite bacteriana rigidez de nuca puncao lombar dexametasona ceftriaxona ampicilina listeria',
      cenarios: [
        { nome: 'Comunitária', primeira: 'Dexametasona 10 mg EV 6/6 h por 4 dias (antes ou junto da 1ª dose) + ceftriaxona 2 g EV 12/12 h. + Ampicilina 2 g EV 4/4 h se > 50 anos, etilista, gestante ou imunossuprimido (Listeria).', alergia: 'Anafilaxia a betalactâmico: vancomicina + moxifloxacino; sulfametoxazol-trimetoprima no lugar da ampicilina. Discuta com infecto.', duracao: 'Pelo germe: 7 dias meningococo, 10–14 dias pneumococo, ≥ 21 dias Listeria.', vo: 'Não se troca para VO.', obs: ['Hemoculturas e antibiótico antes da tomografia, se a tomografia for atrasar a punção.', 'Precaução de gotícula até 24 h de antibiótico; quimioprofilaxia dos contactantes próximos se meningococo.'] }
      ],
      ref: 'van de Beek D et al. ESCMID Acute Bacterial Meningitis, 2016. Tunkel AR et al. IDSA Bacterial Meningitis, 2004.'
    }
  ];

  const api = { FOCOS, TROCA_VO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Antibioticos = api;
})(typeof self !== 'undefined' ? self : this);
