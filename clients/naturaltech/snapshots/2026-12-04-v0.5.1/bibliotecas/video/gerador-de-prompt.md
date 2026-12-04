---
type: playbook
title: Gerador de prompt de vídeo (motion e edição)
feira: naturaltech
versao: "0.4.9"
data: 2026-12-04
origem: engenharia reversa do gerador "Me dá um exemplo" (medaumexemplo.com/geracao-videos, abas Edição e Motion), adaptada à Naturaltech e ao teste de render de 4/12/2026
---

# Gerador de prompt de vídeo

> Desde a 0.5.0: vídeo de sustentação (radar, quiz, números, agenda, lista) sai de `node bibliotecas/video/motor/animar.mjs <peca.json>`, com trilha e efeitos. Este gerador fica para a peça herói, em que o movimento é desenhado cena a cena.


O Criador não escreve prompt de vídeo do zero. Ele preenche as variáveis abaixo e monta o prompt na ordem dos blocos. Os quatro prompts de `prompts-premium.md` continuam valendo como receitas prontas; este arquivo é o motor que gera qualquer variação delas.

## Como o gerador de referência funciona (resumo da engenharia reversa)

1. Duas abas, dois prompts: **Edição** (material bruto filmado, FFmpeg e Python) e **Motion** (peça gráfica em HTML/SVG com timeline GSAP pausada, capturada quadro a quadro).
2. **Base** vale para o vídeo inteiro: projeto (agente com terminal), formato, ritmo, legendas, inserts, entrega. Cada controle vira uma frase fixa com o valor escolhido.
3. **Galeria** é um repertório: 103 técnicas de edição em 10 grupos (estilos prontos, cortes, transições, tempo, estrutura e retenção, câmera virtual, legendas, inserts, áudio, cor) e 58 de motion em 6 grupos (tipografia cinética, formas e ícones, dados, interface, marca, acabamento). Cada item tem nome, descrição curta e um parágrafo técnico que entra no prompt.
4. A regra central do texto gerado: o repertório **não é lista de obrigação**. Cada técnica só entra onde o conteúdo justifica, e toda escolha registra o motivo.
5. O agente para duas vezes antes de gastar render: mostra o plano (edl ou storyboard) e uma folha de contato com 6 quadros.
6. Determinismo: quadro é função pura do tempo, sem relógio nem aleatoriedade solta.

O que muda na nossa versão: a direção visual vem travada dos tokens da marca (o gerador deixa o usuário escolher paleta e fonte livre, o que aqui seria quebra de KV), o formato padrão é vertical, entra a regra de fonte em tela e entra a aprovação do Editor-chefe.

## Variáveis

| Variável | Valores | Padrão |
|---|---|---|
| `{modo}` | motion, edicao | motion |
| `{base}` | audio (locução Kokoro ou ElevenLabs), roteiro (sem áudio, tempo pelo texto), bruto (arquivos filmados) | roteiro |
| `{formato}` | reels 1080x1920, feed 1080x1350, palco 1920x1080 | reels |
| `{duracao}` | 8 a 30 s; com base em áudio, a do áudio | 15 s |
| `{ritmo}` | calmo (troca a cada 3 a 5 s), dinâmico (2 a 4 s), alta retenção (1 a 2 s) | dinâmico |
| `{esquema}` | sequência de esquemas de `tokens.css`: creme, rosa, roxo, roxoesc, lima, marrom | roxoesc, creme, rosa, lima |
| `{intensidade}` | sutil (20 a 40 px), moderada (40 a 80 px), forte (80 a 160 px) | moderada |
| `{repertorio}` | nomes da galeria, no máximo 5 (ver `galeria.md`) | kinetic typography, contador, gráfico de barras, revelação de logo |
| `{legenda}` | nenhuma, blocos de 3 palavras, palavra destacada | blocos de 3 palavras se houver locução |
| `{fontes_em_tela}` | lista de fontes com data | obrigatória se houver número |
| `{cta}` | salvar, comentar palavra, lembrete, nenhum | salvar |

## Prompt montado (modo motion)

