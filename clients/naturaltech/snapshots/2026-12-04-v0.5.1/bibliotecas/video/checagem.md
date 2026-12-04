---
type: guide
title: Checagem de vídeo e de áudio
feira: naturaltech
autor: claude
tags: [video, checagem, mandala]
---

# Checagem de vídeo e de áudio

## Portões em código

| Portão | O que mede | Reprova quando |
|---|---|---|
| 1. Número com fonte | Todo número falado ou escrito contra a ficha | Número sem fonte. A frase sai do vídeo |
| 2. Número na tela | Momento em que aparece e quanto fica | Aparece depois da fala ou fica menos de 1,5 s |
| 3. Legenda | Texto da legenda contra a transcrição revisada | Qualquer diferença em nome, número ou marca |
| 4. Nomes | Crédito e legenda contra a lista de entidades | Nome, cargo ou empresa sem conferência |
| 5. Área segura | Caixa de cada texto, quadro a quadro | Texto cortado, coberto ou fora da área |
| 6. Volume | Medição do áudio final | Fora de -14 LUFS, com 1 de folga, ou pico acima de -1 |
| 7. Voz e trilha | Diferença de volume entre as duas | Voz menos de 12 dB acima da trilha |
| 8. Ritmo | Mudanças de imagem por minuto | Acima do teto do formato |
| 9. Duração | Tempo total | Fora da faixa do formato |
| 10. Imagem de gente | Autorização registrada para cada rosto em destaque | Rosto sem autorização |
| 11. Marca | Fonte, cor e logo em amostra de quadros | Cor fora da paleta, fonte ou logo errado |
| 12. Arquivo | Formato, tamanho e quadros por segundo | Fora do padrão do canal |
| 13. Rosto livre | Rosto contra texto, legenda, bloco e selo, por quadro | Qualquer cruzamento |

## Revisão quadro a quadro, em três níveis

1. Código, em cada cena: os treze portões acima.
2. Revisor, numa folha de quadros: um quadro por segundo, mais toda troca de cena, mais a transcrição. Custa uma imagem por segundo de vídeo, não o vídeo inteiro.
3. Pessoa no editor da ferramenta: assiste inteiro antes de liberar e comenta no quadro exato.

Já existe na skill motion-feiras: a folha de um quadro por segundo (`conferir.py`) e a medida de arquivo, duração, ritmo e volume. Trocas de cena, transcrição na folha e o portão de rosto livre entram na versão 0.2 da skill, depois da aprovação do Pedro.

## O Revisor assiste duas vezes, sem ver o pedido

**Passada 1: como o público.** Recebe só o vídeo e o passaporte a que ele se destina. Responde, de 1 a 5: em 3 s entendi do que trata? Em que ponto perdi o interesse? O que eu faria depois de assistir?

**Passada 2: marca e fato.** Recebe o vídeo, a transcrição, a folha de quadros e três vídeos aprovados de referência. Responde, de 1 a 5: parece da mesma família? Alguma frase soa exagerada ou falsa? O corte mudou o sentido de alguma fala?

Nota abaixo de 3 em qualquer pergunta devolve o vídeo ao Criador, no máximo duas vezes. Depois sobe para a pessoa com sinal amarelo. Quando uma regra muda, o Revisor compara a versão antiga e a nova sem saber qual é qual.

## Reprova na hora

- Mudar o sentido de uma fala.
- Fingir: fundo trocado, câmera tremida simulada, conversa inventada, aviso de aplicativo imitado.
- Número sem fonte, ou que aparece depois de falado.
- Rosto em destaque sem autorização registrada.
- Promessa maior que o vídeo.
- Texto que não se lê.
- Música fora da lista aprovada.
- Voz sintética realista sem rótulo de IA.
- Forma da marca, texto ou selo por cima de um rosto.

<!-- timeline -->
- **2026-12-02** | revisão do Pedro: portão 13 (rosto livre), revisão quadro a quadro em três níveis, um Revisor em duas passadas.
- **2026-12-01** | pedido do Pedro: criado a partir dos geradores de edição e de motion, do KV e dos vídeos estudados. Aguarda aprovação.
