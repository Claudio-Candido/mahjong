# Guia de contribuição

Obrigado por contribuires para o **Mahjong**.

## Como ajudar

- Reportar bugs (comportamento incorreto, layouts quebrados, problemas em mobile)
- Sugerir melhorias de UX, acessibilidade ou novos tabuleiros
- Enviar correções ou funcionalidades via pull request
- Melhorar a documentação

## Antes de começar

1. Abre uma [issue](https://github.com/Claudio-Candido/mahjong/issues) para discutir mudanças maiores.
2. Garante que leste o [código de conduta](CODE_OF_CONDUCT.md).
3. Faz fork do repositório e cria um ramo descritivo, por exemplo:
   - `fix/dica-mobile`
   - `feat/layout-novo`

## Ambiente local

```bash
git clone https://github.com/Claudio-Candido/mahjong.git
cd mahjong
python3 -m http.server 8765
```

Abre `http://127.0.0.1:8765/` e testa no browser.

Não há passo de build. Altera `index.html`, `style.css` ou `game.js` e recarrega a página.

## Boas práticas

- Mantém a UI e a documentação em **português** (exceto termos técnicos inevitáveis).
- Evita dependências novas sem necessidade clara.
- Prefere mudanças pequenas e focadas.
- Verifica pelo menos:
  - os três layouts (Tartaruga, Pirâmide, Jardim)
  - dica, desfazer e embaralhar
  - desktop e viewport estreito (mobile)
- Não commits de ficheiros temporários ou artefatos locais.

## Pull requests

No PR, inclui:

1. **O que muda** e **porquê**
2. Passos para testar
3. Screenshots ou GIFs se a UI mudar
4. Referência à issue (se existir), por exemplo `Closes #12`

O mantenedor pode pedir ajustes antes de aceitar.

## Reportar bugs

Uma boa issue inclui:

- Browser e sistema operativo
- Layout escolhido
- Passos para reproduzir
- Resultado esperado vs. obtido

## Licença das contribuições

Ao enviares uma contribuição, concordas que o código fica sob a [Licença MIT](LICENSE) do projeto.
