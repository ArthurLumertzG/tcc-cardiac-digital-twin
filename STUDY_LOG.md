# STUDY_LOG.md

## Gêmeo Digital Cardiovascular — Diário de Estudo

**Início:** \***\*\_\_\_\*\***  
**Meta:** 12 semanas de teoria antes do primeiro commit de produção  
**Regra:** Marcar um item como `[x]` só quando conseguir explicar com as próprias palavras — não quando terminar de ler.

---

## Legenda de status

```
[ ] não iniciado
[~] em andamento
[x] dominado — consigo explicar sem consultar
[?] estudado, mas ainda tenho dúvida (registrar abaixo do item)
```

---

## SEMANA 1–2 — Álgebra Linear

**Material principal:** 3Blue1Brown "Essence of Linear Algebra" (vídeos 1–8)  
**Link:** https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab  
**Por que importa:** Toda operação do seu LSTMCell é álgebra linear. Você não implementa o que não entende aqui.

**Status geral:** [ ] não iniciado / [~] em andamento / [x] semana concluída  
**Data de início:** \***\*\_\_\_\*\***  
**Data de conclusão:** \***\*\_\_\_\*\***

### Conceitos

**Vetores**

- [ ] O que é um vetor — representação geométrica e algébrica
- [ ] Adição de vetores
- [ ] Multiplicação por escalar
- [ ] Produto escalar (dot product) — o que ele mede geometricamente
- [ ] Norma (comprimento) de um vetor

> _Conecta com:_ `VectorOps.add()`, `VectorOps.dot()`, `VectorOps.scale()`

**Matrizes**

- [ ] O que é uma matriz — transformação linear
- [ ] Multiplicação de matrizes — por que A×B ≠ B×A
- [ ] Transposição — o que muda geometricamente
- [ ] Produto elemento a elemento (Hadamard ⊙) — diferente de multiplicação matricial
- [ ] Outer product (u ⊗ v) — o que gera

> _Conecta com:_ `MatrixOps.multiply()`, `MatrixOps.transpose()`, `MatrixOps.hadamard()`, `MatrixOps.outerProduct()`

**Espaços**

- [ ] O que é espaço vetorial
- [ ] O que é dimensão
- [ ] O que é transformação linear

**Dúvidas abertas desta semana:**

```
(registre aqui dúvidas que ficaram em aberto)
```

**Teste de saída (faça sem consultar):**

- [ ] Calcular manualmente A×B para matrizes 3×3
- [ ] Explicar a diferença entre A×B e A⊙B
- [ ] Calcular outer product de dois vetores e dizer o que a matriz resultante representa

---

## SEMANA 3–4 — Redes Neurais e Backpropagation

**Material principal:** Nielsen "Neural Networks and Deep Learning" — cap. 1 e 2  
**Link:** http://neuralnetworksanddeeplearning.com (gratuito online)  
**Por que importa:** LSTM é uma rede neural. Você não implementa BPTT sem dominar backprop básico primeiro.

**Status geral:** [ ] não iniciado / [~] em andamento / [x] semana concluída  
**Data de início:** \***\*\_\_\_\*\***  
**Data de conclusão:** \***\*\_\_\_\*\***

### Conceitos

**Arquitetura básica**

- [ ] Neurônio — o que é, o que computa
- [ ] Camadas — input, hidden, output
- [ ] Função de ativação — por que existe, o que acontece sem ela
- [ ] Sigmoid — fórmula, range [0,1], quando usar
- [ ] Tanh — fórmula, range [-1,1], diferença pra sigmoid
- [ ] ReLU — fórmula, por que resolve o vanishing gradient em redes rasas

> _Conecta com:_ `Sigmoid.java`, `Tanh.java`, `ReLU.java`, `ActivationFunction.java`

**Forward pass**

- [ ] O que é forward pass — fluxo de entrada → saída
- [ ] Como calcular a saída de uma camada: `z = Wx + b`, `a = σ(z)`
- [ ] Como a ativação de uma camada alimenta a próxima

**Loss function**

- [ ] O que é — medida de erro entre predição e real
- [ ] MSE (Mean Squared Error) — fórmula, por que quadrático, quando usar
- [ ] Por que MSE penaliza erros grandes de forma desproporcional (útil pra anomalias)

> _Conecta com:_ `MSELoss.java`

**Backpropagation**

- [ ] Intuição — "propagar culpa para trás"
- [ ] Chain rule — a regra matemática que torna tudo isso possível
- [ ] Derivada da loss em relação ao peso: ∂L/∂w — o que esse número significa
- [ ] Gradiente descendente: `w = w - lr * ∂L/∂w`
- [ ] Learning rate — o que acontece se for muito alto / muito baixo
- [ ] Por que o gradiente aponta para cima e você anda para baixo

