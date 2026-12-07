/* Plantão CM — doses, ajuste renal e diluição dos EV mais usados na enfermaria.
   Conteúdo próprio, a partir de bulas e diretrizes públicas. É um lembrete, não a bula:
   confira apresentação, diluição e compatibilidade com a farmácia do seu serviço.
   renal: pares [faixa de ClCr (mL/min), o que fazer]. ev: como preparar e correr. */
(function (root) {
  'use strict';

  const MEDS = [
  /* ---------------- antimicrobianos ---------------- */
  {
    nome: 'Ceftriaxona', classe: 'Antimicrobianos', busca: 'rocefin cefalosporina',
    dose: '1–2 g EV 1x/dia; meningite 2 g 12/12 h',
    renal: [['Qualquer', 'Sem ajuste. Com insuficiência renal e hepática juntas, não ultrapassar 2 g/dia.']],
    ev: { diluente: 'SF 0,9% ou SG 5%', volume: '50–100 mL', tempo: '30 min' },
    obs: ['Não misture com soluções com cálcio (Ringer lactato) na mesma via.', 'Pode causar pseudolitíase biliar e colite por C. difficile.']
  },
  {
    nome: 'Cefepima', classe: 'Antimicrobianos', busca: 'maxcef cefalosporina quarta geracao neutropenia',
    dose: '2 g EV 8/8 h (grave); 1–2 g 12/12 h em infecção leve',
    renal: [['> 60', '2 g 8/8 h'], ['30–60', '2 g 12/12 h'], ['11–29', '2 g 1x/dia'], ['< 11', '1 g 1x/dia']],
    ev: { diluente: 'SF 0,9% ou SG 5%', volume: '100 mL', tempo: '30 min (ou 3 h em infusão estendida)' },
    obs: ['Neurotoxicidade (confusão, mioclonia, estado de mal não convulsivo) quando não se ajusta à função renal: causa frequente e reversível de rebaixamento na enfermaria.']
  },
  {
    nome: 'Piperacilina-tazobactam', classe: 'Antimicrobianos', busca: 'tazocin pipetazo',
    dose: '4,5 g EV 6/6 h, ou 4,5 g 8/8 h em infusão estendida de 4 h',
    renal: [['> 40', '4,5 g 6/6 h'], ['20–40', '3,375 g 6/6 h ou 4,5 g 8/8 h'], ['< 20', '2,25 g 6/6 h ou 4,5 g 12/12 h']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '30 min, ou 4 h na infusão estendida' },
    obs: ['Com vancomicina, aumenta o risco de lesão renal: acompanhe a creatinina.', 'Cobre pseudomonas e anaeróbios: não precisa associar metronidazol.']
  },
  {
    nome: 'Meropenem', classe: 'Antimicrobianos', busca: 'carbapenemico esbl',
    dose: '1 g EV 8/8 h; meningite e infecção grave 2 g 8/8 h',
    renal: [['> 50', '1 g 8/8 h'], ['26–50', '1 g 12/12 h'], ['10–25', '500 mg 12/12 h'], ['< 10', '500 mg 1x/dia']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '30 min (ou 3 h estendida)' },
    obs: ['Reduz o nível do ácido valproico: evite a associação.', 'Guarde para ESBL ou falha documentada; descalone assim que a cultura permitir.']
  },
  {
    nome: 'Vancomicina', classe: 'Antimicrobianos', busca: 'mrsa glicopeptideo vanco nivel',
    dose: 'Ataque 20–35 mg/kg no grave (peso real, máx. 3 g); manutenção 15–20 mg/kg 8/8–12/12 h',
    renal: [['> 50', '15–20 mg/kg 12/12 h'], ['20–49', '15 mg/kg 24/24 h'], ['< 20', 'Dose única e repetir conforme nível sérico']],
    ev: { diluente: 'SF 0,9% ou SG 5%', volume: 'pelo menos 250 mL (máx. 5 mg/mL)', tempo: 'mínimo 60 min; 1 g por hora de infusão' },
    obs: ['Monitorização: o consenso de 2020 prefere <b>AUC 400–600</b> ao nível de vale, que se associou a mais nefrotoxicidade. Sem cálculo de AUC no serviço, use o vale antes da 4ª ou 5ª dose, alvo 15–20 µg/mL.', 'Infusão rápida causa a síndrome do homem vermelho: reduza a velocidade e dê anti-histamínico.', 'VO (125 mg 6/6 h) só para C. difficile: não é absorvida.']
  },
  {
    nome: 'Ampicilina-sulbactam', classe: 'Antimicrobianos', busca: 'unasyn aspirativa',
    dose: '1,5–3 g EV 6/6 h',
    renal: [['> 30', '3 g 6/6 h'], ['15–29', '3 g 12/12 h'], ['< 15', '3 g 24/24 h']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '30 min' },
    obs: ['Boa opção para pneumonia aspirativa e infecção de pele.']
  },
  {
    nome: 'Azitromicina', classe: 'Antimicrobianos', busca: 'macrolideo atipicos pneumonia',
    dose: '500 mg VO ou EV 1x/dia por 3–5 dias',
    renal: [['Qualquer', 'Sem ajuste.']],
    ev: { diluente: 'SF 0,9%', volume: '250 mL', tempo: '60 min' },
    obs: ['Prolonga o QT, sobretudo somada a outros fármacos que fazem o mesmo.']
  },
  {
    nome: 'Levofloxacino', classe: 'Antimicrobianos', busca: 'quinolona levaquin pneumonia',
    dose: '750 mg VO/EV 1x/dia (500 mg em infecção leve)',
    renal: [['> 50', '750 mg 24/24 h'], ['20–49', '750 mg 48/48 h'], ['< 20', '750 mg na 1ª dose, depois 500 mg 48/48 h']],
    ev: { diluente: 'pronto para uso (bolsa de 100–150 mL)', volume: '—', tempo: '60–90 min' },
    obs: ['Prolonga o QT; tendinopatia e ruptura de tendão; confusão em idoso.', 'Antiácido, cálcio, ferro e sucralfato reduzem a absorção VO: espaçar 2 h.']
  },
  {
    nome: 'Ciprofloxacino', classe: 'Antimicrobianos', busca: 'quinolona itu pseudomonas',
    dose: '400 mg EV 12/12 h ou 500 mg VO 12/12 h',
    renal: [['> 30', 'Dose plena'], ['< 30', '400 mg EV 24/24 h ou 500 mg VO 24/24 h']],
    ev: { diluente: 'pronto para uso', volume: '200 mL', tempo: '60 min' },
    obs: ['Resistência alta em E. coli no Brasil: cheque o perfil local antes de usar em ITU.']
  },
  {
    nome: 'Metronidazol', classe: 'Antimicrobianos', busca: 'anaerobios flagyl abdome',
    dose: '500 mg EV ou VO 8/8 h',
    renal: [['Qualquer', 'Sem ajuste. Em diálise, considere 500 mg 12/12 h.']],
    ev: { diluente: 'pronto para uso (bolsa de 100 mL)', volume: '—', tempo: '30–60 min' },
    obs: ['Efeito dissulfiram com álcool; neuropatia e gosto metálico no uso prolongado.']
  },
  {
    nome: 'Oxacilina', classe: 'Antimicrobianos', busca: 'estafilococo pele celulite',
    dose: '2 g EV 4/4 h',
    renal: [['Qualquer', 'Sem ajuste.']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '30 min' },
    obs: ['Flebite frequente; hepatite e nefrite intersticial no uso prolongado.']
  },
  {
    nome: 'Clindamicina', classe: 'Antimicrobianos', busca: 'anaerobio mrsa comunitario pele',
    dose: '600 mg EV 8/8 h ou 300–450 mg VO 6/6 h',
    renal: [['Qualquer', 'Sem ajuste.']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '30–60 min (máx. 30 mg/min)' },
    obs: ['Maior risco de colite por C. difficile entre os antibióticos comuns.']
  },
  {
    nome: 'Sulfametoxazol-trimetoprima', classe: 'Antimicrobianos', busca: 'bactrim smz tmp pneumocistose',
    dose: 'ITU 800/160 mg VO 12/12 h; pneumocistose 15–20 mg/kg/dia de trimetoprima, dividido 6/6 h',
    renal: [['> 30', 'Dose plena'], ['15–30', 'Metade da dose'], ['< 15', 'Evite; se indispensável, metade da dose com nível e vigilância']],
    ev: { diluente: 'SG 5%', volume: '125 mL para cada 5 mL da ampola', tempo: '60–90 min' },
    obs: ['Sobe creatinina e K⁺; cheque os dois em 3–5 dias.', 'Interage com varfarina (sangramento), iECA/BRA e espironolactona (hipercalemia).']
  },
  {
    nome: 'Nitrofurantoína', classe: 'Antimicrobianos', busca: 'cistite itu macrodantina',
    dose: '100 mg VO 6/6 h por 5 dias (cistite)',
    renal: [['≥ 45', 'Pode usar'], ['30–44', 'Só curso curto (3–7 dias) em cistite baixa, quando não houver outra opção'], ['< 30', 'Contraindicada: não atinge concentração urinária e acumula']],
    obs: ['Só para cistite: não trata pielonefrite nem infecção sistêmica.',
      'O limite subiu de 30 para <b>45 mL/min</b> (alerta da MHRA, Reino Unido): abaixo disso falha por não concentrar na urina, e acumula.']
  },
  {
    nome: 'Fluconazol', classe: 'Antimicrobianos', busca: 'candida candidiase antifungico',
    dose: 'Candidíase esofágica 200–400 mg 1x/dia; candidemia 800 mg de ataque e 400 mg/dia',
    renal: [['> 50', 'Dose plena'], ['≤ 50', 'Metade da dose']],
    ev: { diluente: 'pronto para uso', volume: '100–200 mL', tempo: '60 min (máx. 200 mg/h)' },
    obs: ['Prolonga o QT; inibe a metabolização da varfarina e de muitos fármacos.']
  },
  {
    nome: 'Aciclovir', classe: 'Antimicrobianos', busca: 'herpes zoster encefalite antiviral',
    dose: 'Zóster 800 mg VO 5x/dia; encefalite 10 mg/kg EV 8/8 h',
    renal: [['> 50', 'Dose plena'], ['25–50', 'Mesma dose a cada 12 h'], ['10–24', 'Mesma dose a cada 24 h'], ['< 10', 'Metade da dose a cada 24 h']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL (máx. 7 mg/mL)', tempo: 'pelo menos 60 min' },
    obs: ['Hidrate bem: cristaliza no túbulo e causa lesão renal se correr rápido ou em desidratado.', 'Neurotoxicidade em DRC sem ajuste.']
  },

  /* ---------------- soros e eletrólitos EV ---------------- */
  {
    nome: 'SF 0,9% e Ringer lactato', classe: 'Soros e eletrólitos EV', busca: 'soro fisiologico cristaloide expansao hidratacao ringer volume',
    dose: 'Expansão: 500 mL rápido, reavaliando. Reposição de perdas: conforme o que se perde. Manutenção: ver Cálculos › Soro e gotejamento',
    renal: [['Qualquer', 'Sem ajuste de dose, mas reavalie o volume todo dia: em DRC e IC, sobrecarga é fácil e difícil de desfazer.']],
    ev: { diluente: '—', volume: '500–1.000 mL', tempo: 'expansão em 15–30 min; manutenção conforme o cálculo' },
    obs: ['SF 0,9% tem 154 mEq/L de sódio e de cloro: em grande volume causa acidose hiperclorêmica. Para ressuscitação, prefira Ringer lactato.', 'Ringer lactato tem cálcio: não corra junto com ceftriaxona nem com hemocomponentes.', 'Quem come e bebe não precisa de soro.']
  },
  {
    nome: 'Glicose 50% e SG 10%', classe: 'Soros e eletrólitos EV', busca: 'glicose hipoglicemia glicosado sg10 sg50 hgt',
    dose: 'Hipoglicemia: 30–50 mL de glicose 50% EV em bolus. Manutenção após: SG 10% 50–100 mL/h',
    renal: [['Qualquer', 'Sem ajuste.']],
    ev: { diluente: 'glicose 50% pode ser dada pura em veia calibrosa', volume: '—', tempo: 'bolus lento; SG 10% em bomba ou gotejamento' },
    obs: ['Tiamina 100 mg EV antes da glicose em etilista ou desnutrido.', 'Hipoglicemia por sulfonilureia ou DRC recorre por horas: mantenha SG 10% e observe por 24 h.', 'Glicose concentrada esclerosa veia periférica fina.']
  },
  {
    nome: 'Cloreto de potássio 19,1%', classe: 'Soros e eletrólitos EV', busca: 'kcl potassio hipocalemia reposicao ampola',
    dose: '2,56 mEq/mL (ampola de 10 mL = 25,6 mEq). Cálculo completo em Reposição › K⁺',
    renal: [['DRC ou oligúria', 'Reponha com cautela, em dose menor, com K⁺ e ECG mais frequentes.']],
    ev: { diluente: 'SF 0,9% (não use soro glicosado: a glicose joga potássio para dentro da célula)', volume: 'periférico até 40–60 mEq/L', tempo: 'periférico até 10 mEq/h; central até 20 mEq/h com monitor' },
    obs: ['Nunca em bolus: parada cardíaca.', 'Corrija o magnésio junto, senão o potássio não sobe.', 'Arde na veia: dilua mais ou reduza a velocidade.']
  },
  {
    nome: 'Sulfato de magnésio 50%', classe: 'Soros e eletrólitos EV', busca: 'magnesio mgso4 hipomagnesemia torsades asma',
    dose: '1–2 g EV em 1–2 h (reposição); 2 g em 15–20 min em torsades, crise asmática ou arritmia',
    renal: [['> 30', 'Dose usual'], ['< 30', 'Metade da dose, com dosagem de magnésio e vigilância de reflexos']],
    ev: { diluente: 'SF 0,9% ou SG 5%', volume: '100 mL', tempo: '1 g por hora na reposição; 20 min na urgência' },
    obs: ['Intoxicação: perda do reflexo patelar, sonolência, bradipneia, bloqueio. Antídoto: gluconato de cálcio.', 'Infusão rápida causa calor, rubor e hipotensão.']
  },
  {
    nome: 'Gluconato de cálcio 10%', classe: 'Soros e eletrólitos EV', busca: 'calcio hipocalcemia hipercalemia estabilizar membrana tetania',
    dose: 'Hipocalcemia sintomática: 1–2 ampolas de 10 mL em 10–20 min. Hipercalemia com alteração no ECG: 10–20 mL em 2–5 min',
    renal: [['Qualquer', 'Sem ajuste; na DRC vigie o produto cálcio-fósforo.']],
    ev: { diluente: 'SG 5% ou SF 0,9%', volume: '50–100 mL (pode ser puro e lento na urgência)', tempo: '10–20 min; 2–5 min na hipercalemia com ECG alterado' },
    obs: ['Não corra junto com bicarbonato nem com ceftriaxona: precipita.', 'Extravasamento causa necrose.', 'Em uso de digoxina, corra mais devagar e diluído.']
  },
  {
    nome: 'Bicarbonato de sódio 8,4%', classe: 'Soros e eletrólitos EV', busca: 'bicarbonato acidose hipercalemia 8,4 ampola',
    dose: '1 mEq/mL. Acidose grave (pH < 7,1): 50–100 mEq diluídos. Hipercalemia com acidose: 50 mEq em 30 min',
    renal: [['Qualquer', 'Na DRC é útil para a acidose crônica (via oral), mas vigie sobrecarga de sódio e volume.']],
    ev: { diluente: 'SG 5% (diluir; a solução pura é hipertônica)', volume: '100–250 mL', tempo: '30–60 min' },
    obs: ['Não corrija a acidose da cetoacidose com bicarbonato, salvo pH < 7,0.', 'Causa hipocalemia, hipocalcemia e sobrecarga de sódio.', 'Não corra na mesma via que cálcio.']
  },
  {
    nome: 'NaCl 20% e salina 3%', classe: 'Soros e eletrólitos EV', busca: 'sodio hiponatremia salina hipertonica nacl 3 correcao',
    dose: 'Hiponatremia sintomática: 100–150 mL de salina 3% em 10–20 min, até 3 vezes. Preparo e cálculo em Reposição › Na⁺',
    renal: [['Qualquer', 'Sem ajuste; o limite é a velocidade de correção, não a função renal.']],
    ev: { diluente: 'salina 3% = SF 0,9% 890 mL + NaCl 20% 110 mL', volume: '100–150 mL por bolus', tempo: '10–20 min por bolus' },
    obs: ['Não ultrapasse 8–10 mEq/L de correção em 24 h: risco de desmielinização osmótica.', 'Dose o sódio a cada 4–6 h durante a correção.']
  },
  {
    nome: 'Albumina humana 20%', classe: 'Soros e eletrólitos EV', busca: 'albumina paracentese pbe hepatorrenal cirrose',
    dose: 'Paracentese > 5 L: 6–8 g por litro retirado. PBE: 1,5 g/kg no 1º dia e 1 g/kg no 3º. Frasco de 50 mL = 10 g',
    renal: [['Qualquer', 'Sem ajuste; cuidado com sobrecarga em IC e anúria.']],
    ev: { diluente: 'não diluir', volume: 'frasco de 50 mL (10 g)', tempo: '1–2 mL/min; mais devagar em cardiopata' },
    obs: ['Use equipo com filtro, conforme o serviço.', 'Fora de cirrose e de plasmaférese, quase nunca é superior ao cristaloide.']
  },
  {
    nome: 'Ferro sacarato EV', classe: 'Soros e eletrólitos EV', busca: 'ferro endovenoso noripurum anemia ferropriva sacarato',
    dose: '100–200 mg por aplicação, 1–3 vezes por semana, até a dose total calculada',
    renal: [['Qualquer', 'Sem ajuste; é a via preferida na DRC.']],
    ev: { diluente: 'SF 0,9% (nunca glicosado)', volume: '100–250 mL', tempo: '100 mg em 15 min; 200 mg em 30 min' },
    obs: ['Reação de hipersensibilidade: observe os primeiros 30 min.', 'Não use em infecção ativa, quando possível adiar.']
  },
  /* ---------------- anticoagulação ---------------- */
  {
    nome: 'Enoxaparina', classe: 'Anticoagulação', busca: 'clexane heparina baixo peso profilaxia tev',
    dose: 'Profilaxia 40 mg SC 1x/dia; plena 1 mg/kg SC 12/12 h',
    renal: [['≥ 30', 'Dose usual'], ['< 30', 'Profilaxia 20 mg 1x/dia; plena 1 mg/kg 1x/dia']],
    obs: ['IMC ≥ 40 ou peso > 120 kg: profilaxia de 40 mg 12/12 h; considere anti-Xa.',
      'Profilaxia com ClCr < 30: a bula brasileira e a europeia trazem 20 mg/dia; a americana, 30 mg/dia. Um estudo pequeno em idosos mostrou anti-Xa abaixo do alvo com 20 mg. Siga o protocolo do serviço, ou prefira heparina não fracionada.', 'Última dose plena ao menos 24 h antes de punção neuroaxial (12 h se profilática).']
  },
  {
    nome: 'Heparina não fracionada', classe: 'Anticoagulação', busca: 'hnf heparina sodica ttpa bomba',
    dose: 'Profilaxia 5.000 UI SC 8/8 ou 12/12 h; plena bolus 80 UI/kg + 18 UI/kg/h',
    renal: [['Qualquer', 'Sem ajuste: é a escolha na DRC avançada.']],
    ev: { diluente: 'SF 0,9% ou SG 5%', volume: '25.000 UI em 250 mL (100 UI/mL)', tempo: 'bomba contínua; ver Cálculos › Drogas em bomba' },
    obs: ['TTPa 6 h após o início e 6 h após cada ajuste.', 'Plaquetas a cada 2–3 dias (HIT).', 'Reversão: protamina.']
  },
  {
    nome: 'Varfarina', classe: 'Anticoagulação', busca: 'marevan cumarinico inr vitamina k',
    dose: 'Início 5 mg/dia (2,5 mg em idoso, desnutrido ou hepatopata); ajuste pelo INR',
    renal: [['Qualquer', 'Sem ajuste pela função renal; monitore o INR mais de perto na DRC.']],
    obs: ['Interage com quase tudo: antibióticos, amiodarona, fluconazol, AINE.', 'INR 4,5–10 sem sangramento: suspenda 1–2 doses. > 10: vitamina K 2,5–5 mg VO.', 'Reversão no sangramento grave: vitamina K EV + complexo protrombínico.']
  },
  {
    nome: 'Rivaroxabana', classe: 'Anticoagulação', busca: 'xarelto doac anticoagulante oral',
    dose: 'FA 20 mg 1x/dia com refeição; TEV 15 mg 12/12 h por 21 dias, depois 20 mg/dia',
    renal: [['> 50', 'Dose plena'], ['15–49', 'FA 15 mg 1x/dia'], ['< 15', 'Contraindicada']],
    obs: ['Tomar junto da maior refeição (a absorção depende disso).', 'Reversão: andexanet alfa; na falta, complexo protrombínico.']
  },
  {
    nome: 'Apixabana', classe: 'Anticoagulação', busca: 'eliquis doac anticoagulante oral',
    dose: 'FA 5 mg 12/12 h; TEV 10 mg 12/12 h por 7 dias, depois 5 mg 12/12 h',
    renal: [['> 25', 'Dose plena'], ['Critérios', '2,5 mg 12/12 h se dois de: idade ≥ 80, peso ≤ 60 kg, creatinina ≥ 1,5 mg/dL'], ['< 15', 'Evite']],
    obs: ['É o DOAC com mais dados em DRC avançada, ainda assim com cautela.']
  },

  /* ---------------- analgesia e sintomáticos ---------------- */
  {
    nome: 'Dipirona', classe: 'Analgesia e sintomáticos', busca: 'novalgina metamizol dor febre',
    dose: '1 g VO ou EV 6/6 h (máx. 4 g/dia)',
    renal: [['Qualquer', 'Sem ajuste formal; evite uso prolongado em DRC avançada.']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL (ou lenta, sem diluir, em 5 min)', tempo: '15–30 min' },
    obs: ['Hipotensão se correr rápido.', 'Agranulocitose é rara: suspeite se febre com dor de garganta durante o uso.']
  },
  {
    nome: 'Paracetamol', classe: 'Analgesia e sintomáticos', busca: 'acetaminofeno tylenol dor febre',
    dose: '500–1.000 mg VO 6/6 h; máx. 4 g/dia (2–3 g em hepatopata, etilista ou desnutrido)',
    renal: [['> 30', 'Sem ajuste'], ['< 30', 'Intervalo mínimo de 8 h']],
    obs: ['Some a dose de todas as apresentações combinadas (com codeína, por exemplo).']
  },
  {
    nome: 'Tramadol', classe: 'Analgesia e sintomáticos', busca: 'opioide fraco dor moderada',
    dose: '50–100 mg VO/EV 6/6–8/8 h; máx. 400 mg/dia (300 mg se > 75 anos)',
    renal: [['> 30', 'Dose usual'], ['< 30', '50–100 mg a cada 12 h, máx. 200 mg/dia']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '15–30 min (rápido causa náusea)' },
    obs: ['Náusea e tontura frequentes; baixa o limiar convulsivo.', 'Síndrome serotoninérgica com ISRS, IRSN e linezolida.']
  },
  {
    nome: 'Morfina', classe: 'Analgesia e sintomáticos', busca: 'opioide forte dor dispneia dimorf',
    dose: 'EV 1–4 mg a cada 4 h (titulada); VO 5–10 mg 4/4 h em quem nunca usou opioide',
    renal: [['> 50', 'Dose usual com cautela'], ['30–50', 'Reduza 25% e espace'], ['< 30', 'Evite: metabólito ativo acumula. Prefira oxicodona, hidromorfona ou fentanil']],
    ev: { diluente: 'SF 0,9% (1 mg/mL)', volume: '10 mL para 10 mg', tempo: 'bolus lento em 4–5 min' },
    obs: ['Sempre com laxativo; antiemético se necessário; naloxona disponível.', 'Idoso: metade da dose.']
  },
  {
    nome: 'Cetoprofeno', classe: 'Analgesia e sintomáticos', busca: 'aine profenid anti-inflamatorio',
    dose: '100 mg EV 12/12 h, por no máximo 3 dias',
    renal: [['> 60', 'Use pelo menor tempo possível'], ['< 60', 'Evite'], ['DRC, IC, cirrose', 'Contraindicado']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '20–30 min' },
    obs: ['Lesão renal, sangramento digestivo e descompensação de IC: pense duas vezes antes de prescrever no internado.']
  },
  {
    nome: 'Ondansetrona', classe: 'Analgesia e sintomáticos', busca: 'vonau antiemetico nausea vomito',
    dose: '4–8 mg EV ou VO 8/8 h',
    renal: [['Qualquer', 'Sem ajuste. Hepatopatia grave: máx. 8 mg/dia.']],
    ev: { diluente: 'SF 0,9%', volume: '50–100 mL', tempo: '15 min' },
    obs: ['Prolonga o QT: cheque o ECG se usar com outros fármacos que prolongam.', 'Constipa.']
  },
  {
    nome: 'Metoclopramida', classe: 'Analgesia e sintomáticos', busca: 'plasil procinetico nausea gastroparesia',
    dose: '10 mg EV ou VO 8/8 h, por no máximo 5 dias',
    renal: [['> 60', 'Dose usual'], ['< 60', 'Metade da dose']],
    ev: { diluente: 'SF 0,9%', volume: '50–100 mL', tempo: '15 min (bolus rápido causa acatisia)' },
    obs: ['Sintomas extrapiramidais e acatisia, sobretudo em jovens e idosos.', 'Não use em obstrução intestinal nem em Parkinson.']
  },
  {
    nome: 'Omeprazol / Pantoprazol', classe: 'Analgesia e sintomáticos', busca: 'ibp protetor gastrico hda bomba de protons',
    dose: 'VO 20–40 mg 1x/dia; HDA 80 mg EV em bolus e 40 mg EV 12/12 h (ou 8 mg/h contínuo)',
    renal: [['Qualquer', 'Sem ajuste.']],
    ev: { diluente: 'SF 0,9%', volume: '100 mL', tempo: '15–30 min' },
    obs: ['Revise a indicação todo dia: IBP sem motivo aumenta pneumonia, C. difficile e hipomagnesemia.']
  },

  /* ---------------- cardiovasculares ---------------- */
  {
    nome: 'Furosemida', classe: 'Cardiovasculares', busca: 'lasix diuretico de alca congestao',
    dose: 'EV 20–40 mg (ou 1–2,5 × a dose oral diária); VO 20–80 mg/dia',
    renal: [['Qualquer', 'Sem ajuste de segurança, mas a DRC exige doses maiores para o mesmo efeito.']],
    ev: { diluente: 'puro ou em SF 0,9%', volume: '—', tempo: 'bolus lento (máx. 4 mg/min); doses altas sempre em infusão' },
    obs: ['Vigie K⁺, Mg, Na⁺ e função renal.', 'Ototoxicidade com bolus rápido de dose alta.']
  },
  {
    nome: 'Espironolactona', classe: 'Cardiovasculares', busca: 'aldactone antagonista mineralocorticoide ic ascite',
    dose: 'IC 25 mg/dia; ascite 100 mg/dia (até 400 mg)',
    renal: [['> 50', 'Pode usar'], ['30–50', 'Comece com 12,5 mg e monitore K⁺'], ['< 30 ou K⁺ > 5,0', 'Evite']],
    obs: ['K⁺ e creatinina em 3–7 dias após iniciar ou aumentar.', 'Risco alto de hipercalemia com iECA/BRA, sulfametoxazol-trimetoprima ou DRC.']
  },
  {
    nome: 'Metoprolol', classe: 'Cardiovasculares', busca: 'betabloqueador seloken succinato tartarato fa',
    dose: 'EV 5 mg em 5 min, até 3 doses; VO tartarato 25–100 mg 12/12 h; succinato 25–200 mg/dia',
    renal: [['Qualquer', 'Sem ajuste.']],
    ev: { diluente: 'puro, EV lento', volume: '—', tempo: '5 mg em 2–5 min, com monitor' },
    obs: ['Não use em choque, BAV avançado ou broncoespasmo agudo.', 'Em IC descompensada, mantenha a dose domiciliar mas não aumente antes de descongestionar.']
  },
  {
    nome: 'Digoxina', classe: 'Cardiovasculares', busca: 'digital digitalico fa ic intoxicacao',
    dose: '0,125–0,25 mg VO 1x/dia',
    renal: [['> 50', '0,125–0,25 mg/dia'], ['10–50', '0,125 mg/dia ou em dias alternados'], ['< 10', '0,0625 mg/dia, com nível sérico']],
    obs: ['Faixa terapêutica estreita: náusea, visão amarelada, arritmia e confusão indicam intoxicação.', 'Hipocalemia e hipomagnesemia aumentam a toxicidade.', 'Amiodarona, verapamil e claritromicina elevam o nível.']
  },
  {
    nome: 'Enalapril / Losartana', classe: 'Cardiovasculares', busca: 'ieca bra anti-hipertensivo iecas losartan',
    dose: 'Enalapril 5–20 mg 12/12 h; losartana 50–100 mg/dia',
    renal: [['> 30', 'Pode usar; cheque creatinina e K⁺ em 1–2 semanas'], ['< 30', 'Use com cautela e doses menores'], ['IRA ou hipotensão', 'Suspenda temporariamente']],
    obs: ['Aumento de até 30% da creatinina após o início é esperado e não exige suspensão.', 'Nunca combine iECA com BRA.']
  },
  {
    nome: 'Hidralazina', classe: 'Cardiovasculares', busca: 'vasodilatador crise hipertensiva nepresol',
    dose: '10–20 mg EV a cada 20–30 min, conforme a resposta',
    renal: [['Qualquer', 'Sem ajuste; efeito pode durar mais na DRC.']],
    ev: { diluente: 'SF 0,9%', volume: '10–20 mL', tempo: 'bolus lento' },
    obs: ['Taquicardia reflexa; efeito imprevisível e prolongado. Não é boa escolha fora da gestação e de situações específicas.']
  },

  /* ---------------- endócrino e metabólico ---------------- */
  {
    nome: 'Metformina', classe: 'Endócrino e metabólico', busca: 'glifage diabetes oral acidose lactica',
    dose: '500–850 mg 2–3x/dia com as refeições',
    renal: [['> 45', 'Dose usual'], ['30–45', 'Máx. 1.000 mg/dia; não inicie'], ['< 30', 'Contraindicada']],
    obs: ['Suspenda na internação por doença aguda, hipoxemia, choque e IRA.',
      'Contraste iodado: suspenda no dia do exame e por 48 h se TFG 30–60, se o contraste for intra-arterial, ou se houver hepatopatia, etilismo ou IC. Retome com a creatinina conferida.']
  },
  {
    nome: 'Corticoides', classe: 'Endócrino e metabólico', busca: 'prednisona dexametasona hidrocortisona metilprednisolona equivalencia',
    dose: 'Equivalência anti-inflamatória: hidrocortisona 20 mg = prednisona 5 mg = metilprednisolona 4 mg = dexametasona 0,75 mg',
    renal: [['Qualquer', 'Sem ajuste.']],
    obs: ['Hiperglicemia, insônia, delirium, hipocalemia e imunossupressão.', 'Uso > 3 semanas exige retirada gradual.', 'Conversão em Cálculos › Corticoides.']
  },
  {
    nome: 'Levotiroxina', classe: 'Endócrino e metabólico', busca: 'puran synthroid hipotireoidismo t4',
    dose: '1,6 µg/kg/dia; idoso ou coronariopata: comece com 25–50 µg/dia',
    renal: [['Qualquer', 'Sem ajuste.']],
    obs: ['Em jejum, 30–60 min antes do café, longe de ferro, cálcio, IBP e dieta enteral.', 'Reavalie o TSH só depois de 6 semanas.']
  },
  {
    nome: 'Alopurinol', classe: 'Endócrino e metabólico', busca: 'gota hiperuricemia acido urico',
    dose: 'Início 100 mg/dia, subindo até a meta de ácido úrico',
    renal: [['> 60', 'Início 100 mg/dia'], ['30–60', 'Início 50 mg/dia'], ['< 30', 'Início 50 mg em dias alternados, subindo devagar']],
    obs: ['Não inicie durante a crise aguda sem cobertura anti-inflamatória, mas não suspenda quem já usa.', 'Reação de hipersensibilidade grave: suspenda ao primeiro rash.']
  },

  /* ---------------- neuro e psiquiatria ---------------- */
  {
    nome: 'Haloperidol', classe: 'Neurologia e psiquiatria', busca: 'haldol antipsicotico delirium agitacao nausea',
    dose: 'Delirium 0,5–1 mg VO/IM/EV (idoso 0,25–0,5 mg), repetindo a cada 30–60 min',
    renal: [['Qualquer', 'Sem ajuste; comece mais baixo na DRC avançada.']],
    ev: { diluente: 'SF 0,9%', volume: '50 mL', tempo: '15–30 min, com monitor' },
    obs: ['Prolonga o QT: ECG antes, se possível.', 'Evite em Parkinson e demência com corpos de Lewy (use quetiapina).', 'Máximo em torno de 5 mg/dia no idoso.']
  },
  {
    nome: 'Quetiapina', classe: 'Neurologia e psiquiatria', busca: 'seroquel antipsicotico delirium parkinson sono',
    dose: '12,5–25 mg VO à noite, podendo repetir; subir devagar',
    renal: [['Qualquer', 'Sem ajuste.']],
    obs: ['Sedação e hipotensão postural; risco de queda no idoso.', 'Antipsicóticos aumentam mortalidade na demência: use pelo menor tempo possível.']
  },
  {
    nome: 'Diazepam', classe: 'Neurologia e psiquiatria', busca: 'benzodiazepinico convulsao abstinencia valium',
    dose: 'Crise convulsiva 10 mg EV em 2 min, repetindo 1x; abstinência 10–20 mg VO a cada 1–2 h conforme escala',
    renal: [['Qualquer', 'Sem ajuste; acumula em idoso e hepatopata.']],
    ev: { diluente: 'puro, EV lento', volume: '—', tempo: 'máx. 5 mg/min' },
    obs: ['Depressão respiratória, sobretudo com opioide.', 'Hepatopata ou idoso: prefira lorazepam.']
  },
  {
    nome: 'Fenitoína', classe: 'Neurologia e psiquiatria', busca: 'hidantal anticonvulsivante convulsao estado de mal',
    dose: 'Ataque 20 mg/kg EV; manutenção 5 mg/kg/dia, dividida',
    renal: [['Qualquer', 'Sem ajuste da dose; na hipoalbuminemia a fração livre sobe, então interprete o nível com cuidado.']],
    ev: { diluente: 'SOMENTE SF 0,9% (precipita em soro glicosado)', volume: '250 mL', tempo: 'máx. 50 mg/min, com monitor' },
    obs: ['Hipotensão e bradiarritmia na infusão rápida.', 'Extravasamento causa necrose.', 'Muitas interações: indutor enzimático potente.']
  },
  {
    nome: 'Levetiracetam', classe: 'Neurologia e psiquiatria', busca: 'keppra anticonvulsivante convulsao crise',
    dose: 'Ataque 60 mg/kg EV (máx. 4.500 mg); manutenção 500–1.500 mg 12/12 h',
    renal: [['> 80', '500–1.500 mg 12/12 h'], ['50–80', '500–1.000 mg 12/12 h'], ['30–50', '250–750 mg 12/12 h'], ['< 30', '250–500 mg 12/12 h']],
    ev: { diluente: 'SF 0,9% ou SG 5%', volume: '100 mL', tempo: '15 min' },
    obs: ['Poucas interações: boa escolha em quem usa muitos fármacos.', 'Irritabilidade e alteração de humor.']
  },
  {
    nome: 'Gabapentina', classe: 'Neurologia e psiquiatria', busca: 'neurontin dor neuropatica pregabalina',
    dose: '300 mg à noite, subindo até 300–600 mg 8/8 h',
    renal: [['> 60', 'Até 1.200 mg 8/8 h'], ['30–59', '200–700 mg 12/12 h'], ['15–29', '200–700 mg 1x/dia'], ['< 15', '100–300 mg 1x/dia']],
    obs: ['Sedação, tontura e confusão em idoso; some ao efeito do opioide.', 'Sem ajuste renal, é causa comum de rebaixamento na enfermaria.']
  }
  ];

  const api = { MEDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Doses = api;
})(typeof self !== 'undefined' ? self : this);
