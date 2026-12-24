/* =========================================
   MERCADO FICTÍCIO — BASE DE DADOS
========================================= */

const CHAVE_PRODUTOS = "mercadoFicticioProdutos";

/* FORMATAÇÃO MONETÁRIA GLOBAL */

const FORMATADOR_MOEDA = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarMoeda(valor) {
  return FORMATADOR_MOEDA.format(valor);
}

/* =========================================
   01. PRODUTOS INICIAIS
========================================= */

const produtosIniciais = [
  {
    id: 1,
    nome: "Arroz Tipo 1",
    categoria: "Mercearia",
    descricao: "Pacote de 5 kg",
    imagem: "assets/produtos/arroz.png",
    preco: 24.9,
    precoAnterior: 29.9,
  },
  {
    id: 2,
    nome: "Leite Integral",
    categoria: "Mercearia",
    descricao: "Embalagem de 1 litro",
    imagem: "assets/produtos/leite-integral.png",
    preco: 4.79,
    precoAnterior: 5.99,
  },
  {
    id: 3,
    nome: "Pão de Forma",
    categoria: "Padaria",
    descricao: "Pacote de 450 g",
    imagem: "assets/produtos/pao-de-forma.png",
    preco: 8.99,
  },
  {
    id: 4,
    nome: "Maçã Nacional",
    categoria: "Hortifruti",
    descricao: "Preço por kg",
    imagem: "assets/produtos/maca-nacional.png",
    preco: 7.99,
  },
  {
    id: 5,
    nome: "Carne Bovina",
    categoria: "Açougue",
    descricao: "Preço por kg",
    imagem: "assets/produtos/carne-bovina.png",
    preco: 39.9,
  },
  {
    id: 6,
    nome: "Refrigerante",
    categoria: "Bebidas",
    descricao: "Garrafa de 2 litros",
    imagem: "assets/produtos/refrigerante.png",
    preco: 8.49,
  },
  {
    id: 7,
    nome: "Detergente Líquido",
    categoria: "Limpeza",
    descricao: "Embalagem de 500 ml",
    imagem: "assets/produtos/detergente.png",
    preco: 2.99,
  },
  {
    id: 8,
    nome: "Sabonete",
    categoria: "Higiene",
    descricao: "Unidade de 85 g",
    imagem: "assets/produtos/sabonete.png",
    preco: 3.49,
  },
  {
    id: 9,
    nome: "Sorvete",
    categoria: "Congelados",
    descricao: "Pote de 1,5 litro",
    imagem: "assets/produtos/sorvete.png",
    preco: 19.9,
  },
  {
    id: 10,
    nome: "Café Tradicional",
    categoria: "Mercearia",
    descricao: "Pacote de 500 g",
    imagem: "assets/produtos/cafe.png",
    preco: 16.9,
    precoAnterior: 19.9,
  },
  {
    id: 11,
    nome: "Óleo de Soja",
    categoria: "Mercearia",
    descricao: "Embalagem de 900 ml",
    imagem: "assets/produtos/oleo.png",
    preco: 6.99,
    precoAnterior: 8.49,
  },
];

/* =========================================
   FUNÇÕES AUXILIARES DE ARMAZENAMENTO
========================================= */

let avisoArmazenamentoExibido = false;

function informarErroArmazenamento(mensagem, chave, erro) {
  console.error("Falha no armazenamento:", chave, erro);

  if (!avisoArmazenamentoExibido) {
    avisoArmazenamentoExibido = true;

    alert(mensagem);
  }

  throw new Error(mensagem, { cause: erro });
}

function lerValorArmazenado(chave) {
  try {
    return localStorage.getItem(chave);
  } catch (erro) {
    informarErroArmazenamento(
      "Não foi possível acessar o armazenamento local.",
      chave,
      erro,
    );
  }
}

function gravarValorArmazenado(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch (erro) {
    informarErroArmazenamento(
      "Não foi possível salvar os dados no armazenamento local.",
      chave,
      erro,
    );
  }
}

function lerDadosArmazenados(chave, tipo) {
  const valor = lerValorArmazenado(chave);

  if (valor === null) return null;

  try {
    const dados = JSON.parse(valor);

    const valido =
      tipo === "lista"
        ? Array.isArray(dados)
        : dados !== null && typeof dados === "object" && !Array.isArray(dados);

    if (!valido) {
      throw new Error("Formato de dados inesperado.");
    }

    return dados;
  } catch (erro) {
    informarErroArmazenamento(
      "Foram encontrados dados locais inválidos. Os dados não foram apagados.",
      chave,
      erro,
    );
  }
}

