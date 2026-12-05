/**
 * Quem joga pelo adversário.
 *
 * Não mexe no lutador: devolve, a cada tick, as "teclas" que um jogador
 * estaria a premir, e o lutador trata-as como trataria as de um teclado. Por
 * isso tudo o que vale para o jogador vale para ele — os combos só encadeiam
 * se o golpe acertar, só ataca quando pode, e assim por diante.
 *
 * O comportamento é simples: aproxima-se, ataca quando chega ao alcance,
 * tenta continuar o combo se acertou, e de vez em quando recua ou salta.
 */

/** Distância (px) a que os golpes dele chegam; mais longe do que isto, aproxima-se. */
const REACH = 150;

/** A partir daqui está longe: em vez de andar, pode correr. */
const FAR = 380;

/** Ticks entre decisões: [mínimo, máximo]. Mais baixo = mais agressivo. */
const THINK_TICKS = [14, 34];

/** Probabilidades de cada decisão, quando se aplicam. */
const CHANCE = {
  dashWhenFar: 0.45,
  jumpIn: 0.1,
  retreat: 0.12,
  continueCombo: 0.7,
  idle: 0.15,
  // Com energia para isso: carregar ao longe, e os especiais ao alcance.
  charge: 0.35,
  special: 0.3,
  ultimate: 0.6,
  hinokami: 0.25,
  // Com a Dança, ao longe: atirar a espada (raro, como no original).
  throwSword: 0.08,
  // Sem espada: ir buscá-la, e apanhá-la quando está ao pé dela.
  fetchSword: 0.6,
  pickUpSword: 0.5,
  // Defender um golpe do jogador que comece perto dele.
  guard: 0.35,
};

/** Ticks que fica em guarda quando decide defender (baixo premido). */
const GUARD_TICKS = 24;
/** Até que distância (px) defende um golpe que o jogador comece. */
const GUARD_RANGE = REACH + 90;

/** Sem espada, o computador recupera-a sozinho passado este tempo (20 s), como no original. */
const SWORD_RETURN_TICKS = 1200;
const SWORD_THROW_POWER = 500;

/** Energia de um especial, e ticks que fica a carregar de cada vez. */
const SPECIAL_POWER = 1000;
const SUPER_POWER = 2000;
const CHARGE_TICKS = 50;

/** Com que frequência escolhe cada botão. */
const BUTTONS = ['a', 'a', 'a', 'b', 'b', 'c'];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = ([low, high]) => low + Math.floor(Math.random() * (high - low + 1));

export class EnemyAi {
  constructor({ fighter, target }) {
    this.fighter = fighter;
    this.target = target;

    /** Desligada, o adversário fica parado: dá jeito para treinar combos. */
    this.enabled = true;

    // As teclas já decididas para os próximos ticks, e o que fazer quando
    // acabarem: andar para um lado até à próxima decisão.
    this.queue = [];
    this.walk = 0;
    this.wait = 0;
    this.lastButton = 'a';
    /** A andar até à espada, sem parar ao chegar ao alcance do jogador. */
    this.fetching = false;
    /** O golpe do jogador já visto, para decidir defender uma vez por golpe. */
    this.seenMove = 0;
  }

