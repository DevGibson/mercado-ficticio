# Manual de utilização — Mercado Fictício

Este manual descreve a utilização do site público e do painel administrativo do Mercado Fictício, projeto demonstrativo desenvolvido por DevGibson.

> **Atenção:** este sistema é um protótipo educacional. Não utilize dados comerciais reais, informações pessoais de funcionários, senhas reais ou reutilizadas. O controle de acesso existe apenas para demonstrar as funcionalidades de um painel de gestão no navegador.

## 1. Iniciar o sistema

1. Abra a pasta raiz do projeto no Visual Studio Code.
2. Inicie o servidor local com Live Server ou outro servidor HTTP estático.
3. Acesse o arquivo `index.html` da raiz.
4. Para abrir o painel administrativo, acesse `admin/index.html` na mesma origem.

Exemplo: se o servidor abriu em `http://127.0.0.1:5500/`, o painel estará em `http://127.0.0.1:5500/admin/index.html`.

Não alterne entre `localhost` e `127.0.0.1`, portas diferentes ou perfis do navegador esperando encontrar os mesmos dados. Cada origem e perfil possui armazenamento próprio.

### Primeiro acesso

Em um navegador sem dados anteriores do projeto, use:

| Campo | Valor demonstrativo |
| --- | --- |
| Usuário | admin |
| Senha inicial | 123456 |

Se a senha tiver sido alterada anteriormente nesse perfil, utilize a senha demonstrativa cadastrada. A conta administrativa principal é protegida contra desativação, exclusão e revogação de credenciais pela interface.

## 2. Painel e navegação

Após efetuar o login, o sistema abre o Dashboard.

O menu lateral indica os módulos permitidos ao funcionário conectado. Se estiver utilizando um celular, acione o botão de menu no cabeçalho. O menu pode ser fechado pela área externa ou pela tecla Escape.

Utilize **Visualizar site** para abrir a página pública e **Sair do sistema** para encerrar a sessão administrativa da aba.

### Perfis de acesso

| Perfil | Módulos permitidos |
| --- | --- |
| Administrador | Todos os módulos. |
| Gerente | Dashboard, produtos, categorias, promoções, estoque e relatórios operacionais. |
| Estoquista | Dashboard e estoque. |
| Operador | Dashboard. |

A opção de relatórios de funcionários e atividades é reservada ao perfil com acesso ao módulo Funcionários. A interface revalida a sessão ao retornar à página ou quando os dados dos funcionários mudam. O controle não equivale à segurança de um sistema real.

## 3. Site público

O site institucional apresenta informações demonstrativas do mercado, departamentos, ofertas, galeria, área de vídeo, horários, canais de contato e localização ilustrativa.

- Use a navegação superior para consultar as seções.
- No carrossel, utilize o botão de pausa e retomada quando necessário.
- Acesse **Catálogo** para consultar produtos, preços, categorias e disponibilidade.
- Acesse **Encarte** para consultar a campanha promocional publicada e vigente.

### Pesquisar no catálogo

1. Digite parte do nome de um produto no campo de busca.
2. Se desejar, selecione uma categoria no filtro ou escolha um card de categoria.
3. Utilize **Limpar filtros** para retornar à listagem geral.

O catálogo é informativo e não vende produtos on-line. As compras não são realizadas pelo sistema.

## 4. Categorias

Acesse **Categorias** no menu administrativo.

### Cadastrar

1. Clique no botão de nova categoria.
2. Informe o nome e a descrição.
3. Informe, se desejar, o caminho de uma imagem existente em `assets/departamentos/`.
4. Salve o cadastro.

Exemplo: `assets/departamentos/hortifruti.png`.

### Editar ou excluir

Use os botões de edição ou exclusão da linha correspondente. Não é permitido criar duas categorias de mesmo nome nem usar o nome reservado "todos".

A alteração do nome de uma categoria atualiza o vínculo dos produtos pertencentes a ela. Uma categoria vinculada a produtos não pode ser excluída enquanto esses vínculos existirem.

## 5. Produtos

Acesse **Produtos**.

### Cadastrar

1. Clique em **Novo produto**.
2. Preencha nome, categoria, descrição e preço atual.
3. Informe o preço anterior, apenas se houver um preço maior válido para representar uma promoção.
4. Informe opcionalmente o caminho da imagem.
5. Salve.

Exemplo de imagem: `assets/produtos/arroz.png`.

A imagem deve estar fisicamente dentro da pasta do projeto. A interface recebe o caminho da imagem; não realiza upload do arquivo. São aceitos caminhos locais de arquivos PNG, JPG, JPEG ou WebP, conforme a validação do campo. Utilize o nome exato do arquivo.

### Editar ou excluir

Utilize as ações da tabela. Ao editar, preserve os dados que não deseja mudar.

A exclusão de um produto com saldo de estoque positivo é bloqueada. Se o cadastro demonstrativo precisar ser removido, regularize seu estoque antes.

Após o salvamento, consulte o catálogo e, quando aplicável, as ofertas públicas.

## 6. Estoque

O módulo **Estoque** permite consultar o saldo de cada produto, sua situação, o limite mínimo e o histórico de movimentações.