> _Conecta com:_ `Trainer.java`, `SGDMomentum.java`, `Optimizer.java`

**Gradient checking**

- [ ] Derivada numérica: `(f(w+ε) - f(w-ε)) / 2ε`
- [ ] Por que comparar gradiente analítico com numérico valida o backward
- [ ] Threshold de diferença aceitável (~1e-5)

> _Conecta com:_ `GradientCheckTest.java` — o teste mais crítico do projeto

**Dúvidas abertas desta semana:**

```
(registre aqui)
```

**Teste de saída (faça sem consultar):**

- [ ] Desenhar o grafo computacional de uma rede de 2 camadas
- [ ] Derivar ∂L/∂w para uma camada densa com MSE loss
- [ ] Explicar com suas palavras o que gradient checking verifica e por que é obrigatório

---

## SEMANA 5–7 — LSTM (Long Short-Term Memory)

**Material principal:**

- Hochreiter & Schmidhuber 1997 — seções 2 e 3 (paper original)
- Karpathy, "The Unreasonable Effectiveness of RNNs": http://karpathy.github.io/2015/05/21/rnn-effectiveness/
- Olah, "Understanding LSTM Networks" (leitura complementar): https://colah.github.io/posts/2015-08-Understanding-LSTMs/

**Por que importa:** É o núcleo do projeto. Cada gate do LSTM vira ~50 linhas de Java. Você não pode implementar o que não entende completamente.

**Status geral:** [ ] não iniciado / [~] em andamento / [x] semana concluída  
**Data de início:** \***\*\_\_\_\*\***  
**Data de conclusão:** \***\*\_\_\_\*\***

### Conceitos

**Problema das RNNs simples**

- [ ] O que é uma RNN — célula que passa hidden state pra frente
- [ ] Por que RNNs esqueciam contexto longo
- [ ] Vanishing gradient — por que gradientes somem ao multiplicar repetidamente números < 1
- [ ] Exploding gradient — o problema oposto, e por que gradient clipping resolve

> _Conecta com:_ `VectorOps.clip()` — o método que você vai chamar no backward do LSTM

**Arquitetura LSTM**

- [ ] Cell state `c_t` — a "correia transportadora" de longo prazo
- [ ] Hidden state `h_t` — o output da célula
- [ ] Por que LSTM usa ADIÇÃO para atualizar cell state (vs. multiplicação em RNN) — isso é o que resolve o vanishing gradient
- [ ] Input gate `i_t = σ(W_ii·x + W_hi·h + b_i)` — "que informação nova entra?"
- [ ] Forget gate `f_t = σ(W_if·x + W_hf·h + b_f)` — "que informação antiga eu apago?"
- [ ] Output gate `o_t = σ(W_io·x + W_ho·h + b_o)` — "que parte do cell state eu exponho?"
- [ ] Candidate cell `c̃_t = tanh(W_ic·x + W_hc·h + b_c)` — "qual o novo valor candidato?"
- [ ] Update: `c_t = f_t ⊙ c_{t-1} + i_t ⊙ c̃_t`
- [ ] Output: `h_t = o_t ⊙ tanh(c_t)`
- [ ] Por que gates usam sigmoid (0–1) e candidate usa tanh (-1, 1)

> _Conecta com:_ `LSTMCell.java` — forward pass inteiro

**Backpropagation Through Time (BPTT)**

- [ ] Por que BPTT é diferente de backprop normal — múltiplos timesteps
- [ ] Gradiente de `h_t` vem de DOIS lugares: loss do timestep t E h\_{t+1} do próximo timestep
- [ ] Gradiente do cell state: `dc_t = (dh_t ⊙ o_t ⊙ tanh'(c_t)) + dc_{t+1} ⊙ f_{t+1}`
- [ ] Por que a ADIÇÃO no update do cell state faz o gradiente fluir sem desaparecer
- [ ] Gradiente do output gate: `do_t = dh_t ⊙ tanh(c_t) ⊙ σ'(z_o)`
- [ ] Gradiente do forget gate: `df_t = dc_t ⊙ c_{t-1} ⊙ σ'(z_f)`
- [ ] Gradiente do input gate: `di_t = dc_t ⊙ c̃_t ⊙ σ'(z_i)`
- [ ] Gradiente do candidate: `dc̃_t = dc_t ⊙ i_t ⊙ tanh'(z_c)`
- [ ] Gradiente dos pesos: `dW_ii = dz_i ⊗ x` (outer product)
- [ ] Gradiente propagado pra trás: `dx_t`, `dh_{t-1}`, `dc_{t-1}`
- [ ] Truncated BPTT — por que às vezes backpropagar só k timesteps é suficiente