```
<papel>
Você é um motion designer que trabalha com código. Crie a peça em HTML/SVG/CSS com uma única timeline GSAP pausada, capture cada quadro de forma determinística e monte um MP4. Trabalhe em etapas e confira olhando os quadros.
</papel>

<material_base>
Base: {base}. {se audio: o áudio define o tempo de tudo; transcreva com tempo por palavra e salve timing.json}
Fonte primária: ficha {id_da_ficha}. Todo número e nome em tela sai dela, com a fonte e a data em linha própria.
</material_base>

<briefing>
Objetivo: {o que a peça precisa causar em quem assiste, uma frase}
Persona: {persona_id}. Pilar: {pilar}. CTA: {cta}.
</briefing>

<especificacoes>
- {formato}, 30 fps, {duracao}.
- Áreas seguras do Reels: 14% no topo, 22% na base e 12% na lateral direita livres; nenhum texto ali.
- Saída: H.264, yuv420p, CRF 18, +faststart; áudio AAC 320 kbps quando houver.
</especificacoes>

<direcao_visual>
- Use só bibliotecas/tokens.css. Cada cena usa um esquema inteiro, na ordem {esquema}. Um acento por cena.
- Título: Archivo, largura 75%, peso 800, caixa alta, entrelinha 0,9. Apoio: Google Sans 400 e 500.
- Logo oficial de marca/logotipo/svg em toda cena, na versão que o esquema pede. Nunca redesenhar o logo.
- Elementos gráficos só de marca/elementos-graficos e marca/selos-e-tags. Blocos com um canto só arredondado, como o símbolo.
- Easing: expo.out na entrada, expo.inOut nas trocas de cena. Intensidade {intensidade}. Stagger de 60 a 120 ms.
- Um foco por vez: o que sai, sai antes de o próximo entrar.
- Sem pessoa, sem corpo, sem cápsula ou comprimido, sem antes e depois de corpo (regulação).
</direcao_visual>

<repertorio>
{um parágrafo técnico por item escolhido, copiado de galeria.md}
</repertorio>

<como_aplicar>
1. Divida o conteúdo em blocos de ideia. Número vira contador ou barra; lista vira ranking ou ícones; frase de impacto vira tipografia cinética.
2. Escreva storyboard.md: bloco, início e fim em segundos e quadros, texto em tela, técnica e motivo. Mostre antes de animar.
3. O repertório é opção, não obrigação. Técnica que não serve fica de fora, com o motivo no relatório.
</como_aplicar>

<pipeline_de_render>
1. index.html com o palco no tamanho exato e toda a animação numa gsap.timeline({ paused: true }).
2. window.seek(t) chama tl.seek(t, false) e devolve um número, nunca a timeline (devolver o objeto trava a captura).
3. render.mjs com Playwright e o Chrome de /opt/openmausbot-browser/chrome, --disable-gpu; espere document.fonts.ready; para cada quadro, seek(i/30) e screenshot do palco.
4. ffmpeg -framerate 30 -i frames/%05d.png [-i audio] -c:v libx264 -pix_fmt yuv420p -crf 18 -preset veryfast -movflags +faststart saida.mp4
</pipeline_de_render>

<regras_de_determinismo>
Quadro é função do tempo. Proibido requestAnimationFrame, setTimeout, Date.now() e vídeo tocando durante a captura. Aleatório só com semente fixa. Fontes e imagens locais, carregadas antes do quadro 0. Conferir a contagem de PNGs antes de codificar.
</regras_de_determinismo>

<verificacao>
1. Antes do render completo: quadros em 0, 20, 40, 60, 80 e 100% e folha de contato. Conferir texto cortado, área segura, contraste, acentuação e logo em toda cena.
2. Depois: ffprobe (tamanho, fps, duração) e, com áudio, ebur128 em torno de -14 LUFS.
3. Rodar bibliotecas/video/checagem.md e mandar ao Revisor.
</verificacao>

<entrega>
saida.mp4, storyboard.md, folha de contato e um resumo de três linhas: o que entrou, o que ficou de fora e por quê, o que depende de aprovação.
</entrega>
```

## Prompt montado (modo edição)

Mesma lógica, para material filmado (cortes de palestra, cobertura de corredor). Blocos: `<papel>` editor sênior com FFmpeg, faster-whisper, librosa e MediaPipe; `<contexto>` material e objetivo; `<como_aplicar>` entender o conteúdo antes de qualquer efeito; `<formato>`, `<ritmo>`, `<legendas>`, `<inserts>`, `<audio>`; `<processo>` inventário com ffprobe, transcrição, edit_plan.md e edl.json com parada para aprovação, render em etapas, verificação; `<regras>` não inventar fala, manter sincronia labial, ordem de prioridade clareza > coerência > ritmo > efeito; `<entrega>`. Os valores de marca e as regras de regulação são os mesmos do modo motion. Fala de palestrante exige autorização de imagem registrada na ficha.

<!-- timeline -->
- **2026-12-04** | criado a partir da engenharia reversa do gerador de referência e do primeiro motion renderizado na marca (amostra radar de proteína, 15 s).