  /** As teclas deste tick. */
  next() {
    if (!this.enabled || this.target.isDefeated || this.fighter.isDefeated) return {};

    if (this.shouldGuard()) {
      this.queue = Array.from({ length: GUARD_TICKS }, () => ({ down: true }));
    }

    if (this.queue.length > 0) return this.queue.shift();

    const { fighter, target } = this;
    const gap = (target.position.x + target.width / 2) - (fighter.position.x + fighter.width / 2);
    const toward = Math.sign(gap) || 1;
    const distance = Math.abs(gap);

    // A meio de um golpe que acertou: carrega outra vez para o combo seguir.
    if (fighter.move) {
      if (fighter.moveHit && this.wait <= 0 && Math.random() < CHANCE.continueCombo) {
        this.press(this.lastButton);
        this.wait = 6;
      }
      this.wait -= 1;
      return {};
    }

    // Sem espada há 20 s: volta-lhe sozinha.
    if (fighter.isSwordless && fighter.swordlessTicks >= SWORD_RETURN_TICKS) fighter.recoverSword?.();

    this.wait -= 1;
    // A caminho da espada: ao chegar, apanha-a.
    if (this.fetching && fighter.canPickUpSword) {
      this.fetching = false;
      this.wait = 0;
      this.press('c');
      return {};
    }
    if (this.wait > 0) return this.fetching ? this.direction(this.walk) : this.hold(this.walk);

    // Hora de decidir.
    this.wait = between(THINK_TICKS);
    this.walk = 0;
    this.fetching = false;

    // Sem espada: apanha-a se estiver ao pé dela; se estiver no chão, vai lá.
    if (fighter.isSwordless) {
      if (fighter.canPickUpSword && Math.random() < CHANCE.pickUpSword) {
        this.press('c');
        return {};
      }
      const { sword } = fighter;
      if (sword?.phase === 'ground' && Math.random() < CHANCE.fetchSword) {
        const gap = sword.x - (fighter.position.x + fighter.width / 2);
        const side = Math.sign(gap);
        if (side) {
          // Anda até lá de uma vez (a um passo de distância chega para a apanhar).
          const step = fighter.constants.walk * fighter.unit;
          this.walk = side;
          this.fetching = true;
          this.wait = Math.min(90, Math.ceil(Math.abs(gap) / step));
          return this.direction(side);
        }
      }
    }

    // Com o jogador no chão ou a levantar-se, espera: não há em quem bater.
    if (target.downTicks > 0 || target.isFalling) return {};
    if (Math.random() < CHANCE.idle) return {};

    // Com a Dança, ao longe e com a espada na mão: atira-a.
    const canThrow = fighter.isHinokami && !fighter.isSwordless
      && fighter.power >= SWORD_THROW_POWER && distance > REACH;
    if (canThrow && Math.random() < CHANCE.throwSword) {
      this.queue.push(this.direction(toward));
      this.press('s', { down: true });
      return {};
    }

    if (distance > REACH) {
      // Longe e sem a barra cheia: aproveita para respirar.
      if (distance > FAR && fighter.power < fighter.maxPower && Math.random() < CHANCE.charge) {
        for (let i = 0; i < CHARGE_TICKS; i++) this.queue.push({ s: true });
        return {};
      }
      if (distance > FAR && Math.random() < CHANCE.dashWhenFar) {
        // Corre: a tecla fica em baixo até chegar perto.
        const ticks = Math.min(40, Math.ceil((distance - REACH) / 30));
        for (let i = 0; i < ticks; i++) this.queue.push({ ...this.direction(toward), dash: true });
        return {};
      }
      if (Math.random() < CHANCE.jumpIn) {
        this.queue.push({ ...this.direction(toward), jump: true }, this.direction(toward));
        return {};
      }
      this.walk = toward;
      return this.hold(toward);
    }

    if (Math.random() < CHANCE.retreat) {
      this.walk = -toward;
      this.wait = 18;
      return this.hold(-toward);
    }

    // Ao alcance, com energia: o ultimate se a barra estiver cheia, senão
    // um dos especiais.
    const canUltimate = fighter.power >= fighter.maxPower && Math.random() < CHANCE.ultimate;
    const canSpecial = fighter.power >= SPECIAL_POWER && Math.random() < CHANCE.special;
    if (canUltimate) {
      // Um dos dois ultimates: os cortes, ou o dragão de água.
      this.queue.push(this.direction(toward));
      this.press(Math.random() < 0.5 ? 'i' : 'b', { down: true });
      return {};
    }
    // A Dança do Deus do Fogo, se ainda não a ligou e tem energia para isso.
    if (!fighter.isHinokami && fighter.power >= SPECIAL_POWER && Math.random() < CHANCE.hinokami) {
      this.press('a', { down: true });
      return {};
    }
    if (canSpecial) {
      // Um dos especiais que a energia der, à sorte: [botão, o que segura].
      const options = [
        ['i', {}],
        ['i', { up: true }],
        ['i', this.direction(toward)],
        ['b', { up: true }],
        ['b', this.direction(toward)],
        ['c', { down: true }],
        ['c', this.direction(toward)],
      ];
      if (fighter.power >= SUPER_POWER) options.push(['c', { up: true }]);

      const [button, modifier] = pick(options);
      this.queue.push(this.direction(toward));
      this.press(button, modifier);
      return {};
    }

    // Ao alcance: vira-se para o jogador e ataca.
    this.lastButton = pick(BUTTONS);
    this.queue.push(this.direction(toward));
    this.press(this.lastButton);
    return {};
  }

  /**
   * Se defende agora: quando o jogador começa um golpe perto dele e ele está
   * livre e no chão. Decide uma vez por golpe, à sorte.
   */
  shouldGuard() {
    const { fighter, target } = this;
    const moveId = target.move ? target.moveId : 0;
    const fresh = moveId !== 0 && moveId !== this.seenMove;
    this.seenMove = moveId;
    if (!fresh || fighter.move || !fighter.isOnGround || fighter.isLocked) return false;

    const gap = Math.abs((target.position.x + target.width / 2) - (fighter.position.x + fighter.width / 2));
    return gap <= GUARD_RANGE && Math.random() < CHANCE.guard;
  }

  direction(side) {
    return side > 0 ? { right: true } : side < 0 ? { left: true } : {};
  }

  /** Anda para um lado, mas pára ao chegar ao alcance. */
  hold(side) {
    if (side === 0) return {};

    const { fighter, target } = this;
    const gap = (target.position.x + target.width / 2) - (fighter.position.x + fighter.width / 2);
    const approaching = Math.sign(gap) === side;
    if (approaching && Math.abs(gap) <= REACH) return {};
    return this.direction(side);
  }

  /** Prime um botão: dois ticks em baixo e um solto, como um toque. */
  press(button, extra = {}) {
    this.queue.push({ ...extra, [button]: true }, { ...extra, [button]: true }, {});
  }
}