function salvarDadosArmazenados(chave, dados) {
  gravarValorArmazenado(chave, JSON.stringify(dados));
}

/* =========================================
   02. ARMAZENAMENTO DOS PRODUTOS
========================================= */

function salvarProdutos(produtos) {
  salvarDadosArmazenados(CHAVE_PRODUTOS, produtos);
}

function obterProdutos() {
  const dados = lerDadosArmazenados(CHAVE_PRODUTOS, "lista");

  if (dados !== null) {
    return dados;
  }

  salvarProdutos(produtosIniciais);

  return JSON.parse(JSON.stringify(produtosIniciais));
}

/* =========================================
   03. ATUALIZAÇÃO DA BASE DE PRODUTOS
========================================= */

function atualizarBaseProdutos() {
  const chaveVersao = "mercadoFicticioVersaoProdutos";

  if (lerValorArmazenado(chaveVersao) === "2") {
    return;
  }

  const produtos = obterProdutos();

  const novosProdutos = produtosIniciais.filter(
    (produto) => produto.id === 10 || produto.id === 11,
  );

  novosProdutos.forEach((novoProduto) => {
    const existe = produtos.some(
      (produto) =>
        produto.id === novoProduto.id ||
        produto.nome.toLowerCase() === novoProduto.nome.toLowerCase(),
    );

    if (!existe) {
      produtos.push({ ...novoProduto });
    }
  });

  const leite = produtos.find((produto) => produto.id === 2);

  if (leite && leite.preco === 5.49 && leite.precoAnterior == null) {
    leite.preco = 4.79;
    leite.precoAnterior = 5.99;
  }

  salvarProdutos(produtos);

  gravarValorArmazenado(chaveVersao, "2");
}

atualizarBaseProdutos();

/* =========================================
   04. CATEGORIAS — BASE INICIAL
========================================= */

const CHAVE_CATEGORIAS = "mercadoFicticioCategorias";

const categoriasIniciais = [
  {
    id: 1,
    nome: "Hortifruti",
    descricao: "Frutas, verduras e legumes.",
    imagem: "assets/departamentos/hortifruti.png",
  },
  {
    id: 2,
    nome: "Açougue",
    descricao: "Carnes e cortes selecionados.",
    imagem: "assets/departamentos/acougue.png",
  },
  {
    id: 3,
    nome: "Padaria",
    descricao: "Pães, bolos e muito mais.",
    imagem: "assets/departamentos/padaria.png",
  },
  {
    id: 4,
    nome: "Mercearia",
    descricao: "Alimentos para sua despensa.",
    imagem: "assets/departamentos/mercearia.png",
  },
  {
    id: 5,
    nome: "Bebidas",
    descricao: "Opções para todos os momentos.",
    imagem: "assets/departamentos/bebidas.png",
  },
  {
    id: 6,
    nome: "Limpeza",
    descricao: "Cuidados com sua casa.",
    imagem: "assets/departamentos/limpeza.png",
  },
  {
    id: 7,
    nome: "Higiene",
    descricao: "Cuidados pessoais e bem-estar.",
    imagem: "assets/departamentos/higiene.png",
  },
  {
    id: 8,
    nome: "Congelados",
    descricao: "Praticidade para suas refeições.",
    imagem: "assets/departamentos/congelados.png",
  },
];

/* =========================================
   05. CATEGORIAS — ARMAZENAMENTO
========================================= */

function salvarCategorias(categorias) {
  salvarDadosArmazenados(CHAVE_CATEGORIAS, categorias);
}

function obterCategorias() {
  const dados = lerDadosArmazenados(CHAVE_CATEGORIAS, "lista");

  if (dados !== null) {
    return dados;
  }

  salvarCategorias(categoriasIniciais);

  return JSON.parse(JSON.stringify(categoriasIniciais));
}

/* =========================================
   06. CATEGORIAS — CAMPOS DE SELEÇÃO
========================================= */

function preencherSeletorCategorias(seletor, filtro = false) {
  if (!seletor) return;

  const valorAtual = seletor.value;

  seletor.replaceChildren();

  const opcaoInicial = document.createElement("option");

  opcaoInicial.value = filtro ? "todos" : "";
  opcaoInicial.textContent = filtro
    ? "Todas as categorias"
    : "Selecione uma categoria";

  seletor.appendChild(opcaoInicial);

  obterCategorias().forEach((categoria) => {
    const opcao = document.createElement("option");

    opcao.value = categoria.nome;
    opcao.textContent = categoria.nome;

    seletor.appendChild(opcao);
  });

  const valorExiste = Array.from(seletor.options).some(
    (opcao) => opcao.value === valorAtual,
  );

  if (valorExiste) {
    seletor.value = valorAtual;
  }
}

