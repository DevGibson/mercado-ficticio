# Mercado Fictício

Projeto demonstrativo de um site institucional, catálogo digital e sistema de gestão para um supermercado fictício.

Desenvolvido por **DevGibson (Gibson)** como projeto de estudo e portfólio de desenvolvimento web.

## Objetivo

Demonstrar como um mercado pode apresentar seus produtos, ofertas e informações institucionais em um site responsivo, associado a um painel administrativo para gerenciar os dados exibidos ao público.

O sistema foi projetado para um único estabelecimento. Não é uma loja virtual: não possui carrinho de compras, pedidos, pagamentos on-line ou processamento de vendas.

## Funcionalidades

### Site público

- Apresentação institucional, carrossel de imagens e departamentos.
- Ofertas e promoções.
- Galeria, área ilustrativa de vídeo, horários, contato e mapa de localização.
- Catálogo digital com pesquisa, filtro por categoria, preços e disponibilidade de estoque.
- Encarte digital com período de validade, produtos promocionais e opção de impressão.
- Layout responsivo, navegação por teclado e controles de acessibilidade básica.

Os elementos visuais foram desenvolvidos em silhuetas, respeitando a identidade fictícia do mercado.

### Painel administrativo

| Módulo | Funcionalidade |
| --- | --- |
| Dashboard | Indicadores, atalhos e histórico de atividades. |
| Produtos | Cadastro, edição, exclusão condicionada ao estoque e consulta de produtos. |
| Categorias | Organização dos produtos e departamentos. |
| Promoções | Criação, edição e encerramento de ofertas; administração do encarte digital. |
| Estoque | Entradas, saídas, saldo, estoque mínimo e histórico de movimentações. |
| Funcionários | Cadastro, níveis de acesso, ativação, desativação, credenciais e exclusão de contas. |
| Relatórios | Indicadores, gráficos, filtros, impressão e exportação CSV. |
| Configurações | Identidade, contato, horários, preferências, conta, backup e informações do sistema. |

## Tecnologias

- HTML5: estrutura semântica das páginas.
- CSS3: identidade visual, layouts Flexbox e Grid, responsividade e impressão.
- JavaScript: regras de negócio, filtros, interfaces, sincronização e armazenamento.
- Web Storage: `localStorage` para dados demonstrativos e `sessionStorage` para identificar a sessão.
- Font Awesome: ícones provenientes de CDN.
- Google Maps: mapa ilustrativo incorporado ao site.

Não há dependência de frameworks, pacote npm, servidor de aplicação ou banco de dados.

## Estrutura do projeto

```text
mercado-ficticio/
├── index.html
├── catalogo.html
├── encarte.html
├── style.css
├── script.js
├── dados.js
├── assets/
│   ├── hero/
│   ├── departamentos/
│   ├── produtos/
│   ├── sobre/
│   └── galeria/
├── admin/
│   ├── index.html
│   ├── dashboard.html
│   ├── produtos.html
│   ├── categorias.html
│   ├── promocoes.html
│   ├── estoque.html
│   ├── funcionarios.html
│   ├── relatorios.html
│   ├── configuracoes.html
│   ├── admin.css
│   └── admin.js
├── README.md
└── MANUAL-DE-UTILIZACAO.md
```

A árvore apresenta os principais arquivos e diretórios utilizados no código. Preserve os nomes, as extensões e os caminhos relativos dos recursos originais.

## Executar localmente

1. Abra a pasta raiz do projeto no VS Code.
2. Utilize uma extensão de servidor HTTP local, como Live Server.
3. Inicie o servidor a partir do arquivo `index.html` da raiz.
4. Abra o endereço exibido pelo servidor no navegador.
5. Para acessar o painel, acrescente `/admin/index.html` ao endereço da raiz.

Exemplo, caso o servidor use a porta 5500:

