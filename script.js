/* =================================
   MERCADO FICTÍCIO
   Arquivo principal JavaScript
================================= */

console.log("Mercado Fictício iniciado!");

/* =========================================
   CATÁLOGO — CARREGAMENTO DOS PRODUTOS
========================================= */

let listaProdutos = [];

/* =========================================
   HERO — CARROSSEL DE APRESENTAÇÃO
========================================= */

const heroSlides = document.querySelectorAll(".hero-slide");

const controleCarrossel = document.getElementById("controle-carrossel");

const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");

let slideAtual = 0;

let intervaloCarrossel = null;

heroSlides.forEach((slide, indice) => {
  slide.setAttribute("aria-hidden", String(indice !== slideAtual));
});

function trocarSlide() {
  if (document.hidden) return;

  heroSlides[slideAtual].classList.remove("ativo");
  heroSlides[slideAtual].setAttribute("aria-hidden", "true");

  slideAtual = (slideAtual + 1) % heroSlides.length;

  heroSlides[slideAtual].classList.add("ativo");
  heroSlides[slideAtual].setAttribute("aria-hidden", "false");
}

function controlarCarrossel(reproduzir) {
  clearInterval(intervaloCarrossel);

  intervaloCarrossel = null;

  if (reproduzir) {
    intervaloCarrossel = setInterval(trocarSlide, 5000);
  }

  controleCarrossel.textContent = reproduzir
    ? "Pausar apresentação"
    : "Retomar apresentação";
}

if (heroSlides.length > 1 && controleCarrossel) {
  controleCarrossel.hidden = false;

  controlarCarrossel(!movimentoReduzido.matches);

  controleCarrossel.addEventListener("click", () => {
    controlarCarrossel(intervaloCarrossel === null);
  });

  movimentoReduzido.addEventListener("change", (event) => {
    if (event.matches) {
      controlarCarrossel(false);
    }
  });
}

/* =========================================
   CATÁLOGO — ELEMENTOS DA PÁGINA
========================================= */

const gradeProdutos = document.querySelector(".produtos-grid");
const pesquisaProdutos = document.getElementById("pesquisa-produtos");
const filtroCategoria = document.getElementById("filtro-categoria");
const limparFiltros = document.getElementById("limpar-filtros");

/* =========================================
   CATÁLOGO — FORMATAÇÃO DE PREÇOS
========================================= */

function formatarPreco(valor) {
  return formatarMoeda(valor);
}

/* =========================================
   PRODUTOS — INDICADOR DE DISPONIBILIDADE
========================================= */

function criarIndicadorDisponibilidade(produto) {
  const disponibilidade = obterDisponibilidadeProduto(produto);

  const indicador = document.createElement("div");

  indicador.classList.add("produto-disponibilidade", disponibilidade.classe);

  const icone = document.createElement("i");

  icone.className = `fas ${disponibilidade.icone}`;

  icone.setAttribute("aria-hidden", "true");

  const texto = document.createElement("span");

  texto.textContent = disponibilidade.texto;

  indicador.append(icone, texto);

  return indicador;
}

/* =========================================
   CATÁLOGO — EXIBIÇÃO DOS PRODUTOS
========================================= */