/* =========================================
   07. ATIVIDADES — ARMAZENAMENTO
========================================= */

const CHAVE_ATIVIDADES = "mercadoFicticioAtividades";

function obterAtividades() {
  return lerDadosArmazenados(CHAVE_ATIVIDADES, "lista") ?? [];
}

function salvarAtividades(atividades) {
  salvarDadosArmazenados(CHAVE_ATIVIDADES, atividades);
}

/* =========================================
   08. ATIVIDADES — REGISTRO
========================================= */

function registrarAtividade(modulo, acao, descricao) {
  const atividades = obterAtividades();

  const funcionario = obterFuncionarioLogado();

  const novaAtividade = {
    id: Date.now(),

    modulo,

    acao,

    descricao,

    responsavel: funcionario?.nome ?? "Sistema",

    responsavelId: funcionario?.id ?? null,

    data: new Date().toISOString(),
  };

  atividades.unshift(novaAtividade);

  salvarAtividades(atividades);
}

/* =========================================
   09. ESTOQUE — CONFIGURAÇÕES
========================================= */

const CHAVE_MOVIMENTACOES = "mercadoFicticioMovimentacoes";

function obterQuantidadeEstoque(produto) {
  return produto.estoque ?? 0;
}

function obterEstoqueMinimo(produto) {
  return produto.estoqueMinimo ?? obterConfiguracoes().estoqueMinimoPadrao;
}

/* =========================================
   10. ESTOQUE — CLASSIFICAÇÃO
========================================= */

function obterSituacaoEstoque(produto) {
  const quantidade = obterQuantidadeEstoque(produto);
  const minimo = obterEstoqueMinimo(produto);

  if (quantidade === 0) {
    return "esgotado";
  }

  if (quantidade <= minimo) {
    return "baixo";
  }

  return "normal";
}

/* =========================================
   11. ESTOQUE — MOVIMENTAÇÕES
========================================= */

function obterMovimentacoes() {
  return lerDadosArmazenados(CHAVE_MOVIMENTACOES, "lista") ?? [];
}

function salvarMovimentacoes(movimentacoes) {
  salvarDadosArmazenados(CHAVE_MOVIMENTACOES, movimentacoes);
}

function registrarMovimentacao(
  produto,
  tipo,
  quantidade,
  anterior,
  atual,
  motivo,
) {
  const movimentacoes = obterMovimentacoes();

  const funcionario = obterFuncionarioLogado();

  movimentacoes.unshift({
    id: Date.now(),

    produtoId: produto.id,

    produtoNome: produto.nome,

    tipo,

    quantidade,

    estoqueAnterior: anterior,

    estoqueAtual: atual,

    motivo,

    responsavel: funcionario?.nome ?? "Sistema",

    responsavelId: funcionario?.id ?? null,

    data: new Date().toISOString(),
  });

  salvarMovimentacoes(movimentacoes);
}

/* =========================================
   12. ESTOQUE — DISPONIBILIDADE PÚBLICA
========================================= */

function obterDisponibilidadeProduto(produto) {
  const situacao = obterSituacaoEstoque(produto);

  const disponibilidades = {
    normal: {
      texto: "Disponível",
      classe: "disponibilidade-normal",
      icone: "fa-circle-check",
    },

    baixo: {
      texto: "Últimas unidades",
      classe: "disponibilidade-baixa",
      icone: "fa-triangle-exclamation",
    },

    esgotado: {
      texto: "Indisponível",
      classe: "disponibilidade-esgotada",
      icone: "fa-circle-xmark",
    },
  };

  return disponibilidades[situacao];
}

/* =========================================
   13. FUNCIONÁRIOS — BASE INICIAL
========================================= */

const CHAVE_FUNCIONARIOS = "mercadoFicticioFuncionarios";

const funcionariosIniciais = [
  {
    id: 1,
    nome: "Administrador",
    usuario: "admin",
    email: "",
    telefone: "",
    cargo: "Administrador do sistema",
    nivel: "administrador",
    status: "ativo",
    protegido: true,
  },
];

/* =========================================
   14. FUNCIONÁRIOS — ARMAZENAMENTO
========================================= */

function salvarFuncionarios(funcionarios) {
  salvarDadosArmazenados(CHAVE_FUNCIONARIOS, funcionarios);
}

