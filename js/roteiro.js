// Roteiro guiado: troca perfil e tela a cada passo e destaca onde tocar.
// Depois da ação, o texto passa de "antes" para "depois".

const PASSOS = [
  {
    perfil: 'Diretoria', tela: 'contexto', titulo: 'De planilhas soltas a um só lugar',
    antes: 'O SANTRI e a COBLI continuam. O que muda é o que acontece entre eles.',
  },
  {
    perfil: 'Vendedor', tela: 'customers', alvo: '[data-acao="exportar"]', titulo: 'A carteira fica protegida',
    antes: 'Este vendedor só vê os próprios clientes. Toque em "Exportar carteira".',
    depois: 'Bloqueado e registrado. Veja agora o que a Diretoria enxerga.',
  },
  {
    perfil: 'Diretoria', tela: 'audit', titulo: 'A Diretoria fica sabendo',
    antes: 'A tentativa fica registrada: quem, o quê e quando.',
  },
  {
    perfil: 'Gestor de Compras', tela: 'inventory', alvo: '[data-acao="gerarRelatorio"]', titulo: 'Estoque parado vira alerta',
    antes: 'Estes itens estão sem vender. Toque em "Enviar relatório a Compras".',
    depois: 'Compras é avisada antes de comprar mais do mesmo item.',
  },
  {
    perfil: 'Logística', tela: 'routing', alvo: '[data-form="enviarRotas"] [type="submit"]', titulo: 'Rotas prontas para aprovar',
    antes: 'Os pedidos já estão agrupados por região. Toque em "Enviar selecionadas à COBLI".',
    depois: 'Rotas enviadas, sem redigitar nada. Agora vamos seguir um caminhão.',
  },
  {
    perfil: 'Logística', tela: 'tracking', alvo: '[data-acao="geofence"]', titulo: 'O cliente é avisado sozinho',
    antes: 'Toque em "Caminhão se aproxima" e acompanhe o mapa.',
    depois: 'O caminhão entrou no raio e o cliente recebeu um único aviso.',
  },
  {
    perfil: 'Diretoria', tela: 'simulador', titulo: 'Quanto isso custa hoje?',
    antes: 'Troque os exemplos pelos números da empresa e veja a estimativa na hora.',
  },
  {
    perfil: 'Diretoria', tela: 'fase1', titulo: 'O próximo passo é pequeno',
    antes: 'Primeiro o mapeamento, com respostas antes de qualquer investimento maior.',
  },
];

const roteiro = {
  indice: -1,
  registrosNoInicio: 0,
  get ativo() { return this.indice >= 0; },

  ir(indice) {
    if (indice < 0) return;
    if (indice >= PASSOS.length) { this.sair(); return; }
    this.indice = indice;
    this.registrosNoInicio = estado.auditoria.length;
    const passo = PASSOS[indice];
    aplicarPerfil(passo.perfil, passo.tela);
    window.scrollTo(0, 0);
    document.querySelector('.pulsar')?.scrollIntoView({ block: 'center' });
  },

  sair() {
    this.indice = -1;
    aplicarPerfil('Diretoria', 'overview');
    window.scrollTo(0, 0);
  },

  // Chamado a cada redesenho da tela.
  atualizar() {
    const caixa = document.querySelector('#roteiro');
    document.body.classList.toggle('em-roteiro', this.ativo);
    caixa.hidden = !this.ativo;
    if (!this.ativo) return;
    const passo = PASSOS[this.indice];
    const feito = !passo.alvo || estado.auditoria.length > this.registrosNoInicio;
    const alvo = passo.alvo && document.querySelector(passo.alvo);
    if (!feito && alvo && !alvo.disabled) alvo.classList.add('pulsar');
    const ultimo = this.indice === PASSOS.length - 1;
    caixa.innerHTML = `
      <div class="roteiro-progresso" aria-hidden="true">${PASSOS.map((_, i) => `<i class="${i <= this.indice ? 'feito' : ''}"></i>`).join('')}</div>
      <div class="roteiro-topo"><small>${this.indice + 1} de ${PASSOS.length} · ${passo.perfil}</small>
        <button type="button" data-roteiro="sair" aria-label="Sair do roteiro">${icone('fechar')}</button></div>
      <b>${passo.titulo}</b><p>${feito && passo.depois ? passo.depois : passo.antes}</p>
      <div class="roteiro-acoes">
        <button type="button" class="action secondary" data-roteiro="voltar" ${this.indice ? '' : 'disabled'}>Voltar</button>
        <button type="button" class="action ${feito ? '' : 'secondary'}" data-roteiro="avancar">${ultimo ? 'Concluir' : 'Próximo'}</button>
      </div>`;
  },
};