### Registrar uma entrada

1. Localize o produto.
2. Acione a opção de entrada.
3. Informe uma quantidade inteira positiva.
4. Descreva o motivo da movimentação.
5. Confirme.

### Registrar uma saída

1. Localize o produto.
2. Acione a opção de saída.
3. Informe uma quantidade inteira positiva que não ultrapasse o saldo disponível.
4. Descreva o motivo.
5. Confirme.

O sistema não permite saldo negativo. Entradas e saídas são registros administrativos demonstrativos, não transações de venda.

### Configurar o estoque mínimo

Utilize a ação de configuração do estoque mínimo de um produto para definir seu limite individual. Em **Configurações → Preferências**, o administrador pode alterar o estoque mínimo padrão utilizado pelos produtos sem limite individual.

| Situação | Exibição pública |
| --- | --- |
| Saldo zero | Indisponível. |
| Saldo positivo até o estoque mínimo | Últimas unidades. |
| Saldo acima do estoque mínimo | Disponível. |

Produtos recém-cadastrados sem movimentação começam com saldo zero. Registre uma entrada para disponibilizá-los.

O histórico apresenta as quantidades, tipos de movimentação, saldo anterior e posterior, motivos, datas e responsáveis.

## 7. Promoções

Acesse **Promoções**.

### Criar uma promoção

1. Clique em **Nova promoção**.
2. Selecione um produto sem promoção ativa.
3. Informe o preço promocional menor que o preço original.
4. Confira o resumo do desconto.
5. Salve.

A oferta será reconhecida pelo site quando o preço anterior for superior ao preço atual. Confira o preço no catálogo e na seção de ofertas.

### Editar ou encerrar

Utilize as ações na listagem de promoções. Ao encerrar uma promoção, o preço original é restabelecido e a indicação de oferta é retirada.

Um produto promocional esgotado pode continuar aparecendo nas ofertas com sua disponibilidade informada, mas deixa de ser elegível ao encarte.

## 8. Encarte digital

A administração do encarte está dentro do módulo **Promoções**.

### Preparar e publicar uma campanha

1. Localize a seção **Encarte digital**.
2. Informe título, subtítulo e datas de início e fim.
3. Selecione os produtos promocionais elegíveis com estoque disponível.
4. Utilize **Salvar rascunho** para guardar o conteúdo sem publicar.
5. Quando estiver pronto, clique em **Publicar encarte**.
6. Acesse a página pública `encarte.html` para conferir o resultado.

Para publicação, o período deve estar preenchido, a data final não pode anteceder a inicial nem estar vencida, e ao menos um produto elegível deve estar selecionado.

### Estados do encarte

- **Rascunho:** ainda não publicado.
- **Agendado:** publicação configurada, mas período ainda não iniciado.
- **Vigente:** dentro da validade e com produtos elegíveis.
- **Encerrado:** período concluído.
- **Sem produtos:** campanha sem produtos promocionais disponíveis.
- **Incompleto:** dados essenciais do período ausentes.

O encarte público é atualizado de acordo com o período e os produtos elegíveis. Se não estiver vigente, apresenta uma mensagem de indisponibilidade.

### Retirar e imprimir

- Utilize **Retirar publicação** para remover a campanha da circulação pública.
- Na página pública, utilize **Imprimir encarte** e selecione a impressora ou a opção de salvar como PDF disponível no navegador.

Quando a campanha for alterada em outra aba enquanto um formulário estiver sendo editado, recarregue os dados antes de salvar, respeitando os avisos do sistema.

## 9. Funcionários

Este módulo é reservado ao administrador.

### Cadastrar funcionário

1. Clique no botão de novo funcionário.
2. Informe os dados demonstrativos solicitados: nome, usuário, cargo e demais campos.
3. Selecione o nível de acesso e o status.
4. Defina uma senha demonstrativa de 6 a 64 caracteres.
5. Salve e teste o acesso.

Use um nome de usuário único, de 3 a 30 caracteres, com letras, números, pontos, hífens ou sublinhados.

### Gerenciar a conta

Na tabela, utilize as ações disponíveis para:

- Editar o cadastro.
- Ativar ou desativar a conta.
- Gerenciar o usuário e redefinir a senha demonstrativa.
- Excluir credenciais, removendo o acesso sem apagar o cadastro.
- Excluir o funcionário quando a conta não estiver protegida.

A senha cadastrada não é exibida pela interface. O sistema demonstrativo, contudo, guarda as credenciais no navegador sem a segurança de um backend. Não compartilhe o perfil de navegador utilizado para os testes.

A exclusão de um funcionário preserva seu histórico de atividades. A conta principal e a própria conta conectada possuem restrições de proteção contra exclusão, desativação ou revogação de credenciais.

## 10. Histórico de atividades

O Dashboard apresenta os registros recentes disponíveis de operações administrativas, como cadastros, alterações, exclusões, movimentações, alterações de credenciais, login, logout e mudanças nas configurações.

O histórico indica os responsáveis, as ações realizadas e as datas. A consulta detalhada também está disponível no módulo **Relatórios**, para quem possui a permissão correspondente.

