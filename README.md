# Mahjong

[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-green.svg)](LICENSE)
[![HTML/CSS/JS](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-blue.svg)](#stack-tecnológica)

Jogo de **Mahjong Solitaire** no browser, em português: casa pares de peças livres
até esvaziar o tabuleiro. Inclui ecrã inicial com nome do jogador, três layouts,
pontuação, tempo, dicas, desfazer e embaralhar.

---

## Índice

- [Interface](#interface)
- [Funcionalidades](#funcionalidades)
- [Stack tecnológica](#stack-tecnológica)
- [Como jogar (regras)](#como-jogar-regras)
- [Tabuleiros](#tabuleiros)
- [Como executar](#como-executar)
- [Controlos e atalhos](#controlos-e-atalhos)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Personalização rápida](#personalização-rápida)
- [Contribuir](#contribuir)
- [Licença](#licença)

---

## Interface

Ecrã inicial (nome, tabuleiro e a baleia):

![Ecrã inicial](screenshots/inicio.png)

Tabuleiro Tartaruga em jogo:

![Tabuleiro Tartaruga](screenshots/tabuleiro.png)

---

## Funcionalidades

- Três tabuleiros: **Tartaruga** (144), **Pirâmide** (120) e **Jardim** (56)
- Peças clássicas (caracteres, bambus, círculos, ventos, dragões, flores e estações)
- Flores combinam com qualquer flor; estações com qualquer estação
- Estatísticas em tempo real: peças restantes, jogadas, tempo e pontos
- **Dica**, **Desfazer**, **Embaralhar** e modal de regras
- Interface responsiva com tema visual próprio e mascote (baleia)
- Sem dependências de build — abre diretamente no browser

---

## Stack tecnológica

| Camada | Tecnologia |
|--------|------------|
| Estrutura | HTML5 |
| Estilo | CSS3 |
| Lógica | JavaScript (vanilla, sem frameworks) |
| Tipografia | Google Fonts (Cormorant Garamond, Noto Sans SC, Source Sans 3) |

Não precisa de Node.js, npm nem bundler.

---

## Como jogar (regras)

1. Clica em duas peças **iguais** para as retirar do tabuleiro.
2. Só podes selecionar peças **livres**:
   - sem outra peça por cima; e
   - com o lado esquerdo **ou** direito aberto.
3. O objetivo é limpar todas as peças.
4. Se não houver jogadas, usa **Embaralhar** nas peças restantes.
5. A **Dica** destaca um par válido (quando existir).

---

## Tabuleiros

| Nome | Peças | Notas |
|------|------:|-------|
| Tartaruga | 144 | Layout clássico, mais exigente |
| Pirâmide | 120 | Mais compacto |
| Jardim | 56 | Ideal para aquecer / partidas rápidas |

---

## Como executar

Qualquer servidor HTTP estático serve. Exemplos:

```bash
git clone https://github.com/Claudio-Candido/mahjong.git
cd mahjong

# Python
python3 -m http.server 8765
```

Depois abre [http://127.0.0.1:8765/](http://127.0.0.1:8765/).

Alternativas:

```bash
# Node (se tiveres npx)
npx --yes serve -p 8765 .

# PHP
php -S 127.0.0.1:8765
```

Também podes abrir o `index.html` diretamente em alguns browsers; um servidor local
evita restrições de ficheiros estáticos em certos ambientes.

---

## Controlos e atalhos

| Ação | Rato / UI | Teclado |
|------|-----------|---------|
| Selecionar peça | Clique | — |
| Dica | Botão **Dica** | `H` |
| Desfazer | Botão **Desfazer** | `Z` |
| Anular seleção | — | `Esc` |
| Embaralhar | Botão **Embaralhar** | — |
| Novo jogo / menu | Botões no HUD e nos modais | — |

---

## Estrutura do projeto

```text
mahjong/
├── index.html          # Ecrã inicial, HUD e modais
├── style.css           # Tema, tabuleiro e peças
├── game.js             # Regras, layouts, baralho e interação
├── assets/
│   └── whale.png       # Mascote / favicon
├── screenshots/
│   ├── inicio.png      # Ecrã inicial
│   └── tabuleiro.png   # Tabuleiro em jogo
├── LICENSE             # Licença MIT
├── CONTRIBUTING.md     # Como contribuir
├── CODE_OF_CONDUCT.md  # Código de conduta
└── README.md
```

---

## Personalização rápida

- Layouts: objeto `LAYOUTS` em `game.js` (`turtle`, `pyramid`, `garden`)
- Conjunto de peças: função `fullSet()` em `game.js`
- Cores e tipografia: variáveis e regras em `style.css`
- Textos da UI: `index.html`

---

## Contribuir

Contribuições são bem-vindas. Lê [CONTRIBUTING.md](CONTRIBUTING.md) e o
[código de conduta](CODE_OF_CONDUCT.md) antes de abrir issues ou pull requests.

Ideias úteis: novos layouts, melhorias de acessibilidade, modo difícil,
persistência de melhores tempos, ou temas visuais.

---

## Licença

Distribuído sob a **Licença MIT**. Consulta o ficheiro [LICENSE](LICENSE).

Podes usar, modificar e partilhar livremente, desde que mantenhas o aviso de
copyright e a licença. O software é fornecido “tal como está”, sem garantias.
