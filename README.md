# Hub de Operações (demonstração)

**Ver no celular:** https://renato0503.github.io/hub-operacoes-demo/

Protótipo navegável em HTML, CSS e JavaScript, sem dependências. Todos os dados são fictícios e nenhum sistema externo é acessado.

## Executar

Abra `index.html` no navegador. Funciona sem internet.

Para usar um servidor local, restrito a este computador:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html` | Estrutura da página e menu |
| `styles.css` | Visual e responsividade |
| `js/dados.js` | Perfis, dados fictícios e regras de cálculo |
| `js/telas.js` | Uma função por tela |
| `js/app.js` | Navegação, controle de acesso e ações |
| `js/roteiro.js` | Passos da apresentação guiada |
| `js/icones.js` | Ícones em SVG |
| `sw.js` e `manifest.webmanifest` | Instalação no celular e uso sem internet |
| `assets/` | Logo, ícones e fonte Manrope (licença OFL) |

## Como funciona

- "Iniciar apresentação" conduz por oito passos e indica onde tocar.
- O seletor "Ver como" troca o perfil. Cada perfil tem as próprias telas e os próprios dados.
- As ações mudam os dados em memória e entram no registro de ações. Recarregar a página reinicia a demonstração.
- "Quanto custa hoje" estima custo e economia com os números digitados. Nada é enviado nem salvo.
- A faixa no topo separa **Demonstração** (navegável) de **Proposta** (ilustrativa).

## Limites

O controle de acesso roda no navegador e serve apenas para demonstração. Não coloque dados reais neste projeto: uma versão de produção exige login, regras de acesso e auditoria no servidor.

A marca Beira Rio pertence à própria empresa e aparece aqui apenas para ilustrar a demonstração.
