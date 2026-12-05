/**
 * Regista as teclas actualmente premidas, do teclado e dos comandos.
 *
 * Guardar o estado (em vez de reagir directamente ao evento) permite que o
 * game loop consulte o input a cada frame, o que dá movimento contínuo
 * enquanto a tecla está em baixo.
 *
 * Os comandos (a Gamepad API) não têm teclas próprias: cada um "carrega" nas
 * teclas do jogador dele (o primeiro comando ligado é o jogador 1, o segundo
 * o jogador 2). Assim o resto do jogo — menu, escolha, pausa, treino — não
 * precisa de saber que eles existem.
 */

/** Quanto o analógico tem de se inclinar para contar como uma direcção. */
const STICK_DEADZONE = 0.5;

/**
 * Os botões de um comando no esquema "standard" (o de um comando de Xbox; num
 * de PlayStation, X = □, Y = △, A = ✕, B = ○), pela acção do jogo.
 */
const PAD_BUTTONS = {
  up: [12],
  down: [13],
  left: [14],
  right: [15],
  a: [2],          // X  — soco
  b: [3],          // Y  — pesado
  c: [1],          // B  — kagune / espada
  jump: [0],       // A  — saltar (e confirmar nos menus)
  i: [5],          // RB — especial
  dash: [4, 6],    // LB ou LT — correr
  s: [7],          // RT — carregar a energia
  confirm: [0],    // A
  pause: [9],      // Start
  back: [8],       // Select / Back / Share
};

/** As teclas em que o comando de cada jogador carrega, por acção. */
const PAD_KEYS = [
  {
    up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD',
    a: 'KeyJ', b: 'KeyO', c: 'KeyU', jump: 'KeyK', i: 'KeyI', dash: 'KeyL', s: 'KeyQ',
    confirm: 'Enter', pause: 'Escape', back: 'Backspace',
  },
  {
    up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight',
    a: 'Digit1', b: 'Digit6', c: 'Digit4', jump: 'Digit2', i: 'Digit5', dash: 'Digit3', s: 'Digit9',
    confirm: 'NumpadEnter', pause: 'Escape', back: 'Backspace',
  },
];

export class InputHandler {
  constructor({ preventDefaultFor = [] } = {}) {
    this.keys = new Set();
    /** As teclas que os comandos estão a carregar, refeitas a cada `poll()`. */
    this.padKeys = new Set();
    /** Quantos comandos estavam ligados no último `poll()` (no máximo dois contam). */
    this.padCount = 0;
    this.preventDefaultFor = new Set(preventDefaultFor);

    window.addEventListener('keydown', (event) => {
      if (this.preventDefaultFor.has(event.code)) {
        event.preventDefault();
      }

      this.keys.add(event.code);
    });

    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });

    // Evita que o estado fique "preso" se a janela perder o foco a meio de
    // um salto ou de um ataque.
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  /**
   * Lê os comandos. O browser não avisa quando um botão muda, por isso isto
   * chama-se uma vez por tick, antes de o jogo olhar para as teclas.
   */
  poll() {
    this.padKeys.clear();
    const pads = navigator.getGamepads?.() ?? [];
    // Pela ordem em que foram ligados; os buracos (comandos desligados) saltam-se.
    const connected = [...pads].filter((pad) => pad?.connected).slice(0, PAD_KEYS.length);
    this.padCount = connected.length;

    connected.forEach((pad, player) => {
      const keys = PAD_KEYS[player];
      const button = (index) => pad.buttons[index]?.pressed ?? false;
      const [x = 0, y = 0] = pad.axes;
      // O analógico esquerdo conta como a cruz.
      const stick = {
        left: x < -STICK_DEADZONE,
        right: x > STICK_DEADZONE,
        up: y < -STICK_DEADZONE,
        down: y > STICK_DEADZONE,
      };

      for (const [action, indices] of Object.entries(PAD_BUTTONS)) {
        if (indices.some(button) || stick[action]) this.padKeys.add(keys[action]);
      }
    });
  }

  isPressed(code) {
    return this.keys.has(code) || this.padKeys.has(code);
  }
}
