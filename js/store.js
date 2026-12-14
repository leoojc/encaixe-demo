/* ==========================================================================
   ENCAIXE — Camada de dados (localStorage)
   Simula um backend real para fins de demonstração.
   ========================================================================== */

const Encaixe = (() => {
  const STORAGE_KEY = 'encaixe_agendamentos_v1';
  const CONFIG_KEY = 'encaixe_config_v1';

  const NEGOCIO = {
    nome: 'Barbearia Vintage',
    horaAbertura: '09:00',
    horaFechamento: '19:00',
    almocoInicio: '12:00',
    almocoFim: '13:00',
    intervaloSlot: 30, // minutos
  };

  // Nome do negócio editável em Ajustes (persistido em localStorage).
  function carregarConfig() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return;
      const cfg = JSON.parse(raw);
      if (cfg && typeof cfg.nomeNegocio === 'string' && cfg.nomeNegocio.trim()) {
        NEGOCIO.nome = cfg.nomeNegocio.trim();
      }
    } catch (e) { /* mantém o nome padrão */ }
  }

  function setNegocioNome(nome) {
    const limpo = String(nome || '').trim();
    if (!limpo) return false;
    NEGOCIO.nome = limpo;
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify({ nomeNegocio: limpo }));
    } catch (e) { /* sem persistência, vale só nesta sessão */ }
    return true;
  }

  carregarConfig();

  const SERVICOS = [
    { id: 'corte', nome: 'Corte masculino', duracao: 30, preco: 45 },
    { id: 'barba', nome: 'Barba', duracao: 20, preco: 25 },
    { id: 'combo', nome: 'Corte + Barba', duracao: 45, preco: 65 },
    { id: 'coloracao', nome: 'Coloração', duracao: 90, preco: 120 },
  ];

  function pad(n) { return String(n).padStart(2, '0'); }

  function toISODate(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function todayISO() { return toISODate(new Date()); }

  function addDays(iso, n) {
    const d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + n);
    return toISODate(d);
  }

  function timeToMinutes(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  }

  function minutesToTime(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${pad(h)}:${pad(m)}`;
  }

  function agoraMinutos() {
    const agora = new Date();
    return agora.getHours() * 60 + agora.getMinutes();
  }

  function servicoById(id) {
    return SERVICOS.find(s => s.id === id);
  }

  function uid() {
    return 'a' + Math.random().toString(36).slice(2, 9);
  }

  // ------------------------------------------------------------- telefone
  function digitosTelefone(telefone) {
    let d = String(telefone || '').replace(/\D/g, '');
    if ((d.length === 12 || d.length === 13) && d.startsWith('55')) d = d.slice(2);
    return d;
  }

  function telefoneValido(telefone) {
    const d = digitosTelefone(telefone);
    if (d.length !== 10 && d.length !== 11) return false;
    const ddd = Number(d.slice(0, 2));
    if (ddd < 11 || ddd > 99) return false;
    if (d.length === 11 && d[2] !== '9') return false;
    return true;
  }

  function formatarTelefone(telefone) {
    const d = digitosTelefone(telefone);
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return String(telefone || '');
  }

  function linkWhatsApp(telefone, mensagem) {
    const d = digitosTelefone(telefone);
    const numero = d ? '55' + d : '';
    const texto = encodeURIComponent(mensagem || '');
    return numero ? `https://wa.me/${numero}?text=${texto}` : `https://wa.me/?text=${texto}`;
  }

  function seed() {
    const t = todayISO();
    const amanha = addDays(t, 1);
    return [
      { id: uid(), cliente: 'Marcos Andrade', telefone: '81999990001', servicoId: 'combo', data: t, hora: '09:00', duracao: 45, preco: 65, status: 'concluido' },
      { id: uid(), cliente: 'Felipe Souza', telefone: '81999990002', servicoId: 'corte', data: t, hora: '10:00', duracao: 30, preco: 45, status: 'concluido' },
      { id: uid(), cliente: 'Rafael Lima', telefone: '81999990003', servicoId: 'barba', data: t, hora: '11:00', duracao: 20, preco: 25, status: 'confirmado' },
      { id: uid(), cliente: 'Diego Martins', telefone: '81999990004', servicoId: 'corte', data: t, hora: '14:00', duracao: 30, preco: 45, status: 'confirmado' },
      { id: uid(), cliente: 'Bruno Alves', telefone: '81999990005', servicoId: 'combo', data: t, hora: '16:30', duracao: 45, preco: 65, status: 'confirmado' },
      { id: uid(), cliente: 'Carlos Eduardo', telefone: '81999990006', servicoId: 'corte', data: t, hora: '17:30', duracao: 30, preco: 45, status: 'cancelado' },
      { id: uid(), cliente: 'Igor Peixoto', telefone: '81999990007', servicoId: 'coloracao', data: amanha, hora: '09:30', duracao: 90, preco: 120, status: 'confirmado' },
      { id: uid(), cliente: 'Thiago Nunes', telefone: '81999990008', servicoId: 'corte', data: amanha, hora: '15:00', duracao: 30, preco: 45, status: 'confirmado' },
    ];
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = seed();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(raw);
    } catch (e) {
      return seed();
    }
  }

  function save(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function all() { return load(); }

  function byDate(dateISO) {
    return load()
      .filter(a => a.data === dateISO)
      .sort((a, b) => timeToMinutes(a.hora) - timeToMinutes(b.hora));
  }

  // Clientes únicos a partir dos agendamentos (chave: telefone ou nome).
  function clientes() {
    const mapa = new Map();
    for (const a of load()) {
      const chave = digitosTelefone(a.telefone) || String(a.cliente || '').trim().toLowerCase();
      if (!chave) continue;
      const atual = mapa.get(chave) || {
        cliente: a.cliente, telefone: a.telefone || '', total: 0, ultimo: null,
      };
      atual.total += 1;
      atual.cliente = a.cliente;
      if (a.telefone) atual.telefone = a.telefone;
      const quando = `${a.data} ${a.hora}`;
      if (!atual.ultimo || quando > atual.ultimo) atual.ultimo = quando;
      mapa.set(chave, atual);
    }
    return [...mapa.values()].sort((a, b) => String(a.cliente).localeCompare(String(b.cliente), 'pt-BR'));
  }

  function add(appt) {
    // Revalida a disponibilidade no momento da gravação (evita double
    // booking quando o horário foi ocupado entre a escolha e a confirmação)
    // e rejeita datas/horários passados. Retorna null se recusado.
    const servico = servicoById(appt.servicoId);
    const duracao = appt.duracao || (servico ? servico.duracao : 0);
    if (!appt.data || !appt.hora || !duracao) return null;
    if (!slotLivre(appt.data, timeToMinutes(appt.hora), duracao)) return null;

    const list = load();
    const novo = { id: uid(), status: 'confirmado', ...appt, duracao };
    list.push(novo);
    save(list);
    return novo;
  }

  function updateStatus(id, status) {
    const list = load();
    const item = list.find(a => a.id === id);
    if (item) item.status = status;
    save(list);
  }

  function remove(id) {
    save(load().filter(a => a.id !== id));
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    return load();
  }

  // ---------------------------------------------------------- disponibilidade
  function ocupados(dateISO) {
    return byDate(dateISO).filter(a => a.status !== 'cancelado');
  }

  function slotsDoDia(dateISO) {
    const inicio = timeToMinutes(NEGOCIO.horaAbertura);
    const fim = timeToMinutes(NEGOCIO.horaFechamento);
    const almocoIni = timeToMinutes(NEGOCIO.almocoInicio);
    const almocoFim = timeToMinutes(NEGOCIO.almocoFim);
    const passo = NEGOCIO.intervaloSlot;
    const slots = [];
    for (let m = inicio; m < fim; m += passo) {
      if (m >= almocoIni && m < almocoFim) continue;
      slots.push(m);
    }
    return slots;
  }

  function slotLivre(dateISO, minutoInicio, duracao, ignorarId = null) {
    const fimNovo = minutoInicio + duracao;
    const abertura = timeToMinutes(NEGOCIO.horaAbertura);
    const fechamento = timeToMinutes(NEGOCIO.horaFechamento);
    const almocoIni = timeToMinutes(NEGOCIO.almocoInicio);
    const almocoFim = timeToMinutes(NEGOCIO.almocoFim);

    if (minutoInicio < abertura || fimNovo > fechamento) return false;
    // A duração inteira precisa caber fora do almoço (12:00–13:00).
    if (minutoInicio < almocoFim && fimNovo > almocoIni) return false;
    // Nada de agendar no passado.
    const hoje = todayISO();
    if (dateISO < hoje) return false;
    if (dateISO === hoje && minutoInicio <= agoraMinutos()) return false;

    const existentes = ocupados(dateISO).filter(a => a.id !== ignorarId);
    for (const a of existentes) {
      const ini = timeToMinutes(a.hora);
      const fim = ini + a.duracao;
      if (minutoInicio < fim && fimNovo > ini) return false;
    }
    return true;
  }

  function slotsDisponiveis(dateISO, duracao) {
    return slotsDoDia(dateISO)
      .filter(m => slotLivre(dateISO, m, duracao))
      .map(minutesToTime);
  }

  // ------------------------------------------------- sugestão "inteligente"
  // Heurística: entre os horários livres, escolhe o que melhor evita
  // deixar "furos" pequenos e isolados na agenda (maximiza o espaço contínuo
  // remanescente nos dois lados do novo agendamento).
  function sugestaoIA(dateISO, duracao) {
    const livres = slotsDoDia(dateISO).filter(m => slotLivre(dateISO, m, duracao));
    if (livres.length === 0) return null;

    const ocupadosOrdenados = ocupados(dateISO)
      .map(a => ({ ini: timeToMinutes(a.hora), fim: timeToMinutes(a.hora) + a.duracao }))
      .sort((a, b) => a.ini - b.ini);

    function espacoAntes(min) {
      // Distância até o agendamento anterior MAIS PRÓXIMO (maior fim <= min).
      // Gap 0 é encaixe perfeito (colado), não vira 999.
      let fimMaisProximo = null;
      for (const o of ocupadosOrdenados) {
        if (o.fim <= min && (fimMaisProximo === null || o.fim > fimMaisProximo)) {
          fimMaisProximo = o.fim;
        }
      }
      return fimMaisProximo === null ? 999 : min - fimMaisProximo;
    }
    function espacoDepois(min, fim) {
      let melhor = 999;
      for (const o of ocupadosOrdenados) {
        if (o.ini >= fim) melhor = Math.min(melhor, o.ini - fim);
      }
      return melhor;
    }

    let melhorSlot = livres[0];
    let melhorPontuacao = -Infinity;

    for (const m of livres) {
      const fim = m + duracao;
      const antes = espacoAntes(m);
      const depois = espacoDepois(m, fim);
      // Penaliza só furos pequenos que SOBRAM (0 < espaço < 20min);
      // espaço 0 é encaixe perfeito e não é penalizado.
      const penalidade = ((antes > 0 && antes < 20) ? 40 : 0) + ((depois > 0 && depois < 20) ? 40 : 0);
      const pontuacao = -penalidade - Math.abs(antes - depois) * 0.1;
      if (pontuacao > melhorPontuacao) {
        melhorPontuacao = pontuacao;
        melhorSlot = m;
      }
    }

    return minutesToTime(melhorSlot);
  }

  // ------------------------------------------------------------- estatísticas
  function statsDoDia(dateISO) {
    const doDia = byDate(dateISO);
    const confirmados = doDia.filter(a => a.status !== 'cancelado');
    const concluidos = doDia.filter(a => a.status === 'concluido');
    const cancelados = doDia.filter(a => a.status === 'cancelado');

    const minutosOcupados = confirmados.reduce((sum, a) => sum + a.duracao, 0);
    const minutosTotais = timeToMinutes(NEGOCIO.horaFechamento) - timeToMinutes(NEGOCIO.horaAbertura)
      - (timeToMinutes(NEGOCIO.almocoFim) - timeToMinutes(NEGOCIO.almocoInicio));
    const ocupacao = minutosTotais > 0 ? Math.round((minutosOcupados / minutosTotais) * 100) : 0;

    const faturamento = [...confirmados].reduce((sum, a) => sum + (a.preco || 0), 0);

    return {
      totalAgendamentos: confirmados.length,
      totalRegistros: doDia.length,
      taxaOcupacao: ocupacao,
      cancelados: cancelados.length,
      concluidos: concluidos.length,
      faturamento,
    };
  }

  // --------------------------------------------------------- mensagem WhatsApp
  function mensagemConfirmacao(appt) {
    const servico = servicoById(appt.servicoId);
    const dataFormatada = new Date(appt.data + 'T00:00:00').toLocaleDateString('pt-BR', {
      weekday: 'long', day: '2-digit', month: 'long',
    });
    return `Olá, ${appt.cliente}! 👋\n` +
      `Seu horário na ${NEGOCIO.nome} está confirmado:\n\n` +
      `🗓️ ${dataFormatada}\n` +
      `⏰ ${appt.hora}\n` +
      `💈 ${servico ? servico.nome : ''}\n\n` +
      `Qualquer imprevisto, é só responder essa mensagem. Te esperamos!`;
  }

  return {
    NEGOCIO, SERVICOS,
    todayISO, addDays, timeToMinutes, minutesToTime,
    servicoById, all, byDate, clientes, add, updateStatus, remove, reset,
    slotsDisponiveis, slotLivre, sugestaoIA, statsDoDia, mensagemConfirmacao,
    setNegocioNome, telefoneValido, formatarTelefone, linkWhatsApp,
  };
})();
