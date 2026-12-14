/* ==========================================================================
   ENCAIXE — Painel do dono (app.html)
   ========================================================================== */

(() => {
  let dataSelecionada = Encaixe.todayISO();
  let ultimoFoco = null;

  const el = {
    negocioNome: document.getElementById('negocio-nome'),
    tituloTela: document.getElementById('titulo-tela'),
    dataAtual: document.getElementById('data-atual'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    statTotal: document.getElementById('stat-total'),
    statOcupacao: document.getElementById('stat-ocupacao'),
    statFaturamento: document.getElementById('stat-faturamento'),
    statCancelados: document.getElementById('stat-cancelados'),
    aiTexto: document.getElementById('ai-texto'),
    btnUsarSugestao: document.getElementById('btn-usar-sugestao'),
    agendaList: document.getElementById('agenda-list'),
    contagemLabel: document.getElementById('contagem-label'),
    modalOverlay: document.getElementById('modal-overlay'),
    modalClose: document.getElementById('modal-close'),
    btnNovoDesktop: document.getElementById('btn-novo-desktop'),
    btnNovoMobile: document.getElementById('btn-novo-mobile'),
    form: document.getElementById('form-agendamento'),
    fCliente: document.getElementById('f-cliente'),
    fTelefone: document.getElementById('f-telefone'),
    fServico: document.getElementById('f-servico'),
    fData: document.getElementById('f-data'),
    fHora: document.getElementById('f-hora'),
    waPreview: document.getElementById('wa-preview'),
    formErro: document.getElementById('form-erro'),
    btnCopiarModal: document.getElementById('btn-copiar-modal'),
    linkWaModal: document.getElementById('link-wa-modal'),
    navLinks: document.querySelectorAll('[data-view-link]'),
    views: {
      agenda: document.getElementById('view-agenda'),
      clientes: document.getElementById('view-clientes'),
      ajustes: document.getElementById('view-ajustes'),
    },
    clientesList: document.getElementById('clientes-list'),
    clientesContagem: document.getElementById('clientes-contagem'),
    formAjustes: document.getElementById('form-ajustes'),
    ajusteNome: document.getElementById('ajuste-nome'),
    ajusteFeedback: document.getElementById('ajuste-feedback'),
    ajustesInfo: document.getElementById('ajustes-info'),
  };

  function escapeHtml(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatarDataLabel(iso) {
    const d = new Date(iso + 'T00:00:00');
    const hojeISO = Encaixe.todayISO();
    const amanhaISO = Encaixe.addDays(hojeISO, 1);
    const ontemISO = Encaixe.addDays(hojeISO, -1);
    if (iso === hojeISO) return 'Hoje · ' + d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    if (iso === amanhaISO) return 'Amanhã · ' + d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    if (iso === ontemISO) return 'Ontem · ' + d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
  }

  function rotuloRelativo(iso) {
    const hojeISO = Encaixe.todayISO();
    if (iso === hojeISO) return 'pra hoje';
    if (iso === Encaixe.addDays(hojeISO, 1)) return 'pra amanhã';
    if (iso === Encaixe.addDays(hojeISO, -1)) return 'pra ontem';
    return 'pra esse dia';
  }

  function formatarMoeda(v) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  }

  function statusLabel(s) {
    return { confirmado: 'Confirmado', concluido: 'Concluído', cancelado: 'Cancelado' }[s] || s;
  }

  function render() {
    el.negocioNome.textContent = ' · ' + Encaixe.NEGOCIO.nome;
    el.dataAtual.textContent = formatarDataLabel(dataSelecionada);

    const stats = Encaixe.statsDoDia(dataSelecionada);
    el.statTotal.textContent = stats.totalAgendamentos;
    el.statOcupacao.textContent = stats.taxaOcupacao + '%';
    el.statFaturamento.textContent = formatarMoeda(stats.faturamento);
    el.statCancelados.textContent = stats.cancelados;

    renderSugestaoIA();
    renderAgenda(stats);
  }

  function renderSugestaoIA() {
    const duracaoMedia = 30;
    const sugestao = Encaixe.sugestaoIA(dataSelecionada, duracaoMedia);
    if (!sugestao) {
      el.aiTexto.textContent = 'A agenda desse dia já está fechada — sem horários livres suficientes.';
      el.btnUsarSugestao.classList.add('hidden');
      return;
    }
    el.btnUsarSugestao.classList.remove('hidden');
    el.aiTexto.innerHTML = `<strong style="color:var(--text-primary)">${escapeHtml(sugestao)}</strong> é o horário que menos deixa furos na agenda — melhor encaixe ${escapeHtml(rotuloRelativo(dataSelecionada))}.`;
    el.btnUsarSugestao.onclick = () => abrirModal(sugestao);
  }

  function renderAgenda(stats) {
    const lista = Encaixe.byDate(dataSelecionada);
    const s = stats || Encaixe.statsDoDia(dataSelecionada);
    // Mesma fonte dos cartões: ativos + cancelados explicados.
    el.contagemLabel.textContent = s.cancelados > 0
      ? `${s.totalAgendamentos} agendamento(s) · ${s.cancelados} cancelado(s)`
      : `${s.totalAgendamentos} agendamento(s)`;

    if (lista.length === 0) {
      el.agendaList.innerHTML = '<div class="agenda-empty">Nenhum agendamento pra esse dia ainda.</div>';
      return;
    }

    el.agendaList.innerHTML = lista.map(a => {
      const servico = Encaixe.servicoById(a.servicoId);
      const podeConcluir = a.status === 'confirmado';
      const podeCancelar = a.status === 'confirmado';
      const telefone = a.telefone ? Encaixe.formatarTelefone(a.telefone) : '';
      const waLink = a.telefone
        ? `<a class="appt-tel" href="${escapeHtml(Encaixe.linkWhatsApp(a.telefone, Encaixe.mensagemConfirmacao(a)))}" target="_blank" rel="noopener">${escapeHtml(telefone)}</a>`
        : '';
      return `
        <div class="appt-row">
          <div class="appt-time">${escapeHtml(a.hora)}</div>
          <div class="appt-info">
            <div class="name">${escapeHtml(a.cliente)}</div>
            <div class="svc">${escapeHtml(servico ? servico.nome : '')} · ${escapeHtml(a.duracao)}min${waLink ? ' · ' + waLink : ''}</div>
          </div>
          <div class="appt-badge ${escapeHtml(a.status)}">${escapeHtml(statusLabel(a.status))}</div>
          <div class="appt-actions">
            ${podeConcluir ? `<button class="icon-btn" title="Concluir" aria-label="Concluir agendamento de ${escapeHtml(a.cliente)}" data-action="concluir" data-id="${escapeHtml(a.id)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>
            </button>` : ''}
            ${podeCancelar ? `<button class="icon-btn" title="Cancelar" aria-label="Cancelar agendamento de ${escapeHtml(a.cliente)}" data-action="cancelar" data-id="${escapeHtml(a.id)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>` : ''}
          </div>
        </div>`;
    }).join('');

    el.agendaList.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const acao = btn.dataset.action;
        Encaixe.updateStatus(id, acao === 'concluir' ? 'concluido' : 'cancelado');
        render();
      });
    });
  }

  // ------------------------------------------------------------ navegação de dias
  el.btnPrev.addEventListener('click', () => {
    dataSelecionada = Encaixe.addDays(dataSelecionada, -1);
    render();
  });
  el.btnNext.addEventListener('click', () => {
    dataSelecionada = Encaixe.addDays(dataSelecionada, 1);
    render();
  });

  // ------------------------------------------------------------ visões (Agenda / Clientes / Ajustes)
  function mostrarVisao(nome) {
    Object.entries(el.views).forEach(([chave, view]) => {
      if (view) view.classList.toggle('hidden', chave !== nome);
    });
    el.navLinks.forEach(link => {
      const ativo = link.dataset.viewLink === nome;
      link.classList.toggle('active', ativo);
      if (ativo) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    const titulos = { agenda: 'Agenda', clientes: 'Clientes', ajustes: 'Ajustes' };
    el.tituloTela.firstChild.textContent = titulos[nome] || 'Agenda';
    if (nome === 'clientes') renderClientes();
    if (nome === 'ajustes') renderAjustes();
  }

  el.navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      mostrarVisao(link.dataset.viewLink);
    });
  });

  function renderClientes() {
    const lista = Encaixe.clientes();
    el.clientesContagem.textContent = `${lista.length} cliente(s)`;
    if (lista.length === 0) {
      el.clientesList.innerHTML = '<div class="agenda-empty">Nenhum cliente ainda — os clientes aparecem aqui a partir dos agendamentos.</div>';
      return;
    }
    el.clientesList.innerHTML = lista.map(c => {
      const telefone = c.telefone ? Encaixe.formatarTelefone(c.telefone) : 'Sem telefone';
      const waLink = c.telefone
        ? `<a class="appt-tel" href="${escapeHtml(Encaixe.linkWhatsApp(c.telefone, `Olá, ${c.cliente}!`))}" target="_blank" rel="noopener">${escapeHtml(telefone)}</a>`
        : escapeHtml(telefone);
      const ultimo = c.ultimo ? c.ultimo.slice(0, 10).split('-').reverse().join('/') : '';
      return `
        <div class="appt-row">
          <div class="appt-info">
            <div class="name">${escapeHtml(c.cliente)}</div>
            <div class="svc">${waLink}${ultimo ? ` · último agendamento em ${escapeHtml(ultimo)}` : ''}</div>
          </div>
          <div class="appt-badge confirmado">${escapeHtml(c.total)} agendamento(s)</div>
        </div>`;
    }).join('');
  }

  function renderAjustes() {
    el.ajusteNome.value = Encaixe.NEGOCIO.nome;
    el.ajustesInfo.textContent = `Expediente ${Encaixe.NEGOCIO.horaAbertura}–${Encaixe.NEGOCIO.horaFechamento} · almoço ${Encaixe.NEGOCIO.almocoInicio}–${Encaixe.NEGOCIO.almocoFim} · horários a cada ${Encaixe.NEGOCIO.intervaloSlot} min. Nesta demonstração, os dados ficam salvos no seu navegador (localStorage).`;
  }

  el.formAjustes.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = el.ajusteNome.value.trim();
    if (!nome) {
      el.ajusteFeedback.textContent = 'Digite um nome para o negócio.';
      return;
    }
    Encaixe.setNegocioNome(nome);
    el.ajusteFeedback.textContent = 'Nome do negócio salvo — já aparece no painel, no agendamento e nas confirmações.';
    render();
  });

  // ------------------------------------------------------------ modal
  function popularServicos() {
    el.fServico.innerHTML = Encaixe.SERVICOS
      .map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.nome)} · ${escapeHtml(s.duracao)}min · R$ ${escapeHtml(s.preco)}</option>`)
      .join('');
  }

  function popularHorarios() {
    const servico = Encaixe.servicoById(el.fServico.value);
    const data = el.fData.value || dataSelecionada;
    const disponiveis = Encaixe.slotsDisponiveis(data, servico.duracao);
    if (disponiveis.length === 0) {
      el.fHora.innerHTML = '<option value="">Sem horários livres nesse dia</option>';
    } else {
      el.fHora.innerHTML = disponiveis.map(h => `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`).join('');
    }
    atualizarPreviaWA();
  }

  function mensagemAtual() {
    const servico = Encaixe.servicoById(el.fServico.value);
    const cliente = el.fCliente.value.trim() || '(nome do cliente)';
    if (!el.fHora.value || !servico) return '';
    return Encaixe.mensagemConfirmacao({
      cliente, hora: el.fHora.value, data: el.fData.value || dataSelecionada, servicoId: servico.id,
    });
  }

  function atualizarPreviaWA() {
    const mensagem = mensagemAtual();
    if (!mensagem) {
      el.waPreview.textContent = 'Escolha um horário disponível pra ver a mensagem.';
      el.linkWaModal.removeAttribute('href');
      return;
    }
    el.waPreview.textContent = mensagem;
    el.linkWaModal.href = Encaixe.linkWhatsApp(el.fTelefone.value.trim(), mensagem);
  }

  function mostrarErroForm(texto) {
    el.formErro.textContent = texto || '';
    el.formErro.classList.toggle('hidden', !texto);
  }

  function abrirModal(horaSugerida) {
    ultimoFoco = document.activeElement;
    popularServicos();
    el.fData.min = Encaixe.todayISO();
    el.fData.value = dataSelecionada < Encaixe.todayISO() ? Encaixe.todayISO() : dataSelecionada;
    el.fCliente.value = '';
    el.fTelefone.value = '';
    mostrarErroForm('');
    popularHorarios();
    if (horaSugerida) {
      const existeOpcao = Array.from(el.fHora.options).some(o => o.value === horaSugerida);
      if (existeOpcao) el.fHora.value = horaSugerida;
    }
    atualizarPreviaWA();
    el.modalOverlay.classList.add('open');
    el.modalClose.focus();
  }

  function fecharModal() {
    el.modalOverlay.classList.remove('open');
    if (ultimoFoco && typeof ultimoFoco.focus === 'function') ultimoFoco.focus();
  }

  el.btnNovoDesktop.addEventListener('click', () => abrirModal());
  el.btnNovoMobile.addEventListener('click', () => abrirModal());
  el.modalClose.addEventListener('click', fecharModal);
  el.modalOverlay.addEventListener('click', (e) => { if (e.target === el.modalOverlay) fecharModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.modalOverlay.classList.contains('open')) fecharModal();
  });

  el.fServico.addEventListener('change', popularHorarios);
  el.fData.addEventListener('change', popularHorarios);
  el.fHora.addEventListener('change', atualizarPreviaWA);
  el.fCliente.addEventListener('input', atualizarPreviaWA);
  el.fTelefone.addEventListener('input', atualizarPreviaWA);

  el.btnCopiarModal.addEventListener('click', async () => {
    const mensagem = mensagemAtual();
    if (!mensagem) return;
    try {
      await navigator.clipboard.writeText(mensagem);
      el.btnCopiarModal.textContent = 'Confirmação copiada!';
    } catch (e) {
      el.btnCopiarModal.textContent = 'Copie o texto da prévia acima';
    }
    setTimeout(() => { el.btnCopiarModal.textContent = 'Copiar confirmação'; }, 2500);
  });

  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const servico = Encaixe.servicoById(el.fServico.value);
    const cliente = el.fCliente.value.trim();
    const telefone = el.fTelefone.value.trim();
    const data = el.fData.value;

    if (!cliente) { mostrarErroForm('Informe o nome do cliente.'); return; }
    if (!Encaixe.telefoneValido(telefone)) {
      mostrarErroForm('Informe um WhatsApp válido com DDD (10 ou 11 dígitos, ex.: 81 99999-0000).');
      return;
    }
    if (!data || data < Encaixe.todayISO()) {
      mostrarErroForm('Escolha uma data de hoje em diante — não dá pra agendar no passado.');
      return;
    }
    if (!el.fHora.value) {
      mostrarErroForm('Escolha um horário disponível.');
      return;
    }

    const criado = Encaixe.add({
      cliente,
      telefone,
      servicoId: servico.id,
      data,
      hora: el.fHora.value,
      duracao: servico.duracao,
      preco: servico.preco,
    });
    if (!criado) {
      mostrarErroForm('Esse horário acabou de ser ocupado ou já passou. Escolha outro horário.');
      popularHorarios();
      return;
    }

    fecharModal();
    dataSelecionada = data;
    mostrarVisao('agenda');
    render();
  });

  render();
})();
