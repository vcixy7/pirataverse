# Ícones do jogo (pixel art)

A interface do Era dos Piratas não usa emoji. Todo ícone é um desenho 16×16 em pixel art, com a mesma paleta e o mesmo contorno escuro.

## Onde fica cada coisa

| Caminho | O que é |
|---|---|
| `assets/icons/<categoria>/<nome>.png` | Cada ícone, 16×16, fundo transparente. Categorias: `resources`, `status`, `faces`, `navigation`, `equipment`, `creatures`. |
| `assets/icons/sheet.png` | Atlas com todos os ícones juntos. A página baixa só este arquivo. |
| `assets/icons/icons.js` | Registro central (`GAME_ASSETS`) e as funções `ic()` e `icDraw()`. **Gerado.** |
| `assets/icons/icons.css` | Classe `.ic` e a posição de cada ícone no atlas (`.ic-coin`, `.ic-chest`…). **Gerado.** |
| `tools/icons/palette.py` | A paleta (uma letra = uma cor). |
| `tools/icons/icons_a.py`, `icons_b.py`, `icons_c.py` | Os desenhos, em grades de letras. |
| `tools/icons/draw_icons.py` | Transforma as grades em PNG e põe o contorno automático. |
| `tools/icons/build_atlas.py` | Junta os PNGs no atlas e gera `icons.js` e `icons.css`. |
| `tools/icons/preview.py` | Gera uma prancha ampliada pra conferir os desenhos. |

## Usar um ícone

No HTML gerado pelo jogo:

```js
ic('coin')          // 16 px (padrão)
ic('chest', 32)     // 16, 24, 32, 48 ou 64 px (múltiplos de 16 ficam mais nítidos)
```

No HTML fixo da página:

```html
<i class="ic ic-coin"></i>
```

No canvas do mapa:

```js
icDraw(cx, 'coin', x, y, 16)
```

Nas tabelas do jogo (habilidades, ofícios, atividades, marcas de espada e arma, eventos…), guarde só o **nome** do ícone (`i:'compass'`). Quem desenha chama `ic()` ou `icDraw()`.

**Não grave ícone em texto salvo** (diário, jornal, toast). Use o campo `ico` da notícia ou o segundo parâmetro do toast: `toast('Começou a festa!', 'party')`.

## Trocar o desenho de um ícone

Dá pra trocar de dois jeitos.

**Jeito 1, com outro programa:** desenhe no Aseprite, Piskel ou outro editor e salve um PNG 16×16 com fundo transparente por cima de `assets/icons/<categoria>/<nome>.png`. Depois rode só:

```bash
python3 tools/icons/build_atlas.py
```

**Jeito 2, pela grade:** edite o desenho em `tools/icons/icons_*.py` e rode:

```bash
python3 tools/icons/draw_icons.py
```

```bash
python3 tools/icons/build_atlas.py
```

## Criar um ícone novo

1. Em `tools/icons/icons_c.py` (ou num arquivo novo importado em cadeia), adicione:

   ```python
   add('equipment','lanterna','''
   ....gggg....
   ...g....g...
   ..yyyyyyyy..
   ..ywyyyyyY..
   ..yyyyyyyY..
   ...YYYYYY...
   ''')
   ```

   - Use até 14×14 letras, porque o contorno ocupa 1 pixel de cada lado.
   - `.` é transparente, e as letras são as cores de `palette.py`.
   - O contorno escuro entra sozinho.
   - Ilumine de cima pra esquerda: o claro (`w`) fica em cima, o escuro (`Y`, `B`, `R`…) embaixo e à direita.
2. Rode os comandos abaixo e confira a prancha gerada:

   ```bash
   python3 tools/icons/draw_icons.py
   ```

   ```bash
   python3 tools/icons/build_atlas.py
   ```

   ```bash
   python3 tools/icons/preview.py /tmp/prancha.png
   ```

3. Use no jogo com `ic('lanterna')`.
4. Faça commit dos PNGs, de `sheet.png`, de `icons.js` e de `icons.css`. A Vercel serve tudo como arquivo estático e não precisa de build.

O atlas leva um número de versão (`sheet.png?v=…`), que muda quando os desenhos mudam. Assim o navegador não fica com o atlas velho em cache.

## Regras de estilo

- Um ícone por ideia. Se a ideia já tem ícone, reutilize (`skull` serve pra morte, perigo e veneno).
- Silhueta legível em 16 px antes de qualquer detalhe.
- Só as cores da paleta. Para tons novos, acrescente uma letra em `palette.py`.
- Nada de emoji, nem de caractere Unicode decorativo, na interface.
- Mensagens que os jogadores digitam no chat continuam como estão: são conteúdo das pessoas, não da interface.
