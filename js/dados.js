// Dados sintéticos da demonstração. Tudo vive em memória: recarregar a página reinicia a demo.

const agora = new Date();
const hora = (d = new Date()) => d.toLocaleTimeString('pt-BR');
const haMinutos = min => hora(new Date(agora.getTime() - min * 60000));
const carimboData = [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()]
  .map(n => String(n).padStart(2, '0')).join('');

const PERFIS = {
  'Diretoria': {
    iniciais: 'DR', usuario: 'diretoria@demo',
    telas: ['overview', 'contexto', 'inventory', 'alerts', 'customers', 'retention', 'crm', 'commerce', 'logistics', 'routing',
      'tracking', 'finance', 'conciliation', 'payments', 'audit', 'foundation', 'pipeline', 'roadmap', 'golive', 'simulador', 'fase1'],
  },
  'Gestor de Compras': {
    iniciais: 'GC', usuario: 'compras@demo',
    telas: ['overview', 'inventory', 'alerts', 'audit'],
  },
  'Vendedor': {
    iniciais: 'MS', usuario: 'mariana@demo', carteira: 'Mariana S.',
    telas: ['overview', 'customers', 'retention', 'crm', 'commerce', 'audit'],
  },
  'Logística': {
    iniciais: 'LG', usuario: 'logistica@demo',
    telas: ['overview', 'logistics', 'routing', 'tracking', 'commerce', 'audit'],
  },
  'Financeiro': {
    iniciais: 'FN', usuario: 'financeiro@demo',
    telas: ['overview', 'finance', 'conciliation', 'payments', 'audit'],
  },
};

const estado = {
  perfil: 'Diretoria',

  auditoria: [
    { hora: haMinutos(12), perfil: 'Gestor de Compras', acao: 'Gerou relatório de estoque', resultado: 'Permitido' },
    { hora: haMinutos(26), perfil: 'Logística', acao: 'Enviou rota 481 à COBLI', resultado: 'Permitido' },
    { hora: haMinutos(43), perfil: 'Vendedor', acao: 'Tentou exportar a carteira de clientes', resultado: 'Bloqueado' },
    { hora: haMinutos(51), perfil: 'Financeiro', acao: 'Confirmou conciliação de TED', resultado: 'Permitido' },
    { hora: haMinutos(58), perfil: 'Diretoria', acao: 'Consultou receita em risco', resultado: 'Permitido' },
  ],

  estoque: {
    limiteDias: 90,
    coberturaMax: 60,
    rupturaMin: 15,
    itens: [
      { nome: 'Revestimento Capri 62x62', categoria: 'Revestimentos', dias: 187, valor: 42800 },
      { nome: 'Argamassa ACIII Flex', categoria: 'Materiais', dias: 96, valor: 18240 },
      { nome: 'Porcelanato Granito 84x84', categoria: 'Porcelanatos', dias: 64, valor: 13670 },
    ],
    notificacoes: 64,
    disparos: [
      { texto: '12 itens sem giro há 180+ dias', detalhe: 'WhatsApp + e-mail', hora: haMinutos(12) },
      { texto: 'Curva A com risco de ruptura', detalhe: 'E-mail', hora: haMinutos(84) },
      { texto: 'Relatório diário de compras', detalhe: 'Notificação interna', hora: haMinutos(170) },
    ],
  },

  clientes: [
    { nome: 'Construtora Horizonte', dias: 54, ciclo: 30, receita: 84200, vendedor: 'Mariana S.', tarefa: false },
    { nome: 'Obra Residencial 118', dias: 41, ciclo: 28, receita: 51600, vendedor: 'Rafael M.', tarefa: false },
    { nome: 'Casa & Projeto', dias: 36, ciclo: 30, receita: 29400, vendedor: 'Camila R.', tarefa: false },
    { nome: 'Reforma Vila Nova', dias: 39, ciclo: 30, receita: 22700, vendedor: 'Mariana S.', tarefa: false },
  ],
  followups: [],

  funil: [
    { etapa: 'Novos contatos', qtd: 42, valor: 186, responsavel: 'Equipe Comercial' },
    { etapa: 'Orçamento enviado', qtd: 38, valor: 274, responsavel: 'Mariana S.' },
    { etapa: 'Negociação', qtd: 29, valor: 231, responsavel: 'Rafael M.' },
    { etapa: 'Fechamento', qtd: 17, valor: 151, responsavel: 'Camila R.' },
  ],

  // Ciclo da rota: Aprovar → Em rota (enviada à COBLI) → Cliente avisado (entrou no raio)
  rotas: [
    { id: 480, regiao: 'Norte', paradas: 12, carga: 82, janela: '08:00–12:00', status: 'Cliente avisado' },
    { id: 481, regiao: 'Centro', paradas: 11, carga: 77, janela: '08:00–12:00', status: 'Em rota' },
    { id: 482, regiao: 'Centro / Norte', paradas: 14, carga: 86, janela: '08:00–12:00', status: 'Aprovar' },
    { id: 483, regiao: 'Sul / Industrial', paradas: 11, carga: 79, janela: '09:00–13:00', status: 'Aprovar' },
    { id: 484, regiao: 'Leste / Expansão', paradas: 16, carga: 91, janela: '10:00–14:00', status: 'Aprovar' },
    { id: 485, regiao: 'Oeste', paradas: 9, carga: 68, janela: '13:00–17:00', status: 'Aprovar' },
  ],
  notificacoes: [
    { hora: haMinutos(21), evento: 'Rota 480 no raio de 2 km', canal: 'WhatsApp', destino: 'Casa & Projeto', status: 'Entregue' },
  ],
  duplicidadesBloqueadas: 0,
  ultimaChegada: null, // rota exibida no mapa depois do geofence
  animarChegada: false,

  financeiro: {
    lancamentos: 486,
    automaticos: 425,
    manuais: 49,
    excecoes: 12,
    valorExcecoes: 8240,
    outrosRecebimentos: 38420,
    pixEmitidos: 218,
    pixEmitidoValor: 128460,
    pixLiquidados: 146,
    pixLiquidadoValor: 92840,
    mesa: [
      { ref: 'PIX •••• 8421', valor: 4280, origem: 'Pedido BR-10482', criterio: 'Valor + documento', status: 'Conciliado' },
      { ref: 'TED •••• 1984', valor: 12600, origem: 'NF 004821', criterio: 'Valor + data', status: 'Conciliado' },
      { ref: 'Boleto 39184', valor: 2180, origem: 'Contas a receber', criterio: 'Pagador divergente', status: 'Exceção' },
      { ref: 'TED •••• 7732', valor: 1940, origem: 'Faturamento', criterio: 'Documento ausente', status: 'Exceção' },
    ],
    pix: [
      { id: `PIX-${carimboData}-8421`, valor: 4280, titulo: 'BR-10482', evento: 'Pagamento confirmado', status: 'Baixado' },
      { id: `PIX-${carimboData}-7712`, valor: 1460, titulo: 'CT-39190', evento: 'Tempo de resposta esgotado', status: 'Retentativa' },
      { id: `PIX-${carimboData}-6630`, valor: 980, titulo: 'CT-39185', evento: 'Assinatura inválida', status: 'Rejeitado' },
    ],
  },

  // Valores iniciais de exemplo. Nada do que é digitado sai do aparelho.
  simulador: {
    parado: 184000, entregas: 1200, horas: 30,
    juros: 1.5, liberar: 15, retorno: 5, custoRetorno: 80, reduzRetorno: 30, custoHora: 30, reduzHoras: 40,
  },

  loja: {
    pedidosHoje: 86,
    faturamento: 47820,
    paraEntrega: 54,
    proximoPedido: 10483,
    produtos: [
      { nome: 'Porcelanato Granito 84x84', categoria: 'Pisos', preco: 89.9, unidade: 'm²', estoque: 248, minimo: 80 },
      { nome: 'Argamassa ACIII Flex', categoria: 'Materiais', preco: 42.9, unidade: 'un.', estoque: 184, minimo: 60 },
      { nome: 'Tinta Acrílica Premium 18L', categoria: 'Tintas', preco: 329.9, unidade: 'un.', estoque: 62, minimo: 70 },
    ],
    pedidos: [
      { id: 'BR-10482', item: 'Pedido de exemplo', total: 4280, etapa: 0 },
    ],
  },
};

