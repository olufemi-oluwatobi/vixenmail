export type Kind = 'card'|'number'|'hunt'|'color'|'draw'|'lie'|'about'|'pong'|'outfit';
const LOOK: Record<string,[string,string,string]> = {
  card: ['#7B2FF7','rgba(255,255,255,.12)','Playing cards, one face down'], number: ['#FF3D8B','rgba(255,255,255,.16)','A hidden number on paper with range options'],
  hunt: ['#C026D3','rgba(255,255,255,.14)','Two photos with differences circled'], color: ['#FF8FC4','rgba(255,255,255,.22)','A fan of color swatches'],
  draw: ['#4C1D95','rgba(255,79,163,.18)','A drawing paused halfway'], lie: ['#E11D74','rgba(255,255,255,.14)','Three statements, one is the lie'],
  about: ['#A78BFA','rgba(255,255,255,.2)','A coffee cup and a question'], outfit: ['#B4236A','rgba(255,255,255,.14)','A hoodie in an unknown color'],
  pong: ['#2A1440','rgba(255,79,163,.16)','A ball arcing toward cups'] };
export function GameArt({ kind = 'card', h = '220px' }: { kind?: string; h?: string }) {
  const [bg, glow, label] = LOOK[kind] || LOOK.card; const k = kind;
  const isCard = k==='card', isNumber = k==='number', isHunt = k==='hunt', isColor = k==='color', isDraw = k==='draw', isLie = k==='lie', isAbout = k==='about', isPong = k==='pong', isOutfit = k==='outfit';
  return (<><div style={{width: '100%', height: `${h}`, background: `${bg}`, overflow: 'hidden', position: 'relative', fontFamily: 'Inter, sans-serif'}}>
<svg viewBox={'0 0 320 220'} preserveAspectRatio={'xMidYMid slice'} style={{position: 'absolute', inset: '0', width: '100%', height: '100%'}} role={'img'} aria-label={`${label}`}>
  <circle cx={'270'} cy={'30'} r={'90'} fill={`${glow}`} />
  <circle cx={'30'} cy={'210'} r={'70'} fill={`${glow}`} />

  {isCard && (<>
    <g transform={'translate(160 122)'}>
      <g transform={'rotate(-18) translate(-92 -58)'}><rect width={'74'} height={'104'} rx={'10'} fill={'#FFFFFF'} /><text x={'10'} y={'26'} fontSize={'20'} fontWeight={'800'} fill={'#E11D74'}>7</text><text x={'37'} y={'66'} fontSize={'30'} textAnchor={'middle'} fill={'#E11D74'}>♦</text></g>
      <g transform={'rotate(16) translate(20 -58)'}><rect width={'74'} height={'104'} rx={'10'} fill={'#FFFFFF'} /><text x={'10'} y={'26'} fontSize={'20'} fontWeight={'800'} fill={'#1A0B14'}>K</text><text x={'37'} y={'66'} fontSize={'30'} textAnchor={'middle'} fill={'#1A0B14'}>♣</text></g>
      <g transform={'translate(-40 -78)'}><rect width={'80'} height={'112'} rx={'11'} fill={'#1A0B14'} /><rect x={'7'} y={'7'} width={'66'} height={'98'} rx={'7'} fill={'none'} stroke={'#FF4FA3'} strokeWidth={'2'} /><path d={'M40 30 l14 26 -14 26 -14 -26z'} fill={'#FF4FA3'} /><circle cx={'40'} cy={'56'} r={'5'} fill={'#FFFFFF'} /></g>
    </g>
    <path d={'M262 52 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z'} fill={'#FFFFFF'} />
  </>)}

  {isNumber && (<>
    <g transform={'translate(70 36) rotate(-6)'}><rect width={'150'} height={'120'} rx={'8'} fill={'#FFF4FA'} /><path d={'M14 30h122M14 54h122M14 78h122M14 102h122'} stroke={'#FFC6E1'} strokeWidth={'2'} /><text x={'75'} y={'88'} fontSize={'64'} fontWeight={'800'} textAnchor={'middle'} fill={'#1A0B14'} fontFamily={'Libre Baskerville, serif'}>?</text></g>
    <g transform={'translate(212 52) rotate(38)'}><rect width={'16'} height={'110'} rx={'3'} fill={'#FFD166'} /><path d={'M0 110 l8 18 8 -18z'} fill={'#1A0B14'} /><rect width={'16'} height={'14'} rx={'3'} fill={'#FFFFFF'} /></g>
    <g fontSize={'13'} fontWeight={'800'} textAnchor={'middle'}><rect x={'40'} y={'176'} width={'54'} height={'28'} rx={'14'} fill={'#1A0B14'} /><text x={'67'} y={'195'} fill={'#FFFFFF'}>1–25</text><rect x={'100'} y={'176'} width={'58'} height={'28'} rx={'14'} fill={'#FFFFFF'} /><text x={'129'} y={'195'} fill={'#1A0B14'}>26–50</text><rect x={'164'} y={'176'} width={'58'} height={'28'} rx={'14'} fill={'#1A0B14'} /><text x={'193'} y={'195'} fill={'#FFFFFF'}>51–75</text><rect x={'228'} y={'176'} width={'62'} height={'28'} rx={'14'} fill={'#1A0B14'} /><text x={'259'} y={'195'} fill={'#FFFFFF'}>76–100</text></g>
  </>)}

  {isHunt && (<>
    <g transform={'translate(26 46)'}><rect width={'128'} height={'128'} rx={'12'} fill={'#FFFFFF'} /><rect x={'8'} y={'8'} width={'112'} height={'112'} rx={'6'} fill={'#FFD1E8'} /><circle cx={'88'} cy={'38'} r={'14'} fill={'#FFB020'} /><path d={'M8 120 L48 66 L76 100 L94 80 L120 112 V120z'} fill={'#7B2FF7'} /><rect x={'24'} y={'88'} width={'16'} height={'22'} fill={'#1A0B14'} /></g>
    <g transform={'translate(166 46)'}><rect width={'128'} height={'128'} rx={'12'} fill={'#FFFFFF'} /><rect x={'8'} y={'8'} width={'112'} height={'112'} rx={'6'} fill={'#FFD1E8'} /><path d={'M8 120 L48 66 L76 100 L94 80 L120 112 V120z'} fill={'#7B2FF7'} /><rect x={'24'} y={'88'} width={'16'} height={'22'} fill={'#E11D74'} /><circle cx={'88'} cy={'38'} r={'22'} fill={'none'} stroke={'#1A0B14'} strokeWidth={'3'} strokeDasharray={'6 5'} /><circle cx={'32'} cy={'99'} r={'20'} fill={'none'} stroke={'#1A0B14'} strokeWidth={'3'} strokeDasharray={'6 5'} /></g>
    <g transform={'translate(244 160)'}><circle r={'22'} fill={'#1A0B14'} /><text y={'8'} fontSize={'22'} fontWeight={'800'} textAnchor={'middle'} fill={'#FFFFFF'}>2</text></g>
  </>)}

  {isColor && (<>
    <g transform={'translate(160 196)'}>
      <g transform={'rotate(-34)'}><rect x={'-26'} y={'-170'} width={'52'} height={'170'} rx={'12'} fill={'#FFFFFF'} /><rect x={'-20'} y={'-164'} width={'40'} height={'110'} rx={'8'} fill={'#7B2FF7'} /></g>
      <g transform={'rotate(-12)'}><rect x={'-26'} y={'-170'} width={'52'} height={'170'} rx={'12'} fill={'#FFFFFF'} /><rect x={'-20'} y={'-164'} width={'40'} height={'110'} rx={'8'} fill={'#1A0B14'} /></g>
      <g transform={'rotate(12)'}><rect x={'-26'} y={'-170'} width={'52'} height={'170'} rx={'12'} fill={'#FFFFFF'} /><rect x={'-20'} y={'-164'} width={'40'} height={'110'} rx={'8'} fill={'#E11D74'} /></g>
      <g transform={'rotate(34)'}><rect x={'-26'} y={'-170'} width={'52'} height={'170'} rx={'12'} fill={'#FFFFFF'} /><rect x={'-20'} y={'-164'} width={'40'} height={'110'} rx={'8'} fill={'#FFB020'} /><text x={'0'} y={'-28'} fontSize={'22'} fontWeight={'800'} textAnchor={'middle'} fill={'#1A0B14'}>?</text></g>
      <circle r={'10'} fill={'#1A0B14'} />
    </g>
  </>)}

  {isDraw && (<>
    <g transform={'translate(46 28)'}><rect width={'228'} height={'150'} rx={'14'} fill={'#FFFFFF'} /><path d={'M40 112 C 52 60, 96 40, 124 62 S 170 104, 186 70'} fill={'none'} stroke={'#1A0B14'} strokeWidth={'5'} strokeLinecap={'round'} /><path d={'M186 70 C 192 58, 196 50, 200 44'} fill={'none'} stroke={'#1A0B14'} strokeWidth={'5'} strokeLinecap={'round'} strokeDasharray={'2 10'} /><circle cx={'82'} cy={'72'} r={'6'} fill={'#1A0B14'} /></g>
    <g transform={'translate(206 58) rotate(40)'}><rect width={'14'} height={'86'} rx={'3'} fill={'#FF4FA3'} /><path d={'M0 86 l7 16 7 -16z'} fill={'#1A0B14'} /></g>
    <g transform={'translate(46 190)'}><rect width={'228'} height={'8'} rx={'4'} fill={'rgba(255,255,255,.3)'} /><rect width={'128'} height={'8'} rx={'4'} fill={'#FF4FA3'} /><circle cx={'128'} cy={'4'} r={'9'} fill={'#FFFFFF'} /></g>
    <g transform={'translate(160 102)'}><circle r={'24'} fill={'rgba(26,11,20,.75)'} /><rect x={'-8'} y={'-10'} width={'6'} height={'20'} rx={'2'} fill={'#FFFFFF'} /><rect x={'2'} y={'-10'} width={'6'} height={'20'} rx={'2'} fill={'#FFFFFF'} /></g>
  </>)}

  {isLie && (<>
    <g transform={'translate(40 30)'}><rect width={'200'} height={'44'} rx={'22'} fill={'#FFFFFF'} /><rect x={'22'} y={'17'} width={'120'} height={'10'} rx={'5'} fill={'#E7C8DA'} /><circle cx={'178'} cy={'22'} r={'12'} fill={'#2BD67B'} /><path d={'M172 22 l4 4 8 -8'} stroke={'#FFFFFF'} strokeWidth={'3'} fill={'none'} strokeLinecap={'round'} /></g>
    <g transform={'translate(70 88) rotate(-4)'}><rect width={'210'} height={'50'} rx={'25'} fill={'#1A0B14'} /><rect x={'24'} y={'20'} width={'110'} height={'10'} rx={'5'} fill={'#FF4FA3'} /><circle cx={'182'} cy={'25'} r={'14'} fill={'#FF4FA3'} /><text x={'182'} y={'32'} fontSize={'18'} fontWeight={'800'} textAnchor={'middle'} fill={'#1A0B14'}>?</text></g>
    <g transform={'translate(40 152)'}><rect width={'200'} height={'44'} rx={'22'} fill={'#FFFFFF'} /><rect x={'22'} y={'17'} width={'96'} height={'10'} rx={'5'} fill={'#E7C8DA'} /><circle cx={'178'} cy={'22'} r={'12'} fill={'#2BD67B'} /><path d={'M172 22 l4 4 8 -8'} stroke={'#FFFFFF'} strokeWidth={'3'} fill={'none'} strokeLinecap={'round'} /></g>
  </>)}

  {isAbout && (<>
    <g transform={'translate(110 70)'}><path d={'M0 20 h96 l-10 96 a12 12 0 0 1 -12 10 h-52 a12 12 0 0 1 -12 -10z'} fill={'#FFFFFF'} /><rect x={'-6'} y={'6'} width={'108'} height={'18'} rx={'9'} fill={'#1A0B14'} /><path d={'M96 46 a22 22 0 0 1 0 44'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'10'} /><path d={'M48 70 c-10 -12 -28 0 -14 14 l14 12 14 -12 c14 -14 -4 -26 -14 -14z'} fill={'#E11D74'} /></g>
    <path d={'M140 56 c-8 -12 8 -18 0 -30 M166 56 c-8 -12 8 -18 0 -30'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'4'} strokeLinecap={'round'} />
    <g transform={'translate(236 44)'}><rect x={'-30'} y={'-24'} width={'60'} height={'48'} rx={'16'} fill={'#1A0B14'} /><path d={'M-12 22 l-8 16 20 -14z'} fill={'#1A0B14'} /><text y={'10'} fontSize={'28'} fontWeight={'800'} textAnchor={'middle'} fill={'#FFFFFF'}>?</text></g>
  </>)}

  {isPong && (<>
    <path d={'M40 60 Q 140 -20 206 110'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'3'} strokeDasharray={'4 8'} strokeLinecap={'round'} />
    <circle cx={'40'} cy={'60'} r={'11'} fill={'#FFFFFF'} />
    <g fill={'#E11D74'}>
      <path d={'M150 130 h40 l-5 46 h-30z'} /><path d={'M196 130 h40 l-5 46 h-30z'} /><path d={'M242 130 h40 l-5 46 h-30z'} />
      <path d={'M173 96 h40 l-5 40 h-30z'} /><path d={'M219 96 h40 l-5 40 h-30z'} />
    </g>
    <g fill={'#FFFFFF'}><rect x={'148'} y={'126'} width={'44'} height={'8'} rx={'4'} /><rect x={'194'} y={'126'} width={'44'} height={'8'} rx={'4'} /><rect x={'240'} y={'126'} width={'44'} height={'8'} rx={'4'} /><rect x={'171'} y={'92'} width={'44'} height={'8'} rx={'4'} /><rect x={'217'} y={'92'} width={'44'} height={'8'} rx={'4'} /></g>
    <g transform={'translate(70 160)'}><rect x={'-44'} y={'-20'} width={'88'} height={'40'} rx={'20'} fill={'#1A0B14'} /><text y={'6'} fontSize={'16'} fontWeight={'800'} textAnchor={'middle'} fill={'#FFFFFF'}>3 throws</text></g>
  </>)}
  {isOutfit && (<><g transform={'translate(0 14)'}>
    <circle cx={'56'} cy={'64'} r={'16'} fill={'#FF4FA3'} />
    <circle cx={'44'} cy={'124'} r={'13'} fill={'#FFFFFF'} />
    <circle cx={'62'} cy={'180'} r={'15'} fill={'#9B6BFF'} />
    <circle cx={'266'} cy={'80'} r={'14'} fill={'#FFD166'} />
    <circle cx={'276'} cy={'150'} r={'16'} fill={'#1A0B14'} />
    <path d={'M128 52 a32 30 0 0 1 64 0 l-8 22 h-48z'} fill={'#1A0B14'} stroke={'#FFFFFF'} strokeWidth={'4'} strokeLinejoin={'round'} />
    <path d={'M114 72 h92 l40 34 -20 32 -22 -16 v82 h-88 v-82 l-22 16 -20 -32z'} fill={'#1A0B14'} stroke={'#FFFFFF'} strokeWidth={'4'} strokeLinejoin={'round'} />
    <path d={'M142 74 l4 26 M178 74 l-4 26'} stroke={'#FFFFFF'} strokeWidth={'3'} strokeLinecap={'round'} />
    <rect x={'136'} y={'176'} width={'48'} height={'22'} rx={'6'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'3'} />
    <text x={'160'} y={'164'} fontSize={'52'} fontWeight={'800'} textAnchor={'middle'} fill={'#FF4FA3'} fontFamily={'Libre Baskerville, serif'}>?</text>
  </g></>)}
</svg>
</div></>);
}

