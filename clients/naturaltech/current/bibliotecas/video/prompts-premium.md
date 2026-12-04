---
type: playbook
title: Prompts de vídeo premium, adaptados à Naturaltech
feira: naturaltech
versao: "0.4.8"
data: 2026-12-03
origem: "Premium Animations (Zane Hoyer)", enviado pelo Pedro em 3/12/2026; seis prompts em inglês, reescritos para a feira
---

# Vídeo premium na Naturaltech

O documento original tem seis prompts: filme de lançamento em 3D, promo de software, lançamento de SaaS, cabeça falante com 3D, reel de cabeça falante e desenho de som. A técnica é boa e fica. O que não serve à feira sai: marca inventada, interface de aplicativo, fundo quase preto, 4K por padrão e objetos de tecnologia. Abaixo, o que muda e os quatro prompts que o Criador usa, já preenchidos.

## O que muda em todos

| No original | Na Naturaltech | Por quê |
|---|---|---|
| Marca fictícia, nunca logo real | Marca Naturaltech, logo oficial de `marca/logotipo/svg` | É a nossa marca |
| Fundo quase preto com uma cor neon | Creme #FAF4E6 ou offwhite como base; roxo #792D80, rosa #D12E80, verde lima #E5F160, marrom e roxo escurecido #6D266A pelos pares do guia de cor | O KV é claro; vídeo escuro destoa da grade |
| Fonte grotesca qualquer | Archivo largura 75%, peso 800 ou 900, caixa alta, entrelinha 0,9; apoio em Google Sans | `bibliotecas/tokens.css` |
| 4K, 30 a 44 s | 1080x1920, 30 fps, 15 a 30 s. 4K só em peça herói aprovada | Tempo de render e cota da assinatura |
| Objetos de software (celular, chip, orbe) | Objetos da feira e do setor, sempre ligados à pergunta da persona | Ver lista abaixo |
| "Pare e espere minha aprovação" | Pare e mande os quadros-chave ao Editor-chefe na sala; ele leva à pessoa | É o portão da prévia |
| Inventar números e textos de interface | Só número e frase com fonte no núcleo verificado | `politica/alegacoes.md` |

Objetos herói que servem (escolha um por cena, com sentido para a pauta): gôndola com etiqueta de preço sem marca, frasco âmbar sem rótulo, lupa sobre um rótulo genérico (regulação), folha, grão, gota, balança de granel, caixa de transporte, crachá da feira girando, planta do pavilhão em relevo, estande em miniatura, carimbo de documento oficial, calendário com a data da feira, gráfico de barras em vidro (mercado). Nunca: cápsula ou pílula sugerindo efeito no corpo, corpo humano, antes e depois, embalagem de marca real que não autorizou.

Regras que valem sempre: nada de travessão em legenda ou título; legenda de uma linha, em português do Brasil, na área segura acima da interface do Instagram; nada entra deslizando sem física (mola, queda, giro que desacelera); toda peça passa pelo checador de design e pelo Revisor antes da sala.

## Prompt 1: motion de notícia ou serviço (sem pessoa)

Use para pauta com dado, ato oficial, mercado ou serviço ao lojista.

```
Papel: você é motion designer sênior. Faça um vídeo vertical 1080x1920, 30 fps, de [15 a 25] s, para o Instagram da Naturaltech, a partir do núcleo verificado em [caminho do nucleo-verificado.md].

Fase 1, sem código: leia o núcleo e o briefing. Escreva uma bíblia curta: paleta pelos pares do guia de cor (base creme #FAF4E6, um acento entre roxo #792D80, rosa #D12E80 e verde lima #E5F160), luz de estúdio suave, materiais (vidro fosco, cerâmica, papel kraft, metal escovado), tipografia Archivo largura 75% peso 800 em caixa alta. Planeje de 4 a 6 cenas de 3 a 5 s: gancho com a pergunta da persona, o fato com a fonte, o que fazer, CTA. Um objeto herói por cena, da lista de objetos do cofre, ligado ao assunto.

Fase 2, pare para aprovação: renderize um quadro-chave por cena em 1080x1920, confira cada um em tamanho cheio (texto cortado, sobreposição, área segura, contraste) e mande ao Editor-chefe na sala com uma linha por cena. Espere.

Fase 3, depois de aprovado: escreva o roteiro de batidas com tempos. Molas em vez de tweens lineares: objeto pesado 0,9 a 1,2 Hz com amortecimento 0,55 a 0,8; selo e etiqueta 2,0 a 2,6 Hz com 0,38 a 0,5. Texto sobe palavra por palavra saindo de um desfoque de 8 a 22 px, escalonado de 30 a 90 ms. Nada parado: deriva lenta, empurrão de câmera, grão animado. Transição de corte pensada (empurrão para dentro do objeto, varredura com borrão direcional), nunca fusão simples. Fonte do dado no rodapé da cena em que ele aparece. Logo horizontal no fim.

Técnico: HyperFrames (Apache-2.0) ou Remotion, com o Chrome de /opt/openmausbot-browser/chrome. Quadros a partir de frame(t), determinísticos. Antes do render final, folha de contato a cada 0,4 s em 1/4 da resolução. Render com ffmpeg libx264 crf 17, yuv420p, faststart; confira com ffprobe.

Entrega: MP4, folha de contato, roteiro de batidas em cinco linhas e custo da tarefa.
```

## Prompt 2: cabeça falante com tipografia e 3D

Use com as entrevistas de expositor e palestra do acervo (`acervo/inventario.md`) ou vídeo gravado na feira.

