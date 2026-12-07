/**
 * A lista completa de comandos, que a pausa mostra: uma página para o
 * Kaneki e duas para o Tanjiro (com água; com o fogo e sem a espada). Cada
 * página tem duas colunas, e cada coluna secções com [teclas, o que faz].
 */

const KANEKI = '#ff4d6d';
const TANJIRO = '#4da3ff';

export const COMMAND_PAGES = [
  {
    title: 'KANEKI  ·  JOGADOR 1',
    color: KANEKI,
    note: 'D é para a frente e A para trás, com o Kaneki virado para a direita. "S, D + J": S, depois D, e o J.',
    columns: [
      [
        {
          heading: 'Golpes normais',
          commands: [
            ['A / D', 'andar · S defender'],
            ['K', 'saltar (no ar outra vez: salto duplo)'],
            ['L', 'correr · no ar, investida'],
            ['J', 'soco · J J J J J: a 4.ª é a rajada'],
            ['W + J', 'gancho que levanta'],
            ['S + J', 'avanço com o kakugan'],
            ['O', 'golpe pesado'],
            ['S + O', 'kagune que rebenta do chão'],
            ['A / D + O (colado)', 'agarrão: passa pela guarda'],
            ['U', 'kagune · U U U U: a 3.ª é a rajada'],
            ['W + U', 'leque que levanta · U segue'],
            ['S + U', 'chicote longo · U dá a rajada'],
            ['L + J · L + U', 'a correr: avanço · kagune ao ar (U segue)'],
            ['J · O · U no ar', 'golpes aéreos (S + U: a kagune a rodar)'],
            ['Q (segurar)', 'carregar a energia'],
          ],
        },
      ],
      [
        {
          heading: 'Especiais  ·  1 nível',
          commands: [
            ['I  ou  S, D + J', 'Binge Strike'],
            ['S, A + J', 'Quarter Kill: contra-ataca se lhe baterem'],
            ['S, D + O', 'Eater Hunt: investida de muitos toques'],
            ['S, A + O', 'Rising Pierce: kagune do chão'],
            ['W + I  ou  S, D + U', 'Rinkaku Assault (I no ar)'],
            ['S, A + U', 'Rinkaku Crawling'],
          ],
        },
        {
          heading: 'Supers',
          commands: [
            ['S, D, S, D + J', 'Half Kill (1,5 níveis)'],
            ['S, D, S, D + O', 'Devouring Hunt (1,5 níveis)'],
            ['S, D, S, D + U', 'Rinkaku Overkill (2 níveis)'],
          ],
        },
        {
          heading: 'Ultimate  ·  barra cheia',
          commands: [['S + I', 'Rinkaku Kakuja – Full Kill']],
        },
      ],
    ],
  },
  {
    title: 'TANJIRO  ·  JOGADOR 2',
    color: TANJIRO,
    note: '← / → contam para o lado para onde ele estiver virado. Os números são os de cima ou os do teclado numérico.',
    columns: [
      [
        {
          heading: 'Golpes normais',
          commands: [
            ['← / →', 'andar · ↓ defender'],
            ['2', 'saltar'],
            ['3', 'correr · no ar, investida'],
            ['1', 'combo: a 4.ª é a rajada de cortes'],
            ['6', 'golpe pesado (combo)'],
            ['4', 'combo: rajada na 4.ª, levanta na 5.ª'],
            ['↑ + 1 · ↓ + 1', 'sem nível: corte de cima · que levanta'],
            ['↑ + 4 · ↓ + 4', 'sem nível: levanta · rasteira'],
            ['3 + 1 · 3 + 4', 'a correr: estocada · rodopio'],
            ['9 (segurar)', 'carregar a respiração'],
            ['↓ + 1 (1 nível)', 'liga e desliga a Dança do Deus do Fogo'],
          ],
        },
        {
          heading: 'No ar',
          commands: [
            ['1 · 6 · 4', 'golpes aéreos · ↓ + 4 a rodar'],
            ['5', 'corte forte (1 nível)'],
            ['← / → + 5', 'corte em queda (1 nível)'],
          ],
        },
      ],
      [
        {
          heading: 'Especiais  ·  1 nível',
          commands: [
            ['5', 'quatro cortes seguidos'],
            ['↑ + 5', 'corte a subir'],
            ['← / → + 5', 'investida em quatro tempos'],
            ['↑ + 6', 'três cortes pesados'],
            ['← / → + 6', 'investida pelo ar'],
            ['← / → + 4', 'roda de água (com ele perto)'],
            ['↓ + 4', 'agarrão (meio nível)'],
            ['↑ + 1', 'o reforço: os golpes viram esquivas'],
            ['↑ + 4', 'super: cortes a dobrar (1,5)'],
          ],
        },
        {
          heading: 'Ultimates  ·  barra cheia',
          commands: [
            ['↓ + 5', 'os quatro cortes'],
            ['↓ + 6', 'o dragão de água'],
          ],
        },
      ],
    ],
  },
  {
    title: 'TANJIRO  ·  FOGO E SEM ESPADA',
    color: TANJIRO,
    note: 'Com o fogo, cada golpe que ele leva pode virar esquiva ou contra-ataque. Sem espada, 4 vai buscá-la.',
    columns: [
      [
        {
          heading: 'Com a Dança do Deus do Fogo  ·  1 nível',
          commands: [
            ['5', 'a postura (depois 1, ↑, ou ↓ no ar)'],
            ['↑ + 5', 'cinco cortes em chamas'],
            ['← / → + 5', 'atravessa-o; colunas de fogo'],
            ['↑ + 6', 'dois cortes pesados a correr'],
            ['← / → + 6', 'dois cortes que o prendem'],
            ['↑ + 4', 'a roda de fogo'],
            ['← / → + 4', 'a estocada que o prende'],
            ['↓ + 4', 'levanta-o e três cortes no ar (1,5)'],
            ['↑ + 1', 'investida-relâmpago'],
            ['← / → + 1', 'contra-ataque'],
            ['↑ + 9', 'voa até ele e leva-o (↓ + 6 no ar)'],
            ['↓ + 5 · ↓ + 6', 'ULTIMATES de fogo (barra cheia)'],
            ['↓ + 9', 'atira a espada (meio nível)'],
          ],
        },
      ],
      [
        {
          heading: 'Sem espada',
          commands: [
            ['1 · 6', 'socos e pontapés (encadeiam)'],
            ['↓ + 1', 'gancho que levanta'],
            ['↓ + 6', 'defesa que empurra'],
            ['1 · 6 no ar', 'socos e pontapé do ar'],
            ['5', 'agarra-o e derruba-o (1 nível)'],
            ['↑ + 5', 'cabeçada (1 nível)'],
            ['← / → + 5', 'dez golpes seguidos (1 nível)'],
            ['↑ + 6', 'guarda que contra-ataca (1 nível)'],
            ['4', 'apanha a espada'],
          ],
        },
      ],
    ],
  },
];

