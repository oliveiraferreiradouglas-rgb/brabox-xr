// Lista de formas geométricas disponíveis nos botões de escolha
const FORMAS = {
  quadrado: {
    id: "quadrado",
    nome: "Quadrado",
    svg: '<rect x="6" y="6" width="24" height="24" fill="#0284c7" />',
  },
  triangulo: {
    id: "triangulo",
    nome: "Triângulo",
    svg: '<polygon points="18,4 4,32 32,32" fill="#dc2626" />',
  },
  retangulo: {
    id: "retangulo",
    nome: "Retângulo",
    svg: '<rect x="9" y="4" width="18" height="28" fill="#92400e" />',
  },
  trapezio: {
    id: "trapezio",
    nome: "Trapézio",
    svg: '<polygon points="10,6 26,6 33,30 3,30" fill="#16a34a" />',
  },
  circulo: {
    id: "circulo",
    nome: "Círculo",
    svg: '<circle cx="18" cy="18" r="14" fill="#f59e0b" />',
  },
};

// As 5 rodadas da construção em ordem crescente de dificuldade
const RODADAS = [
  {
    alvo: "parede",
    titulo: "Rodada 1: A Parede da Casa",
    descricao: "Precisamos levantar a parede principal da casa. Qual forma tem 4 lados e 4 cantos retos (90 graus)?",
    correta: "quadrado",
    opcoes: ["quadrado", "circulo", "triangulo"],
    explicacaoAcerto: "Isso mesmo! O quadrado tem 4 lados e 4 ângulos retos, dando uma base firme para a casa.",
    explicacaoErro: {
      circulo: "O círculo é redondo e não tem cantos retos para apoiar a casa no chão.",
      triangulo: "O triângulo tem apenas 3 lados e termina em ponta, não serve para a parede principal.",
    },
  },
  {
    alvo: "telhado",
    titulo: "Rodada 2: O Telhado da Casa",
    descricao: "Agora vamos cobrir a casa para proteger da chuva. Qual figura tem 3 lados e 3 pontas (vértices)?",
    correta: "triangulo",
    opcoes: ["quadrado", "triangulo", "circulo"],
    explicacaoAcerto: "Acertou! O triângulo tem 3 lados inclinados que ajudam a água da chuva a escorrer.",
    explicacaoErro: {
      quadrado: "O quadrado tem topo reto e 4 lados. Aqui precisamos de uma figura com 3 lados.",
      circulo: "O círculo não tem lados retos nem pontas para encaixar no topo das paredes.",
    },
  },
  {
    alvo: "porta",
    titulo: "Rodada 3: A Porta de Entrada",
    descricao: "Os construtores precisam entrar na casa! Qual forma tem 4 lados, sendo dois mais compridos na vertical e dois mais curtos?",
    correta: "retangulo",
    opcoes: ["circulo", "triangulo", "retangulo"],
    explicacaoAcerto: "Muito bem! O retângulo tem lados opostos iguais e é mais alto do que largo, perfeito para uma porta.",
    explicacaoErro: {
      circulo: "Uma porta redonda não encaixa no molde alto e reto da entrada.",
      triangulo: "O triângulo só tem 3 lados e afina no topo, diferente do espaço da porta.",
    },
  },
  {
    alvo: "copa",
    titulo: "Rodada 4: A Copa da Árvore",
    descricao: "Vamos deixar o quintal mais verde! Qual quadrilátero tem a base de baixo maior que a de cima e dois lados inclinados?",
    correta: "trapezio",
    opcoes: ["trapezio", "quadrado", "circulo", "triangulo"],
    explicacaoAcerto: "Excelente! O trapézio tem dois lados paralelos de tamanhos diferentes, formando a copa da árvore.",
    explicacaoErro: {
      quadrado: "O quadrado tem todos os lados iguais, mas o molde da copa é mais largo embaixo do que em cima.",
      circulo: "O círculo não tem lados retos nem cantos como o molde da copa.",
      triangulo: "O triângulo termina em uma única ponta no topo, enquanto esse molde tem o topo reto.",
    },
  },
  {
    alvo: "sol",
    titulo: "Rodada 5: O Sol no Campo",
    descricao: "Para terminar a obra com um dia bonito, qual figura redonda não tem nenhum lado reto nem vértice?",
    correta: "circulo",
    opcoes: ["trapezio", "retangulo", "circulo", "triangulo"],
    explicacaoAcerto: "Parabéns! O círculo é uma linha curva fechada sem lados retos e sem pontas, igual ao Sol!",
    explicacaoErro: {
      trapezio: "O trapézio tem 4 lados retos e 4 cantos, diferente do molde redondo no céu.",
      retangulo: "O retângulo tem 4 cantos retos, mas o Sol precisa de uma forma totalmente redonda.",
      triangulo: "O triângulo tem 3 pontas e lados retos, não encaixa no molde circular.",
    },
  },
];