```
Papel: motion designer e editor sênior. Transforme o vídeo [arquivo] em reel vertical 1080x1920 de [20 a 40] s para a Naturaltech.

Passo 1: inspecione o arquivo (resolução, fps, duração, áudio). Transcreva com marcação de tempo por palavra. Se não houver ferramenta de transcrição, pare e peça a transcrição; nunca adivinhe a fala. Ache o gancho, os números e as frases fortes e os pontos de corte.

Passo 2: plano de 6 a 8 tomadas de 2 a 3 s, alternando: (A) palavra grande atrás de quem fala, com a pessoa recortada por cima, legível; (B) objeto 3D da lista do cofre orbitando a pessoa, metade atrás, metade na frente; (C) punch-in com a frase ao lado; (D) cena só 3D com o objeto herói enquanto a fala continua; (E) cartão final com CTA. Cite o nome e o cargo de quem fala na primeira tomada.

Visual: fundo e grade pelo guia de cor da Naturaltech, nunca preto neon. Palavras grandes em Archivo largura 75% peso 900; rótulos pequenos em Google Sans; legenda de uma linha, branca com sombra seca, sempre acima da interface. Correção de cor leve, pele natural.

Recorte da pessoa: modelo de segmentação se houver; senão GrabCut com prioridades espaciais, máscara herdada do quadro anterior, filtro guiado. Confira bordas em zoom em quadros seguidos.

Pare com 6 quadros de estilo e mande ao Editor-chefe. Depois de aprovado, anime com molas e expo-out, cortes com zoom-blur de 0,2 s e um risco de luz na cor de acento. Áudio original intacto.

Checagem: legenda bate com o áudio, nenhuma palavra ilegível, nada atravessando o rosto, recorte sem tremor, arquivo com resolução, fps e áudio certos. Diga com clareza o que não conseguiu fazer.
```

## Prompt 3: peça herói (lançamento, abertura de credenciamento, contagem regressiva)

Só com aprovação da pessoa, porque custa caro em render e cota.

```
Faça um filme vertical 1080x1920 (master 2160x3840 se aprovado) de 25 a 35 s para [marco do calendário, por exemplo abertura do credenciamento da Naturaltech 2027], com a identidade Naturaltech.

Preencha: NOME: Naturaltech. UMA LINHA: [frase aprovada pelo Editor-chefe]. COR DE ACENTO: [rosa #D12E80 ou verde lima #E5F160]. FUNDO: claro, creme #FAF4E6. SÍMBOLO HERÓI: o bloco rosa da marca em 3D, com cantos e espessura do logo. AMBIENTE: planta do pavilhão em relevo, com pontos finos e bordas com brilho. TRÊS DESTAQUES, cada um com um objeto: [por exemplo, compradores qualificados e crachá; rodadas de negócio e mesa de reunião; palestras e microfone]. FRASE FINAL e CTA: [aprovados], com o site da feira.

Storyboard de seis cenas como no original (despertar, herói, três destaques, saída), com o símbolo montando peça por peça com mola, o nome entrando letra por letra saindo do desfoque e o cursor apertando o botão do CTA. Para cada destaque, invente um detalhe próprio que não está na lista.

Pare com seis quadros de estilo. Só depois, anime, confira os cortes em tamanho cheio e entregue master e cópia leve. Datas, números e nomes de palestrante só com confirmação registrada no cartão.
```

## Prompt 4: desenho de som

```
Faça o desenho de som do vídeo [arquivo] com a biblioteca de efeitos [pasta]. Mantenha imagem e tempo. Assista inteiro e ouça cada efeito antes de escolher; trate a biblioteca como acervo, não como lista a cumprir. Um gesto, um som: se vários elementos se movem juntos, um efeito só. Sincronize a parte que importa do som com o quadro do movimento (clique no quadro em que o botão afunda, impacto onde o movimento para). Mixe pela clareza: a voz é a referência, efeito entra baixo e sobe só até o movimento ler. Pico real até -1 dBTP, sem comprimir a mixagem para soar mais alto. Entregue o vídeo mixado e um WAV só com os efeitos, alinhado do 00:00.
```

Biblioteca de efeitos: enquanto não houver chave da ElevenLabs, use os efeitos sintetizados do plugin claude-animation e os da skill media-use do HyperFrames, sempre com licença registrada. Voz: Kokoro local (pf_dora, pm_alex, pm_santa) em teste; ElevenLabs na versão final.

## Higgsfield ou kie.ai

Fica como acabamento, não como motor: cena de apoio (b-roll) gerada a partir de foto real, em peça herói ou perene, com a política de imagem do cofre. Nunca para texto, logo ou dado, que saem pelo código. Chave no Cofre do Mausbot como HIGGSFIELD_API_KEY, com teto de gasto por peça registrado no cartão.

Alternativa mais barata para o mesmo papel de acabamento: kie.ai, revendedor de API com créditos pré-pagos (1 crédito por volta de US$ 0,005, tarefa que falha não é cobrada). Kling 3.0 a partir de cerca de US$ 0,08 por segundo. Usar no teste lado a lado com o Higgsfield antes de escolher; é intermediário, então conferir termos de uso comercial e não mandar foto de pessoa identificável sem autorização. Chave como KIE_API_KEY.

Imagem estática gerada (fundo, textura, objeto de feira): gpt-image-2.6-flare. O gpt-image-2 sai do ar em 10/02/2027, no meio da campanha, então não usar. Nunca gerar foto que pareça registro real da feira, de expositor ou de pessoa: foto de feira é do acervo.

<!-- timeline -->
- **2026-12-04** | kie.ai como alternativa de acabamento; troca do gpt-image-2 pelo 2.6 por causa da aposentadoria; motor de variáveis em `gerador-de-prompt.md`.
- **2026-12-03** | criado a partir do documento de prompts premium enviado pelo Pedro.
