# Documento de design — Crônicas do Abismo (v0.1)

## Premissa

O jogador morre no nosso mundo e acorda em **Valdrakar**, sob uma lua vermelha. Um **Sistema** o reconhece como *Jogador* e dá 5 Selos de Invocação. A base é a **Cidadela de Grimvale**. Objetivos: conquistar a **Torre do Eclipse** (100 andares) e fechar as **Fendas**. A última Fenda, o *Abismo do Rei Sem Nome*, insinua o caminho de volta para casa — gancho para a história futura.

## Referências de clima (não de conteúdo)

| Fonte | O que inspirou |
|---|---|
| Isekai de "caçador que sobe de nível sozinho" | Janelas azuis do Sistema, Rank de Caçador, Fendas/portais rankeados, classe que ergue sombras |
| Isekai do "slime" | Classe que devora inimigos e ganha atributos permanentes; análise de fraquezas |
| Isekai do "rei morto-vivo" | Feiticeiro de magia de morte em larga escala |
| Isekai do "herói do escudo" | Tanque que só defende, provoca, contra-ataca e libera um escudo de fúria ao despertar |
| Castlevania | Estética gótica, castelo do vampiro, caçador com chicote/água benta/machado/cruz, dhampir, mímicos, gárgulas |
| RPGs de turnos clássicos | Ordem por velocidade, elementos, status, grupo de 3, dungeons por salas |

Nenhum nome, personagem, arte ou trecho foi copiado.

## Fórmulas

- **Curva de nível:** `crescimento(n) = (1 + 0,09·(n−1)) × 1,03^(n−1)` — igual para heróis e inimigos.
- **Atributos do herói:** `base × raridade × crescimento(nível) × (1 + 0,08·(estrelas−1)) × (1,25 se despertado) + bônus + equipamento`. Velocidade cresce 2,5%/nível.
- **Multiplicador de raridade:** C 1,00 · B 1,12 · A 1,25 · S 1,45 · SS 1,60.
- **Dano:** `poder × A² / (A + D)` — A = ATQ/MAG (ou média, ou DEF para o Guardião), D = DEF/RES do alvo. Escala igual em qualquer nível.
  - Fraqueza ×1,5 · Resistência ×0,6 · Crítico ×1,6 · Defendendo ×0,5 · Variação ±10%.
  - Diferença de nível: ±3% por nível (entre ×0,4 e ×1,5).
  - Frenesi: a partir da rodada 31, +10% de dano por rodada para os dois lados (nenhuma luta trava).
  - Fúria +30% ATQ/MAG · Enfraquecido −25% · Proteção +40% DEF/RES · Quebra −30%.
- **Status com dano:** veneno 5%, sangramento 6%, queimadura 7% da vida máx. por turno (chefes recebem 35% disso).
- **Inimigos:** `base × crescimento(nível)`. Elite: vida ×1,7, ataque ×1,2.
- **XP para o próximo nível:** `30 × nível^1,55`. XP por inimigo: `10 + 6·nível` (elite ×2, chefe ×5).
- **Torre:** nível dos inimigos `1 + 0,6·andar`.

## Sorteio

| Raridade | Chance |
|---|---|
| C | 55% |
| B | 28% |
| A | 12% |
| S | 4,5% |
| SS | 0,5% |

- Épico (A+) garantido se 9 invocações seguidas vierem C/B.
- Lendário (S+) garantido na 60ª invocação sem S/SS.
- O primeiro lote de 5 garante pelo menos uma classe Rara.
- Repetida: +1★ (até 5). Com 5★: vira ouro.

### Fontes de Selos
- Mercado: 400 ouro.
- Cada herói que atinge nível múltiplo de 10: +1.
- Subir de Rank de Caçador: +2.
- Torre: chefe inédito +1, a cada 10 andares inéditos +2.
- Primeira conclusão de cada Fenda: +2.

## Próximos passos sugeridos

1. Segundo Despertar (nível 40) e árvore de talentos por classe.
2. Mais classes por raridade e eventos de sorteio com classe em destaque.
3. História: diálogos curtos antes dos chefes e cenas no Abismo.
4. Sombras do Monarca como invocações reais no campo de batalha.
5. Missões diárias do Sistema e conquistas.
6. Sons e música (8-bit gótico).
7. Equilíbrio fino com dados de jogo real.
