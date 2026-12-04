---
type: guide
title: Áudio: voz, trilha e volume
feira: naturaltech
autor: claude
tags: [video, audio, voz]
---

# Áudio

## Voz

1. Primeira escolha: voz de gente da feira (produtor, curadora, expositor, visitante).
2. Voz sintética da feira, quando não há quem grave. Uma voz só, contratada para a Naturaltech. Nunca imita pessoa real.
3. Reels narrado por voz sintética realista leva o rótulo de IA da Meta na hora de publicar. Campo obrigatório na tela de publicação.
4. Palavra difícil é testada antes da gravação. A lista de pronúncia fica no repositório e cresce a cada erro: Naturaltech, Wellnow, Anhembi, nomes de marcas e de pessoas.
5. Ferramenta: voz da OpenAI em teste, ElevenLabs para a versão final (decisão do João, 1/12/2026).

## Trilha, efeitos e volume

| Item | Regra | Quem confere |
|---|---|---|
| Trilha | Três estilos feitos em código (`som/trilha.mjs`): pulso, calma e dados. Som nosso, sem licença de terceiro. Música de artista não entra. | Código |
| Voz e trilha | A trilha cai quando alguém fala. A voz fica pelo menos 12 dB acima. | Código |
| Volume final | -14 LUFS para redes, com pico de -1 dBTP. -16 para podcast. | Código |
| Som de marca | Um som curto, só na vinheta e no cartão final. Ainda não existe. | Revisor de áudio |
| Efeitos | Um som de transição, discreto. Sem efeito de humor e sem estalo em legenda. | Revisor de áudio |
| Limpeza | Tira ruído de fundo sem deixar a voz metálica. | Revisor de áudio |
| Silêncio | Pausa de até 0,5 s antes de um número. Sem música em depoimento. | Revisor de áudio |

## Som feito no servidor (0.5.0)

Efeitos e trilha saem de `som/sfx.mjs` e `som/trilha.mjs`, sem custo por uso. O `bibliotecas/video/motor/animar.mjs` já mixa tudo e fecha em -14 LUFS. Como usar, limites e quando ir para a API: `som/README.md`.

<!-- timeline -->
- **2026-12-01** | pedido do Pedro: criado a partir dos geradores de edição e de motion, do KV e dos vídeos estudados. Aguarda aprovação.