Os registros são demonstrativos e armazenados no navegador. Não representam uma trilha de auditoria inviolável.

## 11. Relatórios

Acesse **Relatórios**.

O módulo apresenta indicadores, gráficos e listagens de:

- Produtos.
- Categorias.
- Promoções.
- Estoque.
- Movimentações de estoque.
- Funcionários (acesso restrito).
- Atividades administrativas (acesso restrito).

1. Selecione o tipo de relatório.
2. Utilize os filtros e, onde disponível, o período.
3. Aplique os filtros e confira os resultados.
4. Utilize **Exportar CSV** para salvar os registros.
5. Utilize **Imprimir** para imprimir ou salvar como PDF pelo navegador.

A exportação CSV é um relatório para consulta externa. Não deve ser confundida com o backup operacional JSON utilizado para restauração.

## 12. Configurações

O módulo **Configurações** é reservado ao administrador.

| Área | Utilização |
| --- | --- |
| Identidade do mercado | Nome, slogan e textos institucionais. |
| Contato e localização | Endereço ilustrativo, telefone, redes sociais, WhatsApp e e-mail. |
| Horários | Horário de atendimento em dias de semana, sábados e domingos. |
| Preferências | Estoque mínimo padrão. |
| Minha conta | Dados da própria conta administrativa e alteração de senha. |
| Backup e restauração | Exportar e importar dados operacionais em JSON. |
| Informações do sistema | Consultar informações do mercado, registros e estimativa de armazenamento. |

Salve cada alteração e confira o site público em outra aba do mesmo navegador e origem. Os contatos e destinos dos links são ilustrativos.

## 13. Backup e restauração

### Exportar backup operacional

1. Acesse **Configurações → Backup e restauração**.
2. Utilize **Exportar backup**.
3. Guarde o arquivo JSON em uma pasta privada e organizada.

O backup inclui produtos, categorias, movimentos de estoque, atividades, configurações e encarte.

**Não inclui contas de funcionários, credenciais nem os arquivos binários de imagem.** Os caminhos de imagem são preservados nos registros, portanto mantenha uma cópia da pasta de recursos do projeto. O histórico pode conter nomes dos responsáveis pelas operações; use apenas informações demonstrativas.

### Restaurar

1. Exporte o estado atual antes de restaurar outro backup.
2. Acesse a área de backup.
3. Clique em **Restaurar backup** e selecione o arquivo JSON anteriormente exportado.
4. Leia o aviso e confirme somente se desejar substituir os dados operacionais atuais.
5. Confira os módulos e o site público após a restauração.

A importação valida o formato e possui limite de 5 MB por arquivo. As contas e credenciais existentes são preservadas. A restauração não recupera contas perdidas ao limpar o navegador, e o mecanismo de recuperação em caso de falha é apenas demonstrativo.

## 14. Exercício de validação integrada

Para testar sem interferir nos dados principais, abra uma janela anônima usando o mesmo servidor local. Os dados dessa janela podem ser descartados quando ela for fechada.

1. Cadastre uma categoria e um produto fictícios com preço de R$ 10,00.
2. Registre uma entrada de 20 unidades e configure o estoque mínimo como 5.
3. Crie uma oferta por R$ 8,00.
4. Publique um encarte selecionando esse produto em um período vigente.
5. Consulte o catálogo, as ofertas e o encarte.
6. Registre uma saída e confira o estoque e o histórico.
7. Exporte um relatório CSV e um backup JSON.
8. Realize uma alteração de teste e restaure o backup para verificar a recuperação.
9. Cadastre contas demonstrativas com diferentes níveis, teste as permissões e faça logout.

Não use o perfil principal para testar exclusões ou restaurações que possam substituir registros que deseja manter.

## 15. Solução de problemas

| Sintoma | O que verificar |
| --- | --- |
| Registros não aparecem | Confirme o perfil do navegador, o endereço e a porta do servidor local. |
| Imagem indisponível | Confira se o arquivo existe na pasta correta, com nome e extensão exatos. |
| Produto indisponível | Confira o saldo e o estoque mínimo. |
| Oferta não aparece no encarte | Confira se há promoção, estoque disponível, seleção do produto, publicação e validade. |
| Módulo não aparece | Confirme o nível de acesso do funcionário. |
| Login inválido | Verifique o usuário, a senha, o status e se as credenciais estão cadastradas. |
| Ícones ou mapa não carregam | Verifique a conexão com a internet e o acesso aos serviços externos. |
| Erro de armazenamento | Não apague os dados automaticamente. Preserve os registros e confira o erro no console; use um backup válido quando apropriado. |

## 16. Cuidados de manutenção

- Preserve a estrutura da pasta e os caminhos relativos.
- Faça cópias do código, das imagens e do backup operacional.
- Teste mudanças com dados demonstrativos e em um perfil separado.
- Utilize o console do navegador para verificar erros de JavaScript.
- Não limpe o armazenamento do navegador antes de preservar os dados que deseja manter.
- Não utilize este protótipo para armazenar informações reais nem como sistema de gestão comercial compartilhado.

---

**Mercado Fictício | Projeto demonstrativo de DevGibson**
