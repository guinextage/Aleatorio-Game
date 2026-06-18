    // Elementos do DOM
  const chuteInput = document.getElementById('chute');
  const btnChutar = document.getElementById('btnChutar');
  const btnReiniciar = document.getElementById('btnReiniciar');
  const feedback = document.getElementById('feedback');
  const historicoEl = document.getElementById('historico');

  const tentativasEl = document.getElementById('tentativas');
  const pontuacaoEl = document.getElementById('pontuacao');

  // Configuração do jogo (requisitos destacados)
  const MAX_TENTATIVAS = 5;
(() => {   
  // Dificuldade (básico: intervalos conforme pedido)
  const dificuldades = {
    facil: { min: 1, max: 50 },
    normal: { min: 1, max: 100 },
    dificil: { min: 1, max: 200 },
  };

  let dificuldadeAtual = 'normal';
  let numeroSecreto = 0;
  let tentativas = 0;
  let pontuacao = 100;
  let historico = [];

  function gerarNumero(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function atualizarUI() {
    tentativasEl.textContent = String(tentativas);
    pontuacaoEl.textContent = String(pontuacao);
  }

  function renderHistorico() {
    historicoEl.innerHTML = '';
    if (historico.length === 0) return;

    for (const h of historico) {
      const li = document.createElement('li');
      li.textContent = String(h);
      historicoEl.appendChild(li);
    }
  }

  function setFeedback(msg, tipo = 'info') {
    feedback.textContent = msg;
    feedback.style.borderColor =
      tipo === 'success'
        ? 'rgba(34,197,94,0.55)'
        : tipo === 'danger'
          ? 'rgba(239,68,68,0.55)'
          : 'rgba(255,255,255,0.08)';
  }

  function desabilitarChute(disabled) {
    btnChutar.disabled = disabled;
    chuteInput.disabled = disabled;
  }

  function calcularPontuacaoAcerto() {
    // Pontuação diminui a cada erro: - (100 / MAX_TENTATIVAS)
    // Mantém inteiro e não deixa abaixo de 0.
    const decremento = 100 / MAX_TENTATIVAS;
    pontuacao = Math.max(0, Math.round(pontuacao - decremento));
  }

  function iniciarJogo({ dificuldade } = {}) {
    if (dificuldade) dificuldadeAtual = dificuldade;

    const { min, max } = dificuldades[dificuldadeAtual];
    numeroSecreto = gerarNumero(min, max);

    tentativas = 0;
    pontuacao = 100;
    historico = [];

    chuteInput.value = '';
    historicoEl.innerHTML = '';

    atualizarUI();
    setFeedback(`Adivinhe um número entre ${min} e ${max}.`, 'info');
    desabilitarChute(false);
    chuteInput.focus();
  }

  function obterValorChute() {
    const raw = chuteInput.value;
    if (raw === '') return null;

    const valor = Number(raw);
    if (!Number.isFinite(valor)) return null;

    return valor;
  }

  function validarChute(valor) {
    const { min, max } = dificuldades[dificuldadeAtual];

    if (valor < min || valor > max) {
      return `Digite um número entre ${min} e ${max}.`;
    }

    return null;
  }

  function concluirJogo(mensagem) {
    desabilitarChute(true);
    setFeedback(mensagem, 'success');
  }

  function proximaTentativa() {
    if (tentativas >= MAX_TENTATIVAS) return;

    tentativas += 1;
    historico.push(obterValorChute());
    renderHistorico();
    atualizarUI();

    if (tentativas >= MAX_TENTATIVAS) {
      desabilitarChute(true);
      const { min, max } = dificuldades[dificuldadeAtual];
      setFeedback(
        `Fim de jogo! O número secreto era ${numeroSecreto} (intervalo ${min}-${max}).`,
        'danger'
      );
    }
  }

  function tratarChute() {
    const valor = obterValorChute();
    if (valor === null) {
      setFeedback('Digite um número antes de chutar.', 'danger');
      return;
    }

    const erro = validarChute(valor);
    if (erro) {
      setFeedback(erro, 'danger');
      return;
    }

    // Trabalha a tentativa
    if (tentativas >= MAX_TENTATIVAS) {
      desabilitarChute(true);
      return;
    }

    // Avalia acerto/erro
    if (valor === numeroSecreto) {
      tentativas += 1;
      historico.push(valor);
      renderHistorico();
      atualizarUI();
      concluirJogo('Você acertou! Parabéns!');
      return;
    }

    // Errou: ajusta pontuação e feedback
    calcularPontuacaoAcerto();

    const dica = valor > numeroSecreto ? 'Muito alto!' : 'Muito baixo!';
    setFeedback(`${dica} Tente novamente.`, 'info');

    proximaTentativa();
  }

  // Eventos
  btnChutar.addEventListener('click', tratarChute);

  btnReiniciar.addEventListener('click', () => {
    iniciarJogo({ dificuldade: dificuldadeAtual });
  });

  chuteInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tratarChute();
  });

  // Dificuldade via prompt simples (como a UI no HTML não inclui seletor)
  // Mantém o projeto fiel ao que foi pedido sem exigir mais HTML.
  // (Se depois quiser, eu posso trocar por um <select> no HTML.)
  (function initDificuldade() {
    const escolha = window.prompt('Escolha a dificuldade: facil (1-50), normal (1-100) ou dificil (1-200).', 'normal');
    const valor = (escolha || '').toLowerCase().trim();

    if (valor === 'facil' || valor === 'fácil' || valor === 'easy') dificuldadeAtual = 'facil';
    else if (valor === 'dificil' || valor === 'difícil' || valor === 'hard') dificuldadeAtual = 'dificil';
    else dificuldadeAtual = 'normal';
  })();

  // Start
  iniciarJogo({ dificuldade: dificuldadeAtual });
})();