> _Conecta com:_ `LSTMCell.backward()` — o método mais complexo do projeto inteiro

**Inicialização de pesos**

- [ ] Por que zero-init é catastrófico (simetria — todos os neurônios aprendem a mesma coisa)
- [ ] Xavier initialization — fórmula: `limit = sqrt(6 / (n_in + n_out))`
- [ ] Por que Xavier funciona — mantém variância do gradiente estável nas camadas

> _Conecta com:_ `LSTMCell.initializeWeights()`

**Dúvidas abertas desta semana:**

```
(registre aqui — BPTT é o conceito mais difícil do projeto, dúvidas são normais)
```

**Teste de saída (faça sem consultar):**

- [ ] Desenhar a célula LSTM com todos os gates e as 4 equações de atualização
- [ ] Explicar por que a adição no cell state resolve o vanishing gradient que a RNN tinha
- [ ] Derivar ∂L/∂c\_{t-1} dado ∂L/∂c_t e ∂L/∂h_t
- [ ] Explicar o que acontece com os gradientes se você esquecer o gradient clipping

---

## SEMANA 8–9 — Autoencoders

**Material principal:** Hinton & Salakhutdinov 2006 — "Reducing the Dimensionality of Data with Neural Networks"  
**Link:** https://www.science.org/doi/10.1126/science.1127647  
**Material complementar:** Goodfellow et al. "Deep Learning" cap. 14 (seção de autoencoders)

**Por que importa:** Autoencoder é a arquitetura que detecta anomalias. O erro de reconstrução é o "sinal" central do seu produto.

**Status geral:** [ ] não iniciado / [~] em andamento / [x] semana concluída  
**Data de início:** \***\*\_\_\_\*\***  
**Data de conclusão:** \***\*\_\_\_\*\***

### Conceitos

**Arquitetura**

- [ ] O que é autoencoder — encoder comprime, decoder reconstrói
- [ ] Bottleneck / latent space — por que é menor que a entrada
- [ ] O que o latent space captura — representação comprimida dos padrões
- [ ] Encoder: `z = f(x)` — mapeia entrada pra espaço latente
- [ ] Decoder: `x̂ = g(z)` — reconstrói entrada a partir do latente
- [ ] Loss de reconstrução: `MSE(x, x̂)`

> _Conecta com:_ `LSTMAutoencoder.java`, `MSELoss.java`

**Por que funciona pra anomaly detection**

- [ ] Autoencoder treinado SÓ em dados normais — aprende a reconstruir padrões normais
- [ ] Dado anômalo entra: bottleneck não consegue comprimir (não conhece esse padrão) → reconstrução ruim
- [ ] Erro de reconstrução alto = anomalia
- [ ] Threshold — como decidir onde está a fronteira entre normal e anômalo
- [ ] Percentil como threshold: "95% dos dados normais ficam abaixo desse erro — o que ficar acima é suspeito"

> _Conecta com:_ `AnomalyDetector.java`, `AnomalyDetector.calibrate()`

**LSTM Autoencoder especificamente**

- [ ] Por que usar LSTM no autoencoder em vez de camadas densas — sequências temporais
- [ ] Encoder LSTM: sequência [30 × 3] → hidden state do último timestep → `z ∈ R^8`
- [ ] Decoder LSTM: `z` repetido 30 vezes → sequência reconstruída [30 × 3]
- [ ] Por que o decoder recebe o mesmo `z` em todos os 30 timesteps

> _Conecta com:_ `LSTMAutoencoder.forward()`, `LSTMAutoencoder.encode()`, `LSTMAutoencoder.decode()`

**Avaliação**

- [ ] Confusion matrix — TP, FP, TN, FN — o que cada quadrante significa em contexto médico
- [ ] Sensibilidade (recall) — de todos os casos anômalos reais, quantos detectei? (FN = custo alto em saúde)
- [ ] Especificidade — de todos os casos normais reais, quantos classifiquei corretamente?
- [ ] F1-score — balanço entre precisão e recall
- [ ] AUC-ROC — performance em todos os thresholds possíveis, de uma vez

> _Conecta com:_ `ConfusionMatrix.java`, `Metrics.java`

**Dúvidas abertas desta semana:**

```
(registre aqui)
```