function exibirProdutos(produtos) {
  if (!gradeProdutos) return;

  const contador = document.getElementById("contador-produtos-catalogo");

  if (contador) {
    const mensagem =
      produtos.length === 0
        ? "Nenhum produto encontrado."
        : produtos.length === 1
          ? "1 produto encontrado."
          : `${produtos.length} produtos encontrados.`;

    if (contador.textContent !== mensagem) {
      contador.textContent = mensagem;
    }
  }

  gradeProdutos.innerHTML = "";
  const mensagemVazia = document.getElementById("produtos-vazio");

  if (mensagemVazia) {
    mensagemVazia.hidden = produtos.length > 0;
  }

  produtos.forEach((produto) => {
    const card = document.createElement("article");
    card.classList.add("produto-card");

    if (obterSituacaoEstoque(produto) === "esgotado") {
      card.classList.add("produto-esgotado");
    }

    if (produto.precoAnterior) {
      const selo = document.createElement("span");
      selo.classList.add("produto-selo");
      selo.textContent = "OFERTA";
      card.appendChild(selo);
    }

    const imagemContainer = document.createElement("div");
    imagemContainer.classList.add("produto-imagem");

    if (produto.imagem) {
      const imagem = document.createElement("img");

      imagem.loading = "lazy";
      imagem.decoding = "async";

      imagem.src = produto.imagem;
      imagem.alt = produto.nome;

      imagemContainer.appendChild(imagem);
    } else {
      const semImagem = document.createElement("span");

      semImagem.classList.add("produto-sem-imagem");
      semImagem.textContent = "IMAGEM INDISPONÍVEL";

      imagemContainer.appendChild(semImagem);
    }

    const informacoes = document.createElement("div");
    informacoes.classList.add("produto-info");

    const categoria = document.createElement("span");
    categoria.classList.add("produto-categoria");
    categoria.textContent = produto.categoria;

    const nome = document.createElement("h3");
    nome.textContent = produto.nome;

    const descricao = document.createElement("p");
    descricao.textContent = produto.descricao;

    const precoContainer = document.createElement("div");
    precoContainer.classList.add("produto-preco");

    if (produto.precoAnterior) {
      const precoAnterior = document.createElement("del");
      precoAnterior.textContent = formatarPreco(produto.precoAnterior);
      precoContainer.appendChild(precoAnterior);
    }

    const preco = document.createElement("strong");
    preco.textContent = formatarPreco(produto.preco);

    precoContainer.appendChild(preco);

    const disponibilidade = criarIndicadorDisponibilidade(produto);

    informacoes.append(
      categoria,
      nome,
      descricao,
      precoContainer,
      disponibilidade,
    );

    card.append(imagemContainer, informacoes);

    gradeProdutos.appendChild(card);
  });
}

/* =========================================
   CATÁLOGO — PESQUISA E FILTROS
========================================= */

function filtrarProdutos() {
  if (!pesquisaProdutos || !filtroCategoria) return;

  const pesquisa = pesquisaProdutos.value.toLowerCase().trim();
  const categoriaSelecionada = filtroCategoria.value;

  const produtosFiltrados = listaProdutos.filter((produto) => {
    const correspondeNome = produto.nome.toLowerCase().includes(pesquisa);

    const correspondeCategoria =
      categoriaSelecionada === "todos" ||
      produto.categoria === categoriaSelecionada;

    return correspondeNome && correspondeCategoria;
  });

  exibirProdutos(produtosFiltrados);
}

/* =========================================
   CATÁLOGO — INICIALIZAÇÃO
========================================= */

if (gradeProdutos) {
  if (!document.getElementById("categorias-grid")) {
    listaProdutos = obterProdutos();

    exibirProdutos(listaProdutos);
  }

  pesquisaProdutos.addEventListener("input", filtrarProdutos);
  filtroCategoria.addEventListener("change", filtrarProdutos);

  if (limparFiltros) {
    limparFiltros.addEventListener("click", () => {
      pesquisaProdutos.value = "";
      filtroCategoria.value = "todos";

      filtrarProdutos();
    });
  }
}

/* =========================================
   CATÁLOGO — SINCRONIZAÇÃO DOS DADOS
========================================= */

if (gradeProdutos) {
  window.addEventListener("storage", (event) => {
    if (event.key === CHAVE_PRODUTOS || event.key === null) {
      listaProdutos = obterProdutos();

      filtrarProdutos();
    }
  });
}

/* =========================================
   OFERTAS — ELEMENTOS DA PÁGINA
========================================= */

const gradeOfertas = document.getElementById("ofertas-grid");
const mensagemOfertasVazio = document.getElementById("ofertas-vazio");

/* =========================================
   OFERTAS — EXIBIÇÃO DOS PRODUTOS
========================================= */

