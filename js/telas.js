// Uma função por tela. Cada uma lê o estado e devolve o HTML.
// tipo 'demo'     = funciona nesta demonstração, com dados fictícios.
// tipo 'proposta' = ilustra uma frente que depende de mapeamento e integração.

const reais = (v, casas = 0) => v.toLocaleString('pt-BR', {
  style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas,
});
const numero = v => v.toLocaleString('pt-BR');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const texto = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Componentes

const TOM_STATUS = {
  'Crítico': 'risk', 'Alto': 'risk', 'Bloqueado': 'risk', 'Exceção': 'risk', 'Rejeitado': 'risk',
  'Revisar': 'warn', 'Atenção': 'warn', 'Aprovar': 'warn', 'Retentativa': 'warn', 'Baixo estoque': 'warn',
  'Monitorar': 'neutral', 'A definir': 'neutral', 'Planejado': 'neutral', 'A validar': 'neutral', 'Opcional': 'neutral',
};
const selo = (t, tom = TOM_STATUS[t] || '') => `<span class="pill ${tom}">${texto(t)}</span>`;

// tom: 'good', 'bad' ou vazio (neutro). Indica se o número é bom, não se subiu ou desceu.
const kpi = (rotulo, valor, nota, tom = '') => `
  <div class="card"><span class="kpi-label">${rotulo}</span><div class="kpi-value">${valor}</div><span class="trend ${tom}">${nota}</span></div>`;
const kpis = (...itens) => `<div class="grid kpis">${itens.join('')}</div>`;

const cartao = (titulo, corpo, { extra = '', sub = '' } = {}) => `
  <div class="card"><div class="card-head"><div><h2>${titulo}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${extra}</div>${corpo}</div>`;
const colunas = (...cartoes) => `<div class="grid section-grid">${cartoes.join('')}</div>`;

const tabela = (cabecalho, linhas) => `
  <div class="table-wrap"><table class="data-table">
    <thead><tr>${cabecalho.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>${linhas.map(l => `<tr>${l.map((c, i) => `<td data-l="${cabecalho[i]}">${c}</td>`).join('')}</tr>`).join('')
      || `<tr><td colspan="${cabecalho.length}" class="vazio">Nenhum registro.</td></tr>`}</tbody>
  </table></div>`;

const aviso = (simbolo, titulo, detalhe) => `
  <div class="alert"><div class="alert-icon ${simbolo}">${icone(simbolo)}</div><div><b>${titulo}</b><small>${detalhe}</small></div></div>`;
const fluxo = (...passos) => `<div class="flow">${passos.map(p => `<span>${p}</span>`).join('<i aria-hidden="true">→</i>')}</div>`;
const botao = (rotulo, acao, { valor = '', secundario = false, desativado = false } = {}) => `
  <button type="button" class="action ${secundario ? 'secondary' : ''}" data-acao="${acao}" data-valor="${texto(valor)}" ${desativado ? 'disabled' : ''}>${rotulo}</button>`;
const atalho = (rotulo, tela) => (podeVer(tela) ? `<button type="button" class="link-btn" data-ir="${tela}">${rotulo} <i aria-hidden="true">→</i></button>` : '');
const barra = (rotulo, pct, valor, cor = 'var(--azul)') => `
  <div class="bar-row"><span>${rotulo}</span><div class="bar"><i style="width:${pct}%;background:${cor}"></i></div><b>${valor}</b></div>`;
const mapa = () => `
  <svg class="mapa ${estado.ultimaChegada ? 'chegou' : ''}" viewBox="0 0 600 270" role="img" aria-label="Mapa ilustrativo: caminhão a caminho do cliente">
    <rect class="chao" width="600" height="270"/>
    <path class="rio" d="M-10 235C120 190 200 265 330 232S520 215 610 250V280H-10z"/>
    <path class="rua" d="M0 60H600M0 130H600M0 195H600M90 0V215M210 0V225M330 0V225M450 0V215M540 0V225"/>
    <path class="trajeto" id="trajeto" d="M90 195V130H210V60H330V130H450V60H540"/>
    <circle class="onda" cx="540" cy="60" r="56"/><circle class="cerca" cx="540" cy="60" r="56"/>
    <circle class="parada" cx="210" cy="95" r="6"/><circle class="parada" cx="330" cy="95" r="6"/>
    <circle class="loja" cx="90" cy="195" r="9"/><text x="106" y="215">Loja</text>
    <circle class="cliente" cx="540" cy="60" r="9"/><text x="540" y="36" text-anchor="middle">Cliente</text>
    <g id="caminhao"><circle r="17"/><g transform="translate(-10 -10) scale(.84)">${ICONES.caminhao}</g></g>
  </svg>`;

