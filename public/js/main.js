document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  // Cabeçalho com sombra sutil ao rolar
  const cabecalho = document.getElementById('topo');
  const atualizarCabecalho = () => {
    if (!cabecalho) return;
    cabecalho.classList.toggle('rolado', window.scrollY > 12);
  };
  atualizarCabecalho();
  window.addEventListener('scroll', atualizarCabecalho, { passive: true });

  // Aplica variáveis de identidade do /api/config quando disponível
  fetch('/api/config')
    .then((res) => (res.ok ? res.json() : null))
    .then((cfg) => {
      if (!cfg || !cfg.tema) return;
      const root = document.documentElement;
      if (cfg.tema.fundo) root.style.setProperty('--bege-claro', cfg.tema.fundo);
      if (cfg.tema.superficie) root.style.setProperty('--off-white', cfg.tema.superficie);
      if (cfg.tema.card) root.style.setProperty('--branco-card', cfg.tema.card);
      if (cfg.tema.texto) root.style.setProperty('--grafite', cfg.tema.texto);
      if (cfg.tema.textoSuave) root.style.setProperty('--grafite-suave', cfg.tema.textoSuave);
      if (cfg.tema.destaque) root.style.setProperty('--verde-escuro', cfg.tema.destaque);
      if (cfg.tema.destaqueHover) root.style.setProperty('--verde-escuro-hover', cfg.tema.destaqueHover);
      if (cfg.tema.dourado) root.style.setProperty('--dourado', cfg.tema.dourado);
      if (cfg.tema.borda) root.style.setProperty('--borda', cfg.tema.borda);
    })
    .catch(() => {});

  // Menu mobile acessível
  const botaoMenu = document.getElementById('botao-menu');
  const navegacao = document.getElementById('navegacao');
  if (botaoMenu && navegacao) {
    const fecharMenu = () => {
      navegacao.classList.remove('aberta');
      botaoMenu.setAttribute('aria-expanded', 'false');
    };

    botaoMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      const aberta = navegacao.classList.toggle('aberta');
      botaoMenu.setAttribute('aria-expanded', String(aberta));
    });

    navegacao.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', fecharMenu);
    });

    document.addEventListener('click', (e) => {
      if (navegacao.classList.contains('aberta') && !navegacao.contains(e.target) && !botaoMenu.contains(e.target)) {
        fecharMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navegacao.classList.contains('aberta')) {
        fecharMenu();
        botaoMenu.focus();
      }
    });
  }

  // Revelação suave ao rolar
  const elementosReveal = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('visivel');
            observer.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    elementosReveal.forEach((el) => observer.observe(el));
  } else {
    elementosReveal.forEach((el) => el.classList.add('visivel'));
  }

  // Máscara de telefone / WhatsApp
  const campoTelefone = document.getElementById('telefone');
  if (campoTelefone) {
    campoTelefone.addEventListener('input', (evento) => {
      const nums = evento.target.value.replace(/\D/g, '').slice(0, 11);
      if (nums.length > 6) {
        evento.target.value = `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
      } else if (nums.length > 2) {
        evento.target.value = `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
      } else if (nums.length > 0) {
        evento.target.value = `(${nums}`;
      }
    });
  }

  // Formulário de orçamento com integração /api/contato e WhatsApp
  const form = document.getElementById('form-contato');
  const aviso = document.getElementById('aviso-form');
  const botaoEnviar = document.getElementById('botao-enviar');

  function exibirAviso(texto, tipo) {
    if (!aviso) return;
    aviso.hidden = false;
    aviso.textContent = texto;
    aviso.className = `aviso-form ${tipo}`;
  }

  if (form) {
    form.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      if (aviso) {
        aviso.hidden = true;
        aviso.textContent = '';
      }

      const nome = document.getElementById('nome')?.value.trim() || '';
      const telefone = document.getElementById('telefone')?.value.trim() || '';
      const servico = document.getElementById('servico')?.value || '';
      const mensagem = document.getElementById('mensagem')?.value.trim() || '';

      if (nome.length < 3) {
        exibirAviso('Informe seu nome completo.', 'erro');
        return;
      }

      if (telefone.replace(/\D/g, '').length < 10) {
        exibirAviso('Informe um número de WhatsApp válido com DDD.', 'erro');
        return;
      }

      if (!servico) {
        exibirAviso('Selecione o serviço de interesse.', 'erro');
        return;
      }

      if (botaoEnviar) botaoEnviar.disabled = true;

      try {
        const resposta = await fetch('/api/contato', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome, telefone, servico, mensagem })
        });
        const dados = await resposta.json();

        if (!resposta.ok || !dados.ok) {
          exibirAviso(dados.erro || 'Não foi possível enviar.', 'erro');
          return;
        }

        exibirAviso(dados.mensagem, 'sucesso');
        form.reset();
        if (dados.whatsappUrl) {
          window.open(dados.whatsappUrl, '_blank', 'noopener,noreferrer');
        }
      } catch (erro) {
        exibirAviso('Erro ao conectar com o servidor.', 'erro');
      } finally {
        if (botaoEnviar) botaoEnviar.disabled = false;
      }
    });
  }
});