const TOP = 112;
const ROW = 24;
const HEADING_GAP = 8;

/** Desenha uma página da lista (a \`page\`-ésima) por cima do que estiver no ecrã. */
export function drawCommandPage(ctx, page, width, height) {
  const data = COMMAND_PAGES[page];

  ctx.save();
  ctx.textBaseline = 'middle';

  ctx.textAlign = 'center';
  ctx.font = 'italic 900 40px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('PAUSADO', width / 2, 46);
  ctx.font = 'italic 900 19px sans-serif';
  ctx.fillStyle = data.color;
  ctx.fillText(data.title, width / 2, 82);

  data.columns.forEach((sections, index) => {
    const left = 56 + index * (width / 2);
    let y = TOP;
    ctx.textAlign = 'left';

    for (const section of sections) {
      ctx.font = 'italic 900 15px sans-serif';
      ctx.fillStyle = data.color;
      ctx.fillText(section.heading.toUpperCase(), left, y);
      y += ROW;

      for (const [keys, action] of section.commands) {
        ctx.font = 'bold 14px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(keys, left, y);
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#c9cad2';
        ctx.fillText(action, left + 165, y);
        y += ROW;
      }
      y += HEADING_GAP;
    }
  });

  ctx.textAlign = 'center';
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#9a9cab';
  ctx.fillText(data.note, width / 2, height - 62);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#c9cad2';
  ctx.fillText(
    `◀  página ${page + 1} de ${COMMAND_PAGES.length}  ▶   (← / → ou A / D)   ·   Esc para continuar   ·   M música`,
    width / 2,
    height - 30,
  );
  ctx.restore();
}