function exibirOfertas() {
  if (!gradeOfertas) return;

  const produtos = obterProdutos();

  const ofertas = produtos.filter((produto) => {
    return produto.precoAnterior > produto.preco;
  });

  gradeOfertas.replaceChildren();

  if (mensagemOfertasVazio) {
    mensagemOfertasVazio.hidden = ofertas.length > 0;
  }

  ofertas.forEach((produto) => {
    /* CRIAÇÃO DO CARD */

    const card = document.createElement("article");
    card.classList.add("oferta-card");

    if (obterSituacaoEstoque(produto) === "esgotado") {
      card.classList.add("produto-esgotado");
    }

    /* ÁREA VISUAL */

    const visual = document.createElement("div");
    visual.classList.add("oferta-visual");

    /* ETIQUETA DE OFERTA */

    const etiqueta = document.createElement("span");
    etiqueta.classList.add("oferta-etiqueta");
    etiqueta.textContent = "OFERTA";

    /* IMAGEM DO PRODUTO */

    const imagemContainer = document.createElement("div");
    imagemContainer.classList.add("oferta-imagem");

    if (produto.imagem) {
      const imagem = document.createElement("img");

      imagem.loading = "lazy";
      imagem.decoding = "async";

      imagem.src = produto.imagem;
      imagem.alt = produto.nome;

      imagem.addEventListener("error", () => {
        const semImagem = document.createElement("span");

        semImagem.classList.add("produto-sem-imagem");
        semImagem.textContent = "IMAGEM INDISPONÍVEL";

        imagemContainer.replaceChildren(semImagem);
      });

      imagemContainer.appendChild(imagem);
    } else {
      const semImagem = document.createElement("span");

      semImagem.classList.add("produto-sem-imagem");
      semImagem.textContent = "IMAGEM INDISPONÍVEL";

      imagemContainer.appendChild(semImagem);
    }

    visual.append(etiqueta, imagemContainer);

    /* INFORMAÇÕES DO PRODUTO */

    const informacoes = document.createElement("div");
    informacoes.classList.add("oferta-info");

    const nome = document.createElement("h3");
    nome.textContent = produto.nome;

    /* PREÇO ANTERIOR */

    const precoAntigo = document.createElement("span");

    precoAntigo.classList.add("preco-antigo");

    precoAntigo.textContent = "De " + formatarPreco(produto.precoAnterior);

    /* PREÇO ATUAL */

    const precoAtual = document.createElement("strong");

    precoAtual.classList.add("preco-atual");

    precoAtual.textContent = formatarPreco(produto.preco);

    /* DESCRIÇÃO */

    const descricao = document.createElement("span");

    descricao.classList.add("produto-unidade");

    descricao.textContent = produto.descricao;

    /* MONTAGEM DO CARD */

    const disponibilidade = criarIndicadorDisponibilidade(produto);

    informacoes.append(
      nome,
      precoAntigo,
      precoAtual,
      descricao,
      disponibilidade,
    );

    card.append(visual, informacoes);

    gradeOfertas.appendChild(card);
  });
}

/* =========================================
   OFERTAS — INICIALIZAÇÃO E SINCRONIZAÇÃO
========================================= */

if (gradeOfertas) {
  exibirOfertas();

  window.addEventListener("storage", (event) => {
    if (event.key === CHAVE_PRODUTOS || event.key === null) {
      exibirOfertas();
    }
  });
}

/* =========================================
   CATEGORIAS — ELEMENTOS DA PÁGINA
========================================= */

const gradeDepartamentos = document.getElementById("departamentos-grid");

const gradeCategorias = document.getElementById("categorias-grid");

/* =========================================
   CATEGORIAS — EXIBIÇÃO DINÂMICA
========================================= */

function exibirCategoriasPublicas() {
  const categorias = obterCategorias();

  if (gradeDepartamentos) {
    gradeDepartamentos.replaceChildren();
  }

  if (gradeCategorias) {
    gradeCategorias.replaceChildren();
  }

  categorias.forEach((categoria) => {
    /* SITE INSTITUCIONAL */

    if (gradeDepartamentos) {
      const card = document.createElement("article");

      card.className = "departamento-card";

      const visual = document.createElement("div");

      visual.className = "departamento-imagem";

      if (categoria.imagem) {
        const imagem = document.createElement("img");

        imagem.loading = "lazy";
        imagem.decoding = "async";

        imagem.alt = "";

        imagem.addEventListener("error", () => {
          visual.textContent = "IMAGEM INDISPONÍVEL";
        });

        imagem.src = categoria.imagem;

        visual.appendChild(imagem);
      } else {
        visual.textContent = "IMAGEM INDISPONÍVEL";
      }

      const informacoes = document.createElement("div");

      informacoes.className = "departamento-info";

      const nome = document.createElement("h3");

      nome.textContent = categoria.nome;

      const descricao = document.createElement("p");

      descricao.textContent = categoria.descricao;

      informacoes.append(nome, descricao);

      card.append(visual, informacoes);

      gradeDepartamentos.appendChild(card);
    }

    /* CATÁLOGO DIGITAL */

    if (gradeCategorias) {
      const card = document.createElement("article");

      card.className = "categoria-card";
      card.dataset.categoria = categoria.nome;

      card.setAttribute("role", "button");

      card.tabIndex = 0;

      if (categoria.imagem) {
        const imagem = document.createElement("img");

        imagem.loading = "lazy";
        imagem.decoding = "async";

        imagem.alt = "";

        imagem.addEventListener("error", () => {
          imagem.remove();
        });

        imagem.src = categoria.imagem;

        card.appendChild(imagem);
      }

      const nome = document.createElement("h3");

      nome.textContent = categoria.nome;

      const descricao = document.createElement("p");

      descricao.textContent = categoria.descricao;

      card.append(nome, descricao);

      /* INTERAÇÃO COM OS FILTROS */

      function selecionarCategoria() {
        filtroCategoria.value = categoria.nome;

        filtrarProdutos();

        pesquisaProdutos.focus({ preventScroll: true });

        document.getElementById("produtos").scrollIntoView({
          behavior: "auto",
        });
      }

      card.addEventListener("click", selecionarCategoria);

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();

          selecionarCategoria();
        }
      });

      gradeCategorias.appendChild(card);
    }
  });

  if (filtroCategoria) {
    preencherSeletorCategorias(filtroCategoria, true);

    listaProdutos = obterProdutos();

    filtrarProdutos();
  }
}

