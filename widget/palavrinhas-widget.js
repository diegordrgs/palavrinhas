// Widget "Palavrinhas da Manu" para iPhone/iPad, feito para o app Scriptable.
// Mostra uma palavrinha sorteada entre as que já estão no app: a imagem à
// esquerda e a palavra à direita. Veja widget/README.md para instalar.
//
// icon-color: pink; icon-glyph: heart;

// ---------- Configuração ----------

const OWNER = 'diegordrgs';
const REPO = 'palavrinhas';
const SITE = `https://${OWNER}.github.io/${REPO}/`;

// De onde vêm as palavras. O primeiro é o arquivo do repositório (atualiza logo
// depois de salvar); o segundo é o site publicado, caso o primeiro falhe.
const SOURCES = [
  `https://raw.githubusercontent.com/${OWNER}/${REPO}/HEAD/public/data/`,
  `${SITE}data/`,
];

// Pedido de atualização ao iOS: é o sistema que decide a hora exata
// (normalmente entre 15 minutos e algumas horas depois deste prazo).
const REFRESH_MINUTES = 60;

// Fonte da palavra. Se você instalar a fonte "Caveat Brush" no iPhone (veja o
// README), troque para 'CaveatBrush-Regular' para ficar igualzinho ao site.
const CUSTOM_FONT = null;

// ---------- Cores do app (public/styles.css) ----------

const PAPER = new Color('#fffaf2');
const INK = new Color('#5b5160');
const INK_SOFT = new Color('#8d8391');
const CORAL = new Color('#f08a7e');

const CATEGORIES = {
  familia: { label: 'Família', stroke: '#f29aa8', bg: '#fde3e7' },
  animais: { label: 'Animais', stroke: '#7fb4e6', bg: '#dcecfa' },
  comidas: { label: 'Comidas', stroke: '#f2b862', bg: '#fdefd6' },
  outros: { label: 'Outros', stroke: '#9fd09a', bg: '#e3f4df' },
};

// ---------- Dados ----------

const fm = FileManager.local();
const cacheDir = fm.joinPath(fm.cacheDirectory(), 'palavrinhas');
if (!fm.fileExists(cacheDir)) fm.createDirectory(cacheDir, true);
const cachePath = (name) => fm.joinPath(cacheDir, name.replace(/[^\w.-]/g, '_'));

async function fetchFrom(path, as) {
  for (const base of SOURCES) {
    try {
      const req = new Request(base + path);
      req.timeoutInterval = 15;
      const res = as === 'json' ? await req.loadJSON() : await req.load();
      if (req.response.statusCode === 200) return res;
    } catch (_) {
      // Tenta a próxima fonte.
    }
  }
  return null;
}

// Lista de palavras: busca na internet e guarda uma cópia para quando estiver sem rede.
async function loadWords() {
  const file = cachePath('palavras.json');
  const fresh = await fetchFrom('palavras.json', 'json');
  if (Array.isArray(fresh)) {
    fm.writeString(file, JSON.stringify(fresh));
    return fresh;
  }
  return fm.fileExists(file) ? JSON.parse(fm.readString(file)) : [];
}

// As imagens nunca mudam de nome (cada uma tem um id próprio), então ficam em cache.
async function loadImage(path) {
  if (!path) return null;
  const file = cachePath(path);
  if (fm.fileExists(file)) return fm.readImage(file);
  const data = await fetchFrom(path, 'data');
  if (!data) return null;
  const img = Image.fromData(data);
  if (img) fm.write(file, data);
  return img;
}

// Sorteia uma palavra, evitando repetir a que apareceu da última vez.
function pickWord(words) {
  const lastFile = cachePath('ultima.txt');
  const last = fm.fileExists(lastFile) ? fm.readString(lastFile) : '';
  const pool = words.length > 1 ? words.filter((w) => String(w.id) !== last) : words;
  const word = pool[Math.floor(Math.random() * pool.length)];
  fm.writeString(lastFile, String(word.id));
  return word;
}

// Número da palavra na ordem em que foi adicionada (igual ao "nº 001" dos cards).
function numberOf(word, words) {
  const index = [...words].sort((a, b) => a.id - b.id).findIndex((w) => w.id === word.id);
  return `nº ${String(index + 1).padStart(3, '0')}`;
}

// ---------- Desenho ----------

function wordFont(size) {
  return CUSTOM_FONT ? new Font(CUSTOM_FONT, size) : Font.boldRoundedSystemFont(size);
}

// Quando a palavra não tem imagem: uma bolinha colorida com a inicial, como no site.
function initialImage(word, cat) {
  const size = 200;
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  ctx.setFillColor(new Color(cat.stroke));
  ctx.fillEllipse(new Rect(16, 16, size - 32, size - 32));
  ctx.setFillColor(new Color('#ffffff', 0.25));
  ctx.fillEllipse(new Rect(110, 40, 40, 30));
  ctx.setFont(wordFont(104));
  ctx.setTextColor(Color.white());
  ctx.setTextAlignedCenter();
  ctx.drawTextInRect(word.name.charAt(0).toUpperCase(), new Rect(0, 38, size, 130));
  return ctx.getImage();
}