// Variáveis de controle da partida
let rodadaAtual = 0;
let pontos = 0;
let tempoInicio = Date.now();
let jogoFinalizado = false;
const PONTOS_POR_ACERTO = 20;
const PENALIDADE_ERRO = 5;
const PONTUACAO_MAXIMA = RODADAS.length * PONTOS_POR_ACERTO;

// Elementos da tela
const textoRodada = document.getElementById("texto-rodada");
const textoPontos = document.getElementById("texto-pontos");
const tituloDesafio = document.getElementById("titulo-desafio");
const descricaoDesafio = document.getElementById("descricao-desafio");
const caixaFeedback = document.getElementById("caixa-feedback");
const areaOpcoes = document.getElementById("area-opcoes");
const telaFinal = document.getElementById("tela-final");
const resumoFinal = document.getElementById("resumo-final");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnTema = document.getElementById("btn-tema");
const janelaDecorativa = document.getElementById("janela-decorativa");

// Envia a altura atual do jogo para o portal
function avisarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

// Alterna entre tema claro e escuro
function aplicarTema(tema) {
  if (tema === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  avisarAlturaPortal();
}

btnTema.addEventListener("click", () => {
  const temaAtual = document.documentElement.getAttribute("data-theme");
  aplicarTema(temaAtual === "dark" ? "light" : "dark");
});

// Escuta comandos enviados pelo portal (tema e tela cheia)
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme" && dados.theme) {
    aplicarTema(dados.theme);
  }

  if (dados.type === "vrgame:fullscreen") {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    avisarAlturaPortal();
  }
});

// Atualiza destaque do molde ativo no cenário SVG
function atualizarMoldesCenario(alvoAtivo) {
  const todosSlots = document.querySelectorAll(".slot-obra");
  todosSlots.forEach((slot) => {
    slot.classList.remove("ativo");
    if (slot.dataset.alvo === alvoAtivo) {
      slot.classList.add("ativo");
    }
  });
}

// Mostra a peça construída no cenário quando o jogador acerta
function construirPecaNoCenario(alvo) {
  const slot = document.getElementById("alvo-" + alvo);
  if (!slot) return;

  slot.classList.remove("ativo");
  slot.classList.add("concluido");

  const peca = slot.querySelector(".peca-construida");
  if (peca) {
    peca.classList.remove("oculto");
  }

  // Quando a parede fica pronta, a janela decorativa também aparece
  if (alvo === "parede" && janelaDecorativa) {
    janelaDecorativa.classList.remove("oculto");
  }
}

