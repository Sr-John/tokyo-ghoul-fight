import { hold, opponentGap, strike } from './kanekiSupers.js';

/**
 * O agarrão do Kaneki: A / D + O colado ao adversário. Estica o braço e, se
 * o apanhar, segura-o, dá-lhe duas joelhadas e atira-o ao chão. É um
 * agarrão: a guarda não o pára, e é assim que se abre quem só defende.
 *
 * O pacote não traz um agarrão normal (só o do Half Kill, que é um super):
 * as animações 800 e 805 montam-se no Kaneki.js com os frames do Half Kill
 * (os sprites 213), e os toques do 805 dão-se a direito, como os dos supers,
 * com o adversário preso à frente dele.
 */

/** Até onde chega, entre os corpos, nas medidas do MUGEN. */
const GRAB_REACH = 22;

/**
 * Só agarra quem está de pé, no chão, perto e fora de um combo: um agarrão
 * a meio de um combo dava toques de graça.
 */
function canGrab(fighter) {
  const foe = fighter.opponent;
  if (!foe || foe.isDefeated || !foe.isOnGround || foe.isInCombo) return false;
  const bodies = (fighter.width + foe.width) / 2 / fighter.unit;
  const gap = opponentGap(fighter);
  return gap >= 0 && gap - bodies <= GRAB_REACH;
}

/** As joelhadas: o adversário fica preso, sem ser empurrado. */
const KNEE = {
  damage: 15,
  stun: 30,
  push: [0, 0],
  pause: [6, 20],
  shake: [5, 8],
  sounds: [
    { sound: [1, 34], volume: 0.35 },
    { sound: [1, 6], volume: 0.75 },
    { sound: [10, 134], volume: 0.2 },
  ],
};

/** O arremesso: atira-o para a frente e deita-o. */
const THROW = {
  damage: 50,
  stun: 25,
  push: [-6, -5],
  fall: true,
  pause: [10, 15],
  shake: [10, 15],
  sounds: [
    { sound: [1, 34], volume: 0.75 },
    { sound: [1, 33], volume: 0.6 },
    { sound: [10, 37], volume: 0.35 },
  ],
};

const grabMoves = {
  // Estica o braço. Se apanhar, passa ao 805; senão, recolhe e fica exposto.
  800: {
    action: 800,
    physics: 'S',
    stop: true,
    velocity: [
      { elem: 2, x: 2 },
      { elem: 3, x: 0 },
    ],
    sounds: [{ elem: 2, sound: [10, 103], volume: 0.6 }],
    hit: {
      unblockable: true,
      damage: 0,
      stun: 40,
      push: [0, 0],
      pause: [0, 40],
      sounds: [{ sound: [5, 7], volume: 0.5 }, { sound: [10, 53], volume: 0.75 }],
    },
    tick(fighter) {
      if (!fighter.moveHit) return;
      hold(fighter, 15);
      if (fighter.moveTime >= fighter.elemStart(3)) fighter.startMove(805);
    },
  },

  // Preso: duas joelhadas e o arremesso.
  805: {
    action: 805,
    // Ninguém lhe pega enquanto o segura (como no Half Kill).
    invulnerable: true,
    physics: 'S',
    stop: true,
    sounds: [
      { elem: 3, sound: [10, 105], volume: 0.6 },
      { elem: 6, sound: [10, 105], volume: 0.6 },
      { elem: 9, sound: [0, 2], chance: 0.5 },
      { elem: 9, sound: [10, 107] },
    ],
    tick(fighter) {
      const time = fighter.moveTime;
      const throwAt = fighter.elemStart(10);
      if (time < throwAt) hold(fighter, 15);

      const landed = (hit) => {
        if (!strike(fighter, hit)) fighter.finishMove();
      };
      if (time === fighter.elemStart(3) || time === fighter.elemStart(6)) landed(KNEE);
      if (time === throwAt) landed(THROW);
    },
  },
};

export const KANEKI_GRAB = {
  moves: grabMoves,
  commands: {
    ground: [{ input: 'b', forward: true, to: 800, when: canGrab }],
  },
};