/* =========================================
   CATEGORIAS — SINCRONIZAÇÃO
========================================= */

if (gradeDepartamentos || gradeCategorias) {
  exibirCategoriasPublicas();

  window.addEventListener("storage", (event) => {
    if (event.key === CHAVE_CATEGORIAS || event.key === null) {
      exibirCategoriasPublicas();
    }
  });
}

/* =========================================
   MERCADO — CONFIGURAÇÕES PÚBLICAS
========================================= */

function atualizarConfiguracoesPublicas() {
  const configuracoes = obterConfiguracoes();

  /* FUNÇÃO AUXILIAR */

  function atualizarTexto(seletor, texto) {
    const elemento = document.querySelector(seletor);

    if (elemento) {
      elemento.textContent = texto;
    }
  }

  /* IDENTIDADE VISUAL */

  document.querySelectorAll(".logo, .footer-logo").forEach((logo) => {
    const palavras = configuracoes.nome.trim().split(/\s+/);

    const destaque = palavras.pop();

    const strong = document.createElement("strong");

    strong.textContent = destaque.toUpperCase();

    logo.replaceChildren(palavras.join(" ").toUpperCase() + " ", strong);
  });

  /* TÍTULO DA PÁGINA */

  if (document.body.classList.contains("pagina-encarte")) {
    document.title = `Encarte digital | ${configuracoes.nome}`;
  } else if (gradeProdutos) {
    document.title = `Catálogo | ${configuracoes.nome}`;
  } else {
    document.title = `${configuracoes.nome} | Qualidade e economia`;
  }

  /* HERO */

  atualizarTexto(
    ".hero-conteudo .destaque",
    `SEJA BEM VINDO AO ${configuracoes.nome.toUpperCase()}`,
  );

  atualizarTexto(".hero-conteudo h1", configuracoes.slogan);

  atualizarTexto(".hero-conteudo p", configuracoes.descricao);

  /* SOBRE O MERCADO */

  const paragrafosSobre = document.querySelectorAll(".sobre-conteudo p");

  if (paragrafosSobre[0]) {
    paragrafosSobre[0].textContent = configuracoes.sobre;
  }

  if (paragrafosSobre[1]) {
    paragrafosSobre[1].textContent = configuracoes.compromisso;
  }

  /* LOCALIZAÇÃO */

  atualizarTexto("#mercado-endereco", configuracoes.endereco);

  /* HORÁRIOS */

  atualizarTexto(
    "#mercado-horario-semana",
    `Segunda a sexta: ${configuracoes.horarioSemana}`,
  );

  atualizarTexto(
    "#mercado-horario-sabado",
    `Sábado: ${configuracoes.horarioSabado}`,
  );

  atualizarTexto(
    "#mercado-horario-domingo",
    `Domingo: ${configuracoes.horarioDomingo}`,
  );

  /* TELEFONE */

  const telefone = document.getElementById("mercado-telefone");

  if (telefone) {
    telefone.textContent = configuracoes.telefone;

    telefone.hidden = !configuracoes.telefone;
  }

  /* CANAIS DE ATENDIMENTO */

  function atualizarLink(id, valor, endereco) {
    const link = document.getElementById(id);

    if (!link) return;

    link.hidden = false;

    if (valor) {
      link.href = endereco;

      link.removeAttribute("aria-disabled");
    } else {
      link.removeAttribute("href");

      link.setAttribute("aria-disabled", "true");
    }
  }

  atualizarLink(
    "mercado-instagram",
    configuracoes.instagram,
    "https://www.instagram.com/" + encodeURIComponent(configuracoes.instagram),
  );

  atualizarLink(
    "mercado-whatsapp",
    configuracoes.whatsapp,
    "https://wa.me/" + configuracoes.whatsapp,
  );

  atualizarLink(
    "mercado-email",
    configuracoes.email,
    "mailto:" + configuracoes.email,
  );

  /* MAPA */

  const mapa = document.getElementById("mercado-mapa");

  if (mapa) {
    const enderecoMapa =
      "https://www.google.com/maps?q=" +
      encodeURIComponent(configuracoes.endereco) +
      "&output=embed";

    if (mapa.getAttribute("src") !== enderecoMapa) {
      mapa.src = enderecoMapa;
    }

    mapa.title = `Localização do ${configuracoes.nome}`;
  }

  /* RODAPÉ */

  atualizarTexto(".footer-marca p", configuracoes.slogan);

  atualizarTexto(
    ".footer-final p",
    `© ${new Date().getFullYear()} ${configuracoes.nome}. ` +
      "Todos os direitos reservados.",
  );
}

