# TAXBORDER — Inteligência Tributária Internacional

Observatório acadêmico de comércio exterior e tributação aduaneira para o M3 de Direito Tributário II, curso de Direito da UNIVALI. Corte jurídico em **1º de dezembro de 2026**. Comércio de janeiro de 2016 a outubro de 2026. Ranking de janeiro a dezembro de 2025.

## Publicar no GitHub Pages

1. Extraia o ZIP e crie um repositório público chamado `taxborder` no GitHub. Se quiser usar o botão **Add file** num repositório novo, inicialize-o com um README.
2. Na aba **Code**, abra **Add file → Upload files** e arraste os arquivos e pastas extraídos. Confira se o GitHub mostra `docs/index.html` e `docs/data/` na raiz do repositório. Confirme em **Commit changes**.
3. Abra **Settings → Pages**. Em **Build and deployment**, selecione **Deploy from a branch**, escolha a branch **main** e a pasta **/docs**, e clique em **Save**. Se a sua branch principal tiver outro nome, selecione-a.
4. Quando a publicação terminar, abra o link exibido em **Settings → Pages**. Para um repositório chamado `taxborder`, o endereço padrão é `https://seu-usuario.github.io/taxborder/`.

O site já vem com as bases, fontes e bandeiras em `docs/data/`. A publicação usa os arquivos prontos, sem instalação nem compilação. O arquivo `docs/.nojekyll` faz o GitHub Pages servir o conteúdo estático diretamente. Se a interface de upload omitir arquivos ocultos, crie `docs/.nojekyll` no GitHub com **Add file → Create new file**, a partir da raiz do repositório.

Para abrir direto na demonstração do café, acrescente `#simulador?code=09011110&to=249&date=2025-09-15` ao endereço publicado. Os links internos usam `#`, então você pode compartilhar e recarregar o endereço de cada seção.

[Documentação oficial do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Enviar arquivos pelo navegador](https://docs.github.com/pt/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

## Abrir na universidade

1. Extraia toda a pasta do ZIP.
2. Com **Python 3** instalado, abra `ABRIR-NO-WINDOWS.cmd` no Windows. No macOS ou Linux, abra um terminal nessa pasta e rode `python3 iniciar.py`. Também é possível rodar `python iniciar.py` quando esse comando aponta para o Python 3.
3. O painel abre no navegador. Se necessário, copie o endereço impresso no terminal. Mantenha o terminal aberto durante a apresentação e use **Ctrl+C** para encerrar.

A distribuição funciona sem instalar dependências ou conectar-se à internet. Use um servidor HTTP local para carregar os módulos JavaScript e os JSONs. Para uma porta fixa, execute `python3 iniciar.py --port 8080` e abra [127.0.0.1:8080](http://127.0.0.1:8080/). Os links para as fontes oficiais ficam disponíveis para verificação quando houver conexão.

## Roteiro de demonstração

1. No **Painel geral**, mantenha 2025 e compare a corrente de comércio da China, dos EUA e da Argentina. O seletor de ano distingue 2026 parcial. O mapa abre as fichas dos parceiros de 2025.
2. Em **Consulta de produtos**, digite `0901.11.10` ou `café`. O catálogo apresenta 10.516 códigos NCM de oito dígitos e seu contexto no SH. Consulte o sentido Brasil–EUA e compare com China e Alemanha.
3. Em **Tarifaços e conflitos**, abra a cronologia. O gráfico compara o mesmo mês em anos diferentes. O painel diferencia variação observada, estimativa de cobertura e propostas de mudança.
4. Em **Simulador tributário**, use Brasil → EUA, NCM 0901.11.10, 15/09/2025 e mercadoria de US$ 10.000. Com as hipóteses exibidas, o direito ordinário é zero e os adicionais são US$ 1.000 e US$ 4.000. Frete e seguro internacionais destacados ficam fora dessa base.
5. Para mostrar outra base, use Brasil → Alemanha, NCM 0901.21.00, 15/06/2026, EUR, mercadoria de € 10.000, frete de € 800, seguro de € 100, peso líquido de 100 kg e marque a preferência. O direito aduaneiro estimado é € 654,00 (6%), o imposto sobre café torrado é € 219,00 (€ 2,19/kg) e o IVA é € 824,11 (7% sobre € 11.773,00), sob as condições apresentadas.

## Estrutura e verificações

| Caminho | Conteúdo |
|---|---|
| `docs/` | Pasta publicada pelo GitHub Pages. HTML, CSS e módulos JavaScript |
| `docs/data/` | Bases estruturadas, fontes tipográficas e bandeiras locais |
| `scripts/` | Coleta do Comex Stat, conversão das fontes e testes |
| `iniciar.py` | Servidor offline com a biblioteca padrão do Python |
| `FONTES.md` | Endereços oficiais, modelo de dados, cobertura e limitações |
| `data-sha256.txt` | Hashes dos conjuntos de dados distribuídos e demais ativos locais |

Valide a aplicação com Node.js 20 ou posterior, executando `npm test` na raiz. O teste usa a biblioteca padrão e dispensa `npm install`. A compilação dos JSONs é opcional porque os arquivos já acompanham a distribuição. Para reproduzir a coleta, veja [FONTES.md](FONTES.md).
