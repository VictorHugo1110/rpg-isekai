# Documento de design — Crônicas do Abismo (v0.2 · base 3D)

## Premissa

O jogador morre no nosso mundo e acorda em **Valdrakar**, sob uma lua vermelha. Um **Sistema** o reconhece como *Jogador*. A base é a **Cidadela de Grimvale**. Objetivos: conquistar a **Torre do Eclipse** (100 andares) e fechar as **Fendas**. A última Fenda, o *Abismo do Rei Sem Nome* — também um invocado —, insinua o caminho de volta para casa.

## Pilares

1. **Ação em 3ª ou 1ª pessoa** (o jogador escolhe, tecla V).
2. **Uma classe só.** Trocar custa caro: perde estrelas, despertares e bônus da anterior.
3. **Solo ou com outros jogadores** (grupo apenas com jogadores reais; multijogador ainda não implementado).
4. **Fendas e Torre** como conteúdo principal; mundo aberto e NPCs virão depois.

## Referências de clima (não de conteúdo)

| Fonte | O que inspirou |
|---|---|
| Isekai do "caçador que sobe sozinho" | Janelas do Sistema, Rank de Caçador, Fendas rankeadas, Monarca que extrai sombras (F) e as invoca |
| Isekai do "slime" | Devorador que ganha atributos permanentes; análise de fraquezas |
| Isekai do "rei morto-vivo" | Rei Feiticeiro de magia de morte |
| Isekai do "herói do escudo" | Guardião que provoca, contra-ataca e libera o Escudo da Ira |
| Castlevania | Estética gótica, Castelo do Conde, Caçador com chicote/água benta/machado/cruz, dhampir, mímicos, gárgulas |
| RPGs de ação | Esquiva com invulnerabilidade, golpes telegrafados, áreas no chão |

## Fórmulas

- **Curva de nível:** `crescimento(n) = (1 + 0,09·(n−1)) × 1,03^(n−1)`, igual para jogador e inimigos.
- **Atributos:** `base × raridade × crescimento × (1 + 0,08·(estrelas−1)) × despertar (1 / 1,25 / 1,55) + bônus + equipamento`.
- **Dano:** `poder × A² / (A + D)`; fraqueza ×1,5, resistência ×0,6, crítico ×1,6, diferença de nível ±3%/nível (×0,4 a ×1,5).
- **Status:** duração em segundos; veneno 3%, sangramento 3,5%, queimadura 4% da vida por segundo (chefes recebem 35%).
- **Movimento:** 6 m/s + 0,08 por ponto de VEL acima de 10. Esquiva: 5 m em 0,25 s, invulnerável por 0,4 s, recarga 0,9 s.
- **XP:** próximo nível `40 × nível^1,55`; por inimigo `10 + 6·nível` (elite ×2, chefe ×5).
- **Torre:** nível dos inimigos `1 + 0,6·andar`.

## Sorteio

| Raridade | Chance | Classes |
|---|---|---|
| C | 55% | Espadachim, Arqueiro, Aprendiz Arcano, Clérigo, Ladino |
| B | 28% | Guardião do Escudo, Caçador da Noite, Monge, Bardo, Ninja |
| A | 12% | Cavaleiro Rúnico, Alquimista, Lâmina Sombria, Paladino, Domador de Dragões |
| S | 4,5% | Monarca das Sombras, Devorador Primordial, Rei Feiticeiro |
| SS | 0,5% | Príncipe Dhampir |

- 5 giros grátis; o 5º garante Raro+ se nenhum veio antes. Depois: 1 Selo por giro.
- É preciso aceitar ou recusar a oferta antes do próximo giro. Recusar dá metade do valor em ouro.
- Épico garantido após 9 giros sem A+; Lendário garantido no 60º giro sem S+.

### Fontes de Selos
Mercado (400 ouro), marcos de nível (10/20/30…), subir de Rank, chefes inéditos da Torre (+1), cada 10 andares inéditos (+2), 1ª conclusão de Fenda (+2), missões diárias.

## Próximos passos

1. **Mundo aberto** ligando a Cidadela às Fendas, com **NPCs** e missões de história (em conjunto com o autor).
2. **Multijogador** (grupo só com jogadores): precisa de um servidor (ex.: WebSocket/WebRTC + serviço de salas).
3. Controles por toque/controle de videogame.
4. Equilíbrio fino das 20 classes com dados de jogo real.
5. Modelos e animações mais detalhados; efeitos de partículas por habilidade.