/* =========================================
   CONFIGURAÇÕES — SINCRONIZAÇÃO PÚBLICA
========================================= */

function sincronizarConfiguracoesPublicas() {
  atualizarConfiguracoesPublicas();

  if (gradeProdutos) {
    listaProdutos = obterProdutos();

    filtrarProdutos();
  }

  if (gradeOfertas) {
    exibirOfertas();
  }
}

atualizarConfiguracoesPublicas();

window.addEventListener("storage", (event) => {
  if (event.key === CHAVE_CONFIGURACOES || event.key === null) {
    sincronizarConfiguracoesPublicas();
  }
});

window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;

  atualizarConfiguracoesPublicas();

  if (gradeDepartamentos || gradeCategorias) {
    exibirCategoriasPublicas();
  } else if (gradeProdutos) {
    listaProdutos = obterProdutos();

    filtrarProdutos();
  }

  if (gradeOfertas) {
    exibirOfertas();
  }
});

/* =========================================
   ENCARTE DIGITAL — ELEMENTOS DA PÁGINA
========================================= */

const encartePublicoConteudo = document.getElementById(
  "encarte-publico-conteudo",
);

const encartePublicoGrid = document.getElementById("encarte-publico-grid");

/* =========================================
   ENCARTE DIGITAL — EXIBIÇÃO
========================================= */

