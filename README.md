# Crônicas do Abismo

> RPG de ação 3D gótico para navegador, em **terceira ou primeira pessoa**. Você é invocado para outro mundo, sorteia **uma única classe**, sobe a **Torre do Eclipse** e fecha as **Fendas**.

*Nome provisório — o nome do jogo e do repositório ainda vão mudar.*

**Jogar:** https://victorhugo1110.github.io/rpg-isekai/ · versão 2D antiga em [`/classic`](classic/)

Inspirado no clima de animes isekai (sistema de "Jogador", invocação, monarca das sombras, devorador, rei feiticeiro, herói do escudo), em Castlevania e em RPGs clássicos. Todos os nomes, classes, personagens e modelos são originais.

## Controles

| Tecla | Ação |
|---|---|
| WASD | Mover |
| Mouse | Olhar / mirar (clique na tela para travar o mouse) |
| Botão direito + arrastar | Girar a câmera sem travar o mouse |
| Setas | Girar a câmera pelo teclado |
| Roda do mouse | Aproximar / afastar a câmera |
| Clique esquerdo | Ataque básico (segure para repetir) |
| 1 – 4 | Habilidades da classe (liberadas nos níveis 1, 3, 6 e 10) |
| 5 / 6 | Habilidades do 1º e 2º Despertar |
| Shift | Esquiva (rolamento com invulnerabilidade) |
| Espaço | Pular |
| V | Alternar 3ª / 1ª pessoa |
| E | Interagir (Altar, Mercado, Missões, Torre, portais, baús) |
| F | Extrair sombra de inimigo derrotado (Monarca) |
| Q / Z | Poção / Éter |
| Tab ou C | Janela de Status |
| Esc | Pausar / opções |

## Sistemas

| Sistema | Resumo |
|---|---|
| **Criação de personagem** | Abas Raça · Rosto · Cabelo · Roupa com prévia 360° (arraste para girar). **6 raças** só visuais: Humano, Elfo (orelhas pontudas), Demônio (chifres + olhos brilhantes), Vampiro (pálido + presas), Fera (orelhas de lobo + cauda), Slime (pele gelatinosa brilhante). 8 cabelos com brilho de fios, olhos com íris detalhada e opção de brilho. Botão **Mudar Visual** no HUD, no Status e na pausa. |
| **Roupa livre** | Modelo e cor de camisa/armadura (9), calça (4: reta, couro, larga, saia) e capa (5: curta, longa, rasgada, manto com pele), mais cabeça e acessórios. A roupa da classe é só uma sugestão. Tudo liberado (sem loja por enquanto). |
| **Qualidade gráfica** | Baixa / Média / Alta no menu de pausa, para rodar bem em PCs fracos. |
| **Classe única** | Você tem só uma classe. Trocar = perder a anterior (estrelas, despertares e bônus). Sortear a mesma classe dá +1★ (até 5★). O nível do personagem é mantido. |
| **Altar do Destino** | 5 giros grátis no começo (o 5º garante pelo menos Raro). Depois, cada giro custa 1 Selo. Épico garantido a cada 10, Lendário em 60. |
| **20 classes** | C: Espadachim, Arqueiro, Aprendiz Arcano, Clérigo, Ladino · B: Guardião do Escudo, Caçador da Noite, Monge, Bardo, **Ninja** · A: Cavaleiro Rúnico, Alquimista, Lâmina Sombria, **Paladino**, **Domador de Dragões** · S: Monarca das Sombras, Devorador Primordial, Rei Feiticeiro · SS: Príncipe Dhampir |
| **Despertares** | 1º no nível 20 (1.500 ouro), 2º no nível 40 (6.000 ouro). Cada um dá atributos e uma habilidade nova. |
| **Combate em tempo real** | Golpes em cone, projéteis, áreas com aviso no chão, investidas, invocações, elementos, críticos e status. Inimigos avisam antes de atacar (**!** vermelho) — dá para esquivar. |
| **Invocações** | Monarca ergue o exército de sombras extraídas; Ninja cria clones; Domador chama dragões. |
| **Torre do Eclipse** | 100 andares em ondas, chefe a cada 5, pontos de retorno a cada 10. |
| **Fendas** | 6 dungeons em salas; ao limpar, escolha o próximo portal: Batalha, Elite, Tesouro (mímicos!), Fonte, Mercador e Chefe. |
| **Chefes com falas** | Cada chefe tem diálogo antes da luta e padrões próprios (esmagar, anel de trevas, chuva profana, investida, reforços). |
| **Missões diárias** | 3 por dia no quadro do Sistema, com ouro e selos. |
| **Sons e música** | Efeitos e trilha gótica sintetizados no navegador (sem arquivos). |
| **Grupo** | Solo por enquanto. Multijogador (grupo só com outros jogadores) está planejado. |

## Rodar localmente

Usa ES modules, então precisa de um servidor estático:

```bash
python -m http.server 8000
# ou
npx serve .
```

Abra `http://localhost:8000`. Recomendado: teclado e mouse, navegador com WebGL.

## Estrutura

```
index.html        página do jogo (Three.js 0.170 via CDN)
css/game.css      HUD e menus
js/data.js        conteúdo: classes, habilidades, inimigos, chefes, fendas, missões
js/state.js       save, atributos, XP, classe única, sorteio, itens, missões
js/avatar.js      personagem do jogador: corpo articulado, rosto, cabelos, roupas e skins
js/models.js      monstros e invocações (estilo blocado), armas e animação
js/world.js       Cidadela, arenas temáticas, portais, colisão
js/combat.js      motor de combate em tempo real e IA
js/ui.js          HUD, números de dano, menus, diálogos
js/audio.js       efeitos e música sintetizados
js/game.js        loop, controles, câmera e fluxo do jogo
classic/          versão 2D por turnos (v0.1)
docs/DESIGN.md    documento de design e fórmulas
```

Para depurar no console do navegador: `window.__dbg`.

## Licença

[MIT](LICENSE)
