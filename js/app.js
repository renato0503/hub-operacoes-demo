// Navegação, perfis e ações da demonstração.

const MENU = [
  ['', [['overview', 'Visão geral', 'painel'], ['contexto', 'Antes e depois', 'troca'], ['simulador', 'Quanto custa hoje', 'dinheiro'], ['fase1', 'Próximo passo', 'bandeira']]],
  ['Compras', [['inventory', 'Estoque & Compras', 'caixa'], ['alerts', 'Regras de alerta', 'sino']]],
  ['Comercial', [['customers', 'Clientes em risco', 'pessoas'], ['retention', 'Quem contatar', 'retorno'], ['crm', 'Carteira e vendas', 'ficha'], ['commerce', 'Loja online', 'carrinho']]],
  ['Logística', [['logistics', 'Painel de entregas', 'caminhao'], ['routing', 'Rotas do dia', 'rota'], ['tracking', 'Aviso de chegada', 'alvo']]],
  ['Financeiro', [['finance', 'Painel financeiro', 'dinheiro'], ['conciliation', 'Conciliação', 'ligar'], ['payments', 'PIX e recebimentos', 'qr']]],
  ['Segurança', [['audit', 'Registro de ações', 'escudo']]],
  ['Implantação', [['roadmap', 'Etapas do projeto', 'calendario'], ['foundation', 'Integrações e segurança', 'ligar'], ['pipeline', 'Dados do SANTRI', 'dados'], ['golive', 'Testes e início', 'ok']]],
];

const FAIXAS = {
  demo: '<b>Demonstração</b><span>Dados fictícios, sem conexão com sistemas reais</span>',
  proposta: '<b>Proposta</b><span>Ilustração; depende do mapeamento e das integrações</span>',
  estimativa: '<b>Estimativa</b><span>Baseada nos números informados; não é garantia de resultado</span>',
};

const $ = seletor => document.querySelector(seletor);
let telaAtual = 'overview';
let temporizadorAviso;
let telaDesenhada = '';
let ocupado = false;
const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function avisar(mensagem, erro = false) {
  const toast = $('#toast');
  toast.innerHTML = `${icone(erro ? 'atencao' : 'ok')}<span>${texto(mensagem)}</span>`;
  toast.classList.toggle('erro', erro);
  toast.classList.add('show');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => toast.classList.remove('show'), 3500);
}

function auditar(acao, resultado = 'Permitido') {
  estado.auditoria.unshift({ hora: hora(), perfil: estado.perfil, acao, resultado });
}

const valoresIndicadores = () => [...document.querySelectorAll('.kpi-value')].map(el => el.dataset.final || el.textContent);