if (encartePublicoConteudo && encartePublicoGrid) {
  const encartePublicoVazio = document.getElementById("encarte-publico-vazio");

  const encartePublicoMensagem = document.getElementById(
    "encarte-publico-mensagem",
  );

  const imprimirEncarte = document.getElementById("imprimir-encarte");

  let ultimaSituacaoEncarte = null;

  /* FORMATAÇÃO DAS DATAS */

  function formatarDataPublicaEncarte(data) {
    const [ano, mes, dia] = data.split("-");

    return `${dia}/${mes}/${ano}`;
  }

  /* CRIAÇÃO DOS CARDS */

  function criarCardEncarte(produto) {
    const card = document.createElement("article");

    card.className = "encarte-produto";

    /* DESCONTO */

    const percentualDesconto =
      ((produto.precoAnterior - produto.preco) / produto.precoAnterior) * 100;

    const desconto = document.createElement("span");

    desconto.className = "encarte-desconto";

    desconto.textContent = "-" + Math.floor(percentualDesconto) + "%";

    /* IMAGEM */

    const imagemContainer = document.createElement("div");

    imagemContainer.className = "encarte-produto-imagem";

    if (produto.imagem) {
      const imagem = document.createElement("img");

      imagem.src = produto.imagem;

      imagem.alt = produto.nome;

      imagem.addEventListener("error", () => {
        const icone = document.createElement("i");

        icone.className = "fas fa-image";

        icone.setAttribute("aria-hidden", "true");

        imagemContainer.replaceChildren(icone);
      });

      imagemContainer.appendChild(imagem);
    } else {
      const icone = document.createElement("i");

      icone.className = "fas fa-image";

      icone.setAttribute("aria-hidden", "true");

      imagemContainer.appendChild(icone);
    }

    /* INFORMAÇÕES */

    const nome = document.createElement("h3");

    nome.textContent = produto.nome;

    const descricao = document.createElement("p");

    descricao.textContent = produto.descricao;

    /* PREÇOS */

    const precos = document.createElement("div");

    precos.className = "encarte-produto-precos";

    const precoAnterior = document.createElement("del");

    precoAnterior.textContent = "De: " + formatarPreco(produto.precoAnterior);

    const precoAtual = document.createElement("strong");

    precoAtual.textContent = formatarPreco(produto.preco);

    precos.append(precoAnterior, precoAtual);

    /* MONTAGEM */

    card.append(
      desconto,

      imagemContainer,

      nome,

      descricao,

      precos,
    );

    return card;
  }

  /* =====================================
     ATUALIZAÇÃO DO ENCARTE
  ===================================== */

  function exibirEncartePublico() {
    const encarte = obterEncarte();

    const configuracoes = obterConfiguracoes();

    const situacao = obterSituacaoEncarte(encarte);

    encartePublicoGrid.replaceChildren();

    /* CAMPANHA INDISPONÍVEL */

    if (situacao !== "vigente") {
      const mensagens = {
        rascunho: "Em breve teremos novas ofertas para você.",

        agendado:
          "Nossa próxima campanha promocional estará disponível em breve.",

        encerrado:
          "Nossa última campanha foi encerrada. Aguarde novas ofertas.",

        incompleto: "Não há uma campanha disponível no momento.",

        "sem-produtos":
          "Os produtos desta campanha não estão mais disponíveis.",
      };

      encartePublicoConteudo.hidden = true;

      encartePublicoVazio.hidden = false;

      encartePublicoMensagem.textContent =
        mensagens[situacao] ?? "Aguarde nossas próximas ofertas.";

      return;
    }

    /* CAMPANHA VIGENTE */

    encartePublicoVazio.hidden = true;

    encartePublicoConteudo.hidden = false;

    document.getElementById("encarte-nome-mercado").textContent =
      configuracoes.nome.toUpperCase();

    document.getElementById("encarte-publico-titulo").textContent =
      encarte.titulo;

    document.getElementById("encarte-publico-subtitulo").textContent =
      encarte.subtitulo;

    document.getElementById("encarte-publico-periodo").textContent =
      "Válido de " +
      formatarDataPublicaEncarte(encarte.dataInicial) +
      " até " +
      formatarDataPublicaEncarte(encarte.dataFinal);

    document.getElementById("encarte-publico-endereco").textContent =
      configuracoes.endereco;

    /* PRODUTOS SELECIONADOS */

    const produtos = obterProdutosEncarte(encarte);

    produtos.forEach((produto) => {
      const card = criarCardEncarte(produto);

      encartePublicoGrid.appendChild(card);
    });
  }

  /* =====================================
     IMPRESSÃO
  ===================================== */

  imprimirEncarte.addEventListener("click", () => {
    exibirEncartePublico();

    if (obterSituacaoEncarte() !== "vigente") {
      alert("O encarte não está mais disponível.");

      return;
    }

    window.print();
  });

  /* =====================================
     SINCRONIZAÇÃO
  ===================================== */

  window.addEventListener("storage", (event) => {
    if (
      [CHAVE_ENCARTE, CHAVE_PRODUTOS, CHAVE_CONFIGURACOES].includes(
        event.key,
      ) ||
      event.key === null
    ) {
      exibirEncartePublico();
    }
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      exibirEncartePublico();
    }
  });

  /* VERIFICAÇÃO AUTOMÁTICA DA VALIDADE */

  function verificarValidadeEncarte() {
    if (document.hidden) return;

    const situacaoAtual = obterSituacaoEncarte();

    if (situacaoAtual !== ultimaSituacaoEncarte) {
      exibirEncartePublico();
    }
  }

  window.addEventListener("focus", verificarValidadeEncarte);

  document.addEventListener("visibilitychange", verificarValidadeEncarte);

  setInterval(verificarValidadeEncarte, 30000);

  /* INICIALIZAÇÃO */

  exibirEncartePublico();
}