**Teste de saída (faça sem consultar):**

- [ ] Explicar por que um dado fora da distribuição de treino tem erro de reconstrução alto
- [ ] Explicar o trade-off entre sensibilidade e especificidade ao mover o threshold
- [ ] Dizer o que TP e FN representam no contexto específico do seu projeto

---

## SEMANA 10 — FiLM (Feature-wise Linear Modulation)

**Material principal:** Perez et al. 2018 — "FiLM: Visual Reasoning with a General Conditioning Layer"  
**Link:** https://arxiv.org/abs/1709.07871 (8 páginas — leitura rápida)

**Por que importa:** É a técnica central da personalização por paciente — o que diferencia seu projeto da Axenya e dos papers existentes.

**Status geral:** [ ] não iniciado / [~] em andamento / [x] semana concluída  
**Data de início:** \***\*\_\_\_\*\***  
**Data de conclusão:** \***\*\_\_\_\*\***

### Conceitos

**A ideia central**

- [ ] O que FiLM faz: modula as ativações internas de uma rede com base em informação externa
- [ ] A equação: `FiLM(h_t) = γ ⊙ h_t + β`
- [ ] O que `γ` faz — escala (amplifica ou suprime cada dimensão de `h_t`)
- [ ] O que `β` faz — desloca (shift do valor de cada dimensão)
- [ ] De onde vêm `γ` e `β` — são saídas de uma camada densa aplicada ao embedding `e_p`
- [ ] Por que `h_t' = γ ⊙ h_t + β` é mais poderoso que só concatenar `e_p` à entrada

**Aplicação ao seu projeto**

- [ ] O que é `e_p` no seu contexto — os 12 números que identificam o coração de um paciente
- [ ] Como FiLM entra no LSTMCell: `h_t'= FiLM(h_t, e_p)` aplicado a cada timestep
- [ ] Por que injetar FiLM no hidden state `h_t` (e não no input `x_t` ou no cell state `c_t`)
- [ ] Duas fases de treino:
  - [ ] Fase 1: `theta` (LSTM + FiLM Dense) **e** embeddings treinados juntos na população
  - [ ] Fase 2 (enrollment): `theta` congelado, só `e_new` ajustado para paciente novo
- [ ] Por que esquecimento catastrófico é impossível por construção nessa arquitetura

> _Conecta com:_ `FiLMLayer.java`, `PatientEmbeddingTable.java`, `PatientEnrollment.java`

**Backward do FiLM (a derivação que você precisa fazer à mão)**

- [ ] `dgamma = dOut ⊙ h_t` — gradiente de γ
- [ ] `dbeta = dOut` — gradiente de β
- [ ] `dh_t = dOut ⊙ gamma` — gradiente que continua fluindo pela LSTM
- [ ] `de_p = W_gamma^T · dgamma + W_beta^T · dbeta` — gradiente do embedding (só isso se move na fase 2)

> _Conecta com:_ `FiLMLayer.backward()` — **obrigatório: gradient check desta camada antes de qualquer treino**

**Dúvidas abertas desta semana:**

```
(registre aqui)
```

**Teste de saída (faça sem consultar):**

- [ ] Escrever a equação FiLM de memória e explicar cada termo
- [ ] Explicar por que congelar `theta` na Fase 2 garante que o modelo não "esquece" o que aprendeu na população
- [ ] Derivar `de_p` a partir de `dgamma` e `dbeta`

---

## SEMANA 11 — Embeddings como Identidade

**Material principal:** Busca própria — artigos sobre speaker embeddings em síntese de voz  
**Referência recomendada:** Wan et al. 2018 — "Generalized End-to-End Loss for Speaker Verification" (Google)  
**Link:** https://arxiv.org/abs/1710.10467

**Por que importa:** Dá a intuição de que "um vetor pequeno pode capturar a identidade de uma entidade complexa" — a mesma lógica dos seus 12 números por paciente.

**Status geral:** [ ] não iniciado / [~] em andamento / [x] semana concluída  
**Data de início:** \***\*\_\_\_\*\***  
**Data de conclusão:** \***\*\_\_\_\*\***

### Conceitos

**Embeddings em geral**

- [ ] O que é um embedding — representação densa de baixa dimensão de algo complexo
- [ ] Word embeddings (Word2Vec) como analogia — um vetor captura significado semântico
- [ ] Por que embeddings são aprendidos (não projetados manualmente)

**Speaker embeddings**

