Perfeito. Aqui está o documento do jeito certo: completo, direto e estruturado para implementação — sem simplificação excessiva.

---

# 📘 ESPECIFICAÇÃO TÉCNICA DO JOGO DE TABULEIRO FINANCEIRO

---

## 1. VISÃO GERAL

Jogo de tabuleiro educativo com foco em **tomada de decisão financeira**, voltado para crianças de 6 a 12 anos.

O jogador percorre um caminho até alcançar um objetivo final (SONHO), enfrentando:

* ganhos
* gastos
* imprevistos
* decisões de consumo vs investimento
* sacrifícios de curto prazo por ganho futuro

O jogo **não premia apenas velocidade**, mas sim **qualidade das decisões financeiras**.

---

## 2. OBJETIVO DO JOGO

Vencer o jogo com a maior pontuação ao final, considerando:

* Conquista do SONHO
* Dinheiro acumulado
* Penalidades por dívidas ou decisões ruins

---

## 3. CONFIGURAÇÃO INICIAL

* Número de jogadores: 2 a 4
* Cada jogador inicia com:

  * R$50
  * Posição inicial: CASA (início do tabuleiro)
* Ordem dos jogadores definida no início

---

## 4. ESTRUTURA DO TABULEIRO

* Total de casas: 30 a 40
* Possui bifurcações (mínimo 5)
* Ponto inicial: CASA
* Ponto final: SONHO

### Tipos de casas:

| Tipo          | Descrição                                |
| ------------- | ---------------------------------------- |
| GAIN          | Recebe dinheiro                          |
| SPEND         | Gasta dinheiro obrigatório               |
| RISK          | Evento inesperado (positivo ou negativo) |
| CHOICE        | Decisão entre gastar ou investir         |
| WORK          | Sacrifício de rodadas por ganho futuro   |
| INVEST        | Evento direto de investimento            |
| PATH_DECISION | Escolha de caminho                       |

---

## 5. FLUXO DO TURNO

Para cada jogador:

1. Se estiver com `skipTurns > 0`:

   * Reduz 1 turno
   * Não joga
   * Se terminar o período, recebe recompensa (se houver)

2. Caso contrário:

   * Lança o dado (1 a 6)
   * Move o peão
   * Executa ação da casa

3. Atualiza investimentos ativos

---

## 6. SISTEMA DE DINHEIRO

* Valores inteiros (sem centavos)
* Pode ficar negativo (dívida)
* Não existe limite máximo
* Jogador pode continuar jogando com saldo negativo

---

## 7. SISTEMA DE CARTAS

### 7.1 CARTAS DE GANHO (GAIN)

* Efeito imediato
* Adiciona dinheiro ao jogador

Exemplos:

* +10
* +15

---

### 7.2 CARTAS DE GASTO (SPEND)

* Efeito obrigatório
* Subtrai dinheiro imediatamente

Exemplos:

* -10
* -20

---

### 7.3 CARTAS DE IMPREVISTO (RISK)

Eventos inesperados com impacto imediato.

Regras:

* Aplicação obrigatória
* Pode gerar dívida
* Representa emergência (sem escolha)

Exemplos:

* Urgência médica: -20
* Brinquedo quebrou: -13
* Animal doente: -10
* Achou dinheiro: +10

Objetivo pedagógico:
👉 Ensinar necessidade de reserva de emergência

---

### 7.4 CARTAS DE ESCOLHA (CHOICE)

O jogador deve escolher entre duas opções:

#### Opção A — Recompensa imediata

* Gasta dinheiro
* Recebe benefício instantâneo
* Não gera retorno futuro

Exemplo:

* Comprar doce: -10

#### Opção B — Investimento

* Gasta dinheiro agora
* Recebe retorno maior após N rodadas

Exemplo:

* Investir 10 → receber +25 após 3 rodadas

Regras:

* Jogador escolhe livremente
* Se não tiver dinheiro suficiente → não pode investir

Objetivo pedagógico:
👉 Ensinar troca entre presente e futuro

---

### 7.5 CARTAS DE TRABALHO (WORK)

Mecânica central do jogo.

O jogador sacrifica rodadas em troca de ganho futuro.

#### Funcionamento:

