/**
 * O modo de treino: o Kaneki contra um boneco, sem relógio nem rounds.
 * Ninguém morre (a vida não desce abaixo de 1) e, acabado um combo, a vida
 * dos dois volta a encher. Um painel mostra o dano e os golpes de cada
 * combo, e umas teclas que os lutadores não usam mudam as opções:
 *
 *   T  o que o boneco faz: parado, a defender, a saltar, o computador, ou o
 *      jogador 2 (com as teclas dele)
 *   Y  energia infinita para os dois
 *   H  mostra as caixas de colisão
 *   R  volta a pôr os dois no sítio do início
 */

const DESIGN_WIDTH = 1280;

/** O que o boneco pode fazer, pela ordem em que o T as percorre. */
export const DUMMY_MODES = [
  { id: 'stand', label: 'parado' },
  { id: 'crouch', label: 'a defender' },
  { id: 'jump', label: 'a saltar' },
  { id: 'cpu', label: 'computador' },
  { id: 'player', label: 'jogador 2' },
];

const KEYS = { dummy: 'KeyT', power: 'KeyY', boxes: 'KeyH', reset: 'KeyR' };

/** Ticks depois de um combo até a vida voltar a encher. */
const REFILL_DELAY = 60;
/** De quantos em quantos ticks o boneco salta, no modo "a saltar". */
const JUMP_EVERY = 50;

export class Training {
  /** `input` é o InputHandler do jogo; `width` a largura do canvas. */
  constructor({ input, width }) {
    this.input = input;
    this.scale = width / DESIGN_WIDTH;
    this.dummy = 0;
    this.infinitePower = true;
    this.showBoxes = false;
    // As teclas de opção só contam no momento em que vão abaixo.
    this.held = {};
    this.clock = 0;
    this.fighters = [];
  }

  get dummyMode() {
    return DUMMY_MODES[this.dummy].id;
  }

  /** Lutadores novos (um combate novo): ninguém morre e as contas recomeçam. */
  attach(fighters) {
    this.fighters = fighters.map((fighter) => {
      fighter.immortal = true;
      return {
        fighter,
        lastHealth: fighter.health,
        comboStart: fighter.health,
        comboDamage: 0,
        comboHits: 0,
        last: null,
        idle: 0,
      };
    });
  }

  /** Lê as teclas de opção. Devolve true se for para pôr os lutadores no início. */
  readKeys() {
    const pressed = (name) => {
      const down = this.input.isPressed(KEYS[name]);
      const fresh = down && !this.held[name];
      this.held[name] = down;
      return fresh;
    };

    if (pressed('dummy')) this.dummy = (this.dummy + 1) % DUMMY_MODES.length;
    if (pressed('power')) this.infinitePower = !this.infinitePower;
    if (pressed('boxes')) this.showBoxes = !this.showBoxes;
    return pressed('reset');
  }

  /**
   * As teclas do boneco neste tick: as do modo escolhido. `held` são as do
   * jogador 2 e `ai` a máquina, para os modos que os usam.
   */
  dummyInput(held, ai) {
    switch (this.dummyMode) {
      case 'crouch': return { down: true };
      case 'jump': return { jump: this.clock % JUMP_EVERY === 0 };
      case 'cpu': return ai.next();
      case 'player': return held;
      default: return {};
    }
  }

  /** Um tick: as contas dos combos, a vida a voltar e a energia cheia. */
  update() {
    this.clock += 1;

    for (const entry of this.fighters) {
      const { fighter } = entry;
      fighter.showBoxes = this.showBoxes;
      if (this.infinitePower && fighter.maxPower) fighter.power = fighter.maxPower;

      // Um combo começa no primeiro golpe que lhe tira vida sem estar já
      // atordoado; vai somando enquanto ele não recuperar.
      const lost = entry.lastHealth - fighter.health;
      if (lost > 0) {
        if (fighter.comboHits <= 1) entry.comboStart = entry.lastHealth;
        entry.comboDamage = entry.comboStart - fighter.health;
        entry.comboHits = fighter.comboHits;
      }

      if (fighter.isInCombo) {
        entry.idle = 0;
      } else {
        // Acabado o combo, fica registado e, um pouco depois, a vida enche.
        if (entry.comboDamage > 0) {
          entry.last = { damage: entry.comboDamage, hits: entry.comboHits, max: fighter.maxHealth };
          entry.comboDamage = 0;
          entry.comboHits = 0;
        }
        entry.idle += 1;
        if (entry.idle === REFILL_DELAY) fighter.health = fighter.maxHealth;
      }
      entry.lastHealth = fighter.health;
    }
  }

  /**
   * O painel do treino: uma faixa ao alto, por baixo das barras de vida,
   * com as contas dos combos ao Tanjiro e as opções. Fica acima dos
   * lutadores para não os tapar.
   */
  draw(ctx) {
    const target = this.fighters[1];
    if (!target) return;

    const current = target.comboDamage > 0
      ? { damage: target.comboDamage, hits: target.comboHits, max: target.fighter.maxHealth }
      : null;
    const format = (combo) => {
      if (!combo) return '—';
      const percent = Math.round((combo.damage / combo.max) * 100);
      return `${combo.hits} ${combo.hits === 1 ? 'golpe' : 'golpes'} · ${combo.damage.toFixed(1)} (${percent}%)`;
    };

    const center = DESIGN_WIDTH / 2;
    const top = 112;
    const width = 760;

    ctx.save();
    ctx.scale(this.scale, this.scale);
    ctx.fillStyle = 'rgba(8, 9, 14, 0.72)';
    ctx.fillRect(center - width / 2, top, width, 70);
    ctx.textBaseline = 'middle';

    // Primeira linha: as contas dos combos.
    ctx.textAlign = 'left';
    ctx.font = 'italic 900 20px sans-serif';
    ctx.fillStyle = '#ffd84a';
    ctx.fillText('TREINO', center - width / 2 + 16, top + 22);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`Combo agora: ${format(current)}`, center - width / 2 + 120, top + 22);
    ctx.fillText(`Último: ${format(target.last)}`, center + 70, top + 22);

    // Segunda: as opções e as teclas que as mudam.
    ctx.textAlign = 'center';
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#c9cad2';
    const options = [
      `T boneco: ${DUMMY_MODES[this.dummy].label}`,
      `Y energia infinita: ${this.infinitePower ? 'sim' : 'não'}`,
      `H caixas: ${this.showBoxes ? 'sim' : 'não'}`,
      'R início',
      'Backspace menu',
    ];
    ctx.fillText(options.join('   ·   '), center, top + 50);
    ctx.restore();
  }
}
