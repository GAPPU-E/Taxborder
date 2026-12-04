# Fontes, metodologia e cobertura

A plataforma usa instantâneos locais. As datas indicam o corte do projeto ou o recorte de cada publicação. Valores monetários e pesos vêm das fontes indicadas. Exemplos acadêmicos usam entradas hipotéticas identificadas no simulador.

## Comércio de bens

- **Comex Stat / SECEX / MDIC**. API `POST https://api-comexstat.mdic.gov.br/general?language=pt`. Os indicadores usam `metricFOB` (US$ FOB) e `metricKG` (kg líquidos). Exportação tem o país de destino como parceiro, importação tem o país de origem. [Consulta oficial](https://comexstat.mdic.gov.br/pt/geral) · [Dados e metadados do MDIC](https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas/base-de-dados-bruta)
- Ranking computado sobre **todos os países e territórios informados** em janeiro–dezembro de 2025. Totais consolidados pela API por mês somam o mesmo valor e peso das tabelas por país. Ranking por `exportações + importações`, e saldo por `exportações − importações`. As unidades e o período acompanham o gráfico. O CSV conserva os valores exatos.
- As séries guardam o total brasileiro e 15 parceiros. Há composição por NCM em 2025 e por posição SH4, ano a ano, entre 2016 e outubro de 2026 para todos estes recortes. Os códigos refletem o que foi declarado em cada ano. O SH4 de 2025 é calculado a partir do prefixo dos NCMs da mesma extração usada no catálogo comercial. Isso preserva a consistência com os totais daquele ano. A consulta separada à dimensão SH4 da API retornou diferenças de US$ 6.155 e 5.189 kg nas exportações mundiais e US$ 150 nas importações mundiais em comparação com a extração NCM. Nos demais anos, o site usa a agregação SH4 da API. Uma posição pode mudar de cobertura entre revisões do SH. Em séries agregadas, um zero indica ausência de registro no recorte local.
- A amostra mensal de café Brasil–EUA cobre seis NCMs de 0901 entre 2024 e outubro de 2026. O gráfico de conflitos destaca 0901.11.10 e permite selecionar o conjunto de exportações aos EUA. Variações calculadas são descritivas e podem refletir outros fatores além da política comercial. A proporção de produtos alcançados pelas medidas da Seção 301 é estimativa oficial sobre o comércio de 2024, conforme o MDIC. Dados FOB e kg não medem arrecadação. [Nota técnica do MDIC](https://www.gov.br/mdic/pt-br/assuntos/noticias/2026/julho/alcance-das-medidas-tarifarias-dos-estados-unidos-sobre-exportacoes-brasileiras/)

## Pautas, tributos e medidas comerciais

| Base | Referência | Tratamento no site |
|---|---|---|
| [Classif / Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/classificacao-fiscal-de-mercadorias/download-ncm-nomenclatura-comum-do-mercosul) | NCM vigente em 01/12/2026 | Catálogo completo do instantâneo, incluindo níveis SH e vigência observada. Uma busca por NCM não equivale a uma decisão de classificação. |
| [Gecex / MDIC](https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/tarifas/vigentes/tarifas-vigentes) | Planilha publicada em 25/11/2026 | Anexos I e II, referências especiais dos demais anexos da planilha. O simulador admite II ad valorem na janela 25/11/2026–01/12/2026 quando há linha adequada. Ex, cotas, regimes especiais, antidumping e o histórico do II exigem consulta. |
| [TIPI / Receita Federal](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/tipi-tabela-de-incidencia-do-imposto-sobre-produtos-industrializados) | Consolidação até novembro de 2026 | Exibe linhas de referência do IPI, inclusive Ex e NT quando presentes. O resultado do simulador brasileiro é parcial e a apuração de IPI, contribuições, ICMS e IBS/CBS depende dos demais dados e do regime. |
| [HTSUS / USITC](https://hts.usitc.gov/) | Coleta em 01/12/2026 | Coluna General por linha nacional candidata a partir do SH6. O simulador cobre recortes documentados das medidas sobre café brasileiro. A base não é uma matriz histórica do capítulo 99, da Seção 232, de antidumping ou de contingentes. A confirmação de uma operação específica pode exigir código de dez dígitos, regime, data e revisão do HTS. |
| [Siscomex / Tarifa UE](https://www.gov.br/siscomex/pt-br/acordos-comerciais/acordo-mercosul-ue/preferencias-tarifarias-na-exportacao-nc) | Tabela NC 2026 e preferência de junho de 2026 | Tarifa ordinária, preferência, cronograma e notas por linha europeia. Estimativa ad valorem para linhas simples no recorte validado. O ITA aplica-se provisoriamente desde 01/05/2026. A preferência exige prova de origem e atendimento das condições pertinentes. |
| [Siscomex / Oferta Brasil](https://www.gov.br/siscomex/pt-br/acordos-comerciais/acordo-mercosul-ue/preferencias-tarifarias-na-importacao-ncm) | Oferta Mercosul–UE publicada em maio de 2026 | Cronograma referenciado pelo NCM. O aplicativo computa preferência imediata apenas nas linhas unívocas com cronograma 0 e sem Ex. |
| [UStG, §§ 11–12](https://www.gesetze-im-internet.de/ustg_1980/__11.html), [Anexo 2](https://www.gesetze-im-internet.de/ustg_1980/anlage_2.html) e [KaffeeStG, § 2](https://www.gesetze-im-internet.de/kaffeestg_2009/__2.html) | Alemanha | IVA de 7% para as linhas de café do capítulo 9 incluídas na simulação. Para café torrado, o imposto de € 2,19/kg integra a base do IVA. Simulação do imposto específico condicionada ao peso e à moeda EUR. Custos ao primeiro destino pressupostos nos valores informados. |
| [MAPA / AgroInsight, p. 51](https://www.gov.br/agricultura/pt-br/assuntos/relacoes-internacionais/adidos-agricolas/seja-um-exportador/agroinsight/AGROINSIGHTS03VEGETAL20251.pdf#page=51) | Tarifas de café na China, 2025 | Recorte documentado por SH6 para café brasileiro, com referência temporal própria. Para 2026, consulte a pauta chinesa. |
| [World Tariff Profiles 2026](https://www.wto.org/english/res_e/booksp_e/tariffprofiles2026.pdf) | Tabela All products, coluna 5, referência 2025 | Média simples da tarifa NMF aplicada. É uma média de pauta, não uma alíquota por mercadoria ou medida de arrecadação. A UE figura como união aduaneira. |

As fichas nacionais incluem os principais produtos, séries e fontes para acordos, encargo interno e barreiras. Argentina, Índia, México e Chile contam com referências aos acordos pertinentes e encaminhamento para as pautas nacionais. O café Brasil–Argentina tem preferência de 0% no cenário intrazona elegível coberto pelo [ACE 18](https://www.gov.br/siscomex/pt-br/acordos-comerciais/mercosul-ace-18). O comparador exibe ausência de dados numéricos quando não há pauta local ou alíquota confirmada. Para revisar medidas especiais consulte a [base de defesa comercial brasileira](https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/defesa-comercial-e-interesse-publico/medidas-em-vigor/medidas-em-vigor), o [TARIC](https://ec.europa.eu/taxation_customs/dds2/taric/taric_consultation.jsp?Lang=pt), as [revisões HTS](https://hts.usitc.gov/archives) e a [base tarifária da OMC](https://ttd.wto.org/).

## Fundamentos e acervo editorial

A página **Fundamentação jurídica** apresenta links para Constituição (arts. 150 e 153), CTN (arts. 19–28, 98 e 102), Decreto-Lei 37/1966, Decreto-Lei 1.578/1977, Decreto 6.759/2009, Decreto 1.355/1994, Decreto 8.058/2013, LC 87/1996, Lei 10.865/2004 e LC 214/2025. Os atos e os anexos tarifários aparecem associados a cada ocorrência na linha do tempo. O caso [DS640](https://www.wto.org/english/tratop_e/dispu_e/cases_e/ds640_e.htm) documenta a consulta brasileira na OMC. A proposta americana de 25/11/2026 tem tratamento próprio, conforme o [USTR](https://ustr.gov/about/policy-offices/press-office/press-releases/2026/november/ustr-invites-public-comment-proposed-modifications-section-301-action-regarding-brazils-unreasonable) e a [nota oficial brasileira](https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/11/nota-a-imprensa-sobre-as-tarifas-dos-estados-unidos-para-aeronaves-e-acucar-brasileiro/).

Os textos educacionais, endereços oficiais e eventos estão em `docs/content.js`. As regras do simulador estão em `docs/tariffs.js`. No cenário EUA, o frete e o seguro internacionais destacados são excluídos do valor de transação simplificado. Os cenários Brasil/UE/China partem do valor da mercadoria com os custos presumidos até a fronteira, sujeitos às regras locais. O simulador conserva a moeda de entrada. A data determina a cobertura automática. Para períodos sem registros suficientes, o resultado informa a limitação.

## Formato e reprodução da base

| Arquivo | Estrutura |
|---|---|
| `meta.json` | Período, mercados, ISO-2, classificação e ordem de 2025 |
| `trade.json` | Mercado → mês → `[expFOB, impFOB, expKG, impKG]` |
| `products-*.json` | NCM → `[expFOB, impFOB, expKG, impKG]` em 2025 |
| `history-*.json` | SH4 → ano → `[expFOB, impFOB, expKG, impKG]` |
| `coffee.json` | NCM → mês → mesmo vetor para Brasil–EUA |
| `catalog.json` | `[código, descrição, início, término, ato]` |
| `tariff-br.json` | NCM → par Anexo I e Anexo II, seguido dos anexos especiais |
| `tariff-eu.json`, `tariff-us.json` | SH6 → candidatas de oito ou mais dígitos |
| `tariff-eubr.json` | NCM → condições da oferta brasileira no ITA |
| `tipi.json` | NCM → linhas de referência com código ou Ex, alíquota e descrição |
| `map.json` | ISO-2 e geometrias projetadas de Natural Earth |

Para repor os insumos, rode `python3 scripts/fetch_comex.py papel-de-trabalho/comex`. O script exige `curl`. Para converter os insumos para a distribuição, instale `openpyxl` no ambiente de atualização e rode `python3 scripts/build_data.py papel-de-trabalho`. Para a TIPI, rode `python3 scripts/build_tipi.py papel-de-trabalho/tipi.docx docs/data/tipi.json`. As consultas usam as seguintes URLs para os insumos auxiliares.

| Nome local | Origem |
|---|---|
| `countries.json` | [Filtro de países Comex Stat](https://api-comexstat.mdic.gov.br/general/filters/country?language=pt) |
| `ncm.json` | [Classif, arquivo vigente](https://portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json) |
| `tec.xlsx` | [Planilha Gecex de 25/11/2026](https://www.gov.br/mdic/pt-br/assuntos/camex/estrategia-comercial/arquivos-listas/25-11-2026-anexos-i-a-x-resolucao-gecex-272-21.xlsx) |
| `eu.xlsx` | [Preferência na exportação para a UE](https://www.gov.br/siscomex/pt-br/acordos-comerciais/arquivos/2026/acordo-mercosul-uniao-europeia/preferencias-tarifarias/12-06-26-tarifa-ue.xlsx/@@download/file) |
| `eubr.xlsx` | [Oferta brasileira no ITA](https://www.gov.br/siscomex/pt-br/acordos-comerciais/arquivos/2026/acordo-mercosul-uniao-europeia/preferencias-tarifarias/2025-05-19-ms-ue-lista-brasil-corrigido.xlsx/@@download/file) |
| `tipi.docx` | [TIPI consolidada](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/documentos-e-arquivos/tipi.docx) |
| `us-full.json` | [Exportação HTS em JSON, capítulos 01–99](https://hts.usitc.gov/reststop/exportList?format=JSON&from=01&to=99&styles=false) |
| `world.json` | [Natural Earth, Admin 0 · 1:110m](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson) |

Endereços de instantâneos vigentes podem entregar uma edição mais recente com o passar do tempo. Os JSONs e hashes do pacote preservam a edição apresentada. As fontes tipográficas IBM Plex Mono e VT323 usam SIL Open Font License, incluída na distribuição. As bandeiras foram obtidas via [FlagCDN](https://flagcdn.com/). As geometrias de [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) são de domínio público.