// Mostra a rodada atual na tela
function carregarRodada() {
  const dadosRodada = RODADAS[rodadaAtual];

  textoRodada.textContent = `Rodada ${rodadaAtual + 1} de ${RODADAS.length}`;
  textoPontos.textContent = `Pontos: ${pontos}`;
  tituloDesafio.textContent = dadosRodada.titulo;
  descricaoDesafio.textContent = dadosRodada.descricao;

  atualizarMoldesCenario(dadosRodada.alvo);

  // Cria os botões de formas geométricas da rodada
  areaOpcoes.innerHTML = "";
  dadosRodada.opcoes.forEach((idForma) => {
    const forma = FORMAS[idForma];
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn-opcao";
    botao.innerHTML = `
      <svg viewBox="0 0 36 36" aria-hidden="true">${forma.svg}</svg>
      <span>${forma.nome}</span>
    `;
    botao.addEventListener("click", () => verificarResposta(idForma));
    areaOpcoes.appendChild(botao);
  });

  avisarAlturaPortal();
}

// Confere se o jogador escolheu a forma certa
function verificarResposta(formaEscolhida) {
  if (jogoFinalizado) return;

  const dadosRodada = RODADAS[rodadaAtual];

  if (formaEscolhida === dadosRodada.correta) {
    // Acerto
    pontos += PONTOS_POR_ACERTO;
    textoPontos.textContent = `Pontos: ${pontos}`;

    caixaFeedback.className = "feedback acerto";
    caixaFeedback.textContent = dadosRodada.explicacaoAcerto;

    construirPecaNoCenario(dadosRodada.alvo);
    rodadaAtual += 1;

    if (rodadaAtual < RODADAS.length) {
      carregarRodada();
    } else {
      finalizarJogo();
    }
  } else {
    // Erro: desconta pontos (sem deixar ficar negativo) e explica o motivo
    pontos = Math.max(0, pontos - PENALIDADE_ERRO);
    textoPontos.textContent = `Pontos: ${pontos}`;

    const motivo =
      dadosRodada.explicacaoErro[formaEscolhida] ||
      "Essa forma não encaixa no lugar destacado. Tente outra!";
    caixaFeedback.className = "feedback erro";
    caixaFeedback.textContent = `${motivo} (-${PENALIDADE_ERRO} pontos)`;
  }

  avisarAlturaPortal();
}

// Finaliza o jogo e envia o resultado para o portal
function finalizarJogo() {
  jogoFinalizado = true;
  const tempoEmMs = Date.now() - tempoInicio;
  const segundos = Math.max(1, Math.round(tempoEmMs / 1000));

  tituloDesafio.textContent = "Parabéns! Você construiu tudo no campo!";
  descricaoDesafio.textContent = "Todos os objetos geométricos foram encaixados nos lugares certos.";
  areaOpcoes.classList.add("oculto");
  telaFinal.classList.remove("oculto");

  resumoFinal.textContent = `Você completou as ${RODADAS.length} construções em ${segundos} segundos e fez ${pontos} de ${PONTUACAO_MAXIMA} pontos!`;

  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: PONTUACAO_MAXIMA,
      timeMs: tempoEmMs,
      detail: { jogo: "brabox-xr" },
    },
    "*"
  );

  avisarAlturaPortal();
}

// Reinicia toda a partida
function reiniciarJogo() {
  rodadaAtual = 0;
  pontos = 0;
  tempoInicio = Date.now();
  jogoFinalizado = false;

  // Esconde todas as peças construídas e restaura os moldes
  document.querySelectorAll(".slot-obra").forEach((slot) => {
    slot.classList.remove("concluido", "ativo");
    const peca = slot.querySelector(".peca-construida");
    if (peca) peca.classList.add("oculto");
  });

  if (janelaDecorativa) {
    janelaDecorativa.classList.add("oculto");
  }

  caixaFeedback.className = "feedback";
  caixaFeedback.textContent = "Escolha abaixo a peça geométrica que encaixa no lugar destacado da obra!";
  areaOpcoes.classList.remove("oculto");
  telaFinal.classList.add("oculto");

  carregarRodada();
}

btnReiniciar.addEventListener("click", reiniciarJogo);
window.addEventListener("resize", avisarAlturaPortal);

// Inicia o jogo e avisa o portal que está pronto
window.addEventListener("load", () => {
  carregarRodada();
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  avisarAlturaPortal();
});