const estadoInicial = structuredClone(estado);
// O simulador fica de fora: os números digitados antes da reunião não se perdem ao iniciar a apresentação.
const reiniciarDados = () => Object.assign(estado, structuredClone(estadoInicial), { simulador: estado.simulador });

const ETAPAS_PEDIDO = ['PIX aprovado', 'Separação', 'Em rota', 'Entregue'];

// Regras de cálculo

const SEMANAS_POR_MES = 52 / 12;

// Custo de hoje e economia possível, por mês. O caixa liberado entra uma única vez e fica separado.
function simular(s = estado.simulador) {
  const pct = v => v / 100;
  const frentes = [
    { nome: 'Dinheiro parado em estoque', hoje: s.parado * pct(s.juros), reducao: pct(s.liberar) },
    { nome: 'Entregas refeitas', hoje: s.entregas * pct(s.retorno) * s.custoRetorno, reducao: pct(s.reduzRetorno) },
    { nome: 'Horas de conferência manual', hoje: s.horas * SEMANAS_POR_MES * s.custoHora, reducao: pct(s.reduzHoras) },
  ];
  return {
    frentes,
    hoje: frentes.reduce((t, f) => t + f.hoje, 0),
    economia: frentes.reduce((t, f) => t + f.hoje * f.reducao, 0),
    caixa: s.parado * pct(s.liberar),
  };
}

// Score demonstrativo: atraso em relação ao ciclo normal de recompra do cliente.
const scoreChurn = c => Math.min(100, Math.round((c.dias / c.ciclo) * 50));
const riscoChurn = c => (scoreChurn(c) >= 70 ? 'Alto' : 'Atenção');

const situacaoEstoque = item => {
  if (item.dias >= 180) return 'Crítico';
  return item.dias >= estado.estoque.limiteDias ? 'Revisar' : 'Monitorar';
};

const perfilAtual = () => PERFIS[estado.perfil];
const podeVer = tela => perfilAtual().telas.includes(tela);
const clientesVisiveis = () => {
  const { carteira } = perfilAtual();
  return carteira ? estado.clientes.filter(c => c.vendedor === carteira) : estado.clientes;
};
const auditoriaVisivel = () => (estado.perfil === 'Diretoria'
  ? estado.auditoria
  : estado.auditoria.filter(a => a.perfil === estado.perfil));

const geofencesHoje = () => estado.rotas.filter(r => r.status === 'Cliente avisado').length;
const rotasPendentes = () => estado.rotas.filter(r => r.status === 'Aprovar');
const rotasEmCurso = () => estado.rotas.filter(r => r.status === 'Em rota');