const conversa = () => (estado.ultimaChegada ? `
  <div class="conversa ${estado.animarChegada ? 'surgindo' : ''}"><small>Mensagem simulada no celular do cliente</small>
    <p>Olá! Sua entrega da Beira Rio está chegando. Previsão: 15 minutos.</p></div>` : '');

const tabelaAuditoria = registros => tabela(['Horário', 'Perfil', 'Ação', 'Resultado'],
  registros.map(a => [a.hora, a.perfil, texto(a.acao), selo(a.resultado)]));

const tabelaMesa = () => tabela(['Referência', 'Valor', 'Origem', 'Critério', 'Status', 'Ação'],
  estado.financeiro.mesa.map((m, i) => [m.ref, reais(m.valor, 2), m.origem, m.criterio, selo(m.status),
    m.status === 'Exceção' ? botao('Resolver', 'resolverExcecao', { valor: i, secundario: true }) : '—']));

// Telas

const indicadoresVisaoGeral = {
  'Diretoria': () => [
    kpi('Capital em estoque', 'R$ 1,28 mi', '↓ 8,4% vs. mês anterior', 'good'),
    kpi('Clientes prioritários', '47', '12 reativados na semana', 'good'),
    kpi('Rotas em curso', rotasEmCurso().length, `${rotasPendentes().length} aguardando aprovação`),
    kpi('A conciliar', reais(estado.financeiro.valorExcecoes), `${estado.financeiro.excecoes} exceções pendentes`),
  ],
  'Gestor de Compras': () => [
    kpi('Capital em estoque', 'R$ 1,28 mi', '↓ 8,4% vs. mês anterior', 'good'),
    kpi('Parado há 90+ dias', 'R$ 184 mil', '12 itens há mais de 180 dias', 'bad'),
    kpi('Cobertura média', '43 dias', `Meta: até ${estado.estoque.coberturaMax} dias`, 'good'),
    kpi('Alertas no mês', estado.estoque.notificacoes, 'Enviados automaticamente'),
  ],
  'Vendedor': () => {
    const c = clientesVisiveis();
    return [
      kpi('Minha fila de reativação', c.length, 'Somente a sua carteira'),
      kpi('Receita anual em risco', reais(c.reduce((s, x) => s + x.receita, 0)), 'Clientes da sua fila', 'bad'),
      kpi('Tarefas abertas', c.filter(x => x.tarefa).length, 'Criadas nesta demonstração'),
      kpi('Contatos feitos', followupsVisiveis().length, 'Registrados nesta demonstração'),
    ];
  },
  'Financeiro': () => {
    const f = estado.financeiro;
    return [
      kpi('Recebido hoje', reais(f.pixLiquidadoValor + f.outrosRecebimentos), `PIX: ${reais(f.pixLiquidadoValor)}`),
      kpi('Conciliados', f.automaticos + f.manuais, `De ${f.lancamentos} lançamentos`),
      kpi('Exceções', f.excecoes, `${reais(f.valorExcecoes)} pendentes`, f.excecoes ? 'bad' : 'good'),
      kpi('PIX em aberto', f.pixEmitidos - f.pixLiquidados, reais(f.pixEmitidoValor - f.pixLiquidadoValor)),
    ];
  },
  'Logística': () => [
    kpi('Rotas a aprovar', rotasPendentes().length, 'Sugeridas pelo sistema'),
    kpi('Rotas em curso', rotasEmCurso().length, 'Enviadas à COBLI'),
    kpi('Clientes avisados', geofencesHoje(), 'Hoje'),
    kpi('Entregas no prazo', '92%', 'Dentro da janela combinada', 'good'),
  ],
};

const followupsVisiveis = () => {
  const { carteira } = perfilAtual();
  return carteira ? estado.followups.filter(f => f.vendedor === carteira) : estado.followups;
};