function addArt(stack, image, word, cat, side) {
  const box = stack.addStack();
  box.size = new Size(side, side);
  box.backgroundColor = new Color(cat.bg);
  box.cornerRadius = 18;
  box.borderColor = new Color(cat.stroke);
  box.borderWidth = 3;
  box.centerAlignContent();
  const pic = box.addImage(image ?? initialImage(word, cat));
  pic.imageSize = new Size(side - 10, side - 10);
  pic.cornerRadius = 12;
  pic.applyFittingContentMode();
}

function addTag(stack, cat) {
  const tag = stack.addStack();
  tag.backgroundColor = new Color(cat.bg);
  tag.cornerRadius = 9;
  tag.setPadding(2, 9, 2, 9);
  const t = tag.addText(cat.label);
  t.font = Font.mediumRoundedSystemFont(11);
  t.textColor = INK;
}

function fitSize(name, base) {
  // Palavras compridas ficam menores para caber numa linha.
  if (name.length > 10) return base * 0.65;
  if (name.length > 7) return base * 0.8;
  return base;
}

// Imagem à esquerda, palavra à direita.
function addWordRow(widget, word, number, image, cat, side, showDetails) {
  const row = widget.addStack();
  row.centerAlignContent();

  addArt(row, image, word, cat, side);
  row.addSpacer(16);

  const col = row.addStack();
  col.layoutVertically();

  if (showDetails) {
    const num = col.addText(number);
    num.font = Font.semiboldRoundedSystemFont(13);
    num.textColor = new Color(cat.stroke);
    col.addSpacer(2);
  }

  const name = col.addText(word.name);
  name.font = wordFont(fitSize(word.name, 40));
  name.textColor = INK;
  name.lineLimit = 1;
  name.minimumScaleFactor = 0.5;

  if (word.caption) {
    col.addSpacer(2);
    const cap = col.addText(word.caption);
    cap.font = Font.roundedSystemFont(14);
    cap.textColor = INK_SOFT;
    cap.lineLimit = 2;
  }

  if (showDetails) {
    col.addSpacer(8);
    addTag(col, cat);
  }
  row.addSpacer();
}

function buildMedium(widget, word, number, image, cat) {
  widget.setPadding(14, 14, 14, 16);
  addWordRow(widget, word, number, image, cat, 128, true);
}

function buildSmall(widget, word, number, image, cat) {
  widget.setPadding(12, 12, 10, 12);
  const top = widget.addStack();
  top.addSpacer();
  addArt(top, image, word, cat, 92);
  top.addSpacer();

  widget.addSpacer(6);
  const nameRow = widget.addStack();
  nameRow.addSpacer();
  const name = nameRow.addText(word.name);
  name.font = wordFont(fitSize(word.name, 24));
  name.textColor = INK;
  name.lineLimit = 1;
  name.minimumScaleFactor = 0.5;
  nameRow.addSpacer();
}

function buildLarge(widget, word, number, image, cat) {
  widget.setPadding(18, 18, 18, 18);
  const head = widget.addStack();
  const num = head.addText(number);
  num.font = Font.semiboldRoundedSystemFont(15);
  num.textColor = new Color(cat.stroke);
  head.addSpacer();
  addTag(head, cat);

  widget.addSpacer();
  addWordRow(widget, word, number, image, cat, 150, false);
  widget.addSpacer();
}

// Tela de Bloqueio: só texto, o iOS pinta na cor do sistema.
function buildAccessory(widget, word, number, family) {
  if (family === 'accessoryInline') {
    widget.addText(`🐳 ${word.name}`);
    return;
  }
  const title = widget.addText(word.name);
  title.font = wordFont(family === 'accessoryCircular' ? 14 : 20);
  title.lineLimit = 1;
  title.minimumScaleFactor = 0.5;
  if (family === 'accessoryRectangular') {
    const sub = widget.addText(word.caption || number);
    sub.font = Font.roundedSystemFont(13);
    sub.lineLimit = 1;
    sub.textOpacity = 0.7;
  }
}

function buildEmpty(widget) {
  widget.setPadding(14, 14, 14, 14);
  const t = widget.addText('Nenhuma palavrinha ainda 🐳');
  t.font = wordFont(18);
  t.textColor = CORAL;
  t.centerAlignText();
}

// ---------- Montagem ----------

async function createWidget(family) {
  const words = await loadWords();
  const widget = new ListWidget();
  widget.backgroundColor = PAPER;
  widget.url = SITE;
  widget.refreshAfterDate = new Date(Date.now() + REFRESH_MINUTES * 60 * 1000);

  if (!words.length) {
    buildEmpty(widget);
    return widget;
  }

  const word = pickWord(words);
  const number = numberOf(word, words);
  const cat = CATEGORIES[word.category] ?? CATEGORIES.outros;

  if (family.startsWith('accessory')) {
    widget.backgroundColor = Color.clear();
    buildAccessory(widget, word, number, family);
    return widget;
  }

  const image = await loadImage(word.image);
  if (family === 'small') buildSmall(widget, word, number, image, cat);
  else if (family === 'large' || family === 'extraLarge') buildLarge(widget, word, number, image, cat);
  else buildMedium(widget, word, number, image, cat);
  return widget;
}

const family = config.widgetFamily ?? 'medium';
const widget = await createWidget(family);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  // Rodando dentro do Scriptable: mostra uma prévia (toque em ▶︎ de novo para sortear outra).
  await widget.presentMedium();
}
Script.complete();
