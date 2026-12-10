# Crônicas do Abismo

> RPG de turnos gótico para navegador. Você é invocado para outro mundo, sorteia classes, monta um grupo de até 3 heróis, sobe a **Torre do Eclipse** e fecha as **Fendas**.

*Nome provisório — o nome do jogo e do repositório ainda vão mudar.*

Inspirado no clima de animes isekai (sistema de "Jogador", invocação, monarcas e devoradores), em RPGs de turnos clássicos e na estética gótica de castelos vampirescos. Todos os nomes, classes, personagens e artes são originais.

## Como jogar

Não precisa instalar nada.

- **Online:** ative o GitHub Pages (veja abaixo) e abra o link do Pages.
- **Local:** abra a pasta com qualquer servidor estático, por exemplo:

```bash
# Python
python -m http.server 8000
# Node
npx serve .
```

Depois acesse `http://localhost:8000`. (Abrir o `index.html` direto com duplo clique também funciona na maioria dos navegadores.)

O progresso é salvo automaticamente no navegador (`localStorage`). Em **Janela de Status** dá para exportar/importar o save.

## O que tem no jogo

| Sistema | Resumo |
|---|---|
| **Altar do Destino** (sorteio) | Começa com 5 Selos. Raridades C/B/A/S/SS. Épico garantido a cada 10, Lendário garantido em 60. Repetidos viram estrelas (até 5★, +8% atributos cada). |
| **17 classes** | 5 Comuns, 4 Raras, 3 Épicas, 3 Lendárias, 1 Mítica — cada uma com 4 habilidades e um **Despertar** no nível 20. |
| **Combate por turnos** | Ordem por velocidade, elementos (fraquezas/resistências), críticos, status (veneno, queimadura, sangramento, atordoar, fúria, proteção, provocar, regeneração, contra-ataque, névoa), modo **Auto** e velocidade 1x/2x/3x. |
| **Torre do Eclipse** | 100 andares, chefe a cada 5, pontos de retorno a cada 10. Vida não recupera entre andares. |
| **Fendas (dungeons)** | 6 dungeons com salas escolhidas por portas: batalha, elite, tesouro (cuidado com mímicos), fonte, mercador e chefe final. |
| **Progressão** | Níveis até 60, Despertar de classe, equipamentos aleatórios (arma/armadura/relíquia) com raridade, Rank de Caçador E → Nacional. |
| **Economia** | Ouro de batalhas → Mercado Noturno (poções, selos, tomos de XP). Selos também vêm de marcos de nível, rank, chefes da Torre e 1ª conclusão de Fendas. |

### Classes

| Raridade | Classes |
|---|---|
| C | Espadachim, Arqueiro, Aprendiz Arcano, Clérigo, Ladino |
| B | Guardião do Escudo, Caçador da Noite, Monge, Bardo |
| A | Cavaleiro Rúnico, Alquimista, Lâmina Sombria |
| S | Monarca das Sombras, Devorador Primordial, Rei Feiticeiro |
| SS | Príncipe Dhampir |

## Estrutura

```
index.html          página do jogo
css/style.css       visual
js/data.js          conteúdo: classes, habilidades, inimigos, dungeons, itens
js/sprites.js       pixel art gerada em runtime
js/core.js          save, atributos, XP, equipamentos, UI base
js/battle.js        motor de combate
js/screens.js       Altar, Quartel, Mercado, Status
js/world.js         Intro, Cidadela, Torre, Fendas
js/main.js          inicialização
docs/DESIGN.md      documento de design e fórmulas
```

Para adicionar conteúdo novo (classe, inimigo, dungeon), normalmente basta editar `js/data.js`.

## Publicar no GitHub Pages

1. No repositório: **Settings → Pages**.
2. Em *Source*, escolha **GitHub Actions** (o workflow `.github/workflows/pages.yml` já está pronto).
3. A cada push na `main` o jogo é publicado.

> Pages em repositório privado exige plano pago do GitHub; em repositório público é grátis.

## Licença

[MIT](LICENSE)