- [ ] O que são speaker embeddings em TTS — vetor que captura "timbre" de uma voz
- [ ] Como são usados: rede de síntese é compartilhada (congelada), embedding é individual
- [ ] Enrollment em voz: gravar 5-30 segundos → ajustar embedding → síntese personalizada
- [ ] Analogia direta com seu projeto: "timbre cardíaco" ao invés de timbre de voz

**No contexto cardiovascular**

- [ ] O que os 12 números de `e_p` deveriam capturar — o "timbre" cardíaco daquele paciente
- [ ] Por que 12 dimensões podem ser suficientes para distinguir padrões individuais
- [ ] Como testar se o embedding é informativo: visualizar com t-SNE / PCA — pacientes similares devem ter embeddings próximos

**Dúvidas abertas desta semana:**

```
(registre aqui)
```

**Teste de saída (faça sem consultar):**

- [ ] Explicar a analogia entre speaker embedding e patient embedding para alguém leigo
- [ ] Dizer o que esperaria ver se fizesse um scatter plot 2D dos embeddings de 100 pacientes

---

## SEMANA 12 — Revisão + Primeira Implementação

**Objetivo:** Consolidar teoria e escrever o primeiro código de produção do projeto.

**Status geral:** [ ] não iniciado / [~] em andamento / [x] semana concluída  
**Data de início:** \***\*\_\_\_\*\***  
**Data de conclusão:** \***\*\_\_\_\*\***

### Revisão geral

- [ ] Consegue explicar o projeto inteiro, do MIMIC-III até o enrollment de paciente novo, sem consultar nenhum arquivo
- [ ] Consegue derivar no papel o forward pass do LSTMCell com FiLM (equações completas)
- [ ] Consegue derivar no papel o backward pass do LSTMCell (BPTT, gradientes de cada gate)
- [ ] Consegue derivar no papel o backward do FiLMLayer (incluindo `de_p`)
- [ ] Entende gradient checking — consegue implementar do zero sem consultar

### Primeira implementação (código de produção)

```
Pré-requisito: os testes de saída de TODAS as semanas anteriores passaram
```

- [ ] Setup Maven: `pom.xml` com Java 21 + JUnit 5
- [ ] Estrutura de pastas criada
- [ ] `VectorOps.java` — todos os métodos
- [ ] `VectorOpsTest.java` — testes unitários básicos
- [ ] `MatrixOps.java` — todos os métodos
- [ ] `MatrixOpsTest.java` — testes unitários básicos
- [ ] `mvn test` rodando verde

> Se chegar aqui com tudo verde, o projeto começou de verdade.

---

## RESUMO RÁPIDO — Conecta conceito → código

| Conceito teórico                | Arquivo Java que implementa                    |
| ------------------------------- | ---------------------------------------------- |
| Multiplicação de matrizes       | `MatrixOps.multiply()`                         |
| Produto Hadamard                | `MatrixOps.hadamard()`, `VectorOps.hadamard()` |
| Outer product                   | `MatrixOps.outerProduct()`                     |
| Sigmoid                         | `Sigmoid.java`                                 |
| Tanh                            | `Tanh.java`                                    |
| Chain rule / backprop           | `LSTMCell.backward()`                          |
| Gates do LSTM                   | `LSTMCell.forward()`                           |
| BPTT                            | `LSTMLayer.backward()`                         |
| MSE loss                        | `MSELoss.java`                                 |
| Gradient descent com momentum   | `SGDMomentum.java`                             |
| Loop de treino + early stopping | `Trainer.java`                                 |
| Gradient checking               | `GradientCheckTest.java`                       |
| Encoder-decoder                 | `LSTMAutoencoder.java`                         |
| FiLM modulation                 | `FiLMLayer.java`                               |
| Patient identity vector         | `PatientEmbeddingTable.java`                   |
| Enrollment de paciente novo     | `PatientEnrollment.java`                       |
| Threshold calibration           | `AnomalyDetector.calibrate()`                  |
| AUC, F1, sensibilidade          | `Metrics.java`                                 |

---

## REGISTRO DE DÚVIDAS PENDENTES

_(use esta seção pra acumular dúvidas entre sessões com Claude Code)_

| Data | Dúvida | Semana relacionada | Resolvida? |
| ---- | ------ | ------------------ | ---------- |
|      |        |                    |            |
|      |        |                    |            |
|      |        |                    |            |

---

## REGISTRO DE INSIGHTS

_(ideias que vieram durante o estudo — sobre arquitetura, produto, série de conteúdo)_

| Data | Insight |
| ---- | ------- |
|      |         |
|      |         |

---

_Última atualização: \***\*\_\_\_\*\***_  
_Próxima revisão: ao final de cada semana de estudo_