- Site: `http://127.0.0.1:5500/index.html`
- Catálogo: `http://127.0.0.1:5500/catalogo.html`
- Encarte: `http://127.0.0.1:5500/encarte.html`
- Administração: `http://127.0.0.1:5500/admin/index.html`

Use o endereço e a porta reais exibidos no computador. Mantenha o mesmo endereço, porta e perfil do navegador para que o site e o painel compartilhem os dados. A primeira execução inicializa os registros demonstrativos quando necessário.

### Primeiro acesso demonstrativo

Em um perfil do navegador sem dados anteriores:

- Usuário: `admin`
- Senha inicial demonstrativa: `123456`

Essa senha não é uma credencial de produção. Se a senha tiver sido modificada nesse perfil, será necessário usar a senha cadastrada localmente.

## Níveis de acesso

| Perfil | Módulos |
| --- | --- |
| Administrador | Dashboard, produtos, categorias, promoções, estoque, funcionários, relatórios e configurações. |
| Gerente | Dashboard, produtos, categorias, promoções, estoque e relatórios operacionais. |
| Estoquista | Dashboard e estoque. |
| Operador | Dashboard. |

Os relatórios sobre funcionários e atividades administrativas são restritos a quem possui permissão para o módulo Funcionários.

## Armazenamento e integração

O arquivo `dados.js` reúne as bases demonstrativas e funções compartilhadas entre o site e o painel. O navegador inicializa e mantém os dados no armazenamento local.

Alterações são refletidas nas páginas públicas e administrativas do mesmo navegador e origem, incluindo sincronização entre abas compatíveis. Não há sincronização automática entre dispositivos, perfis de navegador ou endereços diferentes.

O saldo do estoque determina a disponibilidade apresentada no catálogo. Os produtos com preço anterior superior ao atual são tratados como ofertas. O encarte exige produtos promocionais elegíveis e disponíveis em estoque, além de uma campanha publicada dentro da validade.

A exportação de backup operacional gera um arquivo JSON com produtos, categorias, movimentações, atividades, configurações e encarte. As contas dos funcionários e suas credenciais não fazem parte desse backup. As imagens são referenciadas pelos caminhos dos arquivos, não incorporadas ao JSON.

## Identidade visual

- Azul-marinho: `#142c4b`
- Azul complementar: `#203e60`
- Amarelo-alaranjado: `#f59e0b`
- Branco: `#ffffff`

As tonalidades auxiliares, incluindo textos de destaque com maior contraste, complementam a identidade. O projeto utiliza ilustrações minimalistas em silhueta.

## Estado do projeto

**Concluído como projeto demonstrativo de portfólio.**

O desenvolvimento foi realizado em etapas, incluindo testes manuais de cadastros, permissões, estoque, ofertas, encarte, relatórios, backup, integração, navegação e responsividade, conforme a validação local do desenvolvedor.

## Limitações e contexto de uso

- A autenticação e as permissões são demonstrativas e executadas no navegador. Não oferecem proteção de servidor.
- As senhas demonstrativas são armazenadas localmente de forma acessível ao código cliente. Nunca utilize senhas reais ou reutilizadas, nem dados pessoais ou comerciais reais.
- O código e os dados locais não substituem uma infraestrutura comercial com servidor, banco de dados, autenticação segura, autorização no backend e cópias de segurança confiáveis.
- Limpar o armazenamento do navegador pode apagar os registros locais; exporte backups e preserve os arquivos de imagem.
- Ícones externos e mapa precisam de acesso à internet para carregar.
- Informações institucionais, produtos, dados e endereços são fictícios ou ilustrativos.
- A publicação estática, por exemplo em GitHub Pages, serve apenas à demonstração. Não torna o painel um sistema de gestão real compartilhado.

## Documentação

Consulte o [MANUAL-DE-UTILIZACAO.md](MANUAL-DE-UTILIZACAO.md) para instruções detalhadas de acesso, operação e manutenção.

---

DevGibson — Transformando ideias em soluções digitais.
