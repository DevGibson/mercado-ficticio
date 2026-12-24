/* =========================================
   MERCADO FICTÍCIO
   SISTEMA ADMINISTRATIVO
========================================= */

(function () {
  console.log("Sistema administrativo iniciado!");

  /* =========================================
   01. LOGIN — ELEMENTOS DA PÁGINA
========================================= */

  const formLogin = document.getElementById("form-login");
  const campoUsuario = document.getElementById("usuario");
  const campoSenha = document.getElementById("senha");
  const mostrarSenha = document.getElementById("mostrar-senha");
  const mensagemLogin = document.getElementById("mensagem-login");

  /* =========================================
   02. LOGIN — VISIBILIDADE DA SENHA
========================================= */

  if (mostrarSenha && campoSenha) {
    mostrarSenha.addEventListener("click", () => {
      const senhaVisivel = campoSenha.type === "text";

      campoSenha.type = senhaVisivel ? "password" : "text";

      const icone = mostrarSenha.querySelector("i");

      icone.classList.toggle("fa-eye", senhaVisivel);
      icone.classList.toggle("fa-eye-slash", !senhaVisivel);

      mostrarSenha.setAttribute(
        "aria-label",
        senhaVisivel ? "Mostrar senha" : "Ocultar senha",
      );

      mostrarSenha.setAttribute("aria-pressed", String(!senhaVisivel));
    });
  }

  /* =========================================
   03. LOGIN — AUTENTICAÇÃO INDIVIDUAL
========================================= */

  if (formLogin) {
    formLogin.addEventListener("submit", (event) => {
      event.preventDefault();

      const usuario = campoUsuario.value.trim();

      const senha = campoSenha.value;

      const funcionario = autenticarFuncionario(usuario, senha);

      if (!funcionario) {
        mensagemLogin.textContent =
          "Usuário ou senha inválidos, ou acesso indisponível.";

        mensagemLogin.hidden = false;

        return;
      }

      mensagemLogin.hidden = true;

      iniciarSessao(funcionario);

      registrarAtividade(
        "Sistema",
        "login",
        `${funcionario.nome} realizou login no sistema.`,
      );

      window.location.href = "dashboard.html";
    });
  }

  /* =========================================
   04. ADMIN — ELEMENTOS DO PAINEL
========================================= */

  const paginaAdmin = document.querySelector(".pagina-admin");

  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebar-overlay");
  const alternarMenu = document.getElementById("alternar-menu");
  const sairSistema = document.getElementById("sair-sistema");

  /* =========================================
   05. ADMIN — VERIFICAÇÃO DE SESSÃO
   E CONTROLE DE PERMISSÕES
========================================= */

  function obterModuloAtual() {
    const arquivo = window.location.pathname.split("/").pop();

    return arquivo.replace(/\.html$/i, "");
  }

  /* CONTROLE DOS LINKS */

  function aplicarPermissoesAdmin(funcionario) {
    const links = document.querySelectorAll(
      ".sidebar-nav a, " + ".atalho-card, " + ".indicador-card > a",
    );

    links.forEach((link) => {
      const arquivo = new URL(link.href).pathname.split("/").pop();

      const modulo = arquivo.replace(/\.html$/i, "");

      const permitido = possuiPermissao(funcionario, modulo);

      link.classList.toggle("acesso-restrito", !permitido);
    });

    /* OCULTAR LEGENDAS SEM LINKS */

    const legendas = document.querySelectorAll(".sidebar-legenda");

    legendas.forEach((legenda) => {
      let elemento = legenda.nextElementSibling;

      let possuiLinks = false;

      while (elemento && !elemento.classList.contains("sidebar-legenda")) {
        if (
          elemento.matches("a") &&
          !elemento.classList.contains("acesso-restrito")
        ) {
          possuiLinks = true;
        }

        elemento = elemento.nextElementSibling;
      }

      legenda.classList.toggle("acesso-restrito", !possuiLinks);
    });
  }

  /* IDENTIDADE DO MERCADO */

  function atualizarIdentidadeAdmin() {
    const configuracoes = obterConfiguracoes();

    document.querySelectorAll(".admin-logo").forEach((logo) => {
      const palavras = configuracoes.nome.trim().split(/\s+/);

      const destaque = palavras.pop();

      const strong = document.createElement("strong");

      strong.textContent = destaque.toUpperCase();

      logo.replaceChildren(palavras.join(" ").toUpperCase() + " ", strong);
    });

    const nomeHeader = document.querySelector(
      ".admin-header-titulo div > span",
    );

    if (nomeHeader) {
      nomeHeader.textContent = configuracoes.nome;
    }

    const rodape = document.querySelector(".admin-rodape p");

    if (rodape) {
      rodape.textContent =
        `© ${new Date().getFullYear()} ` +
        `${configuracoes.nome} — Sistema de gestão`;
    }

    const tituloPagina = document.title.split("|")[0].trim();

    document.title = `${tituloPagina} | ${configuracoes.nome}`;
  }

  atualizarIdentidadeAdmin();

  /* IDENTIFICAÇÃO DO FUNCIONÁRIO */

  function atualizarPerfilAdmin(funcionario) {
    const perfilNome = document.querySelector(".perfil-info strong");

    const perfilNivel = document.querySelector(".perfil-info span");

    const boasVindas = document.querySelector(".dashboard-boas-vindas h1");

    if (perfilNome) {
      perfilNome.textContent = funcionario.nome;
    }

    if (perfilNivel) {
      perfilNivel.textContent = NIVEIS_ACESSO[funcionario.nivel].nome;
    }

    if (boasVindas) {
      boasVindas.textContent = `Bem-vindo(a), ${funcionario.nome}!`;
    }
  }

  /* VALIDAÇÃO DO ACESSO */

  function validarAcessoAdmin() {
    if (!paginaAdmin) return true;

    const funcionario = obterFuncionarioLogado();

    if (!funcionario) {
      document.body.style.visibility = "hidden";

      encerrarSessao();

      window.location.replace("index.html");

      return false;
    }

    const moduloAtual = obterModuloAtual();

    if (!possuiPermissao(funcionario, moduloAtual)) {
      document.body.style.visibility = "hidden";

      window.location.replace("dashboard.html");

      return false;
    }

    atualizarPerfilAdmin(funcionario);

    aplicarPermissoesAdmin(funcionario);

    return true;
  }

  /* VERIFICAÇÃO INICIAL */

  if (paginaAdmin && !validarAcessoAdmin()) {
    return;
  }

  /* =========================================
   06. ADMIN — ENCERRAMENTO DA SESSÃO
========================================= */

  if (sairSistema) {
    sairSistema.addEventListener("click", () => {
      const funcionario = obterFuncionarioLogado();

      if (funcionario) {
        registrarAtividade(
          "Sistema",
          "logout",
          `${funcionario.nome} encerrou a sessão.`,
        );
      }

      encerrarSessao();

      window.location.replace("index.html");
    });
  }

  /* =========================================
   07. ADMIN — MENU RESPONSIVO
========================================= */

  function controlarMenu(aberto) {
    if (!sidebar || !sidebarOverlay || !alternarMenu) return;

    const estavaAberto = sidebar.classList.contains("aberto");

    sidebar.classList.toggle("aberto", aberto);

    sidebarOverlay.hidden = !aberto;

    alternarMenu.setAttribute("aria-expanded", String(aberto));

    alternarMenu.setAttribute(
      "aria-label",
      aberto ? "Fechar menu" : "Abrir menu",
    );

    if (aberto) {
      const primeiroLink = sidebar.querySelector(
        ".sidebar-nav a:not(.acesso-restrito)",
      );

      primeiroLink?.focus();
    } else if (estavaAberto && window.innerWidth <= 900) {
      alternarMenu.focus();
    }
  }

  if (alternarMenu && sidebar) {
    alternarMenu.addEventListener("click", () => {
      const menuAberto = sidebar.classList.contains("aberto");

      controlarMenu(!menuAberto);
    });
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", () => {
      controlarMenu(false);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      controlarMenu(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
      controlarMenu(false);
    }
  });

  /* =========================================
   08. ADMIN — REVALIDAÇÃO DA SESSÃO
========================================= */

  if (paginaAdmin) {
    window.addEventListener("pageshow", () => {
      validarAcessoAdmin();
    });

    window.addEventListener("focus", () => {
      validarAcessoAdmin();
    });

    window.addEventListener("storage", (event) => {
      if (event.key === CHAVE_FUNCIONARIOS || event.key === null) {
        validarAcessoAdmin();
      }
    });
  }

  /* SINCRONIZAÇÃO DAS CONFIGURAÇÕES */

  window.addEventListener("storage", (event) => {
    if (event.key === CHAVE_CONFIGURACOES || event.key === null) {
      if (!validarAcessoAdmin()) return;

      atualizarIdentidadeAdmin();

      /* EVITA PERDER FORMULÁRIOS ABERTOS */

      const modalAberto = document.querySelector("dialog[open]");

      const moduloAtual = obterModuloAtual();

      const modulosComEdicaoDireta = ["configuracoes", "promocoes"];

      if (
        paginaAdmin &&
        !modalAberto &&
        !modulosComEdicaoDireta.includes(moduloAtual)
      ) {
        window.location.reload();
      }
    }
  });

  window.addEventListener("pageshow", atualizarIdentidadeAdmin);

  /* =========================================
   09. PRODUTOS — ELEMENTOS DA PÁGINA
========================================= */

  const tabelaProdutos = document.getElementById("tabela-produtos");

  const adminPesquisaProdutos = document.getElementById(
    "admin-pesquisa-produtos",
  );

  const adminFiltroCategoria = document.getElementById(
    "admin-filtro-categoria",
  );

  const contadorProdutos = document.getElementById("contador-produtos");

  const adminProdutosVazio = document.getElementById("admin-produtos-vazio");

  const modalProduto = document.getElementById("modal-produto");

  const formProduto = document.getElementById("form-produto");

  const novoProduto = document.getElementById("novo-produto");

  const fecharModalProduto = document.getElementById("fechar-modal-produto");

  const cancelarProduto = document.getElementById("cancelar-produto");

  /* =========================================
   10. PRODUTOS — INICIALIZAÇÃO
========================================= */

  if (tabelaProdutos && formProduto && modalProduto) {
    let produtosAdmin = obterProdutos();

    const produtoId = document.getElementById("produto-id");

    const produtoNome = document.getElementById("produto-nome");

    const produtoCategoria = document.getElementById("produto-categoria");
    preencherSeletorCategorias(adminFiltroCategoria, true);
    preencherSeletorCategorias(produtoCategoria);

    const produtoDescricao = document.getElementById("produto-descricao");

    const produtoPreco = document.getElementById("produto-preco");

    const produtoPrecoAnterior = document.getElementById(
      "produto-preco-anterior",
    );

    const produtoImagem = document.getElementById("produto-imagem");

    const modalTitulo = document.getElementById("modal-produto-titulo");

    /* FORMATAÇÃO MONETÁRIA */
    function formatarPrecoAdmin(valor) {
      return formatarMoeda(valor);
    }

    /* EXIBIÇÃO DOS PRODUTOS */
    function exibirProdutosAdmin(produtos) {
      tabelaProdutos.replaceChildren();

      contadorProdutos.textContent = `${produtos.length} produto(s) encontrado(s)`;

      adminProdutosVazio.hidden = produtos.length > 0;

      produtos.forEach((produto) => {
        const linha = document.createElement("tr");

        const colunaId = document.createElement("td");
        colunaId.textContent = produto.id;

        const colunaImagem = document.createElement("td");

        if (produto.imagem) {
          const imagem = document.createElement("img");

          imagem.classList.add("tabela-produto-imagem");
          imagem.loading = "lazy";
          imagem.decoding = "async";
          imagem.src = "../" + produto.imagem;
          imagem.alt = produto.nome;

          colunaImagem.appendChild(imagem);
        } else {
          const semImagem = document.createElement("span");

          semImagem.classList.add("tabela-produto-sem-imagem");

          const icone = document.createElement("i");

          icone.className = "fas fa-image";

          semImagem.appendChild(icone);
          colunaImagem.appendChild(semImagem);
        }

        const colunaNome = document.createElement("td");
        colunaNome.textContent = produto.nome;

        const colunaCategoria = document.createElement("td");
        colunaCategoria.textContent = produto.categoria;

        const colunaPreco = document.createElement("td");
        colunaPreco.textContent = formatarPrecoAdmin(produto.preco);

        const colunaAcoes = document.createElement("td");

        const acoes = document.createElement("div");
        acoes.classList.add("tabela-acoes");

        /* BOTÃO EDITAR */
        const editar = document.createElement("button");

        editar.type = "button";
        editar.className = "acao-editar";
        editar.setAttribute("aria-label", "Editar " + produto.nome);
        editar.innerHTML = '<i class="fas fa-pen"></i>';

        editar.addEventListener("click", () => {
          abrirEdicaoProduto(produto);
        });

        /* BOTÃO EXCLUIR */
        const excluir = document.createElement("button");

        excluir.type = "button";
        excluir.className = "acao-excluir";
        excluir.setAttribute("aria-label", "Excluir " + produto.nome);
        excluir.innerHTML = '<i class="fas fa-trash"></i>';

        excluir.addEventListener("click", () => {
          excluirProduto(produto.id);
        });

        acoes.append(editar, excluir);

        colunaAcoes.appendChild(acoes);

        linha.append(
          colunaId,
          colunaImagem,
          colunaNome,
          colunaCategoria,
          colunaPreco,
          colunaAcoes,
        );

        tabelaProdutos.appendChild(linha);
      });
    }

    /* PESQUISA E FILTRAGEM */
    function filtrarProdutosAdmin() {
      const pesquisa = adminPesquisaProdutos.value.toLowerCase().trim();

      const categoria = adminFiltroCategoria.value;

      const resultado = produtosAdmin.filter((produto) => {
        const correspondeNome = produto.nome.toLowerCase().includes(pesquisa);

        const correspondeCategoria =
          categoria === "todos" || produto.categoria === categoria;

        return correspondeNome && correspondeCategoria;
      });

      exibirProdutosAdmin(resultado);
    }

    /* ABERTURA DO CADASTRO */
    function abrirCadastroProduto() {
      formProduto.reset();

      produtoId.value = "";

      modalTitulo.textContent = "Novo produto";

      modalProduto.showModal();
    }

    /* ABERTURA DA EDIÇÃO */
    function abrirEdicaoProduto(produto) {
      produtoId.value = produto.id;
      produtoNome.value = produto.nome;
      produtoCategoria.value = produto.categoria;
      produtoDescricao.value = produto.descricao;
      produtoPreco.value = produto.preco;
      produtoPrecoAnterior.value = produto.precoAnterior ?? "";
      produtoImagem.value = produto.imagem;

      modalTitulo.textContent = "Editar produto";

      modalProduto.showModal();
    }

    /* SALVAMENTO DOS PRODUTOS */
    formProduto.addEventListener("submit", (event) => {
      event.preventDefault();

      const idExistente = Number(produtoId.value);

      const nome = produtoNome.value.trim();
      const descricao = produtoDescricao.value.trim();
      const preco = Number(produtoPreco.value);

      const precoAnterior = Number(produtoPrecoAnterior.value);

      if (!nome || !descricao || preco <= 0) {
        alert("Preencha corretamente os dados do produto.");

        return;
      }

      if (precoAnterior && precoAnterior <= preco) {
        alert("O preço anterior deve ser maior que o preço atual.");

        return;
      }

      const caminhoImagem = produtoImagem.value.trim();

      if (
        caminhoImagem &&
        !/^assets\/produtos\/[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(caminhoImagem)
      ) {
        alert("Informe um caminho válido dentro de assets/produtos/.");

        return;
      }

      const dadosProduto = {
        id: idExistente || Date.now(),

        nome: nome,

        categoria: produtoCategoria.value,

        descricao: descricao,

        imagem: caminhoImagem,

        preco: preco,
      };

      if (precoAnterior > preco) {
        dadosProduto.precoAnterior = precoAnterior;
      }

      if (idExistente) {
        produtosAdmin = produtosAdmin.map((produto) => {
          return produto.id === idExistente
            ? {
                ...produto,
                ...dadosProduto,
                precoAnterior: dadosProduto.precoAnterior,
              }
            : produto;
        });
      } else {
        produtosAdmin.push(dadosProduto);
      }

      salvarProdutos(produtosAdmin);

      if (idExistente) {
        registrarAtividade(
          "Produtos",
          "edicao",
          `Produto "${nome}" atualizado.`,
        );
      } else {
        registrarAtividade(
          "Produtos",
          "cadastro",
          `Produto "${nome}" cadastrado.`,
        );
      }

      filtrarProdutosAdmin();

      modalProduto.close();
    });

    /* EXCLUSÃO DOS PRODUTOS */
    function excluirProduto(id) {
      const produto = produtosAdmin.find((item) => item.id === id);

      if (!produto) return;

      if (obterQuantidadeEstoque(produto) > 0) {
        alert(
          "Não é possível excluir um produto que ainda possui estoque disponível.",
        );

        return;
      }

      const confirmar = window.confirm(
        `Deseja excluir o produto "${produto.nome}"?`,
      );

      if (!confirmar) return;

      produtosAdmin = produtosAdmin.filter((item) => item.id !== id);

      salvarProdutos(produtosAdmin);

      registrarAtividade(
        "Produtos",
        "exclusao",
        `Produto "${produto.nome}" excluído.`,
      );

      filtrarProdutosAdmin();
    }

    /* EVENTOS */

    novoProduto.addEventListener("click", abrirCadastroProduto);

    fecharModalProduto.addEventListener("click", () => {
      modalProduto.close();
    });

    cancelarProduto.addEventListener("click", () => {
      modalProduto.close();
    });

    adminPesquisaProdutos.addEventListener("input", filtrarProdutosAdmin);

    adminFiltroCategoria.addEventListener("change", filtrarProdutosAdmin);

    /* SINCRONIZAÇÃO DOS DADOS */

    function sincronizarProdutosAdmin() {
      produtosAdmin = obterProdutos();

      preencherSeletorCategorias(adminFiltroCategoria, true);

      preencherSeletorCategorias(produtoCategoria);

      filtrarProdutosAdmin();
    }

    window.addEventListener("storage", (event) => {
      if (
        event.key === CHAVE_CATEGORIAS ||
        event.key === CHAVE_PRODUTOS ||
        event.key === null
      ) {
        if (modalProduto.open) {
          modalProduto.close();
        }

        sincronizarProdutosAdmin();
      }
    });

    window.addEventListener("pageshow", sincronizarProdutosAdmin);

    /* EXIBIÇÃO INICIAL */

    filtrarProdutosAdmin();
  }

  /* =========================================
   11. DASHBOARD — INDICADORES DINÂMICOS
========================================= */

  const totalProdutos = document.getElementById("total-produtos");

  const totalCategorias = document.getElementById("total-categorias");

  const totalOfertas = document.getElementById("total-ofertas");
  const totalEstoqueBaixo = document.getElementById("total-estoque-baixo");

  /* ATUALIZAÇÃO DOS INDICADORES */

  function atualizarDashboard() {
    if (!totalProdutos) return;

    const produtos = obterProdutos();

    const categorias = obterCategorias();

    const ofertas = produtos.filter((produto) => {
      return produto.precoAnterior > produto.preco;
    });

    totalProdutos.textContent = produtos.length;

    if (totalCategorias) {
      totalCategorias.textContent = categorias.length;
    }

    if (totalOfertas) {
      totalOfertas.textContent = ofertas.length;
    }

    if (totalEstoqueBaixo) {
      const estoqueCritico = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) !== "normal",
      );

      totalEstoqueBaixo.textContent = estoqueCritico.length;
    }
  }

  /* INICIALIZAÇÃO DOS INDICADORES */

  if (totalProdutos) {
    atualizarDashboard();

    window.addEventListener("storage", (event) => {
      if (
        event.key === CHAVE_PRODUTOS ||
        event.key === CHAVE_CATEGORIAS ||
        event.key === null
      ) {
        atualizarDashboard();
      }
    });

    window.addEventListener("pageshow", atualizarDashboard);
  }

  /* =========================================
   12. CATEGORIAS — ELEMENTOS DA PÁGINA
========================================= */

  const tabelaCategorias = document.getElementById("tabela-categorias");

  const adminPesquisaCategorias = document.getElementById(
    "admin-pesquisa-categorias",
  );

  const modalCategoria = document.getElementById("modal-categoria");

  const formCategoria = document.getElementById("form-categoria");

  /* =========================================
   13. CATEGORIAS — GERENCIAMENTO
========================================= */

  if (tabelaCategorias && modalCategoria && formCategoria) {
    const categoriaId = document.getElementById("categoria-id");

    const categoriaNome = document.getElementById("categoria-nome");

    const categoriaDescricao = document.getElementById("categoria-descricao");

    const categoriaImagem = document.getElementById("categoria-imagem");

    const modalCategoriaTitulo = document.getElementById(
      "modal-categoria-titulo",
    );

    const contadorCategorias = document.getElementById("contador-categorias");

    const categoriasVazio = document.getElementById("admin-categorias-vazio");

    /* EXIBIÇÃO DAS CATEGORIAS */

    function exibirCategoriasAdmin() {
      const pesquisa = adminPesquisaCategorias.value.toLowerCase().trim();

      const categorias = obterCategorias().filter((categoria) =>
        categoria.nome.toLowerCase().includes(pesquisa),
      );

      const produtos = obterProdutos();

      tabelaCategorias.replaceChildren();

      contadorCategorias.textContent = `${categorias.length} categoria(s) encontrada(s)`;

      categoriasVazio.hidden = categorias.length > 0;

      categorias.forEach((categoria) => {
        const linha = document.createElement("tr");

        /* ID */

        const colunaId = document.createElement("td");
        colunaId.textContent = categoria.id;

        /* IMAGEM */

        const colunaImagem = document.createElement("td");

        if (categoria.imagem) {
          const imagem = document.createElement("img");

          imagem.className = "tabela-produto-imagem";
          imagem.loading = "lazy";
          imagem.decoding = "async";
          imagem.alt = categoria.nome;

          imagem.addEventListener("error", () => {
            colunaImagem.textContent = "Sem imagem";
          });

          imagem.src = "../" + categoria.imagem;

          colunaImagem.appendChild(imagem);
        } else {
          colunaImagem.textContent = "Sem imagem";
        }

        /* NOME */

        const colunaNome = document.createElement("td");

        colunaNome.textContent = categoria.nome;

        /* DESCRIÇÃO */

        const colunaDescricao = document.createElement("td");

        colunaDescricao.className = "categoria-descricao-tabela";

        colunaDescricao.textContent = categoria.descricao;

        /* QUANTIDADE DE PRODUTOS */

        const colunaQuantidade = document.createElement("td");

        const quantidade = document.createElement("span");

        quantidade.className = "categoria-quantidade";

        quantidade.textContent = produtos.filter(
          (produto) => produto.categoria === categoria.nome,
        ).length;

        colunaQuantidade.appendChild(quantidade);

        /* AÇÕES */

        const colunaAcoes = document.createElement("td");

        const acoes = document.createElement("div");
        acoes.className = "tabela-acoes";

        const editar = document.createElement("button");

        editar.type = "button";
        editar.className = "acao-editar";
        editar.innerHTML = '<i class="fas fa-pen"></i>';

        editar.setAttribute("aria-label", "Editar " + categoria.nome);

        editar.addEventListener("click", () => {
          abrirEdicaoCategoria(categoria);
        });

        const excluir = document.createElement("button");

        excluir.type = "button";
        excluir.className = "acao-excluir";
        excluir.innerHTML = '<i class="fas fa-trash"></i>';

        excluir.setAttribute("aria-label", "Excluir " + categoria.nome);

        excluir.addEventListener("click", () => {
          excluirCategoria(categoria.id);
        });

        acoes.append(editar, excluir);

        colunaAcoes.appendChild(acoes);

        linha.append(
          colunaId,
          colunaImagem,
          colunaNome,
          colunaDescricao,
          colunaQuantidade,
          colunaAcoes,
        );

        tabelaCategorias.appendChild(linha);
      });
    }

    /* ABERTURA DO CADASTRO */

    function abrirCadastroCategoria() {
      formCategoria.reset();

      categoriaId.value = "";

      modalCategoriaTitulo.textContent = "Nova categoria";

      modalCategoria.showModal();
    }

    /* ABERTURA DA EDIÇÃO */

    function abrirEdicaoCategoria(categoria) {
      categoriaId.value = categoria.id;
      categoriaNome.value = categoria.nome;
      categoriaDescricao.value = categoria.descricao;
      categoriaImagem.value = categoria.imagem;

      modalCategoriaTitulo.textContent = "Editar categoria";

      modalCategoria.showModal();
    }

    /* SALVAMENTO */
    formCategoria.addEventListener("submit", (event) => {
      event.preventDefault();

      const categorias = obterCategorias();

      const id = Number(categoriaId.value);
      const nome = categoriaNome.value.trim();
      const descricao = categoriaDescricao.value.trim();
      const imagem = categoriaImagem.value.trim();

      if (!nome || !descricao) {
        alert("Preencha corretamente os dados da categoria.");

        return;
      }

      if (nome.toLowerCase() === "todos") {
        alert("Este nome é reservado para os filtros.");

        return;
      }

      const duplicada = categorias.some(
        (categoria) =>
          categoria.id !== id &&
          categoria.nome.toLowerCase() === nome.toLowerCase(),
      );

      if (duplicada) {
        alert("Já existe uma categoria com esse nome.");

        return;
      }

      if (
        imagem &&
        !/^assets\/departamentos\/[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(imagem)
      ) {
        alert("Informe um caminho válido dentro de assets/departamentos/.");

        return;
      }

      const dadosCategoria = {
        id: id || Date.now(),
        nome,
        descricao,
        imagem,
      };

      if (id) {
        const categoriaAnterior = categorias.find(
          (categoria) => categoria.id === id,
        );

        if (!categoriaAnterior) {
          alert("Categoria não encontrada.");
          return;
        }

        /* ATUALIZA OS PRODUTOS VINCULADOS */

        if (categoriaAnterior.nome !== nome) {
          const produtosAtualizados = obterProdutos().map((produto) => {
            if (produto.categoria === categoriaAnterior.nome) {
              return {
                ...produto,
                categoria: nome,
              };
            }

            return produto;
          });

          salvarProdutos(produtosAtualizados);
        }

        salvarCategorias(
          categorias.map((categoria) =>
            categoria.id === id ? dadosCategoria : categoria,
          ),
        );
      } else {
        categorias.push(dadosCategoria);

        salvarCategorias(categorias);
      }

      if (id) {
        registrarAtividade(
          "Categorias",
          "edicao",
          `Categoria "${nome}" atualizada.`,
        );
      } else {
        registrarAtividade(
          "Categorias",
          "cadastro",
          `Categoria "${nome}" cadastrada.`,
        );
      }

      exibirCategoriasAdmin();

      modalCategoria.close();
    });

    /* EXCLUSÃO */

    function excluirCategoria(id) {
      const categorias = obterCategorias();

      const categoria = categorias.find((item) => item.id === id);

      if (!categoria) return;

      const possuiProdutos = obterProdutos().some(
        (produto) => produto.categoria === categoria.nome,
      );

      if (possuiProdutos) {
        alert(
          "Não é possível excluir uma categoria que possui produtos vinculados.",
        );

        return;
      }

      const confirmar = window.confirm(
        `Deseja excluir a categoria "${categoria.nome}"?`,
      );

      if (!confirmar) return;

      salvarCategorias(categorias.filter((item) => item.id !== id));

      registrarAtividade(
        "Categorias",
        "exclusao",
        `Categoria "${categoria.nome}" excluída.`,
      );

      exibirCategoriasAdmin();
    }

    /* EVENTOS */

    document
      .getElementById("nova-categoria")
      .addEventListener("click", abrirCadastroCategoria);

    document
      .getElementById("fechar-modal-categoria")
      .addEventListener("click", () => {
        modalCategoria.close();
      });

    document
      .getElementById("cancelar-categoria")
      .addEventListener("click", () => {
        modalCategoria.close();
      });

    adminPesquisaCategorias.addEventListener("input", exibirCategoriasAdmin);

    window.addEventListener("storage", (event) => {
      if (
        event.key === CHAVE_CATEGORIAS ||
        event.key === CHAVE_PRODUTOS ||
        event.key === null
      ) {
        exibirCategoriasAdmin();
      }
    });

    window.addEventListener("pageshow", exibirCategoriasAdmin);

    /* EXIBIÇÃO INICIAL */

    exibirCategoriasAdmin();
  }

  /* =========================================
   14. PROMOÇÕES — ELEMENTOS DA PÁGINA
========================================= */

  const tabelaPromocoes = document.getElementById("tabela-promocoes");

  const modalPromocao = document.getElementById("modal-promocao");

  const formPromocao = document.getElementById("form-promocao");

  /* =========================================
   15. PROMOÇÕES — GERENCIAMENTO
========================================= */

  if (tabelaPromocoes && modalPromocao && formPromocao) {
    const pesquisaPromocoes = document.getElementById(
      "admin-pesquisa-promocoes",
    );

    const filtroPromocoes = document.getElementById("admin-filtro-promocao");

    const contadorPromocoes = document.getElementById("contador-promocoes");

    const promocoesVazio = document.getElementById("admin-promocoes-vazio");

    const promocaoProduto = document.getElementById("promocao-produto");

    const promocaoPrecoOriginal = document.getElementById(
      "promocao-preco-original",
    );

    const promocaoPrecoAtual = document.getElementById("promocao-preco-atual");

    const promocaoDesconto = document.getElementById("promocao-desconto");

    const promocaoEconomia = document.getElementById("promocao-economia");

    const modalPromocaoTitulo = document.getElementById(
      "modal-promocao-titulo",
    );

    let promocaoEmEdicao = null;

    /* FORMATAÇÃO MONETÁRIA */

    function formatarPrecoPromocao(valor) {
      return formatarMoeda(valor);
    }

    /* VERIFICAÇÃO DE PROMOÇÃO */

    function possuiPromocao(produto) {
      return produto.precoAnterior > produto.preco;
    }

    /* CÁLCULO DO DESCONTO */

    function calcularDesconto(original, atual) {
      if (original <= 0 || atual >= original) {
        return 0;
      }

      return ((original - atual) / original) * 100;
    }

    /* FORMATAÇÃO DO PERCENTUAL */

    function formatarDesconto(valor) {
      return (
        valor.toLocaleString("pt-BR", {
          maximumFractionDigits: 1,
        }) + "%"
      );
    }

    /* INDICADORES */

    function atualizarIndicadoresPromocoes() {
      const produtos = obterProdutos();

      const ofertas = produtos.filter(possuiPromocao);

      const semPromocao = produtos.length - ofertas.length;

      const somaDescontos = ofertas.reduce((total, produto) => {
        return total + calcularDesconto(produto.precoAnterior, produto.preco);
      }, 0);

      const media = ofertas.length > 0 ? somaDescontos / ofertas.length : 0;

      document.getElementById("promocoes-ativas").textContent = ofertas.length;

      document.getElementById("produtos-sem-promocao").textContent =
        semPromocao;

      document.getElementById("desconto-medio").textContent =
        formatarDesconto(media);
    }

    /* EXIBIÇÃO DAS PROMOÇÕES */

    function exibirPromocoes() {
      const pesquisa = pesquisaPromocoes.value.toLowerCase().trim();

      const categoria = filtroPromocoes.value;

      const ofertas = obterProdutos().filter((produto) => {
        const correspondeNome = produto.nome.toLowerCase().includes(pesquisa);

        const correspondeCategoria =
          categoria === "todos" || produto.categoria === categoria;

        return (
          possuiPromocao(produto) && correspondeNome && correspondeCategoria
        );
      });

      tabelaPromocoes.replaceChildren();

      contadorPromocoes.textContent = `${ofertas.length} promoção(ões) encontrada(s)`;

      promocoesVazio.hidden = ofertas.length > 0;

      ofertas.forEach((produto) => {
        const linha = document.createElement("tr");

        /* IMAGEM */

        const colunaImagem = document.createElement("td");

        if (produto.imagem) {
          const imagem = document.createElement("img");

          imagem.className = "tabela-produto-imagem";
          imagem.loading = "lazy";
          imagem.decoding = "async";
          imagem.alt = produto.nome;

          imagem.addEventListener("error", () => {
            colunaImagem.textContent = "Sem imagem";
          });

          imagem.src = "../" + produto.imagem;

          colunaImagem.appendChild(imagem);
        } else {
          colunaImagem.textContent = "Sem imagem";
        }

        /* NOME */

        const colunaNome = document.createElement("td");

        colunaNome.textContent = produto.nome;

        /* CATEGORIA */

        const colunaCategoria = document.createElement("td");

        colunaCategoria.textContent = produto.categoria;

        /* PREÇO ORIGINAL */

        const colunaOriginal = document.createElement("td");

        const precoOriginal = document.createElement("del");

        precoOriginal.className = "promocao-preco-original";

        precoOriginal.textContent = formatarPrecoPromocao(
          produto.precoAnterior,
        );

        colunaOriginal.appendChild(precoOriginal);

        /* PREÇO PROMOCIONAL */

        const colunaAtual = document.createElement("td");

        const precoAtual = document.createElement("strong");

        precoAtual.className = "promocao-preco-atual";

        precoAtual.textContent = formatarPrecoPromocao(produto.preco);

        colunaAtual.appendChild(precoAtual);

        /* DESCONTO */

        const colunaDesconto = document.createElement("td");

        const desconto = document.createElement("span");

        desconto.className = "promocao-etiqueta";

        desconto.textContent =
          "-" +
          formatarDesconto(
            calcularDesconto(produto.precoAnterior, produto.preco),
          );

        colunaDesconto.appendChild(desconto);

        /* AÇÕES */

        const colunaAcoes = document.createElement("td");

        const acoes = document.createElement("div");

        acoes.className = "tabela-acoes";

        /* EDITAR PROMOÇÃO */

        const editar = document.createElement("button");

        editar.type = "button";
        editar.className = "acao-editar";
        editar.innerHTML = '<i class="fas fa-pen"></i>';

        editar.title = "Editar promoção";

        editar.setAttribute("aria-label", "Editar promoção de " + produto.nome);

        editar.addEventListener("click", () => {
          abrirEdicaoPromocao(produto.id);
        });

        /* ENCERRAR PROMOÇÃO */

        const encerrar = document.createElement("button");

        encerrar.type = "button";
        encerrar.className = "acao-encerrar";

        encerrar.innerHTML = '<i class="fas fa-ban"></i>';

        encerrar.title = "Encerrar promoção";

        encerrar.setAttribute(
          "aria-label",
          "Encerrar promoção de " + produto.nome,
        );

        encerrar.addEventListener("click", () => {
          encerrarPromocao(produto.id);
        });

        acoes.append(editar, encerrar);

        colunaAcoes.appendChild(acoes);

        linha.append(
          colunaImagem,
          colunaNome,
          colunaCategoria,
          colunaOriginal,
          colunaAtual,
          colunaDesconto,
          colunaAcoes,
        );

        tabelaPromocoes.appendChild(linha);
      });

      atualizarIndicadoresPromocoes();

      document.dispatchEvent(new Event("promocoes-atualizadas"));
    }

    /* PRODUTOS DISPONÍVEIS PARA PROMOÇÃO */

    function preencherProdutosPromocao(id = null) {
      promocaoProduto.replaceChildren();

      const opcaoInicial = document.createElement("option");

      opcaoInicial.value = "";
      opcaoInicial.textContent = "Selecione um produto";

      promocaoProduto.appendChild(opcaoInicial);

      const produtos = obterProdutos().filter((produto) => {
        if (id !== null) {
          return produto.id === id;
        }

        return !possuiPromocao(produto);
      });

      produtos.forEach((produto) => {
        const opcao = document.createElement("option");

        opcao.value = produto.id;
        opcao.textContent = produto.nome;

        promocaoProduto.appendChild(opcao);
      });

      if (id !== null) {
        promocaoProduto.value = String(id);
      }
    }

    /* PRÉVIA DO DESCONTO */

    function atualizarResumoPromocao() {
      const original = Number(promocaoPrecoOriginal.value);

      const atual = Number(promocaoPrecoAtual.value);

      const valido =
        Number.isFinite(original) &&
        Number.isFinite(atual) &&
        atual > 0 &&
        original > atual;

      const economia = valido ? original - atual : 0;

      const desconto = valido ? calcularDesconto(original, atual) : 0;

      promocaoDesconto.textContent = formatarDesconto(desconto);

      promocaoEconomia.textContent = formatarPrecoPromocao(economia);
    }

    /* SELEÇÃO DO PRODUTO */

    function selecionarProdutoPromocao() {
      const id = Number(promocaoProduto.value);

      const produto = obterProdutos().find((item) => item.id === id);

      promocaoPrecoOriginal.value = produto ? produto.preco.toFixed(2) : "";

      promocaoPrecoAtual.value = "";

      atualizarResumoPromocao();
    }

    /* ABERTURA DE NOVA PROMOÇÃO */

    function abrirNovaPromocao() {
      const disponiveis = obterProdutos().filter(
        (produto) => !possuiPromocao(produto),
      );

      if (disponiveis.length === 0) {
        alert("Não há produtos disponíveis para uma nova promoção.");

        return;
      }

      formPromocao.reset();

      promocaoEmEdicao = null;

      promocaoProduto.disabled = false;

      preencherProdutosPromocao();

      modalPromocaoTitulo.textContent = "Nova promoção";

      atualizarResumoPromocao();

      modalPromocao.showModal();
    }

    /* ABERTURA DA EDIÇÃO */

    function abrirEdicaoPromocao(id) {
      const produto = obterProdutos().find((item) => item.id === id);

      if (!produto || !possuiPromocao(produto)) {
        exibirPromocoes();

        return;
      }

      formPromocao.reset();

      promocaoEmEdicao = id;

      preencherProdutosPromocao(id);

      promocaoProduto.disabled = true;

      promocaoPrecoOriginal.value = produto.precoAnterior.toFixed(2);

      promocaoPrecoAtual.value = produto.preco.toFixed(2);

      modalPromocaoTitulo.textContent = "Editar promoção";

      atualizarResumoPromocao();

      modalPromocao.showModal();
    }

    /* SALVAMENTO DA PROMOÇÃO */

    formPromocao.addEventListener("submit", (event) => {
      event.preventDefault();

      const produtos = obterProdutos();

      const id = promocaoEmEdicao ?? Number(promocaoProduto.value);

      const produto = produtos.find((item) => item.id === id);

      if (!produto) {
        alert("Produto não encontrado.");

        return;
      }

      const editando = promocaoEmEdicao !== null;

      if (editando !== possuiPromocao(produto)) {
        alert(
          "A situação da promoção foi alterada. Abra o formulário novamente.",
        );

        modalPromocao.close();

        exibirPromocoes();

        return;
      }

      const original = possuiPromocao(produto)
        ? produto.precoAnterior
        : produto.preco;

      const atual = Number(promocaoPrecoAtual.value);

      if (!Number.isFinite(atual) || atual <= 0 || atual >= original) {
        alert(
          "O preço promocional deve ser maior que zero e menor que o preço original.",
        );

        return;
      }

      produto.precoAnterior = original;

      produto.preco = atual;

      salvarProdutos(produtos);

      if (editando) {
        registrarAtividade(
          "Promoções",
          "edicao",
          `Promoção de "${produto.nome}" atualizada para ${formatarPrecoPromocao(
            atual,
          )}.`,
        );
      } else {
        registrarAtividade(
          "Promoções",
          "promocao",
          `Promoção de "${produto.nome}" criada por ${formatarPrecoPromocao(
            atual,
          )}.`,
        );
      }

      modalPromocao.close();

      exibirPromocoes();
    });

    /* ENCERRAMENTO DA PROMOÇÃO */

    function encerrarPromocao(id) {
      const produtos = obterProdutos();

      const produto = produtos.find((item) => item.id === id);

      if (!produto || !possuiPromocao(produto)) {
        exibirPromocoes();

        return;
      }

      const confirmar = window.confirm(
        `Deseja encerrar a promoção de "${produto.nome}"? ` +
          `O preço será restaurado para ` +
          `${formatarPrecoPromocao(produto.precoAnterior)}.`,
      );

      if (!confirmar) return;

      produto.preco = produto.precoAnterior;

      delete produto.precoAnterior;

      salvarProdutos(produtos);

      registrarAtividade(
        "Promoções",
        "encerramento",
        `Promoção de "${produto.nome}" encerrada. ` +
          `Preço restaurado para ${formatarPrecoPromocao(produto.preco)}.`,
      );

      exibirPromocoes();
    }

    /* EVENTOS */

    document
      .getElementById("nova-promocao")
      .addEventListener("click", abrirNovaPromocao);

    document
      .getElementById("fechar-modal-promocao")
      .addEventListener("click", () => {
        modalPromocao.close();
      });

    document
      .getElementById("cancelar-promocao")
      .addEventListener("click", () => {
        modalPromocao.close();
      });

    pesquisaPromocoes.addEventListener("input", exibirPromocoes);

    filtroPromocoes.addEventListener("change", exibirPromocoes);

    promocaoProduto.addEventListener("change", selecionarProdutoPromocao);

    promocaoPrecoAtual.addEventListener("input", atualizarResumoPromocao);

    /* SINCRONIZAÇÃO DOS DADOS */

    function sincronizarPromocoes() {
      if (modalPromocao.open) {
        modalPromocao.close();
      }

      preencherSeletorCategorias(filtroPromocoes, true);

      exibirPromocoes();
    }

    window.addEventListener("storage", (event) => {
      if (
        event.key === CHAVE_PRODUTOS ||
        event.key === CHAVE_CATEGORIAS ||
        event.key === null
      ) {
        sincronizarPromocoes();
      }
    });

    window.addEventListener("pageshow", sincronizarPromocoes);

    /* INICIALIZAÇÃO */

    sincronizarPromocoes();
  }

  /* =========================================
   16. ATIVIDADES — ELEMENTOS DA PÁGINA
========================================= */

  const atividadesLista = document.getElementById("atividades-lista");

  const atividadesVazio = document.getElementById("atividades-vazio");

  /* =========================================
   17. ATIVIDADES — APRESENTAÇÃO
========================================= */

  function definirVisualAtividade(acao) {
    const visuais = {
      "encarte-publicado": {
        icone: "fa-bullhorn",
        cor: "atividade-verde",
        titulo: "Encarte publicado",
      },

      "encarte-retirado": {
        icone: "fa-ban",
        cor: "atividade-amarelo",
        titulo: "Encarte retirado de circulação",
      },

      configuracao: {
        icone: "fa-gear",
        cor: "atividade-azul",
        titulo: "Configurações atualizadas",
      },

      backup: {
        icone: "fa-database",
        cor: "atividade-verde",
        titulo: "Backup exportado",
      },

      restauracao: {
        icone: "fa-clock-rotate-left",
        cor: "atividade-amarelo",
        titulo: "Backup restaurado",
      },

      exportacao: {
        icone: "fa-file-export",
        cor: "atividade-azul",
        titulo: "Relatório exportado",
      },

      credenciais: {
        icone: "fa-key",
        cor: "atividade-azul",
        titulo: "Credenciais atualizadas",
      },

      revogacao: {
        icone: "fa-lock",
        cor: "atividade-vermelho",
        titulo: "Credenciais excluídas",
      },

      ativacao: {
        icone: "fa-user-check",
        cor: "atividade-verde",
        titulo: "Funcionário ativado",
      },

      desativacao: {
        icone: "fa-user-slash",
        cor: "atividade-vermelho",
        titulo: "Funcionário desativado",
      },

      entrada: {
        icone: "fa-arrow-down",
        cor: "atividade-verde",
        titulo: "Entrada de mercadoria",
      },

      saida: {
        icone: "fa-arrow-up",
        cor: "atividade-vermelho",
        titulo: "Saída de mercadoria",
      },

      cadastro: {
        icone: "fa-plus",
        cor: "atividade-verde",
        titulo: "Novo cadastro",
      },

      edicao: {
        icone: "fa-pen",
        cor: "atividade-azul",
        titulo: "Registro atualizado",
      },

      exclusao: {
        icone: "fa-trash",
        cor: "atividade-vermelho",
        titulo: "Registro excluído",
      },

      promocao: {
        icone: "fa-tags",
        cor: "atividade-verde",
        titulo: "Promoção criada",
      },

      encerramento: {
        icone: "fa-ban",
        cor: "atividade-amarelo",
        titulo: "Promoção encerrada",
      },

      login: {
        icone: "fa-right-to-bracket",
        cor: "atividade-verde",
        titulo: "Acesso ao sistema",
      },

      logout: {
        icone: "fa-right-from-bracket",
        cor: "atividade-azul",
        titulo: "Sessão encerrada",
      },
    };

    return (
      visuais[acao] ?? {
        icone: "fa-clock",
        cor: "atividade-azul",
        titulo: "Movimentação registrada",
      }
    );
  }

  /* FORMATAÇÃO DA DATA */

  function formatarDataAtividade(data) {
    return new Date(data).toLocaleString("pt-BR", {
      dateStyle: "short",

      timeStyle: "short",
    });
  }

  /* EXIBIÇÃO DO HISTÓRICO */

  function exibirAtividades() {
    if (!atividadesLista || !atividadesVazio) return;

    const atividades = obterAtividades();

    const recentes = atividades.slice(0, 10);

    atividadesLista.replaceChildren();

    atividadesVazio.hidden = recentes.length > 0;

    recentes.forEach((atividade) => {
      const visual = definirVisualAtividade(atividade.acao);

      /* CONTAINER */

      const item = document.createElement("article");

      item.className = "atividade-item";

      /* ÍCONE */

      const iconeContainer = document.createElement("div");

      iconeContainer.classList.add("atividade-icone", visual.cor);

      const icone = document.createElement("i");

      icone.className = `fas ${visual.icone}`;

      iconeContainer.appendChild(icone);

      /* INFORMAÇÕES */

      const informacoes = document.createElement("div");

      informacoes.className = "atividade-info";

      const titulo = document.createElement("strong");

      titulo.textContent = visual.titulo;

      const descricao = document.createElement("p");

      descricao.textContent = atividade.descricao;

      const modulo = document.createElement("span");

      modulo.className = "atividade-modulo";

      modulo.textContent = `${atividade.modulo} · ${atividade.responsavel}`;

      const horario = document.createElement("time");

      horario.dateTime = atividade.data;

      horario.textContent = formatarDataAtividade(atividade.data);

      /* MONTAGEM DO REGISTRO */

      informacoes.append(titulo, descricao, modulo, horario);

      item.append(iconeContainer, informacoes);

      atividadesLista.appendChild(item);
    });
  }

  /* =========================================
   18. ATIVIDADES — SINCRONIZAÇÃO
========================================= */

  if (atividadesLista) {
    exibirAtividades();

    window.addEventListener("storage", (event) => {
      if (event.key === CHAVE_ATIVIDADES || event.key === null) {
        exibirAtividades();
      }
    });

    window.addEventListener("pageshow", exibirAtividades);
  }

  /* =========================================
   19. ESTOQUE — ELEMENTOS DA PÁGINA
========================================= */

  const tabelaEstoque = document.getElementById("tabela-estoque");

  const modalEstoque = document.getElementById("modal-estoque");

  const formEstoque = document.getElementById("form-estoque");

  /* =========================================
   20. ESTOQUE — GERENCIAMENTO
========================================= */

  if (tabelaEstoque && modalEstoque && formEstoque) {
    const pesquisaEstoque = document.getElementById("pesquisa-estoque");

    const filtroCategoriaEstoque = document.getElementById(
      "filtro-categoria-estoque",
    );

    const filtroSituacaoEstoque = document.getElementById(
      "filtro-situacao-estoque",
    );

    const contadorEstoque = document.getElementById("contador-estoque");

    const estoqueVazio = document.getElementById("estoque-vazio");

    const movimentacaoProduto = document.getElementById("movimentacao-produto");

    const movimentacaoTipo = document.getElementById("movimentacao-tipo");

    const movimentacaoQuantidade = document.getElementById(
      "movimentacao-quantidade",
    );

    const movimentacaoMotivo = document.getElementById("movimentacao-motivo");

    const saldoAtual = document.getElementById("movimentacao-saldo-atual");

    const saldoPrevisto = document.getElementById(
      "movimentacao-saldo-previsto",
    );

    const movimentacaoErro = document.getElementById("movimentacao-erro");

    const tabelaMovimentacoes = document.getElementById("tabela-movimentacoes");

    const movimentacoesVazio = document.getElementById("movimentacoes-vazio");

    const modalEstoqueMinimo = document.getElementById("modal-estoque-minimo");

    const formEstoqueMinimo = document.getElementById("form-estoque-minimo");

    const estoqueMinimoId = document.getElementById("estoque-minimo-id");

    const estoqueMinimoProduto = document.getElementById(
      "estoque-minimo-produto",
    );

    const estoqueMinimoQuantidade = document.getElementById(
      "estoque-minimo-quantidade",
    );

    /* =====================================
     INDICADORES DO ESTOQUE
  ===================================== */

    function atualizarIndicadoresEstoque() {
      const produtos = obterProdutos();

      const unidades = produtos.reduce(
        (total, produto) => total + obterQuantidadeEstoque(produto),
        0,
      );

      const normal = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) === "normal",
      ).length;

      const baixo = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) === "baixo",
      ).length;

      const esgotado = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) === "esgotado",
      ).length;

      document.getElementById("estoque-total-unidades").textContent = unidades;

      document.getElementById("estoque-total-normal").textContent = normal;

      document.getElementById("estoque-total-baixo").textContent = baixo;

      document.getElementById("estoque-total-esgotado").textContent = esgotado;
    }

    /* =====================================
     CRIAÇÃO DE CÉLULAS
  ===================================== */

    function criarCelulaEstoque(texto, classe = "") {
      const celula = document.createElement("td");

      celula.textContent = texto;

      if (classe) {
        celula.className = classe;
      }

      return celula;
    }

    /* =====================================
     CRIAÇÃO DE BOTÕES
  ===================================== */

    function criarBotaoEstoque(classe, icone, titulo, acao) {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.className = classe;
      botao.title = titulo;

      botao.setAttribute("aria-label", titulo);

      const elementoIcone = document.createElement("i");

      elementoIcone.className = `fas ${icone}`;

      botao.appendChild(elementoIcone);

      botao.addEventListener("click", acao);

      return botao;
    }

    /* =====================================
     EXIBIÇÃO DOS PRODUTOS
  ===================================== */

    function exibirEstoque() {
      const pesquisa = pesquisaEstoque.value.toLowerCase().trim();

      const categoria = filtroCategoriaEstoque.value;

      const situacao = filtroSituacaoEstoque.value;

      const produtos = obterProdutos().filter((produto) => {
        const correspondeNome = produto.nome.toLowerCase().includes(pesquisa);

        const correspondeCategoria =
          categoria === "todos" || produto.categoria === categoria;

        const correspondeSituacao =
          situacao === "todos" || obterSituacaoEstoque(produto) === situacao;

        return correspondeNome && correspondeCategoria && correspondeSituacao;
      });

      tabelaEstoque.replaceChildren();

      contadorEstoque.textContent = `${produtos.length} produto(s) encontrado(s)`;

      estoqueVazio.hidden = produtos.length > 0;

      produtos.forEach((produto) => {
        const linha = document.createElement("tr");

        const quantidade = obterQuantidadeEstoque(produto);

        const minimo = obterEstoqueMinimo(produto);

        const situacaoProduto = obterSituacaoEstoque(produto);

        const nomesSituacao = {
          normal: "Normal",
          baixo: "Estoque baixo",
          esgotado: "Esgotado",
        };

        const colunaSituacao = document.createElement("td");

        const status = document.createElement("span");

        status.classList.add("estoque-status", `estoque-${situacaoProduto}`);

        status.textContent = nomesSituacao[situacaoProduto];

        colunaSituacao.appendChild(status);

        /* AÇÕES DO ESTOQUE */

        const colunaAcoes = document.createElement("td");

        const acoes = document.createElement("div");

        acoes.className = "tabela-acoes";

        const entrada = criarBotaoEstoque(
          "acao-entrada",
          "fa-arrow-down",
          "Registrar entrada de " + produto.nome,
          () => abrirMovimentacao(produto.id, "entrada"),
        );

        const saida = criarBotaoEstoque(
          "acao-saida",
          "fa-arrow-up",
          "Registrar saída de " + produto.nome,
          () => abrirMovimentacao(produto.id, "saida"),
        );

        saida.disabled = quantidade === 0;

        const configurar = criarBotaoEstoque(
          "acao-editar",
          "fa-gear",
          "Configurar estoque mínimo de " + produto.nome,
          () => abrirEstoqueMinimo(produto.id),
        );

        acoes.append(entrada, saida, configurar);

        colunaAcoes.appendChild(acoes);

        linha.append(
          criarCelulaEstoque(produto.nome),

          criarCelulaEstoque(produto.categoria),

          criarCelulaEstoque(quantidade, "estoque-quantidade"),

          criarCelulaEstoque(minimo),

          colunaSituacao,

          colunaAcoes,
        );

        tabelaEstoque.appendChild(linha);
      });

      atualizarIndicadoresEstoque();
    }

    /* =====================================
     HISTÓRICO DE MOVIMENTAÇÕES
  ===================================== */

    function exibirMovimentacoes() {
      const movimentacoes = obterMovimentacoes().slice(0, 20);

      tabelaMovimentacoes.replaceChildren();

      movimentacoesVazio.hidden = movimentacoes.length > 0;

      movimentacoes.forEach((movimentacao) => {
        const linha = document.createElement("tr");

        const entrada = movimentacao.tipo === "entrada";

        const classe = entrada ? "movimentacao-entrada" : "movimentacao-saida";

        linha.append(
          criarCelulaEstoque(formatarDataAtividade(movimentacao.data)),

          criarCelulaEstoque(movimentacao.produtoNome),

          criarCelulaEstoque(entrada ? "Entrada" : "Saída", classe),

          criarCelulaEstoque(
            (entrada ? "+" : "-") + movimentacao.quantidade,
            classe,
          ),

          criarCelulaEstoque(movimentacao.estoqueAnterior),

          criarCelulaEstoque(movimentacao.estoqueAtual),

          criarCelulaEstoque(movimentacao.motivo, "movimentacao-motivo"),

          criarCelulaEstoque(movimentacao.responsavel ?? "Administrador"),
        );

        tabelaMovimentacoes.appendChild(linha);
      });
    }

    /* =====================================
     SELEÇÃO DOS PRODUTOS
  ===================================== */

    function preencherProdutosEstoque() {
      movimentacaoProduto.replaceChildren();

      const opcaoInicial = document.createElement("option");

      opcaoInicial.value = "";

      opcaoInicial.textContent = "Selecione um produto";

      movimentacaoProduto.appendChild(opcaoInicial);

      obterProdutos().forEach((produto) => {
        const opcao = document.createElement("option");

        opcao.value = produto.id;
        opcao.textContent = produto.nome;

        movimentacaoProduto.appendChild(opcao);
      });
    }

    /* =====================================
     PRÉVIA DA MOVIMENTAÇÃO
  ===================================== */

    function atualizarResumoEstoque() {
      const id = Number(movimentacaoProduto.value);

      const produto = obterProdutos().find((item) => item.id === id);

      const quantidade = Number(movimentacaoQuantidade.value);

      const atual = produto ? obterQuantidadeEstoque(produto) : 0;

      const quantidadeValida =
        Number.isSafeInteger(quantidade) && quantidade > 0;

      let previsto = atual;

      if (produto && quantidadeValida) {
        previsto =
          movimentacaoTipo.value === "entrada"
            ? atual + quantidade
            : atual - quantidade;
      }

      saldoAtual.textContent = atual;

      saldoPrevisto.textContent = previsto;

      const invalido = previsto < 0;

      saldoPrevisto.classList.toggle("saldo-invalido", invalido);

      movimentacaoErro.hidden = !invalido;

      if (invalido) {
        movimentacaoErro.textContent = "Quantidade insuficiente em estoque.";
      }
    }

    /* =====================================
     ABERTURA DO MODAL
  ===================================== */

    function abrirMovimentacao(id = null, tipo = "entrada") {
      if (obterProdutos().length === 0) {
        alert("Cadastre um produto antes de movimentar o estoque.");

        return;
      }

      formEstoque.reset();

      preencherProdutosEstoque();

      movimentacaoProduto.disabled = id !== null;

      if (id !== null) {
        movimentacaoProduto.value = String(id);
      }

      movimentacaoTipo.value = tipo;

      movimentacaoErro.hidden = true;

      atualizarResumoEstoque();

      modalEstoque.showModal();
    }

    /* =====================================
     REGISTRO DE ENTRADA OU SAÍDA
  ===================================== */

    formEstoque.addEventListener("submit", (event) => {
      event.preventDefault();

      const produtos = obterProdutos();

      const id = Number(movimentacaoProduto.value);

      const produto = produtos.find((item) => item.id === id);

      const tipo = movimentacaoTipo.value;

      const quantidade = Number(movimentacaoQuantidade.value);

      const motivo = movimentacaoMotivo.value.trim();

      function mostrarErro(mensagem) {
        movimentacaoErro.textContent = mensagem;

        movimentacaoErro.hidden = false;
      }

      if (!produto) {
        mostrarErro("Selecione um produto válido.");

        return;
      }

      if (!Number.isSafeInteger(quantidade) || quantidade <= 0) {
        mostrarErro("Informe uma quantidade inteira positiva.");

        return;
      }

      if (!motivo) {
        mostrarErro("Informe o motivo da movimentação.");

        return;
      }

      if (tipo !== "entrada" && tipo !== "saida") {
        mostrarErro("Selecione um tipo de movimentação válido.");

        return;
      }

      const anterior = obterQuantidadeEstoque(produto);

      const atual =
        tipo === "entrada" ? anterior + quantidade : anterior - quantidade;

      if (atual < 0) {
        mostrarErro("Quantidade insuficiente em estoque.");

        return;
      }

      if (!Number.isSafeInteger(atual)) {
        mostrarErro("Quantidade acima do limite permitido.");

        return;
      }

      /* ATUALIZA O PRODUTO */

      produto.estoque = atual;

      salvarProdutos(produtos);

      /* REGISTRA O HISTÓRICO */

      registrarMovimentacao(produto, tipo, quantidade, anterior, atual, motivo);

      /* REGISTRA A ATIVIDADE */

      const descricaoTipo = tipo === "entrada" ? "Entrada" : "Saída";

      registrarAtividade(
        "Estoque",
        tipo,
        `${descricaoTipo} de ${quantidade} unidade(s) ` +
          `de "${produto.nome}". Saldo atual: ${atual}.`,
      );

      modalEstoque.close();

      exibirEstoque();

      exibirMovimentacoes();
    });

    /* =====================================
     CONFIGURAÇÃO DO ESTOQUE MÍNIMO
  ===================================== */

    function abrirEstoqueMinimo(id) {
      const produto = obterProdutos().find((item) => item.id === id);

      if (!produto) return;

      estoqueMinimoId.value = produto.id;

      estoqueMinimoProduto.value = produto.nome;

      estoqueMinimoQuantidade.value = obterEstoqueMinimo(produto);

      modalEstoqueMinimo.showModal();
    }

    formEstoqueMinimo.addEventListener("submit", (event) => {
      event.preventDefault();

      const produtos = obterProdutos();

      const id = Number(estoqueMinimoId.value);

      const produto = produtos.find((item) => item.id === id);

      const minimo = Number(estoqueMinimoQuantidade.value);

      if (!produto) return;

      if (!Number.isSafeInteger(minimo) || minimo < 0) {
        alert("Informe uma quantidade mínima válida.");

        return;
      }

      produto.estoqueMinimo = minimo;

      salvarProdutos(produtos);

      registrarAtividade(
        "Estoque",
        "edicao",
        `Estoque mínimo de "${produto.nome}" ` +
          `alterado para ${minimo} unidade(s).`,
      );

      modalEstoqueMinimo.close();

      exibirEstoque();
    });

    /* =====================================
     EVENTOS
  ===================================== */

    document
      .getElementById("nova-movimentacao")
      .addEventListener("click", () => {
        abrirMovimentacao();
      });

    document
      .getElementById("fechar-modal-estoque")
      .addEventListener("click", () => {
        modalEstoque.close();
      });

    document
      .getElementById("cancelar-movimentacao")
      .addEventListener("click", () => {
        modalEstoque.close();
      });

    document
      .getElementById("fechar-modal-minimo")
      .addEventListener("click", () => {
        modalEstoqueMinimo.close();
      });

    document
      .getElementById("cancelar-estoque-minimo")
      .addEventListener("click", () => {
        modalEstoqueMinimo.close();
      });

    pesquisaEstoque.addEventListener("input", exibirEstoque);

    filtroCategoriaEstoque.addEventListener("change", exibirEstoque);

    filtroSituacaoEstoque.addEventListener("change", exibirEstoque);

    movimentacaoProduto.addEventListener("change", atualizarResumoEstoque);

    movimentacaoTipo.addEventListener("change", atualizarResumoEstoque);

    movimentacaoQuantidade.addEventListener("input", atualizarResumoEstoque);

    /* =====================================
     SINCRONIZAÇÃO
  ===================================== */

    function sincronizarEstoque() {
      if (modalEstoque.open) {
        modalEstoque.close();
      }

      if (modalEstoqueMinimo.open) {
        modalEstoqueMinimo.close();
      }

      preencherSeletorCategorias(filtroCategoriaEstoque, true);

      exibirEstoque();

      exibirMovimentacoes();
    }

    window.addEventListener("storage", (event) => {
      if (
        event.key === CHAVE_PRODUTOS ||
        event.key === CHAVE_CATEGORIAS ||
        event.key === CHAVE_MOVIMENTACOES ||
        event.key === null
      ) {
        sincronizarEstoque();
      }
    });

    window.addEventListener("pageshow", sincronizarEstoque);

    /* INICIALIZAÇÃO */

    sincronizarEstoque();
  }

  /* =========================================
   21. FUNCIONÁRIOS — ELEMENTOS DA PÁGINA
========================================= */

  const tabelaFuncionarios = document.getElementById("tabela-funcionarios");

  const modalFuncionario = document.getElementById("modal-funcionario");

  const formFuncionario = document.getElementById("form-funcionario");

  /* =========================================
   22. FUNCIONÁRIOS — GERENCIAMENTO
========================================= */

  if (tabelaFuncionarios && modalFuncionario && formFuncionario) {
    const pesquisaFuncionarios = document.getElementById(
      "pesquisa-funcionarios",
    );

    const filtroNivel = document.getElementById("filtro-nivel-funcionario");

    const filtroStatus = document.getElementById("filtro-status-funcionario");

    const contadorFuncionarios = document.getElementById(
      "contador-funcionarios",
    );

    const funcionariosVazio = document.getElementById("funcionarios-vazio");

    const funcionarioId = document.getElementById("funcionario-id");

    const funcionarioSenha = document.getElementById("funcionario-senha");

    const funcionarioSenhaOrientacao = document.getElementById(
      "funcionario-senha-orientacao",
    );

    const funcionarioNome = document.getElementById("funcionario-nome");

    const funcionarioUsuario = document.getElementById("funcionario-usuario");

    const funcionarioCargo = document.getElementById("funcionario-cargo");

    const funcionarioEmail = document.getElementById("funcionario-email");

    const funcionarioTelefone = document.getElementById("funcionario-telefone");

    const funcionarioNivel = document.getElementById("funcionario-nivel");

    const funcionarioStatus = document.getElementById("funcionario-status");

    const funcionarioErro = document.getElementById("funcionario-erro");

    const funcionarioAcessos = document.getElementById(
      "funcionario-acessos-lista",
    );

    const modalFuncionarioTitulo = document.getElementById(
      "modal-funcionario-titulo",
    );

    const permissoesGrid = document.getElementById("permissoes-grid");

    /* ELEMENTOS DAS CREDENCIAIS */

    const modalCredenciais = document.getElementById("modal-credenciais");

    const formCredenciais = document.getElementById("form-credenciais");

    const credenciaisId = document.getElementById("credenciais-id");

    const credenciaisNome = document.getElementById("credenciais-nome");

    const credenciaisSituacao = document.getElementById("credenciais-situacao");

    const credenciaisUsuario = document.getElementById("credenciais-usuario");

    const credenciaisSenhaAtual = document.getElementById(
      "credenciais-senha-atual",
    );

    const credenciaisNovaSenha = document.getElementById(
      "credenciais-nova-senha",
    );

    const credenciaisOrientacao = document.getElementById(
      "credenciais-orientacao",
    );

    const credenciaisErro = document.getElementById("credenciais-erro");

    const botaoExcluirCredenciais = document.getElementById(
      "excluir-credenciais",
    );

    /* NOMES DOS MÓDULOS */

    const nomesModulos = {
      dashboard: "Dashboard",
      produtos: "Produtos",
      categorias: "Categorias",
      promocoes: "Promoções",
      estoque: "Estoque",
      funcionarios: "Funcionários",
      relatorios: "Relatórios",
      configuracoes: "Configurações",
    };

    const iconesNiveis = {
      administrador: "fa-user-shield",
      gerente: "fa-user-tie",
      estoquista: "fa-boxes-stacked",
      operador: "fa-user",
    };

    /* =====================================
     INDICADORES
  ===================================== */

    function atualizarIndicadoresFuncionarios() {
      const funcionarios = obterFuncionarios();

      const ativos = funcionarios.filter(
        (item) => item.status === "ativo",
      ).length;

      const inativos = funcionarios.filter(
        (item) => item.status === "inativo",
      ).length;

      const administradores = funcionarios.filter(
        (item) => item.nivel === "administrador" && item.status === "ativo",
      ).length;

      document.getElementById("funcionarios-total").textContent =
        funcionarios.length;

      document.getElementById("funcionarios-ativos").textContent = ativos;

      document.getElementById("funcionarios-inativos").textContent = inativos;

      document.getElementById("funcionarios-administradores").textContent =
        administradores;
    }

    /* =====================================
     INICIAIS DO FUNCIONÁRIO
  ===================================== */

    function obterIniciaisFuncionario(nome) {
      return nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((palavra) => palavra.charAt(0))
        .join("")
        .toUpperCase();
    }

    /* =====================================
     CRIAÇÃO DE CÉLULAS
  ===================================== */

    function criarCelulaFuncionario(texto) {
      const celula = document.createElement("td");

      celula.textContent = texto;

      return celula;
    }

    /* =====================================
     CRIAÇÃO DE BOTÕES
  ===================================== */

    function criarBotaoFuncionario(classe, icone, titulo, acao) {
      const botao = document.createElement("button");

      botao.type = "button";

      botao.className = classe;

      botao.title = titulo;

      botao.setAttribute("aria-label", titulo);

      const elementoIcone = document.createElement("i");

      elementoIcone.className = `fas ${icone}`;

      botao.appendChild(elementoIcone);

      botao.addEventListener("click", acao);

      return botao;
    }

    /* =====================================
     EXIBIÇÃO DOS FUNCIONÁRIOS
  ===================================== */

    function exibirFuncionarios() {
      const pesquisa = pesquisaFuncionarios.value.toLowerCase().trim();

      const nivel = filtroNivel.value;

      const status = filtroStatus.value;

      const funcionarios = obterFuncionarios().filter((funcionario) => {
        const correspondePesquisa = [
          funcionario.nome,
          funcionario.usuario,
          funcionario.cargo,
        ].some((texto) => texto.toLowerCase().includes(pesquisa));

        const correspondeNivel =
          nivel === "todos" || funcionario.nivel === nivel;

        const correspondeStatus =
          status === "todos" || funcionario.status === status;

        return correspondePesquisa && correspondeNivel && correspondeStatus;
      });

      tabelaFuncionarios.replaceChildren();

      contadorFuncionarios.textContent = `${funcionarios.length} funcionário(s) encontrado(s)`;

      funcionariosVazio.hidden = funcionarios.length > 0;

      funcionarios.forEach((funcionario) => {
        const linha = document.createElement("tr");

        /* IDENTIFICAÇÃO */

        const colunaIdentidade = document.createElement("td");

        const identidade = document.createElement("div");

        identidade.className = "funcionario-identidade";

        const avatar = document.createElement("div");

        avatar.className = "funcionario-avatar";

        avatar.textContent = obterIniciaisFuncionario(funcionario.nome);

        const informacoes = document.createElement("div");

        informacoes.className = "funcionario-info";

        const nome = document.createElement("strong");

        nome.textContent = funcionario.nome;

        const email = document.createElement("span");

        email.textContent = funcionario.email || "Sem e-mail cadastrado";

        informacoes.append(nome, email);

        identidade.append(avatar, informacoes);

        colunaIdentidade.appendChild(identidade);

        /* NÍVEL DE ACESSO */

        const colunaNivel = document.createElement("td");

        const nivelAcesso = document.createElement("span");

        nivelAcesso.classList.add(
          "funcionario-nivel",
          `nivel-${funcionario.nivel}`,
        );

        nivelAcesso.textContent = NIVEIS_ACESSO[funcionario.nivel].nome;

        colunaNivel.appendChild(nivelAcesso);

        /* SITUAÇÃO */

        const colunaStatus = document.createElement("td");

        const situacao = document.createElement("span");

        situacao.classList.add(
          "funcionario-status",
          `funcionario-${funcionario.status}`,
        );

        situacao.textContent =
          funcionario.status === "ativo" ? "Ativo" : "Inativo";

        colunaStatus.appendChild(situacao);

        /* AÇÕES */

        const colunaAcoes = document.createElement("td");

        const acoes = document.createElement("div");

        acoes.className = "tabela-acoes";

        const editar = criarBotaoFuncionario(
          "acao-editar",
          "fa-pen",
          "Editar " + funcionario.nome,
          () => abrirEdicaoFuncionario(funcionario.id),
        );

        const ativo = funcionario.status === "ativo";

        const alterarStatus = criarBotaoFuncionario(
          ativo ? "acao-desativar" : "acao-ativar",

          ativo ? "fa-user-slash" : "fa-user-check",

          (ativo ? "Desativar " : "Ativar ") + funcionario.nome,

          () => alterarStatusFuncionario(funcionario.id),
        );

        if (funcionario.protegido) {
          alterarStatus.disabled = true;

          alterarStatus.title = "Conta administrativa protegida";
        }

        /* GERENCIAR CREDENCIAIS */

        const credenciais = criarBotaoFuncionario(
          "acao-credenciais",

          "fa-key",

          "Gerenciar credenciais de " + funcionario.nome,

          () => abrirCredenciaisFuncionario(funcionario.id),
        );

        /* EXCLUIR FUNCIONÁRIO */

        const excluir = criarBotaoFuncionario(
          "acao-excluir",

          "fa-trash",

          "Excluir " + funcionario.nome,

          () => excluirFuncionario(funcionario.id),
        );

        /* PROTEÇÃO DAS CONTAS */

        const funcionarioLogado = obterFuncionarioLogado();

        const contaProtegida =
          funcionario.protegido || funcionario.id === funcionarioLogado?.id;

        if (contaProtegida) {
          excluir.disabled = true;

          alterarStatus.disabled = true;

          excluir.title = "Esta conta não pode ser excluída.";
        }

        /* MONTAGEM DAS AÇÕES */

        acoes.append(editar, credenciais, alterarStatus, excluir);

        colunaAcoes.appendChild(acoes);

        /* SITUAÇÃO DAS CREDENCIAIS */

        const colunaCredenciais = document.createElement("td");

        const statusCredenciais = document.createElement("span");

        const possuiCredenciais = possuiCredenciaisFuncionario(funcionario);

        statusCredenciais.classList.add(
          "credenciais-status",

          possuiCredenciais
            ? "credenciais-cadastradas"
            : "credenciais-ausentes",
        );

        const iconeCredenciais = document.createElement("i");

        iconeCredenciais.className = possuiCredenciais
          ? "fas fa-check-circle"
          : "fas fa-key";

        const textoCredenciais = document.createElement("span");

        textoCredenciais.textContent = possuiCredenciais
          ? "Cadastradas"
          : "Sem acesso";

        statusCredenciais.append(iconeCredenciais, textoCredenciais);

        colunaCredenciais.appendChild(statusCredenciais);

        linha.append(
          colunaIdentidade,

          criarCelulaFuncionario(funcionario.usuario || "Sem usuário"),

          criarCelulaFuncionario(funcionario.cargo),

          colunaNivel,

          colunaStatus,

          colunaCredenciais,

          colunaAcoes,
        );

        tabelaFuncionarios.appendChild(linha);
      });

      atualizarIndicadoresFuncionarios();
    }

    /* =====================================
     CARDS DE PERMISSÕES
  ===================================== */

    function exibirNiveisAcesso() {
      permissoesGrid.replaceChildren();

      Object.entries(NIVEIS_ACESSO).forEach(([chave, perfil]) => {
        const card = document.createElement("article");

        card.className = "permissao-card";

        const icone = document.createElement("i");

        icone.className = `fas ${iconesNiveis[chave]}`;

        const titulo = document.createElement("h3");

        titulo.textContent = perfil.nome;

        const lista = document.createElement("ul");

        perfil.permissoes.forEach((permissao) => {
          const item = document.createElement("li");

          const check = document.createElement("i");

          check.className = "fas fa-check";

          const texto = document.createElement("span");

          texto.textContent = nomesModulos[permissao];

          item.append(check, texto);

          lista.appendChild(item);
        });

        card.append(icone, titulo, lista);

        permissoesGrid.appendChild(card);
      });
    }

    /* =====================================
     PRÉVIA DAS PERMISSÕES
  ===================================== */

    function atualizarPermissoesFuncionario() {
      funcionarioAcessos.replaceChildren();

      const perfil = NIVEIS_ACESSO[funcionarioNivel.value];

      if (!perfil) return;

      perfil.permissoes.forEach((permissao) => {
        const item = document.createElement("span");

        item.className = "funcionario-acesso-item";

        const icone = document.createElement("i");

        icone.className = "fas fa-check";

        const texto = document.createElement("span");

        texto.textContent = nomesModulos[permissao];

        item.append(icone, texto);

        funcionarioAcessos.appendChild(item);
      });
    }

    /* =====================================
     MENSAGENS DE ERRO
  ===================================== */

    function mostrarErroFuncionario(mensagem) {
      funcionarioErro.textContent = mensagem;

      funcionarioErro.hidden = false;
    }

    /* =====================================
     ABERTURA DO CADASTRO
  ===================================== */

    function abrirCadastroFuncionario() {
      formFuncionario.reset();

      funcionarioId.value = "";

      funcionarioSenha.value = "";

      funcionarioSenha.required = true;

      funcionarioSenha.disabled = false;

      funcionarioSenha.closest(".funcionario-credenciais").hidden = false;

      funcionarioSenhaOrientacao.textContent =
        "Defina uma senha demonstrativa com pelo menos 6 caracteres.";

      funcionarioUsuario.readOnly = false;

      funcionarioUsuario.required = true;

      funcionarioNivel.disabled = false;

      funcionarioStatus.disabled = false;

      funcionarioNivel.value = "operador";

      funcionarioStatus.value = "ativo";

      funcionarioErro.hidden = true;

      modalFuncionarioTitulo.textContent = "Novo funcionário";

      atualizarPermissoesFuncionario();

      modalFuncionario.showModal();
    }

    /* =====================================
     ABERTURA DA EDIÇÃO
  ===================================== */

    function abrirEdicaoFuncionario(id) {
      const funcionario = obterFuncionarios().find((item) => item.id === id);

      if (!funcionario) return;

      formFuncionario.reset();

      funcionarioId.value = funcionario.id;

      funcionarioSenha.value = "";

      funcionarioSenha.required = false;

      funcionarioSenha.disabled = true;

      funcionarioSenha.closest(".funcionario-credenciais").hidden = true;

      funcionarioNome.value = funcionario.nome;

      funcionarioUsuario.value = funcionario.usuario;

      funcionarioCargo.value = funcionario.cargo;

      funcionarioEmail.value = funcionario.email;

      funcionarioTelefone.value = funcionario.telefone;

      funcionarioNivel.value = funcionario.nivel;

      funcionarioStatus.value = funcionario.status;

      /* PROTEÇÃO DA CONTA PRINCIPAL */

      funcionarioUsuario.readOnly = true;

      funcionarioUsuario.required = false;

      funcionarioNivel.disabled = Boolean(funcionario.protegido);

      funcionarioStatus.disabled = Boolean(funcionario.protegido);

      funcionarioErro.hidden = true;

      modalFuncionarioTitulo.textContent = "Editar funcionário";

      atualizarPermissoesFuncionario();

      modalFuncionario.showModal();
    }

    /* =====================================
     SALVAMENTO
  ===================================== */

    formFuncionario.addEventListener("submit", (event) => {
      event.preventDefault();

      const funcionarios = obterFuncionarios();

      const id = Number(funcionarioId.value);

      const nome = funcionarioNome.value.trim();

      const usuario = funcionarioUsuario.value.trim().toLowerCase();

      const cargo = funcionarioCargo.value.trim();

      const email = funcionarioEmail.value.trim();

      const telefone = funcionarioTelefone.value.trim();

      const nivel = funcionarioNivel.value;

      const status = funcionarioStatus.value;

      const senha = funcionarioSenha.value;

      funcionarioErro.hidden = true;

      /* VALIDAÇÃO DOS CAMPOS */

      if (!nome || !cargo || (!id && !usuario)) {
        mostrarErroFuncionario("Preencha corretamente os campos obrigatórios.");

        return;
      }

      /* VALIDAÇÃO DO NOME DE USUÁRIO */

      if (!id && !/^[a-z0-9._-]{3,30}$/.test(usuario)) {
        mostrarErroFuncionario(
          "O usuário deve possuir de 3 a 30 caracteres, " +
            "utilizando letras, números, pontos, " +
            "hífens ou sublinhados.",
        );

        return;
      }

      /* VALIDAÇÃO DE USUÁRIO DUPLICADO */

      const usuarioExiste =
        !id &&
        funcionarios.some(
          (item) => item.usuario.toLowerCase() === usuario && item.id !== id,
        );

      if (usuarioExiste) {
        mostrarErroFuncionario("Este nome de usuário já está cadastrado.");

        return;
      }

      /* VALIDAÇÃO DE NÍVEL E SITUAÇÃO */

      if (
        !Object.hasOwn(NIVEIS_ACESSO, nivel) ||
        !["ativo", "inativo"].includes(status)
      ) {
        mostrarErroFuncionario("Selecione um nível e uma situação válidos.");

        return;
      }

      const existente = funcionarios.find((item) => item.id === id);

      if (id && !existente) {
        mostrarErroFuncionario("Funcionário não encontrado.");

        return;
      }

      /* PROTEÇÃO DO ADMINISTRADOR PRINCIPAL */

      if (
        existente?.protegido &&
        (usuario !== existente.usuario ||
          nivel !== "administrador" ||
          status !== "ativo")
      ) {
        mostrarErroFuncionario("A conta administrativa principal é protegida.");

        return;
      }

      /* VALIDAÇÃO DAS CREDENCIAIS */

      if (!id && !senha) {
        mostrarErroFuncionario("Defina uma senha para o funcionário.");

        return;
      }

      if (!id && (senha.length < 6 || senha.length > 64 || !senha.trim())) {
        mostrarErroFuncionario("A senha deve possuir de 6 a 64 caracteres.");

        return;
      }

      const senhaFinal = existente
        ? (existente.senhaDemonstrativa ??
          (existente.protegido ? "123456" : null))
        : senha;

      /* PROTEÇÃO DA CONTA CONECTADA */

      const funcionarioLogado = obterFuncionarioLogado();

      if (
        existente &&
        existente.id === funcionarioLogado?.id &&
        (status !== "ativo" || nivel !== existente.nivel)
      ) {
        mostrarErroFuncionario(
          "Você não pode desativar ou alterar o nível da sua própria conta.",
        );

        return;
      }

      /* DADOS DO FUNCIONÁRIO */

      const dadosFuncionario = {
        id: id || Date.now(),

        nome,

        usuario: existente ? existente.usuario : usuario,

        cargo,
        email,
        telefone,
        nivel,
        status,

        senhaDemonstrativa: senhaFinal,

        protegido: existente?.protegido ?? false,
      };

      /* EDIÇÃO */

      if (existente) {
        const atualizados = funcionarios.map((item) =>
          item.id === id ? { ...item, ...dadosFuncionario } : item,
        );

        salvarFuncionarios(atualizados);

        registrarAtividade(
          "Funcionários",
          "edicao",
          `Funcionário "${nome}" atualizado.`,
        );
      } else {
        /* NOVO CADASTRO */

        funcionarios.push(dadosFuncionario);

        salvarFuncionarios(funcionarios);

        registrarAtividade(
          "Funcionários",
          "cadastro",
          `Funcionário "${nome}" cadastrado.`,
        );
      }

      modalFuncionario.close();

      exibirFuncionarios();

      validarAcessoAdmin();
    });

    /* =====================================
     ATIVAÇÃO E DESATIVAÇÃO
  ===================================== */

    function alterarStatusFuncionario(id) {
      const funcionarios = obterFuncionarios();

      const funcionario = funcionarios.find((item) => item.id === id);

      if (!funcionario) return;

      const funcionarioLogado = obterFuncionarioLogado();

      if (funcionario.id === funcionarioLogado?.id) {
        alert("Você não pode desativar sua própria conta.");

        return;
      }

      if (funcionario.protegido) {
        alert("A conta administrativa principal não pode ser desativada.");

        return;
      }

      const novoStatus = funcionario.status === "ativo" ? "inativo" : "ativo";

      const acao = novoStatus === "ativo" ? "ativar" : "desativar";

      const confirmar = window.confirm(
        `Deseja ${acao} o funcionário "${funcionario.nome}"?`,
      );

      if (!confirmar) return;

      funcionario.status = novoStatus;

      salvarFuncionarios(funcionarios);

      registrarAtividade(
        "Funcionários",

        novoStatus === "ativo" ? "ativacao" : "desativacao",

        `Funcionário "${funcionario.nome}" ${
          novoStatus === "ativo" ? "ativado" : "desativado"
        }.`,
      );

      exibirFuncionarios();
    }

    /* =====================================
   ABERTURA DO MODAL DE CREDENCIAIS
===================================== */

    function abrirCredenciaisFuncionario(id) {
      const funcionario = obterFuncionarios().find((item) => item.id === id);

      if (!funcionario) return;

      formCredenciais.reset();

      credenciaisId.value = funcionario.id;

      credenciaisNome.textContent = funcionario.nome;

      credenciaisUsuario.value = funcionario.usuario || "";

      credenciaisUsuario.readOnly = Boolean(funcionario.protegido);

      const cadastradas = possuiCredenciaisFuncionario(funcionario);

      credenciaisSituacao.textContent = cadastradas
        ? "Credenciais cadastradas"
        : "Sem credenciais de acesso";

      credenciaisSenhaAtual.textContent = cadastradas
        ? "Senha cadastrada — não exibida"
        : "Nenhuma senha cadastrada";

      credenciaisNovaSenha.value = "";

      credenciaisNovaSenha.required = !cadastradas;

      credenciaisOrientacao.textContent = cadastradas
        ? "Deixe a nova senha vazia para manter a atual."
        : "Informe um usuário e uma nova senha para liberar as credenciais.";

      const funcionarioLogado = obterFuncionarioLogado();

      botaoExcluirCredenciais.disabled =
        funcionario.protegido ||
        funcionario.id === funcionarioLogado?.id ||
        !Boolean(funcionario.usuario || funcionario.senhaDemonstrativa);

      credenciaisErro.hidden = true;

      modalCredenciais.showModal();
    }

    /* =====================================
   MENSAGENS DE ERRO
===================================== */

    function mostrarErroCredenciais(mensagem) {
      credenciaisErro.textContent = mensagem;

      credenciaisErro.hidden = false;
    }

    /* =====================================
   SALVAMENTO DAS CREDENCIAIS
===================================== */

    formCredenciais.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validarAcessoAdmin()) return;

      const funcionarios = obterFuncionarios();

      const id = Number(credenciaisId.value);

      const funcionario = funcionarios.find((item) => item.id === id);

      if (!funcionario) return;

      const usuario = credenciaisUsuario.value.trim().toLowerCase();

      const novaSenha = credenciaisNovaSenha.value;

      credenciaisErro.hidden = true;

      if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) {
        mostrarErroCredenciais("Informe um nome de usuário válido.");

        return;
      }

      if (funcionario.protegido && usuario !== funcionario.usuario) {
        mostrarErroCredenciais(
          "O usuário administrativo principal é protegido.",
        );

        return;
      }

      const duplicado = funcionarios.some(
        (item) => item.id !== id && item.usuario.toLowerCase() === usuario,
      );

      if (duplicado) {
        mostrarErroCredenciais("Este nome de usuário já está cadastrado.");

        return;
      }

      const senhaAnterior =
        funcionario.senhaDemonstrativa ??
        (funcionario.protegido ? "123456" : null);

      if (!novaSenha && !senhaAnterior) {
        mostrarErroCredenciais("Defina uma nova senha.");

        return;
      }

      if (
        novaSenha &&
        (novaSenha.length < 6 || novaSenha.length > 64 || !novaSenha.trim())
      ) {
        mostrarErroCredenciais("A senha deve possuir de 6 a 64 caracteres.");

        return;
      }

      const tinhaCredenciais = possuiCredenciaisFuncionario(funcionario);

      funcionario.usuario = usuario;

      funcionario.senhaDemonstrativa = novaSenha || senhaAnterior;

      salvarFuncionarios(funcionarios);

      registrarAtividade(
        "Funcionários",

        "credenciais",

        tinhaCredenciais
          ? `Credenciais de "${funcionario.nome}" atualizadas.`
          : `Credenciais de "${funcionario.nome}" cadastradas.`,
      );

      credenciaisNovaSenha.value = "";

      modalCredenciais.close();

      exibirFuncionarios();

      validarAcessoAdmin();
    });

    /* =====================================
   EXCLUSÃO DAS CREDENCIAIS
===================================== */

    function excluirCredenciaisFuncionario() {
      if (!validarAcessoAdmin()) return;

      const funcionarios = obterFuncionarios();

      const id = Number(credenciaisId.value);

      const funcionario = funcionarios.find((item) => item.id === id);

      if (!funcionario) return;

      const funcionarioLogado = obterFuncionarioLogado();

      if (funcionario.protegido || funcionario.id === funcionarioLogado?.id) {
        alert("As credenciais desta conta são protegidas.");

        return;
      }

      const confirmar = window.confirm(
        `Deseja excluir as credenciais de "${funcionario.nome}"?\n\n` +
          "O funcionário perderá o acesso ao sistema, " +
          "mas seu cadastro e histórico serão preservados.",
      );

      if (!confirmar) return;

      funcionario.usuario = "";

      delete funcionario.senhaDemonstrativa;

      salvarFuncionarios(funcionarios);

      registrarAtividade(
        "Funcionários",

        "revogacao",

        `Credenciais de "${funcionario.nome}" excluídas.`,
      );

      credenciaisNovaSenha.value = "";

      modalCredenciais.close();

      exibirFuncionarios();
    }

    /* =====================================
   EXCLUSÃO DO FUNCIONÁRIO
===================================== */

    function excluirFuncionario(id) {
      if (!validarAcessoAdmin()) return;

      const funcionarios = obterFuncionarios();

      const funcionario = funcionarios.find((item) => item.id === id);

      if (!funcionario) return;

      const funcionarioLogado = obterFuncionarioLogado();

      if (funcionario.protegido || funcionario.id === funcionarioLogado?.id) {
        alert("Esta conta não pode ser excluída.");

        return;
      }

      const confirmar = window.confirm(
        `Deseja excluir definitivamente "${funcionario.nome}"?\n\n` +
          "O cadastro e as credenciais serão removidos. " +
          "O histórico de atividades será preservado.",
      );

      if (!confirmar) return;

      const atualizados = funcionarios.filter((item) => item.id !== id);

      salvarFuncionarios(atualizados);

      registrarAtividade(
        "Funcionários",

        "exclusao",

        `Funcionário "${funcionario.nome}" excluído.`,
      );

      exibirFuncionarios();
    }

    /* =====================================
   EVENTOS DAS CREDENCIAIS
===================================== */

    document
      .getElementById("fechar-modal-credenciais")
      .addEventListener("click", () => {
        credenciaisNovaSenha.value = "";

        modalCredenciais.close();
      });

    document
      .getElementById("cancelar-credenciais")
      .addEventListener("click", () => {
        credenciaisNovaSenha.value = "";

        modalCredenciais.close();
      });

    botaoExcluirCredenciais.addEventListener(
      "click",
      excluirCredenciaisFuncionario,
    );

    modalCredenciais.addEventListener("close", () => {
      credenciaisNovaSenha.value = "";
    });

    /* =====================================
     EVENTOS
  ===================================== */

    document
      .getElementById("novo-funcionario")
      .addEventListener("click", abrirCadastroFuncionario);

    document
      .getElementById("fechar-modal-funcionario")
      .addEventListener("click", () => {
        modalFuncionario.close();
      });

    document
      .getElementById("cancelar-funcionario")
      .addEventListener("click", () => {
        modalFuncionario.close();
      });

    pesquisaFuncionarios.addEventListener("input", exibirFuncionarios);

    filtroNivel.addEventListener("change", exibirFuncionarios);

    filtroStatus.addEventListener("change", exibirFuncionarios);

    funcionarioNivel.addEventListener("change", atualizarPermissoesFuncionario);

    /* =====================================
     SINCRONIZAÇÃO
  ===================================== */

    function sincronizarFuncionarios() {
      if (modalFuncionario.open) {
        modalFuncionario.close();
      }

      if (modalCredenciais.open) {
        modalCredenciais.close();
      }

      exibirFuncionarios();

      exibirNiveisAcesso();
    }

    window.addEventListener("storage", (event) => {
      if (event.key === CHAVE_FUNCIONARIOS || event.key === null) {
        sincronizarFuncionarios();
      }
    });

    window.addEventListener("pageshow", sincronizarFuncionarios);

    /* INICIALIZAÇÃO */

    sincronizarFuncionarios();
  }

  /* =========================================
   23. RELATÓRIOS — ELEMENTOS DA PÁGINA
========================================= */

  const tipoRelatorio = document.getElementById("tipo-relatorio");

  const relatorioCabecalho = document.getElementById(
    "relatorio-tabela-cabecalho",
  );

  const relatorioCorpo = document.getElementById("relatorio-tabela-corpo");

  /* =========================================
   24. RELATÓRIOS — GERENCIAMENTO
========================================= */

  if (tipoRelatorio && relatorioCabecalho && relatorioCorpo) {
    const pesquisaRelatorio = document.getElementById("pesquisa-relatorio");

    const dataInicial = document.getElementById("relatorio-data-inicial");

    const dataFinal = document.getElementById("relatorio-data-final");

    const tituloRelatorio = document.getElementById("relatorio-titulo");

    const contadorRelatorio = document.getElementById("relatorio-contador");

    const relatorioVazio = document.getElementById("relatorio-vazio");

    const relatorioErro = document.getElementById("relatorio-erro");

    const relatorioAtualizacao = document.getElementById(
      "relatorio-atualizacao",
    );

    let colunasAtuais = [];

    let registrosAtuais = [];

    /* =====================================
     FUNÇÕES AUXILIARES
  ===================================== */

    function formatarMoedaRelatorio(valor) {
      return formatarMoeda(Number(valor));
    }

    function calcularDescontoRelatorio(produto) {
      if (!(produto.precoAnterior > produto.preco)) {
        return 0;
      }

      return (
        ((produto.precoAnterior - produto.preco) / produto.precoAnterior) * 100
      );
    }

    function formatarPercentualRelatorio(valor) {
      return (
        valor.toLocaleString("pt-BR", {
          maximumFractionDigits: 1,
        }) + "%"
      );
    }

    function obterNomeSituacaoRelatorio(produto) {
      const situacoes = {
        normal: "Normal",

        baixo: "Estoque baixo",

        esgotado: "Esgotado",
      };

      return situacoes[obterSituacaoEstoque(produto)];
    }

    function obterDataLocalRelatorio(data) {
      const objetoData = new Date(data);

      const ano = objetoData.getFullYear();

      const mes = String(objetoData.getMonth() + 1).padStart(2, "0");

      const dia = String(objetoData.getDate()).padStart(2, "0");

      return `${ano}-${mes}-${dia}`;
    }

    function correspondePeriodoRelatorio(data) {
      const dataRegistro = obterDataLocalRelatorio(data);

      return (
        (!dataInicial.value || dataRegistro >= dataInicial.value) &&
        (!dataFinal.value || dataRegistro <= dataFinal.value)
      );
    }

    /* =====================================
     PERMISSÕES DOS RELATÓRIOS
  ===================================== */

    function relatorioPermitido(tipo) {
      const funcionario = obterFuncionarioLogado();

      if (!possuiPermissao(funcionario, "relatorios")) {
        return false;
      }

      if (tipo === "funcionarios" || tipo === "atividades") {
        return possuiPermissao(funcionario, "funcionarios");
      }

      return true;
    }

    function atualizarOpcoesRelatorio() {
      Array.from(tipoRelatorio.options).forEach((opcao) => {
        const permitido = relatorioPermitido(opcao.value);

        opcao.hidden = !permitido;

        opcao.disabled = !permitido;
      });

      if (!relatorioPermitido(tipoRelatorio.value)) {
        tipoRelatorio.value = "produtos";
      }
    }

    /* =====================================
     INDICADORES GERAIS
  ===================================== */

    function atualizarIndicadoresRelatorios() {
      const produtos = obterProdutos();

      const unidades = produtos.reduce(
        (total, produto) => total + obterQuantidadeEstoque(produto),
        0,
      );

      const promocoes = produtos.filter(
        (produto) => produto.precoAnterior > produto.preco,
      ).length;

      const criticos = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) !== "normal",
      ).length;

      document.getElementById("relatorio-total-produtos").textContent =
        produtos.length;

      document.getElementById("relatorio-total-unidades").textContent =
        unidades;

      document.getElementById("relatorio-total-promocoes").textContent =
        promocoes;

      document.getElementById("relatorio-total-criticos").textContent =
        criticos;
    }

    /* =====================================
     GRÁFICO DE CATEGORIAS
  ===================================== */

    function exibirGraficoCategorias() {
      const container = document.getElementById("relatorio-barras-categorias");

      const produtos = obterProdutos();

      const categorias = obterCategorias();

      const dados = categorias.map((categoria) => ({
        nome: categoria.nome,

        quantidade: produtos.filter(
          (produto) => produto.categoria === categoria.nome,
        ).length,
      }));

      const maiorQuantidade = Math.max(
        1,
        ...dados.map((item) => item.quantidade),
      );

      container.replaceChildren();

      if (dados.length === 0) {
        container.textContent = "Nenhuma categoria cadastrada.";

        return;
      }

      dados.forEach((categoria) => {
        const item = document.createElement("div");

        item.className = "relatorio-barra-item";

        const nome = document.createElement("span");

        nome.className = "relatorio-barra-nome";

        nome.textContent = categoria.nome;

        const trilho = document.createElement("div");

        trilho.className = "relatorio-barra-trilho";

        const preenchimento = document.createElement("div");

        preenchimento.className = "relatorio-barra-preenchimento";

        preenchimento.style.width = `${(categoria.quantidade / maiorQuantidade) * 100}%`;

        trilho.appendChild(preenchimento);

        const valor = document.createElement("strong");

        valor.className = "relatorio-barra-valor";

        valor.textContent = categoria.quantidade;

        item.append(nome, trilho, valor);

        container.appendChild(item);
      });
    }

    /* =====================================
     GRÁFICO DE ESTOQUE
  ===================================== */

    function exibirGraficoEstoque() {
      const produtos = obterProdutos();

      const total = produtos.length;

      const normal = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) === "normal",
      ).length;

      const baixo = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) === "baixo",
      ).length;

      const esgotado = produtos.filter(
        (produto) => obterSituacaoEstoque(produto) === "esgotado",
      ).length;

      const grafico = document.getElementById("relatorio-grafico-estoque");

      const legendas = document.getElementById("relatorio-legendas-estoque");

      document.getElementById("relatorio-grafico-total").textContent = total;

      if (total > 0) {
        const percentualNormal = (normal / total) * 100;

        const percentualBaixo = ((normal + baixo) / total) * 100;

        grafico.style.background = `conic-gradient(
          #15803d 0% ${percentualNormal}%,
          #f59e0b ${percentualNormal}% ${percentualBaixo}%,
          #dc2626 ${percentualBaixo}% 100%
        )`;
      } else {
        grafico.style.background = "#e5e7eb";
      }

      grafico.setAttribute(
        "aria-label",
        `Estoque normal: ${normal}. ` +
          `Estoque baixo: ${baixo}. ` +
          `Esgotados: ${esgotado}.`,
      );

      const dados = [
        {
          nome: "Estoque normal",
          quantidade: normal,
          cor: "#15803d",
        },

        {
          nome: "Estoque baixo",
          quantidade: baixo,
          cor: "#f59e0b",
        },

        {
          nome: "Esgotados",
          quantidade: esgotado,
          cor: "#dc2626",
        },
      ];

      legendas.replaceChildren();

      dados.forEach((dado) => {
        const item = document.createElement("div");

        item.className = "relatorio-legenda-item";

        const cor = document.createElement("span");

        cor.className = "relatorio-legenda-cor";

        cor.style.backgroundColor = dado.cor;

        const nome = document.createElement("span");

        nome.textContent = dado.nome;

        const quantidade = document.createElement("strong");

        quantidade.textContent = dado.quantidade;

        item.append(cor, nome, quantidade);

        legendas.appendChild(item);
      });
    }

    /* =====================================
     RELATÓRIO DE PRODUTOS
  ===================================== */

    function gerarRelatorioProdutos() {
      return {
        titulo: "Relatório de produtos",

        colunas: [
          "Produto",
          "Categoria",
          "Descrição",
          "Preço atual",
          "Preço anterior",
        ],

        registros: obterProdutos().map((produto) => [
          produto.nome,

          produto.categoria,

          produto.descricao,

          formatarMoedaRelatorio(produto.preco),

          produto.precoAnterior
            ? formatarMoedaRelatorio(produto.precoAnterior)
            : "—",
        ]),
      };
    }

    /* =====================================
     RELATÓRIO DE CATEGORIAS
  ===================================== */

    function gerarRelatorioCategorias() {
      const produtos = obterProdutos();

      return {
        titulo: "Relatório de categorias",

        colunas: ["Categoria", "Descrição", "Produtos vinculados"],

        registros: obterCategorias().map((categoria) => [
          categoria.nome,

          categoria.descricao,

          produtos.filter((produto) => produto.categoria === categoria.nome)
            .length,
        ]),
      };
    }

    /* =====================================
     RELATÓRIO DE PROMOÇÕES
  ===================================== */

    function gerarRelatorioPromocoes() {
      const promocoes = obterProdutos().filter(
        (produto) => produto.precoAnterior > produto.preco,
      );

      const economiaMedia = promocoes.length
        ? promocoes.reduce(
            (total, produto) => total + produto.precoAnterior - produto.preco,
            0,
          ) / promocoes.length
        : 0;

      return {
        titulo:
          "Relatório de promoções — Economia média: " +
          formatarMoedaRelatorio(economiaMedia),

        colunas: [
          "Produto",
          "Categoria",
          "Preço original",
          "Preço promocional",
          "Desconto",
          "Economia",
        ],

        registros: promocoes.map((produto) => [
          produto.nome,

          produto.categoria,

          formatarMoedaRelatorio(produto.precoAnterior),

          formatarMoedaRelatorio(produto.preco),

          formatarPercentualRelatorio(calcularDescontoRelatorio(produto)),

          formatarMoedaRelatorio(produto.precoAnterior - produto.preco),
        ]),
      };
    }

    /* =====================================
     RELATÓRIO DE ESTOQUE
  ===================================== */

    function gerarRelatorioEstoque() {
      return {
        titulo: "Relatório de estoque",

        colunas: [
          "Produto",
          "Categoria",
          "Quantidade",
          "Estoque mínimo",
          "Situação",
        ],

        registros: obterProdutos().map((produto) => [
          produto.nome,

          produto.categoria,

          obterQuantidadeEstoque(produto),

          obterEstoqueMinimo(produto),

          obterNomeSituacaoRelatorio(produto),
        ]),
      };
    }

    /* =====================================
     RELATÓRIO DE MOVIMENTAÇÕES
  ===================================== */

    function gerarRelatorioMovimentacoes() {
      const movimentacoes = obterMovimentacoes().filter((item) =>
        correspondePeriodoRelatorio(item.data),
      );

      return {
        titulo: "Relatório de movimentações",

        colunas: [
          "Data e horário",
          "Produto",
          "Tipo",
          "Quantidade",
          "Saldo anterior",
          "Saldo atual",
          "Motivo",
          "Responsável",
        ],

        registros: movimentacoes.map((item) => [
          formatarDataAtividade(item.data),

          item.produtoNome,

          item.tipo === "entrada" ? "Entrada" : "Saída",

          item.quantidade,

          item.estoqueAnterior,

          item.estoqueAtual,

          item.motivo,

          item.responsavel ?? "Administrador",
        ]),
      };
    }

    /* =====================================
     RELATÓRIO DE FUNCIONÁRIOS
  ===================================== */

    function gerarRelatorioFuncionarios() {
      return {
        titulo: "Relatório de funcionários",

        colunas: [
          "Funcionário",
          "Usuário",
          "Cargo",
          "Nível",
          "Situação",
          "Credenciais",
        ],

        registros: obterFuncionarios().map((funcionario) => [
          funcionario.nome,

          funcionario.usuario || "Sem usuário",

          funcionario.cargo,

          NIVEIS_ACESSO[funcionario.nivel].nome,

          funcionario.status === "ativo" ? "Ativo" : "Inativo",

          possuiCredenciaisFuncionario(funcionario)
            ? "Cadastradas"
            : "Sem acesso",
        ]),
      };
    }

    /* =====================================
     RELATÓRIO DE ATIVIDADES
  ===================================== */

    function gerarRelatorioAtividades() {
      const atividades = obterAtividades().filter((atividade) =>
        correspondePeriodoRelatorio(atividade.data),
      );

      return {
        titulo: "Relatório de atividades administrativas",

        colunas: [
          "Data e horário",
          "Módulo",
          "Operação",
          "Descrição",
          "Responsável",
        ],

        registros: atividades.map((atividade) => [
          formatarDataAtividade(atividade.data),

          atividade.modulo,

          definirVisualAtividade(atividade.acao).titulo,

          atividade.descricao,

          atividade.responsavel ?? "Administrador",
        ]),
      };
    }

    /* =====================================
     SELEÇÃO DOS RELATÓRIOS
  ===================================== */

    const geradoresRelatorios = {
      produtos: gerarRelatorioProdutos,

      categorias: gerarRelatorioCategorias,

      promocoes: gerarRelatorioPromocoes,

      estoque: gerarRelatorioEstoque,

      movimentacoes: gerarRelatorioMovimentacoes,

      funcionarios: gerarRelatorioFuncionarios,

      atividades: gerarRelatorioAtividades,
    };

    /* =====================================
     CONTROLE DOS FILTROS DE DATA
  ===================================== */

    function atualizarFiltrosRelatorio() {
      const utilizaPeriodo = ["movimentacoes", "atividades"].includes(
        tipoRelatorio.value,
      );

      document.querySelectorAll(".relatorio-filtro-data").forEach((campo) => {
        campo.hidden = !utilizaPeriodo;
      });

      dataInicial.disabled = !utilizaPeriodo;

      dataFinal.disabled = !utilizaPeriodo;
    }

    /* =====================================
     EXIBIÇÃO DOS RELATÓRIOS
  ===================================== */

    function exibirRelatorio() {
      atualizarOpcoesRelatorio();

      atualizarFiltrosRelatorio();

      relatorioCabecalho.replaceChildren();

      relatorioCorpo.replaceChildren();

      relatorioErro.hidden = true;

      colunasAtuais = [];

      registrosAtuais = [];

      if (!relatorioPermitido(tipoRelatorio.value)) {
        return;
      }

      if (
        !dataInicial.disabled &&
        dataInicial.value &&
        dataFinal.value &&
        dataInicial.value > dataFinal.value
      ) {
        relatorioErro.textContent =
          "A data inicial não pode ser posterior à data final.";

        relatorioErro.hidden = false;

        contadorRelatorio.textContent = "Período inválido.";

        relatorioVazio.hidden = true;

        return;
      }

      const gerarRelatorio = geradoresRelatorios[tipoRelatorio.value];

      if (!gerarRelatorio) return;

      const relatorio = gerarRelatorio();

      const pesquisa = pesquisaRelatorio.value.toLowerCase().trim();

      const registros = relatorio.registros.filter((registro) =>
        registro.some((valor) =>
          String(valor).toLowerCase().includes(pesquisa),
        ),
      );

      tituloRelatorio.textContent = relatorio.titulo;

      colunasAtuais = relatorio.colunas;

      registrosAtuais = registros;

      /* CABEÇALHO DA TABELA */

      const linhaCabecalho = document.createElement("tr");

      colunasAtuais.forEach((coluna) => {
        const celula = document.createElement("th");

        celula.textContent = coluna;

        celula.scope = "col";

        linhaCabecalho.appendChild(celula);
      });

      relatorioCabecalho.appendChild(linhaCabecalho);

      /* REGISTROS DA TABELA */

      registrosAtuais.forEach((registro) => {
        const linha = document.createElement("tr");

        registro.forEach((valor) => {
          const celula = document.createElement("td");

          celula.textContent = valor ?? "—";

          linha.appendChild(celula);
        });

        relatorioCorpo.appendChild(linha);
      });

      contadorRelatorio.textContent = `${registrosAtuais.length} registro(s) encontrado(s)`;

      relatorioVazio.hidden = registrosAtuais.length > 0;

      relatorioAtualizacao.textContent =
        "Atualizado em: " + new Date().toLocaleString("pt-BR");
    }

    /* =====================================
     EXPORTAÇÃO CSV
  ===================================== */

    function formatarCampoCSV(valor) {
      let texto = String(valor ?? "");

      /* PROTEÇÃO CONTRA FÓRMULAS EM PLANILHAS */

      if (/^[\s]*[=+\-@\t\r]/.test(texto)) {
        texto = "'" + texto;
      }

      return '"' + texto.replace(/"/g, '""') + '"';
    }

    function exportarRelatorioCSV() {
      if (!validarAcessoAdmin()) return;

      exibirRelatorio();

      if (registrosAtuais.length === 0) {
        alert("Não há registros para exportar.");

        return;
      }

      const linhas = [colunasAtuais, ...registrosAtuais];

      const conteudo = linhas
        .map((linha) => linha.map(formatarCampoCSV).join(";"))
        .join("\r\n");

      const arquivo = new Blob(
        ["\uFEFF", conteudo],

        {
          type: "text/csv;charset=utf-8;",
        },
      );

      const url = URL.createObjectURL(arquivo);

      const link = document.createElement("a");

      link.href = url;

      link.download =
        `mercado-ficticio-${tipoRelatorio.value}-` +
        obterDataLocalRelatorio(new Date()) +
        ".csv";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      registrarAtividade(
        "Relatórios",

        "exportacao",

        `Relatório de ${tipoRelatorio.value} exportado em CSV.`,
      );
    }

    /* =====================================
     IMPRESSÃO
  ===================================== */

    function imprimirRelatorio() {
      if (!validarAcessoAdmin()) return;

      exibirRelatorio();

      if (registrosAtuais.length === 0) {
        alert("Não há registros para imprimir.");

        return;
      }

      window.print();
    }

    /* =====================================
     LIMPEZA DOS FILTROS
  ===================================== */

    function limparFiltrosRelatorio() {
      pesquisaRelatorio.value = "";

      dataInicial.value = "";

      dataFinal.value = "";

      exibirRelatorio();
    }

    /* =====================================
     EVENTOS
  ===================================== */

    tipoRelatorio.addEventListener("change", limparFiltrosRelatorio);

    pesquisaRelatorio.addEventListener("input", exibirRelatorio);

    dataInicial.addEventListener("change", exibirRelatorio);

    dataFinal.addEventListener("change", exibirRelatorio);

    document
      .getElementById("limpar-filtros-relatorio")
      .addEventListener("click", limparFiltrosRelatorio);

    document
      .getElementById("exportar-relatorio")
      .addEventListener("click", exportarRelatorioCSV);

    document
      .getElementById("imprimir-relatorio")
      .addEventListener("click", imprimirRelatorio);

    /* =====================================
     SINCRONIZAÇÃO DOS RELATÓRIOS
  ===================================== */

    function sincronizarRelatorios() {
      if (!validarAcessoAdmin()) return;

      atualizarIndicadoresRelatorios();

      exibirGraficoCategorias();

      exibirGraficoEstoque();

      exibirRelatorio();
    }

    window.addEventListener("storage", (event) => {
      if (
        [
          CHAVE_PRODUTOS,

          CHAVE_CATEGORIAS,

          CHAVE_MOVIMENTACOES,

          CHAVE_FUNCIONARIOS,

          CHAVE_ATIVIDADES,
        ].includes(event.key) ||
        event.key === null
      ) {
        sincronizarRelatorios();
      }
    });

    window.addEventListener("pageshow", sincronizarRelatorios);

    window.addEventListener("focus", sincronizarRelatorios);

    /* INICIALIZAÇÃO */

    sincronizarRelatorios();
  }

  /* =========================================
   25. CONFIGURAÇÕES — ELEMENTOS DA PÁGINA
========================================= */

  const configuracoesNav = document.querySelector(".configuracoes-nav");

  /* =========================================
   26. CONFIGURAÇÕES — GERENCIAMENTO
========================================= */

  if (configuracoesNav) {
    const abas = document.querySelectorAll(".config-aba");

    const paineis = document.querySelectorAll(".config-painel");

    const formularios = document.querySelectorAll('[data-form="mercado"]');

    const mensagem = document.getElementById("config-mensagem");

    const campo = (id) => document.getElementById(id);

    /* MENSAGENS */

    function mostrarMensagemConfig(texto, erro = false) {
      mensagem.textContent = texto;

      mensagem.classList.toggle("erro", erro);

      mensagem.hidden = false;
    }

    /* NAVEGAÇÃO ENTRE PAINÉIS */

    function selecionarPainelConfig(nome) {
      abas.forEach((aba) => {
        const ativa = aba.dataset.config === nome;

        aba.classList.toggle("ativo", ativa);

        aba.setAttribute("aria-pressed", String(ativa));
      });

      paineis.forEach((painel) => {
        painel.hidden = painel.dataset.painel !== nome;
      });

      mensagem.hidden = true;

      if (nome === "sistema") {
        atualizarInformacoesSistema();
      }
    }

    abas.forEach((aba) => {
      aba.addEventListener("click", () => {
        selecionarPainelConfig(aba.dataset.config);
      });
    });

    /* CARREGAMENTO DAS CONFIGURAÇÕES */

    function preencherConfiguracoes() {
      const configuracoes = obterConfiguracoes();

      formularios.forEach((formulario) => {
        Array.from(formulario.elements).forEach((elemento) => {
          if (elemento.name && Object.hasOwn(configuracoes, elemento.name)) {
            elemento.value = configuracoes[elemento.name];
          }
        });
      });
    }

    /* VALIDAÇÃO DAS CONFIGURAÇÕES */

    function validarConfiguracoes(configuracoes) {
      const camposObrigatorios = [
        "nome",
        "slogan",
        "descricao",
        "sobre",
        "compromisso",
        "endereco",
        "horarioSemana",
        "horarioSabado",
        "horarioDomingo",
      ];

      const limites = {
        nome: 60,
        slogan: 150,
        descricao: 300,
        sobre: 1000,
        compromisso: 500,
        endereco: 200,
        telefone: 25,
        whatsapp: 25,
        email: 120,
        instagram: 31,
        horarioSemana: 80,
        horarioSabado: 80,
        horarioDomingo: 80,
      };

      for (const [chave, limite] of Object.entries(limites)) {
        const valor = configuracoes[chave];

        if (typeof valor !== "string" || valor.length > limite) {
          throw new Error("Campo inválido: " + chave);
        }
      }

      for (const chave of camposObrigatorios) {
        if (!configuracoes[chave].trim()) {
          throw new Error("Preencha os campos obrigatórios.");
        }
      }

      const minimo = configuracoes.estoqueMinimoPadrao;

      if (!Number.isSafeInteger(minimo) || minimo < 0 || minimo > 1000000) {
        throw new Error("Informe um estoque mínimo válido.");
      }

      if (
        configuracoes.whatsapp &&
        !/^55\d{10,11}$/.test(configuracoes.whatsapp)
      ) {
        throw new Error("Informe o WhatsApp com 55, DDD e número.");
      }

      if (
        configuracoes.instagram &&
        !/^[a-zA-Z0-9._]{1,30}$/.test(configuracoes.instagram)
      ) {
        throw new Error("Informe um perfil de Instagram válido.");
      }

      if (
        configuracoes.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuracoes.email)
      ) {
        throw new Error("Informe um e-mail válido.");
      }
    }

    /* SALVAMENTO DAS CONFIGURAÇÕES */

    formularios.forEach((formulario) => {
      formulario.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!validarAcessoAdmin()) return;

        const configuracoes = obterConfiguracoes();

        const dados = new FormData(formulario);

        for (const [chave, valor] of dados.entries()) {
          configuracoes[chave] = valor.trim();
        }

        configuracoes.whatsapp = configuracoes.whatsapp.replace(/\D/g, "");

        configuracoes.instagram = configuracoes.instagram.replace(/^@/, "");

        configuracoes.estoqueMinimoPadrao = Number(
          configuracoes.estoqueMinimoPadrao,
        );

        try {
          validarConfiguracoes(configuracoes);

          salvarConfiguracoes(configuracoes);
        } catch (erro) {
          mostrarMensagemConfig(erro.message, true);

          return;
        }

        registrarAtividade(
          "Configurações",
          "configuracao",
          "Informações do mercado atualizadas.",
        );

        preencherConfiguracoes();

        atualizarIdentidadeAdmin();

        atualizarInformacoesSistema();

        mostrarMensagemConfig("Configurações salvas com sucesso.");
      });
    });

    /* =====================================
     MINHA CONTA — CARREGAMENTO
  ===================================== */

    function preencherMinhaConta() {
      const funcionario = obterFuncionarioLogado();

      if (!funcionario) return;

      campo("config-conta-nome").value = funcionario.nome;

      campo("config-conta-usuario").value = funcionario.usuario;

      campo("config-conta-email").value = funcionario.email || "";

      campo("config-conta-telefone").value = funcionario.telefone || "";
    }

    /* MINHA CONTA — SALVAMENTO */

    campo("form-config-conta").addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validarAcessoAdmin()) return;

      const logado = obterFuncionarioLogado();

      const funcionarios = obterFuncionarios();

      const funcionario = funcionarios.find((item) => item.id === logado.id);

      if (!funcionario) return;

      const nome = campo("config-conta-nome").value.trim();

      if (!nome) {
        mostrarMensagemConfig("Informe seu nome completo.", true);

        return;
      }

      funcionario.nome = nome;

      funcionario.email = campo("config-conta-email").value.trim();

      funcionario.telefone = campo("config-conta-telefone").value.trim();

      salvarFuncionarios(funcionarios);

      registrarAtividade(
        "Configurações",
        "edicao",
        "Perfil administrativo atualizado.",
      );

      atualizarPerfilAdmin(funcionario);

      preencherMinhaConta();

      mostrarMensagemConfig("Perfil atualizado com sucesso.");
    });

    /* MINHA CONTA — ALTERAÇÃO DE SENHA */

    campo("form-config-senha").addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validarAcessoAdmin()) return;

      const logado = obterFuncionarioLogado();

      const atual = campo("config-senha-atual").value;

      const nova = campo("config-nova-senha").value;

      const confirmar = campo("config-confirmar-senha").value;

      if (!autenticarFuncionario(logado.usuario, atual)) {
        mostrarMensagemConfig("Senha atual incorreta.", true);

        return;
      }

      if (nova.length < 6 || nova.length > 64 || !nova.trim()) {
        mostrarMensagemConfig(
          "A nova senha deve possuir de 6 a 64 caracteres.",
          true,
        );

        return;
      }

      if (nova !== confirmar) {
        mostrarMensagemConfig("A confirmação da senha está incorreta.", true);

        return;
      }

      const funcionarios = obterFuncionarios();

      const funcionario = funcionarios.find((item) => item.id === logado.id);

      if (!funcionario) return;

      funcionario.senhaDemonstrativa = nova;

      salvarFuncionarios(funcionarios);

      registrarAtividade(
        "Configurações",
        "credenciais",
        "Senha da própria conta alterada.",
      );

      event.target.reset();

      mostrarMensagemConfig("Senha alterada com sucesso.");
    });

    /* =====================================
     INFORMAÇÕES DO SISTEMA
  ===================================== */

    function atualizarInformacoesSistema() {
      const chaves = [
        CHAVE_PRODUTOS,
        CHAVE_CATEGORIAS,
        CHAVE_MOVIMENTACOES,
        CHAVE_FUNCIONARIOS,
        CHAVE_ATIVIDADES,
        CHAVE_CONFIGURACOES,
        CHAVE_ENCARTE,
      ];

      const bytes = chaves.reduce((total, chave) => {
        const dados = localStorage.getItem(chave) || "";

        return total + (chave.length + dados.length) * 2;
      }, 0);

      campo("sistema-nome").textContent = obterConfiguracoes().nome;

      campo("sistema-armazenamento").textContent =
        (bytes / 1024).toFixed(2) + " KB";

      campo("sistema-produtos").textContent = obterProdutos().length;

      campo("sistema-funcionarios").textContent = obterFuncionarios().length;

      campo("sistema-movimentacoes").textContent = obterMovimentacoes().length;

      campo("sistema-atividades").textContent = obterAtividades().length;
    }

    /* =====================================
   BACKUP — EXPORTAÇÃO
===================================== */

    function exportarBackupSistema() {
      if (!validarAcessoAdmin()) return;

      const backup = {
        sistema: "mercado-ficticio",
        versao: 1,
        data: new Date().toISOString(),

        produtos: obterProdutos(),
        categorias: obterCategorias(),
        movimentacoes: obterMovimentacoes(),
        atividades: obterAtividades(),
        configuracoes: obterConfiguracoes(),
        encarte: obterEncarte(),
      };

      const arquivo = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(arquivo);

      const link = document.createElement("a");

      link.href = url;

      link.download =
        "mercado-ficticio-backup-" +
        new Date().toISOString().slice(0, 10) +
        ".json";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      registrarAtividade(
        "Configurações",
        "backup",
        "Backup operacional exportado.",
      );

      atualizarInformacoesSistema();

      mostrarMensagemConfig("Backup exportado com sucesso.");
    }

    /* =====================================
   BACKUP — VALIDAÇÃO
===================================== */

    function validarBackupSistema(backup) {
      const objetoValido = (valor) =>
        valor !== null && typeof valor === "object" && !Array.isArray(valor);

      const textoValido = (valor) => typeof valor === "string";

      const inteiroValido = (valor) =>
        Number.isSafeInteger(valor) && valor >= 0;

      const idValido = (valor) => Number.isSafeInteger(valor) && valor > 0;

      const dataValida = (valor) =>
        textoValido(valor) && Number.isFinite(Date.parse(valor));

      const imagemValida = (valor, pasta) =>
        textoValido(valor) &&
        (valor === "" ||
          new RegExp(
            "^assets/" + pasta + "/[\\w.-]+\\.(png|jpg|jpeg|webp)$",
            "i",
          ).test(valor));

      if (
        !objetoValido(backup) ||
        backup.sistema !== "mercado-ficticio" ||
        backup.versao !== 1
      ) {
        throw new Error("Formato de backup incompatível.");
      }

      const listas = [
        backup.produtos,
        backup.categorias,
        backup.movimentacoes,
        backup.atividades,
      ];

      if (!listas.every(Array.isArray)) {
        throw new Error("O backup possui dados incompletos.");
      }

      /* VALIDAR CATEGORIAS */

      const categoriasValidas = backup.categorias.every(
        (item) =>
          objetoValido(item) &&
          idValido(item.id) &&
          textoValido(item.nome) &&
          item.nome.trim() !== "" &&
          item.nome.toLowerCase() !== "todos" &&
          textoValido(item.descricao) &&
          imagemValida(item.imagem, "departamentos"),
      );

      if (!categoriasValidas) {
        throw new Error("O backup possui categorias inválidas.");
      }

      const nomesCategorias = new Set(
        backup.categorias.map((item) => item.nome),
      );

      const idsCategorias = new Set(backup.categorias.map((item) => item.id));

      const nomesNormalizados = new Set(
        backup.categorias.map((item) => item.nome.trim().toLowerCase()),
      );

      if (
        idsCategorias.size !== backup.categorias.length ||
        nomesNormalizados.size !== backup.categorias.length
      ) {
        throw new Error("O backup possui categorias duplicadas.");
      }

      /* VALIDAR PRODUTOS */

      const produtosValidos = backup.produtos.every(
        (item) =>
          objetoValido(item) &&
          idValido(item.id) &&
          textoValido(item.nome) &&
          item.nome.trim() !== "" &&
          nomesCategorias.has(item.categoria) &&
          textoValido(item.descricao) &&
          imagemValida(item.imagem, "produtos") &&
          Number.isFinite(item.preco) &&
          item.preco > 0 &&
          (item.precoAnterior == null ||
            (Number.isFinite(item.precoAnterior) &&
              item.precoAnterior > item.preco)) &&
          (item.estoque == null || inteiroValido(item.estoque)) &&
          (item.estoqueMinimo == null || inteiroValido(item.estoqueMinimo)),
      );

      if (!produtosValidos) {
        throw new Error("O backup possui produtos inválidos.");
      }

      const idsProdutos = new Set(backup.produtos.map((item) => item.id));

      if (idsProdutos.size !== backup.produtos.length) {
        throw new Error("O backup possui produtos duplicados.");
      }

      /* VALIDAR MOVIMENTAÇÕES */

      const movimentacoesValidas = backup.movimentacoes.every(
        (item) =>
          objetoValido(item) &&
          idValido(item.id) &&
          idValido(item.produtoId) &&
          textoValido(item.produtoNome) &&
          ["entrada", "saida"].includes(item.tipo) &&
          inteiroValido(item.quantidade) &&
          item.quantidade > 0 &&
          inteiroValido(item.estoqueAnterior) &&
          inteiroValido(item.estoqueAtual) &&
          (item.tipo === "entrada"
            ? item.estoqueAtual === item.estoqueAnterior + item.quantidade
            : item.estoqueAtual === item.estoqueAnterior - item.quantidade) &&
          textoValido(item.motivo) &&
          textoValido(item.responsavel) &&
          dataValida(item.data),
      );

      if (!movimentacoesValidas) {
        throw new Error("O backup possui movimentações inválidas.");
      }

      /* VALIDAR ATIVIDADES */

      const atividadesValidas = backup.atividades.every(
        (item) =>
          objetoValido(item) &&
          idValido(item.id) &&
          textoValido(item.modulo) &&
          textoValido(item.acao) &&
          textoValido(item.descricao) &&
          textoValido(item.responsavel) &&
          dataValida(item.data),
      );

      if (!atividadesValidas) {
        throw new Error("O backup possui atividades inválidas.");
      }

      /* VALIDAR CONFIGURAÇÕES */

      if (!objetoValido(backup.configuracoes)) {
        throw new Error("Configurações ausentes no backup.");
      }

      validarConfiguracoes(backup.configuracoes);

      /* VALIDAR ENCARTE DIGITAL */

      if (
        backup.encarte !== undefined &&
        !validarDadosEncarte(backup.encarte)
      ) {
        throw new Error("O backup possui dados de encarte inválidos.");
      }
    }

    /* =====================================
   BACKUP — RESTAURAÇÃO
===================================== */

    async function restaurarBackupSistema(arquivo) {
      if (!validarAcessoAdmin() || !arquivo) return;

      try {
        if (arquivo.size > 5 * 1024 * 1024) {
          throw new Error("O arquivo excede o limite de 5 MB.");
        }

        const conteudo = await arquivo.text();

        const backup = JSON.parse(conteudo);

        validarBackupSistema(backup);

        if (!validarAcessoAdmin()) return;

        const confirmar = window.confirm(
          "Deseja restaurar este backup?\n\n" +
            "Os produtos, categorias, movimentações, atividades, " +
            "configurações e o encarte digital atuais serão substituídos.\n\n" +
            "As contas e credenciais dos funcionários serão preservadas.",
        );

        if (!confirmar) return;

        if (!validarAcessoAdmin()) return;

        /* PREPARAR DADOS */

        const novosDados = [
          [CHAVE_PRODUTOS, JSON.stringify(backup.produtos)],
          [CHAVE_CATEGORIAS, JSON.stringify(backup.categorias)],
          [CHAVE_MOVIMENTACOES, JSON.stringify(backup.movimentacoes)],
          [CHAVE_ATIVIDADES, JSON.stringify(backup.atividades)],
          [CHAVE_CONFIGURACOES, JSON.stringify(backup.configuracoes)],
          [CHAVE_ENCARTE, JSON.stringify(backup.encarte ?? encarteInicial)],
          ["mercadoFicticioVersaoProdutos", "2"],
        ];

        /* PRESERVAR OS DADOS ATUAIS */

        const dadosAnteriores = novosDados.map(([chave]) => [
          chave,
          localStorage.getItem(chave),
        ]);

        /* REALIZAR A RESTAURAÇÃO */

        try {
          novosDados.forEach(([chave, valor]) => {
            localStorage.setItem(chave, valor);
          });

          registrarAtividade(
            "Configurações",
            "restauracao",
            "Backup operacional restaurado.",
          );
        } catch (erro) {
          /* TENTAR RECUPERAR OS DADOS ANTERIORES */

          dadosAnteriores.forEach(([chave]) => {
            localStorage.removeItem(chave);
          });

          dadosAnteriores.forEach(([chave, valor]) => {
            if (valor !== null) {
              localStorage.setItem(chave, valor);
            }
          });

          throw erro;
        }

        preencherConfiguracoes();

        atualizarIdentidadeAdmin();

        atualizarInformacoesSistema();

        mostrarMensagemConfig("Backup restaurado com sucesso.");
      } catch (erro) {
        mostrarMensagemConfig(
          "Não foi possível restaurar o backup: " + erro.message,
          true,
        );
      }
    }

    /* =====================================
   EVENTOS DO BACKUP
===================================== */

    campo("exportar-backup").addEventListener("click", exportarBackupSistema);

    campo("importar-backup").addEventListener("click", () =>
      campo("arquivo-backup").click(),
    );

    campo("arquivo-backup").addEventListener("change", async (event) => {
      const arquivo = event.target.files[0];

      await restaurarBackupSistema(arquivo);

      event.target.value = "";
    });

    /* =====================================
   INICIALIZAÇÃO E SINCRONIZAÇÃO
===================================== */

    preencherConfiguracoes();

    preencherMinhaConta();

    atualizarInformacoesSistema();

    selecionarPainelConfig("identidade");

    window.addEventListener("storage", (event) => {
      if (!validarAcessoAdmin()) return;

      if (event.key === CHAVE_CONFIGURACOES || event.key === null) {
        preencherConfiguracoes();

        atualizarIdentidadeAdmin();
      }

      if (event.key === CHAVE_FUNCIONARIOS || event.key === null) {
        preencherMinhaConta();
      }

      atualizarInformacoesSistema();
    });
  }

  /* =========================================
   27. ENCARTE DIGITAL — ELEMENTOS DA PÁGINA
========================================= */

  const formEncarte = document.getElementById("form-encarte");

  /* =========================================
   28. ENCARTE DIGITAL — GERENCIAMENTO
========================================= */

  if (formEncarte) {
    const encarteTitulo = document.getElementById("encarte-admin-titulo");

    const encarteSubtitulo = document.getElementById("encarte-admin-subtitulo");

    const encarteInicio = document.getElementById("encarte-admin-inicio");

    const encarteFim = document.getElementById("encarte-admin-fim");

    const encarteGrade = document.getElementById("encarte-admin-produtos");

    const encarteStatus = document.getElementById("encarte-admin-status");

    const encarteTotal = document.getElementById("encarte-admin-total");

    const encarteVazio = document.getElementById("encarte-admin-vazio");

    const encarteMensagem = document.getElementById("encarte-admin-mensagem");

    const encarteRetirar = document.getElementById("encarte-retirar");

    let encarteAlterado = false;

    let encarteConflito = false;

    const formatarPrecoEncarte = (valor) => formatarMoeda(valor);

    /* =====================================
     MENSAGENS
  ===================================== */

    function mostrarMensagemEncarte(texto, erro = false) {
      encarteMensagem.textContent = texto;

      encarteMensagem.classList.toggle("erro", erro);

      encarteMensagem.hidden = false;
    }

    /* =====================================
     SITUAÇÃO DA CAMPANHA
  ===================================== */

    function atualizarStatusEncarte() {
      const encarte = obterEncarte();

      const situacao = obterSituacaoEncarte(encarte);

      const nomes = {
        rascunho: "Rascunho",
        vigente: "Publicado — vigente",
        agendado: "Publicação agendada",
        encerrado: "Campanha encerrada",
        incompleto: "Campanha incompleta",
        "sem-produtos": "Sem produtos disponíveis",
      };

      encarteStatus.textContent = nomes[situacao];

      encarteStatus.dataset.status = situacao;

      encarteRetirar.disabled = !encarte.publicado;
    }

    /* =====================================
     PRODUTOS SELECIONADOS
  ===================================== */

    function obterSelecaoEncarte() {
      return Array.from(
        encarteGrade.querySelectorAll('input[type="checkbox"]:checked'),
      ).map((campo) => Number(campo.value));
    }

    function atualizarTotalEncarte() {
      encarteTotal.textContent = obterSelecaoEncarte().length;
    }

    /* =====================================
     EXIBIÇÃO DOS PRODUTOS
  ===================================== */

    function exibirSelecaoEncarte(selecionados) {
      const produtos = obterProdutosElegiveisEncarte();

      encarteGrade.replaceChildren();

      encarteVazio.hidden = produtos.length > 0;

      produtos.forEach((produto) => {
        const item = document.createElement("label");

        item.className = "encarte-admin-produto";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.value = String(produto.id);

        checkbox.checked = selecionados.includes(produto.id);

        item.appendChild(checkbox);

        if (produto.imagem) {
          const imagem = document.createElement("img");

          imagem.src = "../" + produto.imagem;

          imagem.alt = "";

          imagem.loading = "lazy";

          item.appendChild(imagem);
        }

        const informacoes = document.createElement("div");

        informacoes.className = "encarte-admin-produto-info";

        const nome = document.createElement("strong");

        nome.textContent = produto.nome;

        const precoAnterior = document.createElement("del");

        precoAnterior.textContent = formatarPrecoEncarte(produto.precoAnterior);

        const precoAtual = document.createElement("span");

        precoAtual.textContent = formatarPrecoEncarte(produto.preco);

        informacoes.append(nome, precoAnterior, precoAtual);

        item.appendChild(informacoes);

        encarteGrade.appendChild(item);
      });

      atualizarTotalEncarte();
    }

    /* =====================================
     CARREGAMENTO DA CAMPANHA
  ===================================== */

    function carregarEncarteAdmin() {
      const encarte = obterEncarte();

      encarteTitulo.value = encarte.titulo;

      encarteSubtitulo.value = encarte.subtitulo;

      encarteInicio.value = encarte.dataInicial;

      encarteFim.value = encarte.dataFinal;

      exibirSelecaoEncarte(encarte.produtos);

      atualizarStatusEncarte();

      encarteAlterado = false;

      encarteConflito = false;
    }

    /* =====================================
     SALVAMENTO E PUBLICAÇÃO
  ===================================== */

    function salvarCampanhaEncarte(publicar) {
      if (!validarAcessoAdmin()) return;

      if (encarteConflito) {
        mostrarMensagemEncarte(
          "A campanha foi modificada em outra aba. Recarregue a página antes de salvar.",
          true,
        );

        return;
      }

      const produtosSelecionados = obterSelecaoEncarte();

      const produtosDisponiveis = obterProdutosElegiveisEncarte();

      const idsDisponiveis = new Set(
        produtosDisponiveis.map((produto) => produto.id),
      );

      const encarte = {
        titulo: encarteTitulo.value.trim(),

        subtitulo: encarteSubtitulo.value.trim(),

        dataInicial: encarteInicio.value,

        dataFinal: encarteFim.value,

        produtos: produtosSelecionados.filter((id) => idsDisponiveis.has(id)),

        publicado: publicar,
      };

      if (!encarte.titulo) {
        mostrarMensagemEncarte("Informe o título da campanha.", true);

        return;
      }

      if (
        encarte.dataInicial &&
        encarte.dataFinal &&
        encarte.dataInicial > encarte.dataFinal
      ) {
        mostrarMensagemEncarte(
          "A data final não pode ser anterior à data inicial.",
          true,
        );

        return;
      }

      if (publicar) {
        if (!encarte.dataInicial || !encarte.dataFinal) {
          mostrarMensagemEncarte(
            "Informe o período de validade da campanha.",
            true,
          );

          return;
        }

        if (encarte.dataFinal < obterDataEncarte()) {
          mostrarMensagemEncarte(
            "Não é possível publicar uma campanha vencida.",
            true,
          );

          return;
        }

        if (encarte.produtos.length === 0) {
          mostrarMensagemEncarte(
            "Selecione pelo menos um produto disponível.",
            true,
          );

          return;
        }
      }

      if (!validarDadosEncarte(encarte)) {
        mostrarMensagemEncarte("Verifique os dados da campanha.", true);

        return;
      }

      if (
        !publicar &&
        obterEncarte().publicado &&
        !window.confirm(
          "Salvar como rascunho retirará o encarte de circulação. Continuar?",
        )
      ) {
        return;
      }

      try {
        salvarEncarte(encarte);
      } catch (erro) {
        mostrarMensagemEncarte("Não foi possível salvar a campanha.", true);

        return;
      }

      registrarAtividade(
        "Promoções",

        publicar ? "encarte-publicado" : "edicao",

        publicar
          ? `Encarte "${encarte.titulo}" publicado.`
          : `Rascunho do encarte "${encarte.titulo}" salvo.`,
      );

      carregarEncarteAdmin();

      mostrarMensagemEncarte(
        publicar
          ? "Encarte salvo e publicação configurada com sucesso."
          : "Rascunho salvo com sucesso.",
      );
    }

    /* =====================================
     RETIRAR PUBLICAÇÃO
  ===================================== */

    function retirarPublicacaoEncarte() {
      if (!validarAcessoAdmin()) return;

      const encarte = obterEncarte();

      if (!encarte.publicado) return;

      const confirmar = window.confirm(
        "Deseja retirar o encarte de circulação?",
      );

      if (!confirmar) return;

      encarte.publicado = false;

      salvarEncarte(encarte);

      registrarAtividade(
        "Promoções",

        "encarte-retirado",

        `Encarte "${encarte.titulo}" retirado de circulação.`,
      );

      atualizarStatusEncarte();

      mostrarMensagemEncarte("Publicação retirada com sucesso.");
    }

    /* =====================================
     EVENTOS
  ===================================== */

    formEncarte.addEventListener("input", () => {
      encarteAlterado = true;

      atualizarTotalEncarte();
    });

    formEncarte.addEventListener("submit", (event) => {
      event.preventDefault();

      salvarCampanhaEncarte(true);
    });

    document
      .getElementById("encarte-salvar-rascunho")
      .addEventListener("click", () => {
        salvarCampanhaEncarte(false);
      });

    encarteRetirar.addEventListener("click", retirarPublicacaoEncarte);

    document
      .getElementById("encarte-selecionar-todos")
      .addEventListener("click", () => {
        encarteGrade
          .querySelectorAll('input[type="checkbox"]')
          .forEach((campo) => {
            campo.checked = true;
          });

        encarteAlterado = true;

        atualizarTotalEncarte();
      });

    document
      .getElementById("encarte-desmarcar-todos")
      .addEventListener("click", () => {
        encarteGrade
          .querySelectorAll('input[type="checkbox"]')
          .forEach((campo) => {
            campo.checked = false;
          });

        encarteAlterado = true;

        atualizarTotalEncarte();
      });

    /* =====================================
     SINCRONIZAÇÃO
  ===================================== */

    function sincronizarEncarteAdmin() {
      if (!validarAcessoAdmin()) return;

      const selecionados = encarteAlterado
        ? obterSelecaoEncarte()
        : obterEncarte().produtos;

      exibirSelecaoEncarte(selecionados);

      atualizarStatusEncarte();
    }

    window.addEventListener("storage", (event) => {
      if (event.key === CHAVE_ENCARTE || event.key === null) {
        if (encarteAlterado) {
          encarteConflito = true;

          sincronizarEncarteAdmin();

          mostrarMensagemEncarte(
            "A campanha foi alterada em outra aba. Recarregue antes de salvar para evitar sobrescrever alterações.",
            true,
          );
        } else {
          carregarEncarteAdmin();
        }
      } else if (event.key === CHAVE_PRODUTOS) {
        sincronizarEncarteAdmin();
      }
    });

    window.addEventListener("pageshow", sincronizarEncarteAdmin);

    window.addEventListener("focus", sincronizarEncarteAdmin);

    document.addEventListener("promocoes-atualizadas", sincronizarEncarteAdmin);

    /* INICIALIZAÇÃO */

    carregarEncarteAdmin();

    setInterval(() => {
      if (!document.hidden) {
        atualizarStatusEncarte();
      }
    }, 30000);
  }
})();