function obterFuncionarios() {
  const dados = lerDadosArmazenados(CHAVE_FUNCIONARIOS, "lista");

  if (dados !== null) {
    return dados;
  }

  salvarFuncionarios(funcionariosIniciais);

  return JSON.parse(JSON.stringify(funcionariosIniciais));
}

/* =========================================
   15. FUNCIONÁRIOS — NÍVEIS DE ACESSO
========================================= */

const NIVEIS_ACESSO = {
  administrador: {
    nome: "Administrador",
    permissoes: [
      "dashboard",
      "produtos",
      "categorias",
      "promocoes",
      "estoque",
      "funcionarios",
      "relatorios",
      "configuracoes",
    ],
  },

  gerente: {
    nome: "Gerente",
    permissoes: [
      "dashboard",
      "produtos",
      "categorias",
      "promocoes",
      "estoque",
      "relatorios",
    ],
  },

  estoquista: {
    nome: "Estoquista",
    permissoes: ["dashboard", "estoque"],
  },

  operador: {
    nome: "Operador",
    permissoes: ["dashboard"],
  },
};

/* =========================================
   16. AUTENTICAÇÃO — SESSÃO INDIVIDUAL
========================================= */

const CHAVE_SESSAO = "mercadoAdminFuncionarioId";

function iniciarSessao(funcionario) {
  sessionStorage.removeItem("mercadoAdminLogado");

  sessionStorage.setItem(CHAVE_SESSAO, String(funcionario.id));
}

function encerrarSessao() {
  sessionStorage.removeItem(CHAVE_SESSAO);

  sessionStorage.removeItem("mercadoAdminLogado");
}

function obterFuncionarioLogado() {
  const id = Number(sessionStorage.getItem(CHAVE_SESSAO));

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return (
    obterFuncionarios().find(
      (funcionario) =>
        funcionario?.id === id &&
        funcionario.status === "ativo" &&
        typeof funcionario.nivel === "string" &&
        Object.hasOwn(NIVEIS_ACESSO, funcionario.nivel) &&
        possuiCredenciaisFuncionario(funcionario),
    ) ?? null
  );
}

/* =========================================
   17. AUTENTICAÇÃO — CREDENCIAIS
========================================= */

function autenticarFuncionario(usuario, senha) {
  if (typeof usuario !== "string" || typeof senha !== "string") {
    return null;
  }

  const usuarioNormalizado = usuario.trim().toLowerCase();

  if (!usuarioNormalizado || !senha) {
    return null;
  }

  const funcionario = obterFuncionarios().find(
    (item) =>
      possuiCredenciaisFuncionario(item) &&
      item.usuario.toLowerCase() === usuarioNormalizado,
  );

  if (!funcionario || funcionario.status !== "ativo") {
    return null;
  }

  if (
    typeof funcionario.nivel !== "string" ||
    !Object.hasOwn(NIVEIS_ACESSO, funcionario.nivel)
  ) {
    return null;
  }

  const senhaCadastrada =
    funcionario.senhaDemonstrativa ?? (funcionario.protegido ? "123456" : null);

  if (senha !== senhaCadastrada) {
    return null;
  }

  return funcionario;
}

/* =========================================
   18. AUTENTICAÇÃO — PERMISSÕES
========================================= */

function possuiPermissao(funcionario, modulo) {
  if (!funcionario || funcionario.status !== "ativo") {
    return false;
  }

  if (
    typeof funcionario.nivel !== "string" ||
    !Object.hasOwn(NIVEIS_ACESSO, funcionario.nivel)
  ) {
    return false;
  }

  return NIVEIS_ACESSO[funcionario.nivel].permissoes.includes(modulo);
}

/* =========================================
   19. FUNCIONÁRIOS — CREDENCIAIS
========================================= */

function possuiCredenciaisFuncionario(funcionario) {
  if (!funcionario) return false;

  const senha =
    funcionario.senhaDemonstrativa ?? (funcionario.protegido ? "123456" : null);

  return (
    typeof funcionario.usuario === "string" &&
    funcionario.usuario.trim() !== "" &&
    typeof senha === "string" &&
    senha.trim() !== ""
  );
}

/* =========================================
   20. CONFIGURAÇÕES — BASE INICIAL
========================================= */

const CHAVE_CONFIGURACOES = "mercadoFicticioConfiguracoes";

