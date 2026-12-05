/**
 * A escolha de personagem, entre o menu e a partida. Cada lado escolhe um
 * lutador da lista (`roster`); pode ser o mesmo dos dois lados.
 *
 * A dois, cada jogador escolhe com as suas teclas e ao mesmo tempo:
 *   jogador 1  A / D para mudar, J ou Enter para confirmar
 *   jogador 2  ← / → para mudar, 1 para confirmar
 * Contra o computador e no treino, o jogador 1 escolhe os dois: primeiro o
 * seu, depois o adversário (com A / D ou com as setas).
 *
 * O Backspace desfaz a última escolha confirmada; sem nenhuma, volta ao menu.
 */

const KEYS = {
  // O Enter e o NumpadEnter são também o botão A do comando de cada um.
  p1: { left: ['KeyA'], right: ['KeyD'], confirm: ['KeyJ', 'Enter'] },
  p2: { left: ['ArrowLeft'], right: ['ArrowRight'], confirm: ['Digit1', 'Numpad1', 'NumpadEnter'] },
  // Quem escolhe sozinho pode usar as duas mãos.
  solo: {
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    confirm: ['KeyJ', 'Enter', 'NumpadEnter', 'Digit1', 'Numpad1'],
  },
  back: ['Backspace'],
};

/** Ticks com os dois prontos antes de a partida começar, para se ver o "PRONTO". */
const START_DELAY = 30;

/** A cor de cada lado, como na lista de comandos da pausa. */
const SIDE_COLORS = ['#ff4d6d', '#4da3ff'];

/** O sprite grande de cada personagem, o mesmo dos retratos do HUD. */
const PORTRAIT_SPRITE = '9000,1';

/** Quem joga por cada lado, em cada modo. */
const SIDE_LABELS = {
  cpu: ['JOGADOR 1', 'COMPUTADOR'],
  '2p': ['JOGADOR 1', 'JOGADOR 2'],
  training: ['JOGADOR 1', 'BONECO'],
};

/** A marca do lado direito na lista, em cada modo. */
const RIVAL_TAGS = { cpu: 'CPU', '2p': '2P', training: 'BONECO' };

export class CharacterSelect {
  /**
   * `roster` é a lista de lutadores: { name, atlas }, em que `atlas` é o
   * CharacterAtlas de onde sai o retrato (pode ser null).
   */
  constructor({ input, width, height, roster }) {
    this.input = input;
    this.width = width;
    this.height = height;
    this.roster = roster;
    this.mode = '2p';
    /** O lutador onde está o cursor de cada lado (índices do `roster`). */
    this.cursors = [0, Math.min(1, roster.length - 1)];
    this.confirmed = [false, false];
    this.readyTicks = 0;
    this.held = {};
  }

  /** As escolhas: o índice no `roster` do lutador de cada lado. */
  get picks() {
    return [...this.cursors];
  }

  /** A dois, cada um escolhe o seu; senão, o jogador 1 escolhe os dois. */
  get solo() {
    return this.mode !== '2p';
  }

  /** Abre o ecrã para o modo dado. Os cursores ficam nas escolhas da vez anterior. */
  begin(mode) {
    this.mode = mode;
    this.confirmed = [false, false];
    this.readyTicks = 0;
    // As teclas que já estavam em baixo (o Enter do menu) não contam.
    this.held = new Proxy({}, { get: (target, key) => target[key] ?? true });
  }

  /** Verdadeiro só no tick em que alguma das teclas vai abaixo. */
  pressed(name, codes) {
    const down = codes.some((code) => this.input.isPressed(code));
    const fresh = down && !this.held[name];
    this.held[name] = down;
    return fresh;
  }

  /** Muda o cursor de um lado e confirma-o, com as teclas dadas. */
  steer(side, keys, tag) {
    const count = this.roster.length;
    if (this.pressed(`${tag}left`, keys.left)) this.cursors[side] = (this.cursors[side] - 1 + count) % count;
    if (this.pressed(`${tag}right`, keys.right)) this.cursors[side] = (this.cursors[side] + 1) % count;
    if (this.pressed(`${tag}confirm`, keys.confirm)) this.confirmed[side] = true;
  }

  /** Um tick. Devolve 'start' quando os dois estão escolhidos, 'back' para o menu, ou null. */
  update() {
    if (this.pressed('back', KEYS.back)) {
      // Desfaz primeiro o adversário (o último a ser escolhido sozinho).
      const side = this.confirmed[1] ? 1 : this.confirmed[0] ? 0 : null;
      if (side === null) return 'back';
      this.confirmed[side] = false;
      this.readyTicks = 0;
      return null;
    }

    if (this.confirmed[0] && this.confirmed[1]) {
      this.readyTicks += 1;
      return this.readyTicks >= START_DELAY ? 'start' : null;
    }

    if (this.solo) {
      const side = this.confirmed[0] ? 1 : 0;
      this.steer(side, KEYS.solo, 'solo');
    } else {
      if (!this.confirmed[0]) this.steer(0, KEYS.p1, 'p1');
      if (!this.confirmed[1]) this.steer(1, KEYS.p2, 'p2');
    }
    return null;
  }