// Conta do zero até o valor, mantendo prefixo, sufixo e casas decimais.
function contar(el) {
  const final = el.textContent;
  const partes = final.match(/^(\D*)([\d.]+)(?:,(\d+))?(.*)$/);
  if (!partes || semMovimento()) return;
  el.dataset.final = final;
  const [, antes, inteiro, decimais = '', depois] = partes;
  const alvo = Number(`${inteiro.replace(/\./g, '')}.${decimais || 0}`);
  const casas = { minimumFractionDigits: decimais.length, maximumFractionDigits: decimais.length };
  const inicio = performance.now();
  const quadro = t => {
    if (!el.isConnected) return;
    const p = Math.min(1, Math.max(0, (t - inicio) / 700));
    el.textContent = p < 1 ? antes + (alvo * (1 - (1 - p) ** 3)).toLocaleString('pt-BR', casas) + depois : final;
    if (p < 1) requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}

function desenhar() {
  const tela = telas[telaAtual];
  $('#page-title').textContent = tela.titulo;
  $('#faixa').className = `faixa ${tela.tipo}`;
  $('#faixa').innerHTML = FAIXAS[tela.tipo];
  const chave = `${estado.perfil}/${telaAtual}`;
  const entrando = chave !== telaDesenhada;
  const anteriores = entrando ? [] : valoresIndicadores();
  $('#view').innerHTML = tela.html();
  $('#view').classList.toggle('entrando', entrando);
  telaDesenhada = chave;
  document.querySelectorAll('.kpi-value').forEach((el, i) => {
    if (entrando) contar(el);
    else if (anteriores[i] !== el.textContent) el.classList.add('mudou');
  });
  document.querySelectorAll('.nav-item').forEach(b => {
    const ativo = b.dataset.view === telaAtual;
    b.classList.toggle('active', ativo);
    if (ativo) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  roteiro.atualizar();
  posicionarCaminhao();
}

// Antes do aviso o caminhão fica no meio do trajeto; depois, dentro do raio do cliente.
function posicionarCaminhao() {
  const caminhao = $('#caminhao');
  if (!caminhao) return;
  const trajeto = $('#trajeto');
  const total = trajeto.getTotalLength();
  const mover = p => {
    const { x, y } = trajeto.getPointAtLength(total * p);
    caminhao.setAttribute('transform', `translate(${x} ${y})`);
  };
  const fim = estado.ultimaChegada ? 0.955 : 0.4;
  const animar = estado.animarChegada && !semMovimento();
  estado.animarChegada = false;
  if (!animar) { mover(fim); return; }
  const inicio = performance.now();
  const quadro = t => {
    if (!caminhao.isConnected) return;
    const p = Math.min(1, Math.max(0, (t - inicio) / 1800));
    mover(0.4 + (fim - 0.4) * p);
    if (p < 1) requestAnimationFrame(quadro);
  };
  mover(0.4);
  requestAnimationFrame(quadro);
}

function menuAberto(aberto) {
  document.body.classList.toggle('menu-aberto', aberto);
  $('#abrir-menu').setAttribute('aria-expanded', String(aberto));
  $('#abrir-menu').innerHTML = icone(aberto ? 'fechar' : 'menu');
}

function abrir(tela) {
  if (!telas[tela]) return;
  if (!podeVer(tela)) {
    auditar(`Tentou abrir ${telas[tela].titulo}`, 'Bloqueado');
    avisar('Seu perfil não tem acesso a esta área.', true);
    return;
  }
  menuAberto(false);
  if (tela !== telaAtual) history.pushState({ tela }, ''); // o botão voltar do celular volta de tela
  telaAtual = tela;
  desenhar();
  window.scrollTo(0, 0);
}

function aplicarPerfil(perfil, tela = telaAtual) {
  estado.perfil = perfil;
  telaAtual = tela;
  $('#role-select').value = perfil;
  $('#avatar').textContent = perfilAtual().iniciais;
  document.querySelectorAll('.nav-item').forEach(b => { b.hidden = !podeVer(b.dataset.view); });
  document.querySelectorAll('.nav-group').forEach(g => { g.hidden = !g.querySelector('.nav-item:not([hidden])'); });
  if (!podeVer(telaAtual)) telaAtual = 'overview';
  desenhar();
}

function baixarCarteira() {
  const linhas = [
    ['DADOS FICTÍCIOS', `Exportado por ${perfilAtual().usuario}`, hora()],
    ['Cliente', 'Dias sem comprar', 'Ciclo', 'Receita anual', 'Responsável'],
    ...clientesVisiveis().map(c => [c.nome, c.dias, c.ciclo, c.receita, c.vendedor]),
  ];
  const csv = '﻿' + linhas.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'carteira-demonstracao.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function registrarPagamento(valor) {
  const f = estado.financeiro;
  f.pixLiquidados += 1;
  f.pixLiquidadoValor += valor;
}

function novoIdPix() {
  novoIdPix.seq = (novoIdPix.seq || 9000) + 1;
  return `PIX-${carimboData}-${novoIdPix.seq}`;
}

// Cada ação altera o estado, registra na auditoria e devolve a mensagem exibida.
const acoes = {
  exportar() {
    if (estado.perfil !== 'Diretoria') {
      auditar('Tentou exportar a carteira de clientes', 'Bloqueado');
      return { erro: 'Exportação bloqueada. A tentativa foi registrada.' };
    }
    baixarCarteira();
    auditar('Exportou a carteira de clientes');
    return 'Carteira exportada, com identificação de quem exportou.';
  },

  gerarRelatorio() {
    const e = estado.estoque;
    const total = e.itens.filter(i => i.dias >= e.limiteDias).length;
    e.notificacoes += 1;
    e.disparos.unshift({ texto: `Relatório: ${plural(total, 'item', 'itens')} com ${e.limiteDias} dias ou mais sem giro`, detalhe: 'E-mail simulado', hora: hora() });
    auditar('Enviou relatório de estoque a Compras');
    return 'Envio do relatório simulado. Veja em Regras de alerta.';
  },

  criarTarefa(nome) {
    const cliente = clientesVisiveis().find(c => c.nome === nome);
    if (!cliente || cliente.tarefa) return null;
    cliente.tarefa = true;
    auditar(`Criou tarefa de contato: ${cliente.nome}`);
    return `Tarefa criada para ${cliente.vendedor}`;
  },

  geofence(id) {
    const rota = estado.rotas.find(r => r.id === Number(id));
    if (!rota || rota.status === 'Aprovar') return null;
    if (rota.status === 'Cliente avisado') {
      estado.duplicidadesBloqueadas += 1;
      auditar(`Evento repetido ignorado: rota ${rota.id}`);
      return `O cliente da rota ${rota.id} já foi avisado. Nenhum novo aviso enviado.`;
    }
    rota.status = 'Cliente avisado';
    estado.ultimaChegada = rota.id;
    estado.animarChegada = true;
    estado.notificacoes.unshift({ hora: hora(), evento: `Rota ${rota.id} no raio de 2 km`, canal: 'WhatsApp', destino: 'Cliente da próxima parada', status: 'Entregue' });
    auditar(`Cliente avisado da chegada: rota ${rota.id}`);
    return { ok: `Rota ${rota.id} chegando. Aviso ao cliente simulado.`, mostrar: '.mapa' };
  },

  resolverExcecao(indice) {
    const f = estado.financeiro;
    const item = f.mesa[Number(indice)];
    if (!item || item.status !== 'Exceção') return null;
    item.status = 'Conciliado';
    item.criterio = 'Confirmado pela equipe';
    f.excecoes -= 1;
    f.manuais += 1;
    f.valorExcecoes -= item.valor;
    auditar(`Resolveu exceção: ${item.ref}`);
    return `${item.ref} conciliado.`;
  },

  emitirPix() {
    const f = estado.financeiro;
    const id = novoIdPix();
    f.pix.unshift({ id, valor: 750, titulo: 'Cobrança avulsa', evento: 'Cobrança emitida', status: 'Aguardando' });
    f.pixEmitidos += 1;
    f.pixEmitidoValor += 750;
    auditar(`Emitiu cobrança ${id}`);
    return 'Cobrança emitida. Agora simule o pagamento.';
  },

  pagarPix(id) {
    const pix = estado.financeiro.pix.find(p => p.id === id);
    if (!pix || pix.status !== 'Aguardando') return null;
    pix.status = 'Baixado';
    pix.evento = 'Pagamento confirmado';
    registrarPagamento(pix.valor);
    auditar(`Baixa automática: ${id}`);
    return 'Pagamento identificado e título baixado.';
  },

  avancarPedido(id) {
    const pedido = estado.loja.pedidos.find(p => p.id === id);
    if (!pedido || pedido.etapa >= ETAPAS_PEDIDO.length - 1) return null;
    pedido.etapa += 1;
    if (ETAPAS_PEDIDO[pedido.etapa] === 'Entregue') estado.loja.paraEntrega -= 1;
    auditar(`Pedido ${id}: ${ETAPAS_PEDIDO[pedido.etapa]}`);
    return `Pedido ${id}: ${ETAPAS_PEDIDO[pedido.etapa]}`;
  },
};

const formularios = {
  salvarRegras(dados) {
    const novo = Object.fromEntries(['limiteDias', 'coberturaMax', 'rupturaMin'].map(k => [k, Number(dados.get(k))]));
    if (novo.rupturaMin >= novo.coberturaMax) return { erro: 'A cobertura mínima deve ser menor que a máxima.' };
    Object.assign(estado.estoque, novo);
    auditar(`Alterou regras de alerta: ${novo.limiteDias} dias sem giro`);
    return 'Regras salvas e aplicadas ao estoque.';
  },

  registrarFollowup(dados) {
    const cliente = clientesVisiveis().find(c => c.nome === dados.get('cliente'));
    if (!cliente) return null;
    estado.followups.unshift({ hora: hora(), cliente: cliente.nome, canal: dados.get('canal'), vendedor: cliente.vendedor });
    auditar(`Registrou contato: ${cliente.nome}`);
    return 'Contato registrado.';
  },

  enviarRotas(dados) {
    const ids = dados.getAll('rota').map(Number);
    if (!ids.length) return { erro: 'Selecione ao menos uma rota.' };
    estado.rotas.filter(r => ids.includes(r.id) && r.status === 'Aprovar').forEach(r => { r.status = 'Em rota'; });
    auditar(`Enviou à COBLI: ${ids.length === 1 ? 'rota' : 'rotas'} ${ids.join(', ')}`);
    return `${plural(ids.length, 'rota enviada', 'rotas enviadas')} na simulação. Acompanhe em Aviso de chegada.`;
  },

  comprar(dados) {
    const l = estado.loja;
    const f = estado.financeiro;
    const produto = l.produtos[Number(dados.get('produto'))];
    const qtd = Number(dados.get('quantidade'));
    if (!produto || !Number.isInteger(qtd) || qtd < 1) return { erro: 'Informe uma quantidade válida.' };
    if (qtd > produto.estoque) {
      auditar(`Compra recusada por falta de saldo: ${produto.nome}`, 'Bloqueado');
      return { erro: `Saldo insuficiente: restam ${produto.estoque} ${produto.unidade}` };
    }
    const total = Math.round(qtd * produto.preco * 100) / 100;
    const id = `BR-${l.proximoPedido++}`;
    produto.estoque -= qtd;
    l.pedidosHoje += 1;
    l.paraEntrega += 1;
    l.faturamento += total;
    l.pedidos.unshift({ id, item: `${qtd} ${produto.unidade} · ${produto.nome}`, total, etapa: 0 });
    f.pix.unshift({ id: novoIdPix(), valor: total, titulo: id, evento: 'Pagamento confirmado', status: 'Baixado' });
    f.pixEmitidos += 1;
    f.pixEmitidoValor += total;
    registrarPagamento(total);
    auditar(`Pedido ${id} pago por PIX`);
    return `Pedido ${id} criado: PIX aprovado e estoque atualizado.`;
  },
};

function executar(resultado) {
  if (!resultado) return;
  desenhar();
  if (resultado.erro) avisar(resultado.erro, true); else avisar(resultado.ok || resultado);
  if (resultado.mostrar) $(resultado.mostrar)?.scrollIntoView({ block: 'center' });
}

// Mostra o botão trabalhando por um instante. Se a pessoa sair da tela, a ação é cancelada.
function processar(botao, acao) {
  if (ocupado) return;
  const concluir = () => {
    const { acao: nome, valor } = botao?.dataset || {};
    executar(acao());
    if (nome) document.querySelector(`[data-acao="${nome}"][data-valor="${CSS.escape(valor)}"]`)?.focus({ preventScroll: true });
  };
  if (!botao || semMovimento()) { concluir(); return; }
  const origem = telaDesenhada;
  ocupado = true;
  botao.classList.add('processando');
  botao.setAttribute('aria-busy', 'true');
  setTimeout(() => {
    ocupado = false;
    if (telaDesenhada === origem && botao.isConnected) concluir();
  }, 500);
}

document.addEventListener('click', e => {
  const alvo = e.target.closest('[data-view], [data-ir], [data-acao], [data-roteiro], [data-menu]');
  if (!alvo) return;
  if (alvo.dataset.menu) { menuAberto(!document.body.classList.contains('menu-aberto')); return; }
  if (alvo.dataset.roteiro) {
    const passos = { iniciar: () => { reiniciarDados(); roteiro.ir(0); }, voltar: () => roteiro.ir(roteiro.indice - 1), avancar: () => roteiro.ir(roteiro.indice + 1), sair: () => roteiro.sair() };
    passos[alvo.dataset.roteiro]();
    return;
  }
  if (alvo.dataset.acao) processar(alvo, () => acoes[alvo.dataset.acao](alvo.dataset.valor));
  else abrir(alvo.dataset.view || alvo.dataset.ir);
});

// Simulador: recalcula a cada tecla, sem redesenhar os campos para não perder o foco.
document.addEventListener('input', e => {
  const nome = e.target.dataset.sim;
  if (!nome) return;
  const valor = Number(e.target.value.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
  const percentual = ['juros', 'liberar', 'retorno', 'reduzRetorno', 'reduzHoras'].includes(nome);
  estado.simulador[nome] = Math.min(valor, percentual ? 100 : 999999999);
  $('#resultado').innerHTML = telas.simulador.resultado();
});
document.addEventListener('focusin', e => { if (e.target.dataset.sim) e.target.select(); });
document.addEventListener('focusout', e => {
  if (e.target.dataset.sim) e.target.value = numero(estado.simulador[e.target.dataset.sim]);
});

document.addEventListener('submit', e => {
  const nome = e.target.dataset.form;
  if (!nome) return;
  e.preventDefault();
  const dados = new FormData(e.target);
  processar(e.submitter || e.target.querySelector('[type="submit"]'), () => formularios[nome](dados));
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') menuAberto(false);
  if (e.key === 'Enter' && e.target.dataset.sim) e.target.blur(); // fecha o teclado do celular
 });

window.addEventListener('popstate', e => {
  menuAberto(false);
  if (roteiro.ativo) { roteiro.sair(); return; }
  const tela = e.state?.tela || 'overview';
  telaAtual = podeVer(tela) ? tela : 'overview';
  desenhar();
});

$('#role-select').addEventListener('change', e => {
  roteiro.indice = -1; // trocar de perfil à mão encerra o roteiro
  aplicarPerfil(e.target.value);
  avisar(`Perfil: ${e.target.value}`);
});

$('#data-hoje').textContent = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
menuAberto(false);
$('#menu').innerHTML = MENU.map(([grupo, itens]) => `<div class="nav-group">${grupo ? `<p>${grupo}</p>` : ''}${itens.map(([tela, nome, figura]) => `<button type="button" class="nav-item" data-view="${tela}">${icone(figura)}${texto(nome)}</button>`).join('')}</div>`).join('');
$('#role-select').innerHTML = Object.keys(PERFIS).map(p => `<option>${p}</option>`).join('');
aplicarPerfil(estado.perfil);

// Guarda uma cópia para abrir sem internet (só funciona em https).
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
