# Mahjong

Jogo de Mahjong Solitaire no browser: casa pares de peças livres até esvaziar o tabuleiro.

## Como jogar

```bash
cd mahjong
python3 -m http.server 8765
```

Abre [http://127.0.0.1:8765/](http://127.0.0.1:8765/).

Tabuleiros: Tartaruga (144), Pirâmide (120), Jardim (56).  
Atalhos: `H` dica · `Z` desfazer · `Esc` anula a seleção.

## Ficheiros

- `index.html` — ecrã inicial e estrutura
- `style.css` — tema e peças
- `game.js` — regras, baralho e cliques
- `assets/whale.png` — mascote