  /** Se o lado ainda está a escolher (para o destacar). */
  isChoosing(side) {
    if (this.confirmed[side]) return false;
    return this.solo ? side === (this.confirmed[0] ? 1 : 0) : true;
  }

  draw(ctx) {
    const { width, height } = this;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = 'italic 900 44px sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#0c0d11';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText('ESCOLHE O LUTADOR', width / 2, 54);
    ctx.fillText('ESCOLHE O LUTADOR', width / 2, 54);

    for (const side of [0, 1]) this.drawSide(ctx, side);
    this.drawRoster(ctx);

    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#c9cad2';
    ctx.textAlign = 'center';
    ctx.fillText(this.hint, width / 2, height - 24);
    ctx.restore();
  }

  get hint() {
    if (this.solo) {
      const who = this.confirmed[0] ? 'o adversário' : 'o teu lutador';
      return `A / D ou ← / → para escolher ${who}  ·  J ou Enter confirma  ·  Backspace volta`;
    }
    return 'Jogador 1: A / D e J  ·  Jogador 2: ← / → e 1  ·  Backspace volta';
  }

  /** O retrato grande do lutador de um lado, o nome e quem o joga. */
  drawSide(ctx, side) {
    const { width, height } = this;
    const fighter = this.roster[this.cursors[side]];
    const color = SIDE_COLORS[side];
    const center = side === 0 ? width * 0.22 : width * 0.78;
    const choosing = this.isChoosing(side);
    const box = { width: 300, height: 330, bottom: height - 110 };

    // O retrato, a encher a caixa sem a deformar; o da direita olha para o centro.
    const sprite = fighter.atlas?.sprites[PORTRAIT_SPRITE];
    if (sprite) {
      const [page, sx, sy, w, h] = sprite;
      const scale = Math.min(box.width / w, box.height / h);
      ctx.save();
      ctx.translate(center, box.bottom);
      if (side === 1) ctx.scale(-1, 1);
      ctx.globalAlpha = choosing || this.confirmed[side] ? 1 : 0.55;
      ctx.drawImage(fighter.atlas.images[page], sx, sy, w, h, (-w * scale) / 2, -h * scale, w * scale, h * scale);
      ctx.restore();
    }

    ctx.textAlign = 'center';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(SIDE_LABELS[this.mode]?.[side] ?? '', center, 112);

    ctx.font = 'italic 900 38px sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#0c0d11';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(fighter.name, center, box.bottom + 34);
    ctx.fillText(fighter.name, center, box.bottom + 34);

    ctx.font = 'italic 900 20px sans-serif';
    if (this.confirmed[side]) {
      ctx.fillStyle = '#ffd84a';
      ctx.fillText('PRONTO', center, box.bottom + 66);
    } else if (choosing) {
      // A piscar, para se ver de quem é a vez.
      const blink = Math.floor(performance.now() / 400) % 2 === 0;
      ctx.fillStyle = blink ? color : '#ffffff';
      ctx.fillText('◀  ESCOLHE  ▶', center, box.bottom + 66);
    }
  }

  /** A lista ao meio, com uma caixa por lutador e as marcas de quem está em cada uma. */
  drawRoster(ctx) {
    const { width, height } = this;
    const slot = 84;
    const gap = 16;
    const top = height / 2 - ((this.roster.length * (slot + gap)) - gap) / 2;
    const left = width / 2 - slot / 2;

    this.roster.forEach((fighter, index) => {
      const y = top + index * (slot + gap);
      ctx.fillStyle = 'rgba(20, 22, 30, 0.9)';
      ctx.fillRect(left, y, slot, slot);

      // O retrato pequeno: a cara, na parte de cima do sprite.
      const sprite = fighter.atlas?.sprites[PORTRAIT_SPRITE];
      if (sprite) {
        const [page, sx, sy, w, h] = sprite;
        const scale = slot / w;
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, y, slot, slot);
        ctx.clip();
        ctx.drawImage(fighter.atlas.images[page], sx, sy, w, h, left, y - h * scale * (fighter.faceTop ?? 0.25), w * scale, h * scale);
        ctx.restore();
      } else {
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(fighter.name, width / 2, y + slot / 2);
      }

      // A moldura de cada lado que está neste lutador: vermelha por fora,
      // azul por dentro (se estiverem os dois).
      for (const side of [0, 1]) {
        if (this.cursors[side] !== index) continue;
        const inset = side === 0 ? 0 : 5;
        ctx.lineWidth = 4;
        ctx.strokeStyle = SIDE_COLORS[side];
        ctx.strokeRect(left + inset + 2, y + inset + 2, slot - inset * 2 - 4, slot - inset * 2 - 4);

        ctx.font = 'italic 900 16px sans-serif';
        ctx.fillStyle = SIDE_COLORS[side];
        ctx.textAlign = side === 0 ? 'right' : 'left';
        const tag = side === 0 ? '1P' : RIVAL_TAGS[this.mode] ?? '2P';
        ctx.fillText(tag, side === 0 ? left - 10 : left + slot + 10, y + slot / 2);
      }
    });
  }
}