const telas = {
  overview: {
    titulo: 'Visão geral', tipo: 'demo',
    html() {
      const prioridades = [
        ['inventory', aviso('atencao', '12 itens sem giro há 180+ dias', 'Compras')],
        ['routing', aviso('rota', `${plural(rotasPendentes().length, 'rota', 'rotas')} aguardando aprovação`, 'Logística')],
        ['customers', aviso('pessoas', `${plural(clientesVisiveis().filter(c => riscoChurn(c) === 'Alto').length, 'cliente', 'clientes')} da fila em risco alto`, 'Comercial')],
        ['conciliation', aviso('ligar', `${estado.financeiro.excecoes} exceções na conciliação`, 'Financeiro')],
      ].filter(([tela]) => podeVer(tela)).map(([, html]) => html);
      const estoque = podeVer('inventory') ? cartao('Saúde do estoque',
        barra('Giro saudável', 61, 'R$ 784 mil', 'var(--verde)')
        + barra('Atenção (30–90 dias)', 24, 'R$ 312 mil', 'var(--ambar)')
        + barra('Parado (90+ dias)', 14, 'R$ 184 mil', 'var(--erro)'),
        { extra: atalho('Ver análise', 'inventory') }) : '';
      const alertas = cartao('Prioridades', prioridades.join(''), { extra: selo(plural(prioridades.length, 'ponto', 'pontos'), 'warn') });
      const convite = estado.perfil === 'Diretoria' ? `<div class="convite"><div><h2>Conheça em 5 minutos</h2><p>${PASSOS.length} passos, da proteção dos dados ao custo do problema hoje.</p></div>
        <button type="button" class="action destaque" data-roteiro="iniciar">${icone('play')}Iniciar apresentação</button></div>` : '';
      return convite + kpis(...indicadoresVisaoGeral[estado.perfil]())
        + (estoque ? colunas(estoque, alertas) : alertas)
        + cartao('Atividade recente', tabelaAuditoria(auditoriaVisivel().slice(0, 4)), { extra: atalho('Ver registro', 'audit') });
    },
  },

  contexto: {
    titulo: 'Antes e depois', tipo: 'proposta',
    html: () => `<div class="grid comparacao">${cartao('Hoje',
      `<div class="planilhas">${['Logística', 'Vendas', 'Marketing', 'Mestre de Obras'].map(p => `<span>Planilha<b>${p}</b></span>`).join('')}</div>`
      + aviso('atencao', 'Arquivos que circulam', 'Cada cópia sai do controle da empresa')
      + aviso('atencao', 'Setores que não se falam', 'A mesma informação é digitada mais de uma vez')
      + aviso('atencao', 'Problemas vistos tarde', 'Estoque parado e clientes que somem em silêncio'))}${cartao('Com o Hub',
      `<div class="hub"><span>SANTRI</span><i></i><b>Hub de Operações</b><i></i><span>COBLI</span></div>`
      + aviso('ok', 'Acesso por função', 'Cada pessoa vê o que precisa, e as ações ficam registradas')
      + aviso('ok', 'Uma base para todos', 'Compras, comercial, logística e financeiro conectados')
      + aviso('ok', 'Alertas antes do prejuízo', 'O sistema avisa e a equipe decide'))}</div>`
      + cartao('O que não muda', aviso('ok', 'O SANTRI e a COBLI continuam', 'Nenhum dos dois precisa ser trocado')
        + aviso('ok', 'A operação não para', 'A implantação é feita por etapas, setor por setor')),
  },

  inventory: {
    titulo: 'Estoque & Compras', tipo: 'demo',
    html: () => kpis(
      kpi('Itens monitorados', '8.492', 'Catálogo de exemplo'),
      kpi('Parado há 90+ dias', 'R$ 184 mil', '12 itens há mais de 180 dias', 'bad'),
      kpi('Cobertura média', '43 dias', `Meta: até ${estado.estoque.coberturaMax} dias`, 'good'),
      kpi('Alertas no mês', estado.estoque.notificacoes, 'Enviados automaticamente'),
    ) + cartao('Itens que exigem decisão', tabela(['Produto', 'Categoria', 'Sem giro', 'Valor parado', 'Situação'],
      estado.estoque.itens.map(i => [i.nome, i.categoria, `${i.dias} dias`, reais(i.valor), selo(situacaoEstoque(i))])),
      { extra: botao('Enviar relatório a Compras', 'gerarRelatorio'), sub: `Limite atual: ${estado.estoque.limiteDias} dias sem giro. 3 itens de exemplo.` }),
  },

  alerts: {
    titulo: 'Regras de alerta', tipo: 'demo',
    html() {
      const e = estado.estoque;
      const campo = (nome, valor) => `<input type="number" min="1" max="179" required name="${nome}" value="${valor}" aria-label="${nome === 'limiteDias' ? 'Dias sem giro' : nome === 'coberturaMax' ? 'Cobertura máxima em dias' : 'Cobertura mínima em dias'}"> dias`;
      return colunas(
        cartao('Quando avisar', `<form data-form="salvarRegras">${tabela(['Regra', 'Parâmetro', 'Quem recebe'], [
          ['Item sem giro', `A partir de ${campo('limiteDias', e.limiteDias)}`, 'Gestor de Compras'],
          ['Excesso de estoque', `Cobertura acima de ${campo('coberturaMax', e.coberturaMax)}`, 'Compradores'],
          ['Risco de ruptura (curva A)', `Cobertura abaixo de ${campo('rupturaMin', e.rupturaMin)}`, 'Gestor de Compras'],
          ['Compra redundante', 'Pedido de item com saldo excedente', 'Compradores'],
        ])}<button class="action" type="submit">Salvar regras</button></form>`,
        { sub: 'Alterar os dias sem giro muda a situação dos itens em Estoque & Compras.' }),
        cartao('Últimos disparos', e.disparos.slice(0, 5).map(d => aviso('ok', d.texto, `${d.detalhe} · ${d.hora}`)).join(''), { extra: selo(`${e.notificacoes} no mês`) }),
      );
    },
  },

  customers: {
    titulo: 'Clientes em risco', tipo: 'demo',
    html() {
      const clientes = clientesVisiveis();
      const { carteira } = perfilAtual();
      const topo = carteira
        ? kpis(...indicadoresVisaoGeral['Vendedor']())
        : kpis(
          kpi('Carteira recorrente', '1.246', '+4,8% no período', 'good'),
          kpi('Receita em risco', 'R$ 214 mil', '47 clientes prioritários', 'bad'),
          kpi('Taxa de recuperação', '31,6%', '+6,2 p.p.', 'good'),
          kpi('Mestres de Obras', '328', 'Base de exemplo'),
        );
      return topo + cartao('Fila de reativação', tabela(['Cliente', 'Última compra', 'Ciclo esperado', 'Risco', 'Responsável'],
        clientes.map(c => [texto(c.nome), `Há ${c.dias} dias`, `${c.ciclo} dias`, selo(riscoChurn(c)), c.vendedor])),
        { extra: botao('Exportar carteira', 'exportar', { secundario: true }), sub: carteira ? `Exibindo somente a carteira de ${carteira}` : 'Exibindo a carteira de todos os vendedores' });
    },
  },

  retention: {
    titulo: 'Quem contatar', tipo: 'demo',
    html() {
      const clientes = [...clientesVisiveis()].sort((a, b) => scoreChurn(b) - scoreChurn(a));
      const saude = perfilAtual().carteira ? '' : cartao('Saúde da carteira',
        barra('Ativo', 68, '68%', 'var(--verde)') + barra('Atenção', 19, '19%', 'var(--ambar)')
        + barra('Risco alto', 9, '9%', 'var(--erro)') + barra('Inativo', 4, '4%', '#8b98aa'), { sub: '1.246 clientes de exemplo' });
      return cartao('Por ordem de urgência', tabela(['Cliente', 'Urgência', 'Última compra', 'Receita anual', 'Responsável', 'Tarefa'],
        clientes.map(c => [texto(c.nome), selo(`${scoreChurn(c)}/100`, riscoChurn(c) === 'Alto' ? 'risk' : 'warn'), `Há ${c.dias} dias`,
          reais(c.receita), c.vendedor, c.tarefa ? selo('Tarefa criada') : botao('Criar tarefa', 'criarTarefa', { valor: c.nome, secundario: true })])),
        { sub: 'Urgência de 0 a 100: dias sem comprar em relação ao ciclo normal de cada cliente.' }) + saude;
    },
  },

  crm: {
    titulo: 'Carteira e vendas', tipo: 'proposta',
    html() {
      const { carteira } = perfilAtual();
      const funil = carteira ? estado.funil.filter(f => f.responsavel === carteira) : estado.funil;
      const topo = carteira ? '' : kpis(
        kpi('Contatos', '4.862', 'Vendas, Marketing e Obras'),
        kpi('Funil comercial', 'R$ 842 mil', '126 oportunidades'),
        kpi('Mestres de Obras', '328', 'Histórico em um só lugar'),
        kpi('Planilhas a substituir', '3', 'Após mapear o fluxo comercial'),
      );
      return topo + cartao('Funil de vendas', tabela(['Etapa', 'Oportunidades', 'Valor', 'Responsável'],
        funil.map(f => [f.etapa, f.qtd, `R$ ${f.valor} mil`, f.responsavel])))
        + cartao('Registrar contato', `<form class="form-linha" data-form="registrarFollowup">
            <label>Cliente<select name="cliente">${clientesVisiveis().map(c => `<option>${texto(c.nome)}</option>`).join('')}</select></label>
            <label>Contato<select name="canal"><option>Ligação</option><option>WhatsApp</option><option>Visita</option></select></label>
            <button class="action" type="submit">Registrar</button></form>`
          + tabela(['Horário', 'Cliente', 'Contato', 'Responsável'], followupsVisiveis().map(f => [f.hora, texto(f.cliente), f.canal, f.vendedor])));
    },
  },

  commerce: {
    titulo: 'Loja online', tipo: 'proposta',
    html() {
      const l = estado.loja;
      const direcao = estado.perfil === 'Diretoria';
      const podeVender = estado.perfil !== 'Logística';
      const topo = [kpi('Pedidos hoje', l.pedidosHoje, 'Loja de exemplo'), kpi('Para entrega', l.paraEntrega, 'Pedidos com entrega')];
      if (direcao) topo.push(kpi('Faturamento online', reais(l.faturamento), `Ticket médio ${reais(l.faturamento / l.pedidosHoje)}`), kpi('Conversão', '4,8%', '+0,9 p.p. na semana', 'good'));
      const compra = podeVender ? `<form class="form-linha" data-form="comprar">
          <label>Produto<select name="produto">${l.produtos.map((p, i) => `<option value="${i}">${p.nome}</option>`).join('')}</select></label>
          <label>Quantidade<input type="number" name="quantidade" min="1" step="1" value="10" required></label>
          <button class="action" type="submit">Simular compra com PIX</button></form>` : '';
      return kpis(...topo) + cartao('Vitrine', tabela(['Produto', 'Categoria', 'Preço', 'Estoque', 'Situação'],
        l.produtos.map(p => [p.nome, p.categoria, `${reais(p.preco, 2)}/${p.unidade}`, `${numero(p.estoque)} ${p.unidade}`,
          p.estoque === 0 ? selo('Esgotado', 'risk') : selo(p.estoque < p.minimo ? 'Baixo estoque' : 'Disponível')])) + compra,
        { sub: 'A compra baixa o estoque, gera o PIX e entra na fila de entrega. Sem saldo, é recusada.' })
        + cartao('Pedidos', tabela(['Pedido', 'Item', 'Total', 'Etapa', 'Ação'], l.pedidos.map(p => [p.id, texto(p.item), reais(p.total, 2),
          selo(ETAPAS_PEDIDO[p.etapa], p.etapa === 3 ? '' : 'neutral'),
          p.etapa < 3 ? botao(`Avançar para ${ETAPAS_PEDIDO[p.etapa + 1]}`, 'avancarPedido', { valor: p.id, secundario: true }) : '—'])));
    },
  },

  logistics: {
    titulo: 'Painel de entregas', tipo: 'demo',
    html: () => kpis(
      kpi('Rotas a aprovar', rotasPendentes().length, 'Sugeridas pelo sistema'),
      kpi('Rotas em curso', rotasEmCurso().length, 'Enviadas à COBLI'),
      kpi('Clientes avisados', geofencesHoje(), 'Hoje'),
      kpi('Entregas no prazo', '92%', 'Dentro da janela combinada', 'good'),
    ) + colunas(
      cartao('Do pedido à entrega', mapa() + fluxo('Pedido no SANTRI', 'Rota montada', 'Enviada à COBLI', 'Cliente avisado'), { extra: atalho('Aprovar rotas', 'routing') }),
      cartao('Situação agora', aviso('ok', '18 entregas concluídas', 'Hoje · 92% no prazo')
        + aviso('caminhao', `${plural(rotasEmCurso().length, 'rota', 'rotas')} em deslocamento`, 'Posição ilustrativa')
        + aviso('atencao', '1 ocorrência em análise', 'Rota 475 · cliente ausente'), { extra: atalho('Acompanhar', 'tracking') }),
    ),
  },

  routing: {
    titulo: 'Rotas do dia', tipo: 'demo',
    html: () => kpis(
      kpi('Pedidos importados', '86', 'Lote de exemplo'),
      kpi('Rotas a aprovar', rotasPendentes().length, 'Agrupadas por região'),
      kpi('Ocupação média', `${Math.round(estado.rotas.reduce((s, r) => s + r.carga, 0) / estado.rotas.length)}%`, 'Da capacidade dos caminhões'),
      kpi('Paradas previstas', estado.rotas.reduce((s, r) => s + r.paradas, 0), 'Nas rotas abaixo'),
    ) + `<form data-form="enviarRotas">${cartao('Rotas sugeridas', tabela(['Rota', 'Região', 'Paradas', 'Carga', 'Janela', 'Status', 'Enviar'],
      estado.rotas.map(r => [`Rota ${r.id}`, r.regiao, r.paradas, `${r.carga}%`, r.janela, selo(r.status),
        r.status === 'Aprovar' ? `<input type="checkbox" name="rota" value="${r.id}" checked aria-label="Selecionar rota ${r.id}">` : 'Enviada'])),
      { extra: `<button class="action" type="submit" ${rotasPendentes().length ? '' : 'disabled'}>Enviar selecionadas à COBLI</button>`, sub: 'O envio é simulado. Rotas enviadas aparecem em Aviso de chegada.' })}</form>`,
  },

  tracking: {
    titulo: 'Aviso de chegada', tipo: 'demo',
    html: () => kpis(
      kpi('Rotas em curso', rotasEmCurso().length, 'Enviadas à COBLI'),
      kpi('Clientes avisados', geofencesHoje(), 'Raio de 2 km'),
      kpi('Avisos enviados', estado.notificacoes.length, 'Um por chegada'),
      kpi('Avisos repetidos evitados', estado.duplicidadesBloqueadas, 'Mesma rota, mesmo evento'),
    ) + colunas(
      cartao('Acompanhamento', mapa() + conversa(), { sub: 'O círculo é o raio de 2 km em volta do cliente.', extra: estado.ultimaChegada ? selo(`Rota ${estado.ultimaChegada}`) : '' }),
      cartao('Simular chegada', [...rotasEmCurso(), ...estado.rotas.filter(r => r.status === 'Cliente avisado')].map(r => `<div class="linha-acao"><span><b>Rota ${r.id}</b> ${selo(r.status)}</span>${botao('Caminhão se aproxima', 'geofence', { valor: r.id, secundario: true })}</div>`).join(''),
        { sub: 'Repita na mesma rota: o cliente recebe um único aviso.' }),
    ) + cartao('Avisos ao cliente', tabela(['Horário', 'Evento', 'Canal', 'Destinatário', 'Status'],
      estado.notificacoes.map(n => [n.hora, n.evento, n.canal, texto(n.destino), selo(n.status)]))),
  },

  finance: {
    titulo: 'Financeiro', tipo: 'proposta',
    html() {
      const f = estado.financeiro;
      return kpis(
        kpi('Recebido hoje', reais(f.pixLiquidadoValor + f.outrosRecebimentos), `PIX: ${reais(f.pixLiquidadoValor)}`),
        kpi('Conciliação automática', `${(f.automaticos / f.lancamentos * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`, `${f.automaticos} de ${f.lancamentos} lançamentos`),
        kpi('Baixas automáticas', f.pixLiquidados, 'Títulos pagos por PIX'),
        kpi('Exceções', f.excecoes, `${reais(f.valorExcecoes)} pendentes`, f.excecoes ? 'bad' : 'good'),
      ) + colunas(
        cartao('Conciliação', aviso('ok', `${f.automaticos} conciliados automaticamente`, 'Valor, data, documento e pagador')
          + aviso('ok', `${f.manuais} confirmados pela equipe`, 'Sugestões aprovadas') + aviso('atencao', `${f.excecoes} exceções`, 'Exigem decisão'), { extra: atalho('Abrir mesa', 'conciliation') }),
        cartao('PIX', aviso('ok', `${f.pixLiquidados} cobranças pagas`, reais(f.pixLiquidadoValor))
          + aviso('relogio', `${f.pixEmitidos - f.pixLiquidados} em aberto`, reais(f.pixEmitidoValor - f.pixLiquidadoValor)), { extra: atalho('Ver cobranças', 'payments') }),
      );
    },
  },

  conciliation: {
    titulo: 'Conciliação', tipo: 'proposta',
    html() {
      const f = estado.financeiro;
      return kpis(
        kpi('Lançamentos', f.lancamentos, 'Extrato de exemplo'),
        kpi('Automáticos', f.automaticos, 'Sem intervenção'),
        kpi('Confirmados pela equipe', f.manuais, 'Com registro de quem fez'),
        kpi('Exceções', f.excecoes, `${reais(f.valorExcecoes)} pendentes`, f.excecoes ? 'bad' : 'good'),
      ) + cartao('Mesa de conciliação', tabelaMesa(), { sub: 'Amostra dos lançamentos. Resolver uma exceção atualiza os totais.' })
        + cartao('Conciliação entre setores', fluxo('Vendas', 'Faturamento', 'Caixa', 'Contas a receber'), { sub: 'Depende dos recursos dos bancos e do acesso ao SANTRI, a validar no diagnóstico.' });
    },
  },

  payments: {
    titulo: 'PIX e recebimentos', tipo: 'proposta',
    html() {
      const f = estado.financeiro;
      return kpis(
        kpi('Cobranças emitidas', f.pixEmitidos, reais(f.pixEmitidoValor)),
        kpi('Pagas', f.pixLiquidados, reais(f.pixLiquidadoValor), 'good'),
        kpi('Baixas automáticas', f.pixLiquidados, 'Uma por pagamento'),
        kpi('Em aberto', f.pixEmitidos - f.pixLiquidados, reais(f.pixEmitidoValor - f.pixLiquidadoValor)),
      ) + cartao('Cobranças recentes', fluxo('Pedido ou título', 'QR Code', 'Aviso do banco', 'Validação', 'Baixa')
        + tabela(['Cobrança', 'Valor', 'Pedido/título', 'Evento', 'Status', 'Ação'], f.pix.map(p => [p.id, reais(p.valor, 2), p.titulo, p.evento, selo(p.status, p.status === 'Aguardando' ? 'neutral' : undefined),
          p.status === 'Aguardando' ? botao('Simular pagamento', 'pagarPix', { valor: p.id, secundario: true }) : '—'])),
        { extra: botao('Emitir cobrança', 'emitirPix'), sub: 'Aviso com assinatura inválida é rejeitado. Só falhas de comunicação são tentadas de novo.' });
    },
  },

  audit: {
    titulo: 'Registro de ações', tipo: 'demo',
    html: () => cartao('Quem fez o quê', tabelaAuditoria(auditoriaVisivel()),
      { sub: estado.perfil === 'Diretoria' ? 'Ações de todos os perfis. O registro recebe as ações feitas nesta demonstração.' : 'Este perfil vê somente os próprios registros.', extra: selo(`${auditoriaVisivel().length} registros`, 'neutral') }),
  },

  foundation: {
    titulo: 'Integrações e segurança', tipo: 'proposta',
    html: () => colunas(
      cartao('Fluxos a mapear com cada setor', tabela(['Área', 'Fluxo de partida', 'Situação'], [
        ['Compras & Estoque', 'Saldo → giro → alerta → decisão', selo('Planejado')],
        ['Comercial', 'Cliente → pedido → recompra → contato', selo('Planejado')],
        ['Logística', 'Pedido → rota → entrega → aviso', selo('Planejado')],
        ['Financeiro', 'Título → pagamento → conciliação → baixa', selo('Planejado')],
      ])),
      cartao('Integrações', tabela(['Sistema', 'Uso', 'Situação'], [
        ['SANTRI', 'Produtos, pedidos, clientes e títulos', selo('A validar')],
        ['COBLI', 'Rotas e posição dos veículos', selo('A validar')],
        ['Bancos', 'Extratos e cobranças PIX', selo('A definir')],
        ['WhatsApp / e-mail', 'Avisos a clientes e equipe', selo('A definir')],
      ]), { sub: 'O acesso técnico a cada sistema é confirmado no diagnóstico.' }),
    ) + cartao('Controles de segurança previstos', fluxo('Login individual', 'Acesso por função', 'Carteira isolada', 'Registro de ações', 'Exportação controlada'))
      + cartao('Dados pessoais e LGPD', aviso('escudo', 'Só o dado necessário', 'Cada informação coletada tem uma finalidade definida')
        + aviso('relogio', 'Prazo para guardar', 'Posição de veículos e mensagens não ficam para sempre')
        + aviso('pessoas', 'Direitos do cliente', 'Consulta, correção e exclusão com responsável definido'), { sub: 'Regras a definir com a Beira Rio no diagnóstico.' }),
  },

  pipeline: {
    titulo: 'Dados do SANTRI', tipo: 'proposta',
    html: () => cartao('Como os dados chegam aos painéis', fluxo('Leitura do que mudou', 'Validação', 'Limpeza', 'Base consolidada', 'Painéis')
      + tabela(['Informação', 'Novos', 'Atualizados', 'Com erro', 'Status'], [
        ['Produtos e saldos', 84, 412, 0, selo('Processado')],
        ['Movimentações', 386, 0, 0, selo('Processado')],
        ['Clientes e endereços', 21, 98, 1, selo('Revisar')],
        ['Pedidos e faturamento', 214, 32, 0, selo('Processado')],
      ]), { sub: 'Exemplo de uma carga. O SANTRI continua sendo o sistema principal.' }),
  },

  roadmap: {
    titulo: 'Etapas do projeto', tipo: 'proposta',
    html: () => cartao('Primeiro, duas etapas', tabela(['Etapa', 'Entrega', 'Nesta demonstração'], [
      ['1. Diagnóstico', 'Como cada setor trabalha e o que os sistemas permitem', selo('Ilustrado', 'neutral')],
      ['2. Instalação do sistema', 'Um login por pessoa e o SANTRI ligado ao sistema; feita uma única vez', selo('Navegável em parte')],
    ])) + cartao('Depois, os pacotes que vocês escolherem', tabela(['Pacote', 'Entrega', 'Nesta demonstração'], [
      ['A · Estoque e compras', 'Produtos parados e alertas para Compras', selo('Navegável')],
      ['B · Entregas', 'Rotas, envio à COBLI e aviso de chegada', selo('Navegável')],
      ['C · Comercial', 'Carteira, Mestres de Obras, clientes em risco e fim das planilhas', selo('Navegável em parte')],
      ['D · Financeiro', 'Conciliação, PIX e baixa automática', selo('Ilustrado', 'neutral')],
      ['E · Loja online', 'Catálogo, pagamento por PIX e pedidos; depende do pacote D', selo('Opcional')],
    ]), { sub: 'Cada etapa inclui testes com os setores e treinamento. A ordem dos pacotes é de vocês.' }),
  },

  simulador: {
    titulo: 'Quanto custa hoje', tipo: 'estimativa',
    html() {
      const s = estado.simulador;
      const campo = (nome, rotulo, antes, depois) => `<label class="campo"><span>${rotulo}</span><span class="entrada">${antes ? `<i>${antes}</i>` : ''}
        <input type="text" inputmode="decimal" autocomplete="off" data-sim="${nome}" value="${numero(s[nome])}">${depois ? `<i>${depois}</i>` : ''}</span></label>`;
      return `<div class="grid section-grid simulador">${cartao('Números da empresa',
        campo('parado', 'Estoque parado há mais de 90 dias', 'R$', '') + campo('entregas', 'Entregas por mês', '', 'entregas')
        + campo('horas', 'Horas de conferência manual, somando a equipe', '', 'por semana')
        + `<details><summary>Ajustar premissas</summary>${campo('juros', 'Custo do dinheiro parado', '', '% ao mês')
          + campo('liberar', 'Estoque parado que pode ser liberado', '', '%')
          + campo('retorno', 'Entregas que precisam ser refeitas', '', '%') + campo('custoRetorno', 'Custo de cada entrega refeita', 'R$', '')
          + campo('reduzRetorno', 'Redução de entregas refeitas', '', '%') + campo('custoHora', 'Custo da hora de trabalho', 'R$', '')
          + campo('reduzHoras', 'Redução da conferência manual', '', '%')}</details>`,
        { sub: 'Os valores são exemplos. Troque pelos da empresa; nada sai deste aparelho.' })}<div id="resultado" class="grid" aria-live="polite">${this.resultado()}</div></div>`
        + cartao('Como calculamos', `<p class="texto">O custo de hoje soma o dinheiro parado em estoque, as entregas refeitas e as horas de conferência. A economia aplica a cada parte a redução definida nas premissas, que serão conferidas com dados reais no diagnóstico.</p>
          <p class="texto">O caixa liberado entra uma única vez e não faz parte da economia mensal. Horas liberadas só viram economia se o tempo for reaproveitado. Vendas perdidas e o investimento no projeto não estão na conta.</p>`);
    },
    resultado() {
      const r = simular();
      const maior = Math.max(...r.frentes.map(f => f.hoje), 1);
      return `<div class="custo"><span>Custo estimado hoje</span><strong>${reais(r.hoje)}</strong><small>por mês, ou ${reais(r.hoje * 12)} por ano</small></div>`
        + `<div class="grid dupla">${kpi('Economia possível', reais(r.economia), 'Por mês', 'good')}${kpi('Caixa liberado', reais(r.caixa), 'Uma única vez', 'good')}</div>`
        + cartao('Onde está o custo', r.frentes.map(f => barra(f.nome, f.hoje / maior * 100, reais(f.hoje))).join(''));
    },
  },

  fase1: {
    titulo: 'Próximo passo', tipo: 'proposta',
    html: () => `<div class="fecho"><h2>Comece só pelo diagnóstico</h2><p>Mapeamos a operação e confirmamos o que SANTRI, COBLI e bancos permitem. Você decide o restante com essas respostas em mãos.</p></div>`
      + colunas(
        cartao('O que a Beira Rio recebe', aviso('ficha', 'Mapa de cada setor', 'Compras, comercial, logística e financeiro: como é hoje e como pode ficar')
          + aviso('ligar', 'Resposta sobre as integrações', 'O que é possível com SANTRI, COBLI e bancos, e o que não é')
          + aviso('escudo', 'Regras de acesso', 'Quem pode ver, alterar e exportar cada informação')
          + aviso('dinheiro', 'Custo do problema com dados reais', 'A simulação refeita com os números da empresa')
          + aviso('calendario', 'Plano das próximas etapas', 'Ordem, prazo e investimento de cada etapa')),
        cartao('O que precisamos de vocês', aviso('pessoas', 'Uma pessoa por setor', 'Para mostrar como o trabalho é feito')
          + aviso('dados', 'Contatos do SANTRI e da COBLI', 'Para confirmar os acessos técnicos')
          + aviso('caixa', 'As quatro planilhas atuais', 'Para entender o que precisa ser preservado')),
      ) + cartao('Se algo não for viável, você fica sabendo antes', '<p class="texto">As etapas seguintes só começam depois dessa confirmação. O prazo e o investimento do diagnóstico estão na proposta comercial.</p>', { extra: atalho('Ver todas as etapas', 'roadmap') }),
  },

  golive: {
    titulo: 'Testes e início', tipo: 'proposta',
    html: () => colunas(
      cartao('O que precisa passar antes da virada', tabela(['Critério', 'Meta'], [
        ['Acesso entre carteiras', 'Todas as tentativas indevidas bloqueadas'],
        ['Exportação de dados', 'Restrita e registrada'],
        ['Queda do SANTRI, da COBLI ou do banco', 'Operação continua e recupera os dados'],
        ['Rotas, avisos e baixas', 'Nenhuma duplicidade'],
      ])),
      cartao('Aprovação por setor', tabela(['Área', 'Situação'], ['Compras', 'Comercial', 'Logística', 'Financeiro'].map(a => [a, selo('Planejado')]))),
    ) + cartao('Virada', fluxo('Treinamento', 'Operação assistida', 'Virada', 'Acompanhamento'), { sub: 'As planilhas são desativadas aos poucos, setor por setor.' }),
  },
};
