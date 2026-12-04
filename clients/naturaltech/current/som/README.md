---
type: guia
title: Som feito no servidor: efeitos e trilha
feira: naturaltech
versao: "0.5.0"
data: 2026-12-04
tags: [som, efeitos, trilha, video, criador]
---

# Som feito no servidor

Efeito sonoro e trilha saem de código, em Node puro: sem biblioteca, sem chave e sem custo por uso. O som é síntese nossa. Não há faixa de terceiro, então não há licença para registrar nem música de artista para evitar.

## Efeitos

```
node som/sfx.mjs --lista
node som/sfx.mjs whoosh --saida /tmp/whoosh.wav
node som/sfx.mjs pop --tom 880 --semente 3
node som/sfx.mjs --todos trabalho/criador/sons
```

| Efeito | Para quê |
|---|---|
| whoosh | Troca de cena |
| deslize | Barra ou elemento que entra de lado |
| pop | Elemento que aparece: pílula, opção, item de lista |
| clique, tique | Toque e contagem |
| sino | Resposta do quiz |
| impacto | Abertura e número grande |
| subida | Tensão antes da revelação |
| brilho | Selo, destaque |
| acorde | Assinatura do fim |
| digitar | Texto que se escreve |
| contagem | Número que sobe |

## Trilha

```
node som/trilha.mjs --estilo pulso --dur 28 --saida trilha.wav
```

| Estilo | Andamento | Uso |
|---|---|---|
| pulso | 120 bpm | Radar, anúncio, abertura |
| calma | 88 bpm | Institucional, serviço, bastidor |
| dados | 104 bpm | Número e mercado |

Junto com o `.wav` sai um `.timing.json` com batida, compasso e o segundo do acorde final. O `animar.mjs` usa esse arquivo para fechar cada cena no compasso, sem precisar analisar áudio. A mesma semente gera a mesma trilha.

## No vídeo

O `bibliotecas/video/motor/animar.mjs` faz tudo sozinho: gera a trilha do tamanho do vídeo, põe um efeito em cada entrada, baixa a trilha (8 dB abaixo dos efeitos, 15 dB quando há voz) e fecha o volume em -14 LUFS. Use `--sem-som` para vídeo mudo e `--voz arquivo.wav` para narração.

## Limites

- É som sintetizado. Serve para efeito de interface e para base rítmica curta. Não é trilha de estúdio e não tem instrumento gravado.
- Nenhuma pessoa ouviu ainda. O que foi medido é volume (pulso -12,4 LUFS, calma -13,5 e dados -12,3 antes da mixagem; vídeo final em -13,9), não gosto. Antes do primeiro vídeo publicado, uma pessoa ouve os três estilos e os doze efeitos e aprova ou pede ajuste.
- Três estilos é pouco para um ano. Quando cansar, o caminho é a API.

## Quando ir para a API

Só depois que uma pessoa ouvir e disser que o sintetizado não basta para aquele tipo de peça (peça herói, vinheta da feira).

- Efeitos: ElevenLabs. `POST https://api.elevenlabs.io/v1/sound-generation`, com a chave no cabeçalho `xi-api-key` e o campo `text` descrevendo o som; há também `loop` e `prompt_influence`. Preço de tabela em 4/12/2026: US$ 0,12 por minuto gerado. O modelo `eleven_text_to_sound_v2` sai do ar em 1/3/2027: não fixe esse nome no código. Confira os demais parâmetros na referência antes de usar.
- Trilha por API: não escolhida nem testada. Não há caminho escrito.
- A chave fica no Cofre do Mausbot como `ELEVENLABS_API_KEY`. Hoje não está lá.

<!-- timeline -->
- **2026-12-04** | efeitos e trilha em código entram no cofre; antes disso o vídeo saía mudo.
