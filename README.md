# Plantão CM

Ferramenta de bolso para plantão de enfermaria de clínica médica, como aplicativo web instalável no celular.

- **Condutas** (conteúdo próprio, com referência): intercorrências graves (dor torácica, dispneia e EAP, choque e sepse, rebaixamento, convulsão, hipo e hiperglicemia, FA com alta resposta, sangramento digestivo), queixas do plantão (febre, dor, náusea, delirium, insônia, constipação, retenção urinária, PA elevada) e prescrição (antibióticos por foco, insulina, anticoagulação e reversão, profilaxia de TEV, transfusão), cada uma com prescrição exemplo para copiar.
- **Enfermaria**: rotinas do dia (admissão, rotina da visita e alta) como checklists, com modelo de prescrição de admissão e de resumo de alta para copiar; e as doenças prevalentes da enfermaria (doença renal crônica, insuficiência cardíaca, DPOC, diabetes, hipertensão, cuidados paliativos, cirrose, AVC, idoso frágil e demência, abstinência alcoólica, anemia, tireoide e HIV), com o que conferir todo dia, ajustes de prescrição, descompensação e alta.
- **Reposição** com prescrição pronta para copiar: K⁺ (VO e EV, com concentração, velocidade e limites por acesso), Mg²⁺, Na⁺ (hipo e hipernatremia por Adrogué-Madias, bolus de NaCl 3% e preparo), Ca²⁺ (hipo e hipercalcemia), fósforo e hipercalemia (passo a passo).
- **Gasometria** passo a passo: distúrbio primário, compensação, ânion gap corrigido, delta-delta, P/F, gradiente A-a, gap osmolar e texto pronto para a evolução.
- **ECG**: frequência, QTc (Bazett, Fridericia, Framingham, Hodges; correção para QRS largo), eixo, roteiro de leitura e achados graves.
- **Raio X de tórax**: roteiro ABCDE, posição de dispositivos, sinal da silhueta e padrões.
- **Soro e protocolos**: manutenção pelo peso (com restrição para IC, DRC e cirrose), eletrólitos por bolsa, mL/h, gotas por minuto e tempo de bolsa; hidratação na hipercalcemia; ferro EV pela fórmula de Ganzoni; antibiótico em infusão estendida; hidratação antes do contraste; preparo de colonoscopia.
- **Doses e diluições**: ajuste renal por faixa de clearance e preparo dos EV mais usados (54 itens, incluindo soros, eletrólitos, albumina e ferro EV), com busca.
- **Cálculos**: drogas em infusão (13 fármacos, diluição editável, dose ↔ mL/h; enfermaria primeiro, vasoativas por último), função renal (CKD-EPI 2021, Cockcroft-Gault), correções, NEWS2, qSOFA, CURB-65, Wells (TEP e TVP), Pádua, CHA₂DS₂-VA, HAS-BLED, Child-Pugh, MELD-Na, Glasgow, corticoides e opioides.
- **Ajustes**: apresentações da farmácia e limites de segurança editáveis.

**IA**: [Plantão CM IA](https://claude.ai/artifact/GKFJgcnFyizWQFzb4UH1jr), página no claude.ai que usa a conta de quem abre (sem chave de API). Conduta em texto, leitura de foto de ECG, raio X e laudos, prescrição para copiar. O código está em `ia/index.html`. Não identifique o paciente.

Funciona sem internet depois da primeira abertura. Os dados do paciente ficam numa tela própria (só peso, idade, sexo, altura e creatinina, sem nome) e entram sozinhos nas calculadoras. Eles, os ajustes e marcações ficam no aparelho (localStorage). Nada é enviado para servidor (exceto o que você mandar, por conta própria, na página de IA).

## Estrutura

- `calc.js`: todas as fórmulas, sem dependência da tela.
- `condutas.js`, `doencas.js`, `rotinas.js`, `infusoes.js`, `doses.js`: conteúdo (um objeto por tema), sem lógica de tela.
- `app.js`: telas.
- `tests/calc.test.js`: casos conhecidos para cada fórmula. Rodar com `node tests/calc.test.js`.
- `tools/build-sw.js`: gera o `sw.js` (cache offline). Rodar antes de publicar uma versão nova.

Publicação automática no GitHub Pages a cada push na `main`.

## Aviso

Apoio à decisão para profissionais de saúde. Não substitui o julgamento clínico nem os protocolos da instituição. Confira doses, apresentações e diluições com a farmácia do serviço. Fontes na tela Ajustes.

Fontes tipográficas sob SIL Open Font License.
