# Widget da Palavrinha no iPhone 🐳

Um widget para a Tela de Início (e a Tela de Bloqueio) que mostra uma palavrinha da
Manu sorteada entre as que já estão no app: a imagem à esquerda e a palavra à direita,
com as mesmas cores do site. Tocar no widget abre o site.

Ele roda no **Scriptable**, um app gratuito que transforma um script em widget. Não precisa
de Xcode, de conta de desenvolvedor da Apple nem de publicar nada na App Store.

## Instalar (uma vez só)

1. Instale o **Scriptable** pela App Store (é gratuito).
2. Abra o arquivo [`palavrinhas-widget.js`](palavrinhas-widget.js) aqui no GitHub, toque em
   **Raw** e copie todo o texto.
3. No Scriptable, toque em **+**, cole o texto e dê o nome **Palavrinhas** ao script
   (toque no título lá em cima). Toque em ▶︎ para ver uma prévia.
4. Na Tela de Início, segure o dedo num espaço vazio → **Editar** → **Adicionar Widget** →
   **Scriptable** → escolha o tamanho **médio** (o da imagem + palavra lado a lado) →
   **Adicionar Widget**.
5. Toque no widget ainda no modo de edição (ou segure → **Editar Widget**) e em **Script**
   escolha **Palavrinhas**.

Também funciona nos tamanhos pequeno (imagem em cima, palavra embaixo) e grande, e na
Tela de Bloqueio (só o texto).

## Como funciona a atualização

- A cada atualização o widget sorteia uma palavrinha nova (sem repetir a anterior).
- Quem decide **quando** atualizar é o próprio iOS. O script pede uma nova a cada
  **1 hora** (`REFRESH_MINUTES` no começo do arquivo), mas o iPhone pode demorar mais,
  principalmente com pouca bateria ou se o widget for pouco visto. Não dá para forçar
  algo como "a cada minuto".
- Palavras novas criadas no site aparecem sozinhas: o widget lê o `palavras.json` direto
  deste repositório a cada atualização.
- A lista e as imagens ficam guardadas no iPhone, então sem internet ele continua
  sorteando entre as palavras que já conhece.

## Deixar com a letra do site (opcional)

O site usa a fonte *Caveat Brush*. Por padrão o widget usa a fonte arredondada do iPhone,
que sempre existe. Se quiser a mesma letra:

1. Instale a fonte no iPhone com um app de fontes (por exemplo o **Fontcase**, gratuito),
   usando o arquivo `CaveatBrush-Regular.ttf` do Google Fonts.
2. No script, troque `const CUSTOM_FONT = null;` por
   `const CUSTOM_FONT = 'CaveatBrush-Regular';`.

Se a fonte não estiver instalada, o iPhone usa a letra padrão.

## Atualizar o script

Quando este arquivo mudar no repositório, repita o passo 2 e cole por cima do texto
antigo no Scriptable. O widget continua no lugar.