const configuracoesIniciais = {
  nome: "Mercado Fictício",

  slogan: "Qualidade, variedade e economia para a sua família.",

  descricao: "Tudo o que você precisa para o seu dia a dia, em um só lugar.",

  sobre:
    "Trabalhamos para oferecer qualidade, variedade e economia, proporcionando uma experiência de compra agradável para você e sua família.",

  compromisso:
    "Nosso compromisso é atender cada cliente com atenção, respeito e dedicação.",

  endereco: "Guabiruba — SC",

  telefone: "",

  whatsapp: "",

  email: "",

  instagram: "",

  horarioSemana: "8h às 20h",

  horarioSabado: "8h às 18h",

  horarioDomingo: "8h às 12h",

  estoqueMinimoPadrao: 5,
};

/* =========================================
   21. CONFIGURAÇÕES — ARMAZENAMENTO
========================================= */

function obterConfiguracoes() {
  const dados = lerDadosArmazenados(CHAVE_CONFIGURACOES, "objeto");

  return {
    ...configuracoesIniciais,
    ...(dados ?? {}),
  };
}

function salvarConfiguracoes(configuracoes) {
  salvarDadosArmazenados(CHAVE_CONFIGURACOES, configuracoes);
}

/* =========================================
   22. ENCARTE DIGITAL — BASE INICIAL
========================================= */

const CHAVE_ENCARTE = "mercadoFicticioEncarte";

const encarteInicial = {
  titulo: "Ofertas da semana",

  subtitulo: "Economia de verdade para sua família!",

  dataInicial: "",

  dataFinal: "",

  produtos: [],

  publicado: false,
};

/* =========================================
   23. ENCARTE DIGITAL — ARMAZENAMENTO
========================================= */

function obterEncarte() {
  const dados = lerDadosArmazenados(CHAVE_ENCARTE, "objeto");

  return {
    ...encarteInicial,
    ...(dados ?? {}),
  };
}

function salvarEncarte(encarte) {
  salvarDadosArmazenados(CHAVE_ENCARTE, encarte);
}

/* =========================================
   24. ENCARTE DIGITAL — DISPONIBILIDADE
========================================= */

function obterDataEncarte(data = new Date()) {
  const ano = data.getFullYear();

  const mes = String(data.getMonth() + 1).padStart(2, "0");

  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function obterProdutosElegiveisEncarte() {
  return obterProdutos().filter(
    (produto) =>
      produto.precoAnterior > produto.preco &&
      obterSituacaoEstoque(produto) !== "esgotado",
  );
}

function obterProdutosEncarte(encarte = obterEncarte()) {
  return obterProdutosElegiveisEncarte().filter((produto) =>
    encarte.produtos.includes(produto.id),
  );
}

function obterSituacaoEncarte(encarte = obterEncarte()) {
  const hoje = obterDataEncarte();

  if (!encarte.publicado) {
    return "rascunho";
  }

  if (!encarte.dataInicial || !encarte.dataFinal) {
    return "incompleto";
  }

  if (hoje < encarte.dataInicial) {
    return "agendado";
  }

  if (hoje > encarte.dataFinal) {
    return "encerrado";
  }

  if (obterProdutosEncarte(encarte).length === 0) {
    return "sem-produtos";
  }

  return "vigente";
}

/* =========================================
   25. ENCARTE DIGITAL — VALIDAÇÃO
========================================= */

function validarDadosEncarte(encarte) {
  function dataValida(valor) {
    if (typeof valor !== "string") return false;

    if (valor === "") return true;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      return false;
    }

    const data = new Date(valor + "T12:00:00");

    return Number.isFinite(data.getTime()) && obterDataEncarte(data) === valor;
  }

  return (
    encarte !== null &&
    typeof encarte === "object" &&
    typeof encarte.titulo === "string" &&
    encarte.titulo.trim().length > 0 &&
    encarte.titulo.length <= 100 &&
    typeof encarte.subtitulo === "string" &&
    encarte.subtitulo.length <= 200 &&
    dataValida(encarte.dataInicial) &&
    dataValida(encarte.dataFinal) &&
    (!encarte.dataInicial ||
      !encarte.dataFinal ||
      encarte.dataInicial <= encarte.dataFinal) &&
    Array.isArray(encarte.produtos) &&
    encarte.produtos.every((id) => Number.isSafeInteger(id) && id > 0) &&
    new Set(encarte.produtos).size === encarte.produtos.length &&
    typeof encarte.publicado === "boolean" &&
    (!encarte.publicado ||
      (encarte.dataInicial !== "" &&
        encarte.dataFinal !== "" &&
        encarte.produtos.length > 0))
  );
}