* Jogador fica sem jogar por N rodadas
* Após esse período, recebe recompensa

#### Estrutura:

* `skipTurns = N`
* `reward = +X`

#### Exemplos:

| Ação                 | Rodadas perdidas | Recompensa              |
| -------------------- | ---------------- | ----------------------- |
| Fazer tarefas        | 1                | +0 (aprendizado básico) |
| Vender limonada      | 2                | +25                     |
| Trabalhar no mercado | 2                | +25                     |
| Ajudar os avós       | 3                | +30                     |

Regras:

* Durante o período → jogador não joga
* Não pode cancelar
* Continua recebendo efeitos passivos (investimentos)

Objetivo pedagógico:
👉 Ensinar paciência e esforço

---

## 8. SISTEMA DE INVESTIMENTO

Investimentos geram retorno após tempo.

### Estrutura:

* Valor investido
* Rodadas restantes
* Valor de retorno

### Funcionamento:

A cada turno do jogador:

* Reduz contador
* Quando chega a zero:

  * Adiciona valor ao saldo

---

## 9. MECÂNICA DE CAMINHO (DECISÃO ESTRATÉGICA)

Nas bifurcações (`PATH_DECISION`), o jogador escolhe entre caminhos com características diferentes:

### Caminho Seguro

* Mais longo
* Mais casas de ganho
* Menor risco

### Caminho Rápido

* Mais curto
* Mais eventos negativos
* Alta variabilidade

### Caminho de Consumo

* Muitas escolhas
* Maior exposição a gastos
* Possível vantagem imediata

Objetivo pedagógico:
👉 Ensinar planejamento e perfil de decisão

---

## 10. CONDIÇÃO ESPECIAL NO FINAL (CRÍTICA)

Ao chegar no SONHO:

### Regra obrigatória:

Se o jogador **não tiver dinheiro suficiente para realizar o sonho**:

* Ele é penalizado
* Retorna para uma posição anterior no tabuleiro

### Definição:

* Retorna para **60% do progresso total do tabuleiro**

Exemplo:

* Tabuleiro com 40 casas
* Jogador chega no final sem dinheiro suficiente
* Volta para casa 24

### Regras adicionais:

* Mantém dinheiro atual
* Continua jogando normalmente
* Pode tentar novamente

Objetivo pedagógico:
👉 Mostrar que planejamento é necessário, não apenas chegar rápido

---

## 11. FINAL DO JOGO

O jogo termina quando:

* Todos os jogadores chegam ao SONHO
  OU
* Número máximo de rodadas é atingido (ex: 20)

---

## 12. SISTEMA DE PONTUAÇÃO

Pontuação final por jogador:

* Chegou ao SONHO: +50 pontos
* Dinheiro acumulado:

  * Cada R$10 → +10 pontos
* Dívida:

  * Cada R$10 negativo → -10 pontos

### Fórmula:

```
score = 
  (reachedGoal ? 50 : 0)
  + (money positivo / 10 * 10)
  - (dívida / 10 * 10)
```

---

## 13. COMPORTAMENTO ESPERADO DO JOGO

O jogo deve permitir:

* Visualização do dinheiro atual
* Indicação do turno
* Exibição de estado (investimentos e bloqueios)
* Interface de escolha quando necessário
* Feedback claro das ações

---

## 14. FOCO PEDAGÓGICO

O jogo deve ensinar, de forma prática:

* Reserva de emergência
* Diferença entre consumo e investimento
* Planejamento financeiro
* Consequência de decisões
* Paciência e esforço

---

## 15. ESCOPO DE IMPLEMENTAÇÃO (PRIORIDADE)

Ordem correta de desenvolvimento:

1. Movimento no tabuleiro
2. Sistema de dinheiro
3. Casas básicas (GAIN, SPEND)
4. Sistema de turnos
5. Cartas RISK
6. Cartas CHOICE
7. Cartas WORK
8. Investimentos
9. Caminhos alternativos
10. Regra de retorno no final
11. Pontuação final

---

Se quiser, o próximo passo lógico é:

* transformar isso em **modelo de dados completo (JSON + enums + eventos)**
* ou já gerar **código inicial com essas regras implementadas**

Sem inventar moda — só engenharia bem feita.
