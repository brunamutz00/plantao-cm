/* Plantão CM — rotinas da enfermaria: admissão, visita, retirada diária, evolução,
   conciliação e deprescrição, e alta.
   Checklists para marcar durante o atendimento, com modelo de prescrição e de resumo para copiar.
   Conteúdo próprio; adapte ao protocolo da instituição. */
(function (root) {
  'use strict';

  const ROTINAS = [
  {
    id: 'sequencia', titulo: 'Rotina da visita', resumo: 'O que conferir em todo paciente, todo dia.',
    grupos: [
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
        'Profilaxia de úlcera de estresse só com indicação; IBP sem indicação sai.',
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
    ],
    nota: 'Marque enquanto passa visita e zere no próximo leito. As marcações ficam só nesta sessão.'
  },
  {
    id: 'retirar', titulo: 'Retirar hoje', resumo: 'O que já pode sair da prescrição e do paciente, leito a leito.',
    grupos: [
      ['Dispositivos', [
        '<b>Acesso venoso periférico</b>: tudo já é VO? Então tire. Se ainda usa, veja a data da punção e se há dor, calor ou endurecimento.',
        '<b>Cateter central ou PICC</b>: ainda é necessário? É a principal porta para infecção de corrente sanguínea; cada dia a mais conta.',
        '<b>Sonda vesical</b>: só por retenção urinária, controle rigoroso de diurese no instável, ou lesão por pressão sacral contaminada. <b>Incontinência não é indicação.</b>',
        '<b>Sonda nasoenteral</b>: já come por boca? A avaliação da deglutição foi feita?',
        '<b>Dreno</b>: qual o débito dos últimos dias e quem definiu o critério de retirada?',
        '<b>Oxigênio</b>: teste em ar ambiente antes de sair do quarto. Muita gente sai de alta com O₂ que já não precisava há dias.',
        '<b>Monitor cardíaco</b>: ainda muda alguma conduta? Atrapalha o sono e impede sentar e andar.',
        '<b>Contenção</b>: reavalie todo dia, sempre, e registre o motivo de manter.'
      ]],
      ['Medicações que costumam sobrar', [
        '<b>Soro de manutenção</b> em quem está comendo e bebendo: é o item que mais sobra na enfermaria.',
        '<b>Protetor gástrico</b> iniciado "de rotina", sem indicação: fora. Se há indicação, anote qual.',
        '<b>Antibiótico</b>: qual o dia de tratamento? Dá para descalonar pela cultura, passar para VO, ou já parar? Deixe o dia de parar escrito na prescrição.',
        '<b>Corticoide</b>: tem data para terminar? Precisa de desmame pelo tempo de uso?',
        '<b>Benzodiazepínico ou indutor do sono</b> começado no hospital: tire antes que vire medicação de casa.',
        '<b>Antipsicótico</b> começado para delirium: reavalie todo dia; não deve ir junto na receita de alta.',
        '<b>Opioide</b>: dá para reduzir ou passar para VO? Se fica, laxativo junto.',
        '<b>Antiemético de horário</b> que virou rotina sem ninguém reavaliar.',
        '<b>AINE</b> em idoso, DRC, IC, cirrose ou em uso de anticoagulante.',
        '<b>"Se necessário" que ninguém usa</b> há dias: limpe a prescrição, ela fica mais segura e mais legível.',
        '<b>Duplicidade</b>: dois da mesma classe, dois laxativos, dois sintomáticos com o mesmo fim.'
      ]],
      ['Restrições e controles', [
        '<b>Dieta zero ou restrição</b> que não faz mais sentido. Jejum para exame remarcado é desnutrição de graça.',
        '<b>Restrição hídrica</b>: ainda indicada pelo sódio ou pela congestão de hoje?',
        '<b>Repouso no leito</b>: sentar, ficar em pé, andar. Prescreva mobilização, não repouso.',
        '<b>Isolamento</b>: ainda indicado? Isolamento desnecessário reduz as visitas da equipe.',
        '<b>Controles</b>: glicemia capilar de 6/6 h em quem não é diabético, balanço hídrico que ninguém anota, peso diário em quem já estabilizou.',
        '<b>Exames diários</b> por hábito: hemograma e eletrólitos todo dia em paciente estável não mudam conduta.'
      ]],
      ['Antes de sair do quarto', [
        'Profilaxia de TEV: ainda indicada? Apareceu contraindicação (sangramento, plaquetopenia, procedimento)?',
        'Doses conferidas com a função renal <b>de hoje</b> (Cálculos › Revisão pela função renal).',
        'Escreva na evolução o que foi retirado e por quê: protege você e evita que voltem no plantão seguinte.'
      ]]
    ],
    nota: 'Marque enquanto revisa e zere no próximo leito. As marcações ficam só nesta sessão.'
  },
  {
    id: 'evolucao', titulo: 'Evolução', resumo: 'Modelo para copiar e preencher, com o que não pode faltar.',
    grupos: [
      ['O que não pode faltar', [
        '<b>O problema do dia</b>, em uma frase — não a lista de diagnósticos repetida de ontem.',
        'O que <b>mudou</b> nas últimas 24 h: sinais vitais, exames, episódios do plantão.',
        'A <b>conduta por problema</b>, com o motivo. "Mantenho ceftriaxona, D4 de 7" vale mais que "mantenho conduta".',
        'O que foi <b>retirado</b> hoje e por quê.',
        'As <b>pendências</b> e o que esperar delas.',
        'Com quem da família você falou, o que foi dito, e o <b>código de reanimação</b> se mudou.'
      ]]
    ],
    rx: 'EVOLUÇÃO — D__ de internação\nProblema do dia: ____\n\nS: ____ (dor, sono, náusea, evacuação, apetite, conseguiu levantar)\n\nO: PA ___ FC ___ FR ___ T ___ SpO₂ ___ em ____\nDiurese ___ mL; balanço ___ mL; peso ___ kg\nExame: ____\nDispositivos: ____\n\nExames de hoje: ____\n\nAVALIAÇÃO E CONDUTA POR PROBLEMA\n1. ____ : ____\n2. ____ : ____\n3. ____ : ____\n\nRetirado hoje: ____\nPendências: ____\nFamília: falei com ____ sobre ____\nCódigo de reanimação: ____\nPrevisão de alta: ____',
    nota: 'Preencha no leito e cole no prontuário. Nada de nome ou prontuário dentro do app.'
  },
  {
    id: 'deprescrever', titulo: 'Conciliação e deprescrição', resumo: 'O que entra, o que sai e o que não pode voltar junto na alta.',
    grupos: [
      ['Conciliação na entrada', [
        'Levante a lista real: receita, caixas trazidas de casa, farmácia da unidade básica, familiar que organiza os remédios. Uma fonte só quase sempre erra.',
        'Pergunte dose, horário e <b>se está mesmo tomando</b>: "quantos comprimidos o senhor toma de manhã?" revela mais que "o senhor toma losartana?".',
        'Procure o que não é lembrado como remédio: colírio, inalador, insulina, injeção mensal, fitoterápico, chá, anti-inflamatório comprado na farmácia.',
        'Anote, para cada item suspenso na admissão, <b>por que</b> foi suspenso e quando reavaliar. Sem isso ninguém religa depois — nem você.',
        'Armadilhas frequentes: levotiroxina, anticonvulsivante, antiparkinsoniano, corticoide de uso crônico, imunossupressor e colírio de glaucoma esquecidos na internação.'
      ]],
      ['O que costuma sobrar no idoso', [
        '<b>Benzodiazepínico e "Z-drug"</b>: queda, fratura e confusão. O que começou no hospital sai no hospital.',
        '<b>Anticolinérgico</b>: prometazina, hioscina, amitriptilina, oxibutinina, difenidramina. Somam-se e dão delirium e retenção urinária.',
        '<b>Inibidor de bomba de prótons</b> sem indicação atual, muitas vezes iniciado numa internação antiga.',
        '<b>AINE</b> de uso contínuo: sangramento digestivo, lesão renal, descompensação de IC.',
        '<b>Antipsicótico</b> iniciado para agitação e nunca retirado: aumenta mortalidade em demência.',
        '<b>Sulfonilureia</b> (glibenclamida) em idoso ou DRC: hipoglicemia grave e prolongada.',
        '<b>Anti-hipertensivo em excesso</b> em quem emagreceu, caiu ou tem hipotensão postural — meça deitado e em pé.',
        '<b>Estatina, bisfosfonato e rastreios</b> em quem tem expectativa de vida curta: o benefício leva anos para aparecer.',
        'Dois do mesmo grupo, ou um remédio tratando o efeito colateral de outro (a cascata): procure ativamente.'
      ]],
      ['Como retirar', [
        'Um de cada vez, com um motivo escrito e uma data para reavaliar.',
        'Desmame quando a retirada brusca causa rebote: benzodiazepínico, opioide, corticoide, betabloqueador, clonidina, antidepressivo.',
        'Combine com o paciente e com a família antes: medicação de muitos anos tem significado, e a retirada sem conversa volta na primeira consulta.',
        'Avise por escrito quem acompanha na unidade básica: o que saiu, por quê, e o que vigiar.'
      ]],
      ['Na alta', [
        'Compare a receita final com a lista de casa, item por item. Esta é a hora em que mais se erra.',
        'Escreva em três colunas: <b>continua</b>, <b>mudou</b> (com a dose nova) e <b>saiu</b> (com o motivo).',
        'Garanta que o que foi suspenso na admissão por um motivo que já passou voltou — ou está explicado por que não voltou.',
        'Antibiótico com data de término na receita, não "uso contínuo".',
        'Quem vai conferir os remédios em casa? Se não há ninguém, simplifique o esquema.'
      ]]
    ],
    nota: 'Escrito a partir dos critérios de Beers (AGS 2023) e STOPP/START v3 (2023), em texto próprio; não reproduz as tabelas.'
  },
  ];

  const api = { ROTINAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Rotinas = api;
})(typeof self !== 'undefined' ? self : this);
