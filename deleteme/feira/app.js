/* Feira /feira — Raiz da Mantiqueira on leucaena.earth
   Lucide-style stroke icons (ISC) for the chrome controls. */

const SECTIONS = [
  { id: 'ofertas', title: 'Ofertas da semana', nav: 'Ofertas' },
  { id: 'organicos', title: 'Orgânicos certificados', nav: 'Orgânicos' },
  { id: 'hortalicas', title: 'Hortaliças, frutas e grãos', nav: 'Hortaliças' },
  { id: 'agro', title: 'Artesanais da roça', nav: 'Artesanais' },
  { id: 'chas', title: 'Chás e temperos', nav: 'Chás' },
  { id: 'polpas', title: 'Polpas de fruta', nav: 'Polpas' },
  { id: 'bio', title: 'Cosmética natural', nav: 'Cosmética' },
];

const SEAL = {
  ORG: 'Orgânico certificado',
  AE: 'Agroecológico',
  ART: 'Artesanal',
  PANC: 'Planta alimentícia não convencional',
  VV: 'Da vizinhança',
};
const SEAL_WORDS = {
  ORG: 'organico certificado',
  AE: 'agroecologico',
  ART: 'artesanal',
  PANC: 'panc',
  VV: 'vizinhanca',
};

const STORE = { name: 'Raiz da Mantiqueira', city: 'Aiuruoca, MG', phone: '(73) 99827-3001', email: 'feira@leucaena.earth', whatsapp: '5573998273001' };

const PRODUCTS = [
  { id: 'ovos-caipira', name: 'Ovos caipiras', section: 'organicos', seals: ['ORG', 'VV'], unit: '1 dúzia', price: 18, compareAt: 22, stock: 12, art: 'eggs', wash: '#F6F0E4', offerRank: 5, blurb: 'Ovos de galinhas soltas no pasto, gema alta e casca fosca.' },
  { id: 'mel-cipo', name: 'Mel de flor de cipó', section: 'organicos', seals: ['ORG', 'ART'], unit: '300g', price: 38, compareAt: 46, stock: 4, art: 'jar', wash: '#F4E8CC', accent: '#E0A84A', offerRank: 2, blurb: 'Mel de florada de cipó, colhido em favos da mata. Cristaliza no frio.' },
  { id: 'cafe-grao', name: 'Café torrado em grão', section: 'organicos', seals: ['ORG'], unit: '250g', price: 42, stock: 9, art: 'sack', wash: '#EFE4D6', blurb: 'Arábica de terreiro, torra média. Moemos na hora, se pedir.' },
  { id: 'farinha-mandioca', name: 'Farinha de mandioca', section: 'organicos', seals: ['ORG'], unit: '500g', price: 12, stock: 15, art: 'sack', variant: 1, wash: '#F3EBD8', blurb: 'Mandioca ralada e torrada fina, sequinha, de sítio certificado.' },
  { id: 'banana-prata', name: 'Banana prata', section: 'organicos', seals: ['ORG'], unit: '1 kg', price: 7.9, stock: 20, art: 'banana', wash: '#F8EFD0', blurb: 'Prata madura no ponto de pão, cacho da semana.' },
  { id: 'iogurte', name: 'Iogurte natural', section: 'organicos', seals: ['ORG', 'ART'], unit: '500 ml', price: 9, stock: 8, art: 'bowl', wash: '#F7F1E6', blurb: 'Leite da roça fermentado sem açúcar, textura de colher.' },
  { id: 'fuba', name: 'Fubá de moinho', section: 'organicos', seals: ['ORG', 'ART'], unit: '500g', price: 8, stock: 11, art: 'sack', variant: 2, wash: '#F6E7C8', accent: '#E0B15A', blurb: 'Milho crioulo moído em pedra, para angu, bolo e polenta.' },
  { id: 'acucar-mascavo', name: 'Açúcar mascavo', section: 'organicos', seals: ['ORG'], unit: '500g', price: 11, stock: 14, art: 'brick', variant: 1, wash: '#F3E6D4', accent: '#8C5A3C', blurb: 'Mascavo de caldo apurado, cristais úmidos e escuros.' },

  { id: 'lingua-vaca', name: 'Língua de vaca', section: 'hortalicas', seals: ['PANC', 'AE'], unit: 'Maço', price: 6.5, stock: 5, art: 'broadleaf', wash: '#E7E2C9', dualWhere: 'hortalicas', tag: 'LÍNGUA DE VACA', dot: '#B8522E', blurb: 'Folha larga e levemente ácida, de horta antiga.', editorial: 'Folha larga de horta antiga, nervura firme e um azedo limpo, parente da azedinha. Refogada com alho entra no feijão; crua e fina, acorda o arroz. Ferro de planta que a feira quase esqueceu.' },
  { id: 'espinafre', name: 'Espinafre', section: 'hortalicas', seals: ['ORG'], unit: 'Maço', price: 7.5, compareAt: 11, stock: 8, art: 'greens', wash: '#E4EDE3', dualWhere: 'ofertas', tag: 'ESPINAFRE', dot: '#3E6B45', offerRank: 0, blurb: 'Maço tenro com talo doce, colhido de manhã.', editorial: 'Folha tenra da semana, doce no talo e mineral na lâmina. Cozinha em um minuto e segura o ferro quando encontra o limão. Sai com a raiz curta, ainda com cheiro de terra úmida.' },
  { id: 'couve-manteiga', name: 'Couve manteiga', section: 'hortalicas', seals: ['ORG'], unit: 'Maço', price: 4.5, compareAt: 6, stock: 14, art: 'greens', variant: 1, wash: '#E7F0E4', offerRank: 6, blurb: 'Folha larga e macia, para refogar ou assar até ficar crocante.' },
  { id: 'tomate-cereja', name: 'Tomate cereja', section: 'hortalicas', seals: ['ORG'], unit: '500g', price: 9.9, compareAt: 14, stock: 6, art: 'tomato', wash: '#F8E3D6', offerRank: 1, blurb: 'Cereja doce, ainda com o cálice, colhida madura no pé.' },
  { id: 'alface-crespa', name: 'Alface crespa', section: 'hortalicas', seals: ['ORG'], unit: 'Maço', price: 5, stock: 10, art: 'greens', variant: 2, wash: '#E5F0E2', blurb: 'Crespa crocante, lavada em água de nascente.' },
  { id: 'cheiro-verde', name: 'Cheiro-verde', section: 'hortalicas', seals: ['ORG'], unit: 'Maço', price: 3.5, stock: 18, art: 'greens', variant: 1, wash: '#E3EEDC', accent: '#3E6B45', blurb: 'Salsa e cebolinha no mesmo amarrado, bem verde.' },
  { id: 'limao-siciliano', name: 'Limão siciliano', section: 'hortalicas', seals: ['ORG'], unit: '500g', price: 8, stock: 9, art: 'citrus', wash: '#F7F3D8', blurb: 'Casca fina, suco perfumado, poucas sementes.' },
  { id: 'manjericao', name: 'Manjericão', section: 'hortalicas', seals: ['ORG'], unit: 'Maço', price: 4, stock: 7, art: 'greens', variant: 2, wash: '#E7F0E6', accent: '#2F6B45', blurb: 'Ramalhetes perfumados. Melhor rasgados à mão, no fim do cozimento.' },
  { id: 'cenoura', name: 'Cenoura', section: 'hortalicas', seals: ['ORG'], unit: '1 kg', price: 7, stock: 12, art: 'root', wash: '#F8E6D4', accent: '#E07A32', blurb: 'Raízes curtas e doces, com um pouco de terra de verdade.' },
  { id: 'feijao-carioca', name: 'Feijão carioca', section: 'hortalicas', seals: ['ORG'], unit: '1 kg', price: 16, stock: 20, art: 'pods', wash: '#F3EBDD', accent: '#C4A574', blurb: 'Grão novo, inteiro, cozinha macio sem ficar no caldo.' },
  { id: 'muda-alecrim', name: 'Muda de alecrim', section: 'hortalicas', seals: ['ORG'], unit: 'unidade', price: 8, stock: 6, art: 'sprout', wash: '#E7EEE4', blurb: 'Alecrim enraizado em substrato do sítio, pronto para o vaso.' },

  { id: 'pao-milho', name: 'Pão de milho', section: 'agro', seals: ['ART', 'AE'], unit: 'unidade', price: 14, stock: 6, art: 'bread', wash: '#F4E8CC', dualWhere: 'agro', tag: 'PÃO DE MILHO', dot: '#C4A15A', blurb: 'Fatia alta de milho, casca rachada e miolo úmido.', editorial: 'Milho moído no dia, assado em forno a lenha, sem fermento químico. A crosta racha e o miolo fica úmido, quase de bolo. Come no mesmo dia — morno, com a manteiga da casa ou sozinho.' },
  { id: 'queijo-minas', name: 'Queijo minas meia-cura', section: 'agro', seals: ['ART'], unit: '400g', price: 32, stock: 4, art: 'wedge', wash: '#F7F1E4', blurb: 'Leite do pasto, casca firme e miolo que dobra sem quebrar.' },
  { id: 'rapadura', name: 'Rapadura', section: 'agro', seals: ['ART', 'AE'], unit: '300g', price: 10, stock: 9, art: 'brick', wash: '#F4E6D0', accent: '#A86832', blurb: 'Caldo de cana batido até o ponto e cortado em bloco.' },
  { id: 'doce-leite', name: 'Doce de leite de tacho', section: 'agro', seals: ['ART'], unit: '250g', price: 22, stock: 5, art: 'jar', wash: '#F8EBD8', accent: '#C4784A', blurb: 'Mexido em tacho de cobre, sem essência e sem corante.' },
  { id: 'pimenta-biquinho', name: 'Conserva de pimenta biquinho', section: 'agro', seals: ['ART'], unit: '200g', price: 18, stock: 8, art: 'jar', variant: 1, wash: '#F8E4DC', accent: '#D4654A', blurb: 'Biquinho no vinagre de maçã da casa. Doce, quase sem ardência.' },
  { id: 'biscoito-polvilho', name: 'Biscoito de polvilho', section: 'agro', seals: ['ART'], unit: '200g', price: 12, stock: 10, art: 'biscuit', wash: '#F7F1E4', blurb: 'Polvilho assado sequinho, salgado na medida da cozinha.' },
  { id: 'manteiga-terra', name: 'Manteiga da terra', section: 'agro', seals: ['ART'], unit: '200g', price: 28, stock: 3, art: 'brick', variant: 2, wash: '#F8F0DC', accent: '#F2D48A', blurb: 'Manteiga batida na fazenda, sal grosso, papel manteiga.' },

  { id: 'escalda-pes', name: 'Escalda-pés', section: 'chas', seals: ['ART'], unit: '40g', price: 18, stock: 7, art: 'cup', wash: '#F6E8DC', dualWhere: 'chas', tag: 'ESCALDA-PÉS', dot: '#8C5A3C', blurb: 'Mistura de folhas e flores para a bacia quente no fim do dia.', editorial: 'Folhas e flores secas à sombra: alecrim, capim-limão, malva e um fio de gengibre. A água quente solta um vapor cítrico que fecha o dia e esquenta os pés no inverno da serra.' },
  { id: 'capim-limao', name: 'Capim-limão', section: 'chas', seals: ['AE'], unit: '20g', price: 9, stock: 12, art: 'greens', wash: '#F3F0D4', accent: '#C4C06A', blurb: 'Folhas secas à sombra. O chá fica cítrico e claro.' },
  { id: 'hibisco', name: 'Hibisco', section: 'chas', seals: ['ART'], unit: '30g', price: 11, stock: 8, art: 'bloom', wash: '#F8E4E4', accent: '#C94B6A', blurb: 'Cálices vermelhos. O chá fica cor de vinho, ácido e floral.' },
  { id: 'camomila', name: 'Camomila', section: 'chas', seals: ['AE'], unit: '20g', price: 12, stock: 6, art: 'bloom', variant: 1, wash: '#F7F3E0', accent: '#E6C15A', blurb: 'Flores inteiras, secas na sombra. Chá manso, cor de palha.' },
  { id: 'louro', name: 'Louro', section: 'chas', seals: ['ORG'], unit: '10g', price: 7, stock: 15, art: 'greens', variant: 2, wash: '#E7EBD8', blurb: 'Folhas inteiras da árvore do sítio, perfume de feijão.' },
  { id: 'oregano', name: 'Orégano', section: 'chas', seals: ['AE'], unit: '15g', price: 8, stock: 11, art: 'greens', variant: 1, wash: '#E5EBDA', accent: '#6E8A58', blurb: 'Folhinhas secas, mais suaves que as de prateleira.' },
  { id: 'erva-doce', name: 'Erva-doce', section: 'chas', seals: ['AE'], unit: '20g', price: 9, stock: 9, art: 'seeds', wash: '#F6F1E2', accent: '#C4A574', blurb: 'Sementes quebradiças. Chá doce, bom depois do almoço.' },

  { id: 'polpa-manga', name: 'Polpa de manga', section: 'polpas', seals: ['AE'], unit: '1 kg', price: 14, compareAt: 18, stock: 10, art: 'pouch', wash: '#F8E6D2', accent: '#E39A45', offerRank: 3, blurb: 'Só a fruta batida, sem água e sem açúcar.' },
  { id: 'polpa-acerola', name: 'Polpa de acerola', section: 'polpas', seals: ['AE'], unit: '1 kg', price: 16, stock: 8, art: 'pouch', wash: '#F8E4E0', accent: '#D64545', blurb: 'Ácida e clara, para um suco curto ou para tomar de colher.' },
  { id: 'polpa-maracuja', name: 'Polpa de maracujá', section: 'polpas', seals: ['AE'], unit: '1 kg', price: 18, stock: 6, art: 'pouch', wash: '#F8F0D4', accent: '#E3B423', blurb: 'Com as sementes. Azeda de verdade, sem xarope.' },
  { id: 'polpa-caju', name: 'Polpa de caju', section: 'polpas', seals: ['AE'], unit: '1 kg', price: 15, stock: 9, art: 'pouch', wash: '#F8E6D6', accent: '#E07A3D', blurb: 'Polpa cremosa da fruta, sem o tanino do suco industrial.' },
  { id: 'polpa-morango', name: 'Polpa de morango', section: 'polpas', seals: ['ORG'], unit: '1 kg', price: 22, stock: 4, art: 'pouch', wash: '#F8E4EA', accent: '#C94B6A', blurb: 'Fruta congelada no ponto. A polpa fica rosa fechado.' },
  { id: 'polpa-goiaba', name: 'Polpa de goiaba', section: 'polpas', seals: ['AE'], unit: '1 kg', price: 13, stock: 11, art: 'pouch', wash: '#F8E6E4', accent: '#E08A8A', blurb: 'Rosada, perfume de doce de colher, sem açúcar.' },
  { id: 'polpa-abacaxi', name: 'Polpa de abacaxi', section: 'polpas', seals: ['AE'], unit: '1 kg', price: 14, stock: 8, art: 'pouch', wash: '#F7F3D8', accent: '#E6C15A', blurb: 'Doce no ponto, sem o miolo fibroso.' },
  { id: 'polpa-uva', name: 'Polpa de uva', section: 'polpas', seals: ['AE'], unit: '1 kg', price: 17, stock: 5, art: 'pouch', wash: '#F3E6EE', accent: '#7A4E86', blurb: 'Isabel da parreira. Polpa escura, casca e perfume juntos.' },

  { id: 'breu', name: 'Incenso de breu branco', section: 'bio', seals: ['ART'], unit: 'caixa', price: 24, stock: 5, art: 'sticks', wash: '#EFE6D5', dualWhere: 'bio', tag: 'BREU BRANCO', dot: '#5C5348', blurb: 'Resina de mata em incenso curto, fumaça doce.', editorial: 'Resina de árvore da mata, enrolada em incenso curto. A fumaça é doce e resinosa, limpa o ar da cozinha depois do almoço e não compete com a comida. Acende, apaga, fica o cheiro de floresta.' },
  { id: 'sabonete-calendula', name: 'Sabonete de calêndula', section: 'bio', seals: ['ART'], unit: 'unidade', price: 16, compareAt: 22, stock: 7, art: 'soap', wash: '#F6E4E0', accent: '#E0A060', offerRank: 4, blurb: 'Barra fria com pétalas, espuma baixa, cheiro de horta.' },
  { id: 'oleo-copaiba', name: 'Óleo de copaíba', section: 'bio', seals: ['ART'], unit: '30 ml', price: 36, stock: 4, art: 'vial', wash: '#F4EEE4', accent: '#C4A15A', blurb: 'Algumas gotas na pele ressecada. Perfume de resina.' },
  { id: 'hidrolato', name: 'Hidrolato de alecrim', section: 'bio', seals: ['ART'], unit: '120 ml', price: 32, stock: 6, art: 'vial', variant: 1, wash: '#E7F0E8', accent: '#7E9A72', blurb: 'Água floral do destilado de alecrim, tônica e herbal.' },
  { id: 'balsamo', name: 'Bálsamo de carqueja', section: 'bio', seals: ['ART'], unit: '40g', price: 29, stock: 3, art: 'soap', variant: 1, wash: '#EFE8D8', accent: '#8C9A62', blurb: 'Carqueja e cera de abelha, para cotovelo, calcanhar, mão de horta.' },
  { id: 'vela-abelha', name: 'Vela de cera de abelha', section: 'bio', seals: ['ART'], unit: 'unidade', price: 26, stock: 6, art: 'candle', wash: '#F7F1E0', accent: '#F0D48A', blurb: 'Cera de abelha em copo de vidro. Queima limpa e devagar.' },
  { id: 'sabonete-mel', name: 'Sabonete de mel', section: 'bio', seals: ['ART'], unit: 'unidade', price: 18, stock: 8, art: 'soap', variant: 2, wash: '#F8EBD4', accent: '#E0B15A', blurb: 'Barra com mel e aveia. Esfolia pouco, cheira a favo.' },
];

const PRODUCT_MAP = new Map(PRODUCTS.map((p) => [p.id, p]));
const byId = (id) => PRODUCT_MAP.get(id);

const INK = '#1F3A2B';
const CLAY = '#B8522E';

const ICONS = {
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
};

function icon(name, size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

function frame(wash, inner) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="200" height="200" fill="${wash}"/><ellipse cx="100" cy="174" rx="42" ry="6" fill="${INK}" opacity=".08"/>${inner}</svg>`;
}

const DRAW = {
  greens(p) {
    const fill = p.accent || '#8EAA7C';
    const v = p.variant || 0;
    if (v === 1) {
      return `<path d="M78 150c6-34 4-62-8-90 26 12 36 44 32 90z" fill="${fill}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M92 148c8-32 28-58 54-82-26 18-42 48-48 82z" fill="${INK}" opacity=".9"/>
        <path d="M86 118c16 2 28-8 36-24" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="128" cy="84" r="3.2" fill="${CLAY}"/>`;
    }
    if (v === 2) {
      return `<path d="M64 118c18-28 28-30 40-22-8 20-22 32-40 36 2-4 2-10 0-14z" fill="${fill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M100 132c22-8 40-28 48-52-22 10-38 32-44 54z" fill="${INK}" opacity=".88"/>
        <path d="M96 150c2-36 8-58 8-84" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M70 92c10 6 18 8 26 6" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
    }
    return `<path d="M100 158c-2-28-18-40-46-36 16 18 30 28 46 32z" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M102 142c20-10 40-14 58-6-18 16-36 20-58 16z" fill="${INK}" opacity=".88"/>
      <path d="M98 112c-16-6-32-6-46 2 14 14 30 16 46 10z" fill="${fill}" stroke="${INK}" stroke-width="1.4"/>
      <path d="M104 96c16-8 34-8 48 2-14 14-30 14-48 6z" fill="${INK}" opacity=".82"/>
      <path d="M100 164V78" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
  },
  broadleaf() {
    return `<path d="M100 168c-4-40-8-70 2-108 28 22 40 58 34 108z" fill="#C9D3A4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M100 168c6-44 28-74 52-98-22 28-36 60-40 98z" fill="${INK}" opacity=".88"/>
      <path d="M100 150c0-28 4-52 8-74" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M86 112h28M90 96h22M94 128h18" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".45"/>
      <circle cx="142" cy="86" r="3.4" fill="${CLAY}"/>`;
  },
  tomato() {
    return `<circle cx="100" cy="114" r="46" fill="#C44536"/>
      <path d="M76 76c10 12 16 16 24 16s14-4 24-16c-8 8-16 10-24 10s-16-2-24-10z" fill="#1F3A2B"/>
      <path d="M100 70v18" stroke="#1F3A2B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M84 108c10 8 24 8 34 0" fill="none" stroke="#F6D2CC" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <circle cx="86" cy="102" r="3" fill="#A33328"/>`;
  },
  citrus() {
    return `<circle cx="100" cy="108" r="48" fill="#F0D15A" stroke="${INK}" stroke-width="1.6"/>
      <path d="M100 68v80M60 108h80M72 80c18 10 38 10 56 0M72 136c18-10 38-10 56 0" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/>
      <circle cx="100" cy="108" r="6" fill="#E7F6C8" stroke="${INK}" stroke-width="1.2"/>`;
  },
  banana() {
    return `<path d="M58 78c28-28 70-24 92 8 8 12 6 24-6 30-28 16-62 8-86-4 8-8 14-20 0-34z" fill="#F2D35A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M70 96c24-6 48 0 66 16" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".4" stroke-linecap="round"/>
      <path d="M52 84c6 2 10 8 8 14" fill="none" stroke="#6B8F4E" stroke-width="2" stroke-linecap="round"/>`;
  },
  jar(p) {
    const liquid = p.accent || '#E0A84A';
    const bits = p.variant === 1
      ? `<circle cx="90" cy="124" r="3" fill="#C44536"/><circle cx="108" cy="132" r="2.4" fill="#7A9A45"/><circle cx="98" cy="140" r="2.2" fill="#C44536"/>`
      : '';
    return `<path d="M78 58h44v14H78z" fill="#F7F4EE" stroke="${INK}" stroke-width="1.6"/>
      <path d="M72 72h56v62c0 10-8 16-16 16H88c-8 0-16-6-16-16z" fill="#FBF9F5" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M74 108h52v26c0 8-6 14-14 14H88c-8 0-14-6-14-14z" fill="${liquid}"/>
      <path d="M84 86h32" stroke="${INK}" stroke-width="1.4" opacity=".35"/>
      ${bits}`;
  },
  pouch(p) {
    const a = p.accent || CLAY;
    return `<path d="M58 58h84l12 16v70c0 10-10 16-18 16H64c-8 0-18-6-18-16V74z" fill="#FBF9F5" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M58 86h96" stroke="${INK}" stroke-width="1.5"/>
      <rect x="74" y="100" width="52" height="36" rx="8" fill="${a}"/>
      <path d="M86 118h28" stroke="#F7F4EE" stroke-width="2" stroke-linecap="round" opacity=".85"/>`;
  },
  eggs() {
    return `<ellipse cx="82" cy="116" rx="26" ry="34" fill="#F7F1E4" stroke="${INK}" stroke-width="1.6" transform="rotate(-12 82 116)"/>
      <ellipse cx="118" cy="112" rx="26" ry="34" fill="#FFFDF8" stroke="${INK}" stroke-width="1.6" transform="rotate(8 118 112)"/>
      <ellipse cx="112" cy="100" rx="7" ry="4" fill="#fff" opacity=".7"/>`;
  },
  sack(p) {
    const tone = p.accent || '#E7D3A8';
    return `<path d="M70 78c0-16 14-22 30-22s30 6 30 22c10 6 16 16 16 28v34c0 12-12 20-28 20H82c-16 0-28-8-28-20v-34c0-12 6-22 16-28z" fill="${tone}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M86 62c4 10 24 10 28 0" fill="none" stroke="${INK}" stroke-width="1.5"/>
      <path d="M92 70h16" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M78 112h44" stroke="${INK}" stroke-width="1.3" opacity=".35"/>`;
  },
  bowl() {
    return `<path d="M48 108h104c-4 32-28 48-52 48s-48-16-52-48z" fill="#F4EFE6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M58 108c6-22 22-36 42-36s36 14 42 36z" fill="#F7F4EE" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="100" cy="104" rx="28" ry="8" fill="#F3F6EE"/>
      <path d="M84 100c6 4 26 4 32 0" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".35"/>`;
  },
  bread() {
    return `<path d="M46 120c0-36 24-58 54-58s54 22 54 58v18H46z" fill="#E7C27A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M78 86c8 18 36 18 44 0" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M100 78v34" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>
      <path d="M46 128h108" stroke="${INK}" stroke-width="1.6"/>`;
  },
  sprout() {
    return `<path d="M68 120h64l8 40H60z" fill="#C4784A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M62 120h76" stroke="${INK}" stroke-width="1.6"/>
      <path d="M100 120V70" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M100 92c-18-4-28-18-30-32 16 2 26 12 30 28z" fill="#7E9A72" stroke="${INK}" stroke-width="1.4"/>
      <path d="M100 86c16-8 30-8 40-2-10 12-24 14-40 10z" fill="#1F3A2B"/>
      <circle cx="100" cy="154" r="3" fill="#6B3A28"/>`;
  },
  root(p) {
    const a = p.accent || '#E07A32';
    return `<path d="M92 52c8 6 12 6 16 0 2 16-2 28-8 36 18 4 28 2 36-6-6 22-16 40-22 62-8 18-16 28-14 36-2-12-2-24 2-40-10 8-16 8-26 4 6-20 12-40 16-58-8 2-16 0-22-6 8-8 16-14 22-28z" fill="${a}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M96 48c2-12 8-20 8-20M108 50c6-10 8-16 6-22" fill="none" stroke="#3E6B45" stroke-width="1.7" stroke-linecap="round"/>`;
  },
  wedge() {
    return `<path d="M48 86h104L100 154z" fill="#F3E2A8" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M48 86c16 10 88 10 104 0" fill="#F7E7B8" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="78" cy="108" r="3" fill="${CLAY}" opacity=".7"/>
      <circle cx="112" cy="104" r="2.4" fill="${CLAY}" opacity=".55"/>
      <circle cx="96" cy="124" r="2.2" fill="${CLAY}" opacity=".5"/>`;
  },
  brick(p) {
    const a = p.accent || '#C4894A';
    return `<rect x="48" y="78" width="104" height="64" rx="8" fill="${a}" stroke="${INK}" stroke-width="1.6"/>
      <path d="M48 98h104" stroke="${INK}" stroke-width="1.3" opacity=".35"/>
      <path d="M70 78v64M130 78v64" stroke="#F7F4EE" stroke-width="1.4" opacity=".35"/>`;
  },
  biscuit() {
    return `<circle cx="78" cy="108" r="28" fill="#F3E2B8" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="122" cy="112" r="26" fill="#E7D3A0" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="70" cy="100" r="2" fill="${INK}"/><circle cx="84" cy="112" r="2" fill="${INK}"/><circle cx="74" cy="118" r="2" fill="${INK}"/>
      <circle cx="116" cy="106" r="2" fill="${INK}"/><circle cx="128" cy="118" r="2" fill="${INK}"/>`;
  },
  cup() {
    return `<path d="M58 78h70v36c0 22-16 36-35 36s-35-14-35-36z" fill="#FBF9F5" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M128 90h14c8 0 14 8 14 16s-6 16-14 16h-14" fill="none" stroke="${INK}" stroke-width="1.6"/>
      <path d="M72 70c6-12 8-12 8 0M92 66c6-14 8-14 8 0M110 70c6-12 8-12 8 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>
      <path d="M68 100h50" stroke="#C4A574" stroke-width="6" stroke-linecap="round" opacity=".85"/>`;
  },
  bloom(p) {
    const a = p.accent || '#C94B6A';
    const petals = p.variant === 1
      ? `<circle cx="100" cy="104" r="18" fill="${a}" stroke="${INK}" stroke-width="1.4"/>
         <circle cx="100" cy="70" r="14" fill="${a}" stroke="${INK}" stroke-width="1.3"/>
         <circle cx="132" cy="96" r="14" fill="${a}" stroke="${INK}" stroke-width="1.3"/>
         <circle cx="120" cy="132" r="14" fill="${a}" stroke="${INK}" stroke-width="1.3"/>
         <circle cx="80" cy="132" r="14" fill="${a}" stroke="${INK}" stroke-width="1.3"/>
         <circle cx="68" cy="96" r="14" fill="${a}" stroke="${INK}" stroke-width="1.3"/>
         <circle cx="100" cy="104" r="7" fill="#F7F1E4" stroke="${INK}" stroke-width="1.2"/>`
      : `<circle cx="100" cy="78" r="16" fill="${a}"/>
         <circle cx="132" cy="100" r="16" fill="${a}"/>
         <circle cx="120" cy="136" r="16" fill="${a}"/>
         <circle cx="80" cy="136" r="16" fill="${a}"/>
         <circle cx="68" cy="100" r="16" fill="${a}"/>
         <circle cx="100" cy="108" r="14" fill="#F2E07A" stroke="${INK}" stroke-width="1.4"/>`;
    return `${petals}<path d="M100 150v16" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
  },
  soap(p) {
    const a = p.accent || '#E0A060';
    return `<rect x="46" y="78" width="108" height="62" rx="16" fill="${a}" stroke="${INK}" stroke-width="1.6"/>
      <rect x="58" y="66" width="84" height="28" rx="12" fill="#F6E7D4" stroke="${INK}" stroke-width="1.4"/>
      <path d="M70 110h40" stroke="#F7F4EE" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  },
  sticks() {
    return `<path d="M78 150c2-40 4-70 2-96" stroke="#8C5A3C" stroke-width="3" stroke-linecap="round"/>
      <path d="M100 156c0-46 2-78 0-104" stroke="#6B3A28" stroke-width="3" stroke-linecap="round"/>
      <path d="M122 148c-2-36-2-64 2-92" stroke="#A86832" stroke-width="3" stroke-linecap="round"/>
      <path d="M96 52c6-10 8-10 10 0M118 58c4-8 6-8 8 2" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".45" stroke-linecap="round"/>
      <circle cx="100" cy="46" r="3" fill="${CLAY}" opacity=".7"/>`;
  },
  vial(p) {
    const a = p.accent || '#C4A15A';
    return `<rect x="88" y="46" width="24" height="18" rx="3" fill="#E7E0D4" stroke="${INK}" stroke-width="1.5"/>
      <path d="M80 68h40l10 18v48c0 10-8 16-16 16H86c-8 0-16-6-16-16V86z" fill="#FBF9F5" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M72 112h56v22c0 8-6 14-14 14H86c-8 0-14-6-14-14z" fill="${a}"/>
      <circle cx="100" cy="78" r="3" fill="${a}"/>`;
  },
  candle(p) {
    const a = p.accent || '#F0D48A';
    return `<rect x="78" y="86" width="44" height="70" rx="4" fill="${a}" stroke="${INK}" stroke-width="1.6"/>
      <path d="M100 86V64" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M100 48c8 6 8 14 0 18-8-4-8-12 0-18z" fill="${CLAY}"/>
      <path d="M86 86c4 6 24 6 28 0" fill="#F7F4EE" opacity=".45"/>`;
  },
  pods(p) {
    const a = p.accent || '#C4A574';
    return `<ellipse cx="78" cy="108" rx="16" ry="26" fill="${a}" stroke="${INK}" stroke-width="1.4" transform="rotate(-20 78 108)"/>
      <ellipse cx="108" cy="100" rx="16" ry="26" fill="#E7D3A8" stroke="${INK}" stroke-width="1.4" transform="rotate(8 108 100)"/>
      <ellipse cx="132" cy="118" rx="14" ry="22" fill="${a}" stroke="${INK}" stroke-width="1.4" transform="rotate(24 132 118)"/>`;
  },
  seeds(p) {
    const a = p.accent || '#C4A574';
    return `<g fill="${a}" stroke="${INK}" stroke-width="1.3">
      <ellipse cx="78" cy="96" rx="8" ry="14" transform="rotate(-18 78 96)"/>
      <ellipse cx="104" cy="86" rx="8" ry="14" transform="rotate(10 104 86)"/>
      <ellipse cx="128" cy="100" rx="7" ry="13" transform="rotate(20 128 100)"/>
      <ellipse cx="88" cy="124" rx="8" ry="13"/>
      <ellipse cx="116" cy="128" rx="7" ry="12" transform="rotate(-12 116 128)"/>
    </g>`;
  },
};

function artwork(p) {
  const draw = DRAW[p.art] || DRAW.greens;
  return frame(p.wash, draw(p));
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const CART_KEY = 'leucaena-feira-cart';
const SESSION_KEY = 'leucaena-feira-session';
const DELIVERY_KEY = 'leucaena-feira-delivery';
const TOKEN_KEY = 'leucena_token';

const DELIVERIES = [
  {
    id: 'casa',
    title: 'Entrega na casa',
    open: true,
    status: 'Aberto',
    min: 0,
    fee: 0,
    freeFrom: 0,
    place: 'Na casa do cliente',
    note: 'A entrega é feita na casa do cliente.',
  },
];

const state = {
  query: '',
  seal: '',
  filters: { seal: '', tag: '', section: '', priceMin: '', priceMax: '', offer: false, stock: false, destaque: false },
  deliveries: null,
  editDeliveryId: '',
  newDeliveryId: '',
  benchOpen: -1,
  settingsOpen: '',
  cart: [],
  user: null,
  delivery: null,
  confirmed: null,
  address: null,
  pix: { name: '', key: '', type: 'e-mail' },
  accountOrderId: null,
  ordersAdmin: false,
  triageStep: 'separar',
  triageOrders: [],
  harvest: {},
  pickCat: '',
  store: null,
  labPeople: [],
  labGreens: 11,
  editKey: '',
  editDraft: null,
  orderMessage: '',
};
const ORDER_STATUS = { feito: 'Pedido Feito', preparado: 'Preparado', entregue: 'Entregue' };
const PAY_STATUS = { pending: 'Pendente', paid: 'Pago', refused: 'Recusado', unpaid: 'Pendente' };
const SEAL_FILTERS = [
  ['', 'Todos'],
  ['ORG', 'Orgânico certificado'],
  ['AE', 'Agroecológico'],
  ['ART', 'Artesanal'],
];
const ADDRESS_TYPES = { residence: 'Entregar na minha residência', concierge: 'Entregar na portaria' };

let adminDraft = null;

let spy = null;
let toastTimer = 0;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function stockLabel(n) {
  return n === 1 ? '1 disponível' : `${n} disponíveis`;
}
function qtyOf(id) {
  const line = state.cart.find((l) => l.id === id);
  return line ? line.qty : 0;
}
function queryNorm() {
  return norm(state.query.trim());
}
function productHit(p, q) {
  const sealText = (p.seals || []).map((s) => `${s} ${SEAL_WORDS[s] || ''}`).join(' ');
  const blob = norm([p.name, p.blurb, p.editorial || '', p.tag || '', p.unit, sealText].join(' '));
  return blob.includes(q);
}
function isOffer(p) {
  return p.offer === true || (p.compareAt && p.compareAt > p.price);
}
function wordsOf(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean);
}
function clipWords(text, max) {
  const words = wordsOf(text);
  return words.length <= max ? String(text || '').trim() : words.slice(0, max).join(' ');
}
function inferPack(unit) {
  const raw = String(unit || '').trim();
  const low = norm(raw);
  if (low === 'maco') return { sale: 'maco', netQty: null, netUnit: '' };
  if (low.includes('duzia')) return { sale: 'duzia', netQty: null, netUnit: '' };
  if (low === 'caixa') return { sale: 'caixa', netQty: null, netUnit: '' };
  if (low === 'unidade') return { sale: 'unidade', netQty: null, netUnit: '' };
  const m = raw.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)$/i);
  if (!m) return { sale: 'unidade', netQty: null, netUnit: '' };
  const n = Number(m[1].replace(',', '.'));
  const nu = m[2].toLowerCase() === 'l' ? 'L' : m[2].toLowerCase();
  if (nu === 'kg') return { sale: 'peso', netQty: n, netUnit: 'kg' };
  if (nu === 'g') return { sale: 'unidade', netQty: n, netUnit: 'g' };
  return { sale: 'unidade', netQty: n, netUnit: nu };
}
function packOf(p) {
  if (p.sale) return { sale: p.sale, netQty: p.netQty || null, netUnit: p.netUnit || '' };
  return inferPack(p.unit);
}
function weightText(qty, nu) {
  if (!qty || !nu) return '';
  const n = String(qty).replace('.', ',');
  if (nu === 'kg' || nu === 'L') return `${n} ${nu}`;
  if (nu === 'ml') return `${n} ml`;
  return `${n}${nu}`;
}
function formatUnit(p) {
  const pack = packOf(p);
  const w = weightText(pack.netQty, pack.netUnit);
  if (pack.sale === 'peso') return w || 'kg';
  if (pack.sale === 'maco') return w ? `Maço · ${w}` : 'Maço';
  if (pack.sale === 'duzia') return '1 dúzia';
  if (pack.sale === 'caixa') return w ? `caixa · ${w}` : 'caixa';
  if (pack.sale === 'litro') return w || '1 L';
  return w || 'unidade';
}
function filterCount() {
  const f = state.filters;
  return [f.seal, f.tag, f.section, f.priceMin, f.priceMax, f.offer, f.stock, f.destaque].filter(Boolean).length;
}
function filtersOn() {
  return filterCount() > 0;
}
function filterHit(p) {
  const f = state.filters;
  if (f.seal && !(p.seals || []).includes(f.seal)) return false;
  if (f.tag && !(p.seals || []).includes(f.tag)) return false;
  if (f.section && p.section !== f.section) return false;
  if (f.offer && !isOffer(p)) return false;
  if (f.stock && !(Number(p.stock) > 0)) return false;
  if (f.destaque && !p.dualWhere) return false;
  if (f.priceMin !== '' && Number(p.price) < Number(f.priceMin)) return false;
  if (f.priceMax !== '' && Number(p.price) > Number(f.priceMax)) return false;
  return true;
}
function catalogTags() {
  const tags = new Set();
  PRODUCTS.forEach((p) => (p.seals || []).forEach((s) => { if (!SEAL[s]) tags.add(s); }));
  return [...tags].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
function visibleItems(section) {
  const q = queryNorm();
  let list = section.id === 'ofertas'
    ? PRODUCTS.filter((p) => isOffer(p) && p.active !== false)
    : PRODUCTS.filter((p) => p.section === section.id && p.active !== false);
  if (section.id === 'ofertas') {
    list = list.slice().sort((a, b) => (a.offerRank ?? 50) - (b.offerRank ?? 50));
  }
  list = list.filter(filterHit);
  if (!q) return list;
  return list.filter((p) => productHit(p, q));
}
function paintSealFilters() {
  const box = document.getElementById('seal-filters');
  if (!box) return;
  const n = filterCount();
  box.innerHTML = `<button type="button" class="filter-icon${n ? ' is-on' : ''}" id="filter-open" aria-label="Filtros" aria-haspopup="dialog">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/></svg>
    ${n ? `<span class="filter-count">${n}</span>` : ''}
  </button>`;
}
function fillFilterForm() {
  const form = document.getElementById('filter-form');
  if (!form) return;
  const f = state.filters;
  form.priceMin.value = f.priceMin;
  form.priceMax.value = f.priceMax;
  form.offer.checked = Boolean(f.offer);
  form.stock.checked = Boolean(f.stock);
  form.destaque.checked = Boolean(f.destaque);
  const section = form.section;
  section.innerHTML = `<option value="">Todas</option>${SECTIONS.filter((s) => s.id !== 'ofertas').map((s) => (
    `<option value="${s.id}"${f.section === s.id ? ' selected' : ''}>${esc(s.title)}</option>`
  )).join('')}`;
  document.getElementById('filter-seals').innerHTML = Object.entries(SEAL).map(([id, label]) => (
    `<label class="filter-pick${f.seal === id ? ' is-on' : ''}"><input type="radio" name="seal" value="${id}"${f.seal === id ? ' checked' : ''} /> ${esc(label)}</label>`
  )).join('') + `<label class="filter-pick${!f.seal ? ' is-on' : ''}"><input type="radio" name="seal" value=""${!f.seal ? ' checked' : ''} /> Todos</label>`;
  const tags = catalogTags();
  document.getElementById('filter-tags').innerHTML = tags.length
    ? tags.map((tag) => `<label class="filter-pick${f.tag === tag ? ' is-on' : ''}"><input type="radio" name="tag" value="${esc(tag)}"${f.tag === tag ? ' checked' : ''} /> ${esc(tag)}</label>`).join('')
      + `<label class="filter-pick${!f.tag ? ' is-on' : ''}"><input type="radio" name="tag" value=""${!f.tag ? ' checked' : ''} /> Todas</label>`
    : '<p class="hint">Nenhuma tag extra nesta banca.</p>';
}
function openFilterModal() {
  fillFilterForm();
  openLayer('modal-filters');
}
function readFilterForm() {
  const form = document.getElementById('filter-form');
  const data = new FormData(form);
  state.filters = {
    seal: String(data.get('seal') || ''),
    tag: String(data.get('tag') || ''),
    section: String(data.get('section') || ''),
    priceMin: String(form.priceMin.value || '').trim(),
    priceMax: String(form.priceMax.value || '').trim(),
    offer: form.offer.checked,
    stock: form.stock.checked,
    destaque: form.destaque.checked,
  };
  state.seal = state.filters.seal;
}
function clearFilters() {
  state.filters = { seal: '', tag: '', section: '', priceMin: '', priceMax: '', offer: false, stock: false, destaque: false };
  state.seal = '';
}
function isDual(section, p) {
  return p.dualWhere === section.id;
}

function priceBits(p) {
  const sale = p.compareAt && p.compareAt > p.price;
  return `<span class="price${sale ? ' is-sale' : ''}">${brl.format(p.price)}</span>${sale ? `<span class="price-old">${brl.format(p.compareAt)}</span>` : ''}<span class="unit">${esc(formatUnit(p))}</span>`;
}
function sealLabel(s) {
  return SEAL[s] || s;
}
function sealsHTML(p) {
  return `<span class="seals">${(p.seals || []).map((s) => `<span class="seal">${esc(sealLabel(s))}</span>`).join('')}</span>`;
}
function stepperHTML(id) {
  const p = byId(id);
  if (!p) return '';
  const q = qtyOf(id);
  if (!q) {
    return `<button type="button" class="plus" data-inc="${id}" aria-label="Adicionar ${esc(p.name)} ao carrinho">${icon('plus', 18)}</button>`;
  }
  const dis = q >= p.stock ? 'disabled' : '';
  return `<div class="stepper" role="group" aria-label="Quantidade de ${esc(p.name)}">
    <button type="button" data-dec="${id}" aria-label="Diminuir ${esc(p.name)}">${icon('minus', 16)}</button>
    <span>${q}</span>
    <button type="button" data-inc="${id}" aria-label="Aumentar ${esc(p.name)}" ${dis}>${icon('plus', 16)}</button>
  </div>`;
}
function currentStoreSlug() {
  const parts = location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'feira' && parts[1] === 'loja' && parts[2]) return decodeURIComponent(parts[2]).toLowerCase();
  return 'raiz';
}
function cartStorageKey() {
  return `${CART_KEY}:${currentStoreSlug()}`;
}
function canEditShop() {
  const user = state.user;
  if (!user) return false;
  if (user.admin) return true;
  if (user.role === 'producer') return !user.storeSlug || user.storeSlug === currentStoreSlug();
  return false;
}
function pencilHTML(p, key) {
  if (!key || !canEditShop() || state.previewing) return '';
  const open = state.editKey === key;
  return `<button type="button" class="edit-pencil" data-edit="${esc(key)}" aria-expanded="${open ? 'true' : 'false'}" aria-label="Editar ${esc(p.name)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>`;
}
function mediaHTML(p, ribbon, key) {
  const picture = p.thumb ? `<img class="thumb" src="${esc(p.thumb)}" alt="" />` : artwork(p);
  const flag = ribbon ? '<span class="offer-flag">Oferta</span>' : '';
  return `<div class="media">${flag}${picture}${pencilHTML(p, key)}<div class="stepper-slot" data-stepper="${p.id}">${stepperHTML(p.id)}</div></div>`;
}
function metaHTML(p) {
  return `<button type="button" class="pcard-open" data-open="${p.id}">
    <span class="pcard-name">${esc(p.name)}</span>
    ${sealsHTML(p)}
    <span class="pcard-blurb">${esc(p.blurb)}</span>
    <span class="price-row">${priceBits(p)}</span>
    <span class="stock">${stockLabel(p.stock)}</span>
  </button>`;
}
function cardHTML(p, ribbon, key) {
  return `<article class="pcard" data-card="${esc(key || p.id)}">${mediaHTML(p, ribbon, key)}${metaHTML(p)}</article>`;
}
function dualMark() {
  return `<span class="star" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="#E2B43A" stroke="#8C7010" stroke-width="1.2" stroke-linejoin="round" d="m12 2.4 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2 6.2 20.3l1.1-6.5L2.6 9.2l6.5-.9z"/></svg></span>`;
}
function dualHTML(p, ribbon, key) {
  return `<article class="dual" data-card="${esc(key || p.id)}">
    <div class="dual-copy" data-open="${p.id}" tabindex="0">
      <p class="dual-tag">${dualMark(p)}${esc(p.tag || p.name)}</p>
      <p class="dual-text">${esc(p.editorial || p.blurb)}</p>
    </div>
    <div class="dual-side">${mediaHTML(p, ribbon, key)}${metaHTML(p)}</div>
  </article>`;
}

function renderNav() {
  const html = SECTIONS.filter((s) => visibleItems(s).length).map((s) => (
    `<a class="cat-pill" href="#${s.id}">${esc(s.nav || s.title)}</a>`
  )).join('');
  document.getElementById('catlinks').innerHTML = html;
  syncCatOverflow();
}
function syncCatOverflow() {
  const bar = document.getElementById('catlinks');
  const prev = document.getElementById('cat-prev');
  const next = document.getElementById('cat-next');
  if (!bar || !prev || !next) return;
  prev.hidden = true;
  next.hidden = true;
  bar.classList.remove('is-fit');
  const overflow = bar.scrollWidth > bar.clientWidth + 1;
  prev.hidden = !overflow;
  next.hidden = !overflow;
  if (!overflow) bar.classList.add('is-fit');
}

function bindSpy() {
  if (spy) spy.disconnect();
  const sections = [...document.querySelectorAll('#shelves section')];
  spy = new IntersectionObserver((entries) => {
    const vis = entries.filter((e) => e.isIntersecting);
    if (!vis.length) return;
    vis.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    const id = vis[0].target.id;
    document.querySelectorAll('#catlinks a').forEach((a) => {
      const on = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-12% 0px -70% 0px', threshold: [0.15, 0.4] });
  sections.forEach((s) => spy.observe(s));
  const current = document.querySelector('#catlinks a.is-active');
  if (!current) {
    const first = document.querySelector('#catlinks a');
    if (first) {
      first.classList.add('is-active');
      first.setAttribute('aria-current', 'true');
    }
  }
}

function renderVitrine() {
  const q = queryNorm();
  const results = document.getElementById('results');
  const shelves = document.getElementById('shelves');
  const pool = PRODUCTS.filter((p) => p.active !== false && filterHit(p));
  const matched = !q ? pool : pool.filter((p) => productHit(p, q));
  renderNav();
  paintSealFilters();
  if ((q || filtersOn()) && !matched.length) {
    results.textContent = '';
    shelves.innerHTML = `<div class="empty"><p class="empty-title">Nada com esse filtro na banca.</p><p>Tente o nome do produto ou outro filtro.</p></div>`;
    if (spy) spy.disconnect();
    return;
  }
  if (!q) results.textContent = '';
  else {
    const n = matched.length;
    results.innerHTML = `${n} ${n === 1 ? 'item' : 'itens'} para “${esc(state.query.trim())}”. <button type="button" id="clear-results">Limpar</button>`;
  }
  shelves.innerHTML = SECTIONS.map((section) => {
    const items = visibleItems(section);
    if (!items.length) return '';
    const lead = section.id === 'ofertas' && !q
      ? '<p class="section-lead">Preços de colheita, enquanto durar a banca.</p>'
      : '';
    const cards = items.map((p) => {
      const ribbon = section.id !== 'ofertas' && isOffer(p);
      const key = `${section.id}:${p.id}`;
      const card = isDual(section, p) ? dualHTML(p, ribbon, key) : cardHTML(p, ribbon, key);
      return state.editKey === key && state.editDraft ? `${card}${shopEditHTML(state.editDraft, key)}` : card;
    }).join('');
    return `<section class="shelf" id="${section.id}">
      <div class="section-head"><h2 class="section-title">${esc(section.title)}</h2>${lead}</div>
      <div class="grid">${cards}</div>
    </section>`;
  }).join('');
  const clear = document.getElementById('clear-results');
  if (clear) {
    clear.addEventListener('click', () => {
      const input = document.getElementById('q');
      input.value = '';
      state.query = '';
      document.getElementById('search-clear').hidden = true;
      renderVitrine();
      input.focus();
    });
  }
  bindSpy();
  syncBenchHeights(shelves);
}

function paintSteppers() {
  document.querySelectorAll('[data-stepper]').forEach((el) => {
    el.innerHTML = stepperHTML(el.dataset.stepper);
  });
}
function paintBadge() {
  const n = state.cart.reduce((sum, l) => sum + l.qty, 0);
  const el = document.getElementById('cart-count');
  el.textContent = String(n);
  el.classList.toggle('is-zero', n === 0);
  document.getElementById('cart-btn').setAttribute(
    'aria-label',
    `Abrir carrinho, ${n} ${n === 1 ? 'item' : 'itens'}`
  );
}
function paintUser() {
  const label = state.user ? state.user.name : 'Entrar';
  document.getElementById('enter-label').textContent = label;
  document.getElementById('enter-btn').setAttribute('aria-label', state.user ? `Conta de ${state.user.name}` : 'Entrar');
  const admin = Boolean(state.user && state.user.admin);
  const producer = Boolean(state.user && state.user.role === 'producer');
  const staff = admin || producer;
  const adminBtn = document.getElementById('admin-btn');
  adminBtn.hidden = !staff;
  adminBtn.textContent = producer ? 'Minha loja' : 'Banca';
  document.getElementById('orders-btn').hidden = !state.user;
  const weekNav = document.getElementById('week-nav');
  if (weekNav) weekNav.hidden = !staff;
  const labNav = document.getElementById('lab-nav');
  if (labNav) labNav.hidden = !admin;
  const storesNav = document.getElementById('stores-nav');
  if (storesNav) storesNav.hidden = !admin;
  const benchNav = document.getElementById('bench-nav');
  if (benchNav) benchNav.hidden = !staff;
  const adminOpen = document.getElementById('admin-open');
  if (adminOpen) {
    adminOpen.hidden = !staff;
    adminOpen.textContent = producer ? 'Configurar a loja' : 'Gerir produtos';
  }
  const watchBtn = document.getElementById('order-watch');
  if (watchBtn) watchBtn.hidden = !staff;
  if (staff) watchOrders();
}
let orderWatchTimer = 0;
let seenOrderIds = null;
function orderNoticeText(order) {
  const who = (order.address && order.address.name) || 'Cliente';
  return `Pedido novo #${order.number} na ${order.store || STORE.name}. ${who}, ${brl.format(order.total)}. Pix ${PAY_STATUS[payKey(order)]}.`;
}
function showOrderNotice(order) {
  const box = document.getElementById('order-alert');
  const text = orderNoticeText(order);
  if (box) {
    box.hidden = false;
    box.innerHTML = `<p>${esc(text)}</p>
      <button type="button" class="btn-ghost" id="order-alert-copy">Copiar aviso</button>
      <a class="btn-primary" id="order-alert-zap" target="_blank" rel="noopener" href="https://wa.me/${esc(STORE.whatsapp)}?text=${encodeURIComponent(text)}">WhatsApp</a>
      <button type="button" class="linkish" id="order-alert-close">Fechar</button>`;
  }
  toast(text);
  if (window.Notification && Notification.permission === 'granted') {
    try { new Notification('Pedido novo', { body: text }); } catch { /* ignore */ }
  }
}
async function pollOrders() {
  if (!state.user || (!state.user.admin && state.user.role !== 'producer')) return;
  try {
    const res = await fetch('/feira/api/orders', { headers: buyerAuthHeaders(), cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const orders = (data.orders || []).filter((order) => !order.lab);
    const ids = new Set(orders.map((order) => order.id));
    if (!seenOrderIds) {
      seenOrderIds = ids;
      return;
    }
    const fresh = orders.find((order) => !seenOrderIds.has(order.id));
    seenOrderIds = ids;
    if (fresh) showOrderNotice(fresh);
  } catch { /* next poll */ }
}
function watchOrders() {
  if (orderWatchTimer || !state.user || (!state.user.admin && state.user.role !== 'producer')) return;
  pollOrders();
  orderWatchTimer = setInterval(pollOrders, 25000);
}
function deliveryList() {
  const list = Array.isArray(state.deliveries) && state.deliveries.length ? state.deliveries : DELIVERIES;
  return list.filter((d) => d && String(d.title || '').trim()).map((d) => ({
    ...d,
    place: 'Na casa do cliente',
    status: d.open ? 'Aberto' : 'Fechado',
    note: d.note || d.day || '',
  }));
}
function deliveryById(id) {
  return deliveryList().find((d) => d.id === id) || null;
}
async function loadDeliveries() {
  try {
    const res = await fetch(`/feira/api/deliveries?store=${encodeURIComponent(currentStoreSlug())}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.deliveries) && data.deliveries.length) {
      state.deliveries = data.deliveries.filter((d) => d && String(d.title || '').trim());
    }
  } catch { /* keep the current routes */ }
}
function paintDelivery() {
  const label = document.getElementById('delivery-label');
  label.textContent = state.delivery ? state.delivery.title : 'Escolha a entrega na sua casa';
}
function cartSubtotal() {
  return state.cart.reduce((sum, line) => {
    const p = byId(line.id);
    return p ? sum + p.price * line.qty : sum;
  }, 0);
}
function feeFor(sub) {
  const d = state.delivery;
  if (!d || !d.open) return null;
  if (d.freeFrom && sub >= d.freeFrom) return 0;
  return d.fee;
}
function shipNote() {
  const d = state.delivery;
  if (!d) return 'Escolha a entrega na sua casa antes de reservar.';
  if (!d.open) return 'Essa entrega está fechada.';
  const sub = cartSubtotal();
  if (sub < d.min) return `Pedido mínimo ${brl.format(d.min)} nesta entrega.`;
  if (feeFor(sub) === 0) return `Frete grátis a partir de ${brl.format(d.freeFrom)} na entrega em casa.`;
  return `Taxa de entrega ${brl.format(d.fee)}. Combine o horário no Zap 73 998273001.`;
}
function locEditHTML(d) {
  return `<form class="loc-edit" id="loc-edit-form">
    <label>Prazo<input data-d="title" value="${esc(d.title || '')}" maxlength="80" required /></label>
    <label>Dia<input data-d="day" value="${esc(d.day || '')}" maxlength="40" /></label>
    <label>Taxa<input data-d="fee" type="number" min="0" step="0.01" value="${esc(d.fee ?? 0)}" /></label>
    <label>Mínimo<input data-d="min" type="number" min="0" step="0.01" value="${esc(d.min ?? 0)}" /></label>
    <label>Frete grátis a partir de<input data-d="freeFrom" type="number" min="0" step="0.01" value="${esc(d.freeFrom ?? 0)}" /></label>
    <label>Observação<input data-d="note" value="${esc(d.note || '')}" maxlength="600" /></label>
    <label class="delivery-open"><input data-d="open" type="checkbox"${d.open ? ' checked' : ''} /> Entrega aberta</label>
    <input type="hidden" data-d="id" value="${esc(d.id || '')}" />
    <div class="loc-edit-actions">
      <button type="button" class="btn-ghost" data-loc-cancel>Cancelar</button>
      <button type="submit" class="btn-primary">Salvar entrega</button>
    </div>
  </form>`;
}
function paintLocStaff() {
  const box = document.getElementById('loc-staff');
  if (!box) return;
  if (!canEditShop()) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  if (state.editDeliveryId === 'new' && !state.newDeliveryId) state.newDeliveryId = `rota-${Date.now()}`;
  const editing = state.editDeliveryId === 'new'
    ? { id: state.newDeliveryId, title: '', day: '', fee: 0, min: 0, freeFrom: 0, note: '', open: true }
    : deliveryById(state.editDeliveryId);
  box.innerHTML = `${editing ? locEditHTML(editing) : ''}
    <button type="button" class="btn-ghost" id="loc-add">Nova entrega</button>
    <p class="hint" id="loc-status"></p>`;
}
function paintLoc() {
  const box = document.getElementById('loc-options');
  const title = document.getElementById('loc-title');
  if (title) title.textContent = canEditShop() ? 'Entrega na casa do cliente' : 'Escolha a entrega na sua casa';
  if (!box) return;
  const staff = canEditShop();
  box.innerHTML = deliveryList().map((d) => `
    <div class="loc-wrap">
      <button type="button" class="loc-card${d.open ? '' : ' is-closed'}" id="card_delivery_${d.id}" data-delivery="${d.id}"${d.open ? '' : ' disabled'}>
        <div class="loc-top">
          <span class="loc-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></span>
          <span class="loc-title">${esc(d.title)}</span>
          <span class="loc-status ${d.open ? 'is-open' : 'is-closed'}">${esc(d.status)}</span>
        </div>
        <div class="loc-meta">Pedido mínimo ${brl.format(d.min)} · Taxa de entrega: ${brl.format(d.fee)}</div>
        <div class="loc-label">Entrega na casa</div>
        <div class="loc-place">${esc(d.day || 'Na casa do cliente')}${d.note ? `<span class="loc-note"> · ${esc(d.note)}</span>` : ''}</div>
      </button>
      ${staff ? `<div class="loc-tools">
        <button type="button" class="btn-ghost" data-loc-edit="${esc(d.id)}">Editar</button>
        <button type="button" class="linkish" data-loc-del="${esc(d.id)}">Apagar</button>
      </div>` : ''}
    </div>`).join('');
  paintLocStaff();
}
function readLocEdit() {
  const form = document.getElementById('loc-edit-form');
  if (!form) return null;
  const val = (key) => form.querySelector(`[data-d="${key}"]`);
  return {
    id: val('id').value,
    title: val('title').value,
    day: val('day').value,
    place: 'Na casa do cliente',
    fee: val('fee').value,
    min: val('min').value,
    freeFrom: val('freeFrom').value,
    note: val('note').value,
    open: val('open').checked,
  };
}
async function saveDeliveries(list) {
  const status = document.getElementById('loc-status');
  const res = await fetch('/feira/api/deliveries', {
    method: 'PUT',
    headers: buyerAuthHeaders(),
    body: JSON.stringify({ storeId: (state.store && state.store.id) || currentStoreSlug(), deliveries: list }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Não salvou as entregas.');
  state.deliveries = data.deliveries;
  state.editDeliveryId = '';
  state.newDeliveryId = '';
  paintLoc();
  paintDelivery();
  if (status) status.textContent = 'Entregas salvas.';
}
function renderDrawer() {
  const list = document.getElementById('drawer-list');
  const foot = document.getElementById('drawer-foot');
  const top = list.scrollTop;
  if (state.confirmed) {
    const c = state.confirmed;
    list.innerHTML = `<div class="confirm"><p class="dialog-kicker">Pedido</p><h3>#${esc(c.number || '')}</h3><p>${c.n} ${c.n === 1 ? 'item' : 'itens'} para ${esc(c.who)}, ${esc(c.title)}, na casa.</p></div>`;
    foot.innerHTML = `<button type="button" class="btn-primary btn-block" id="see-order">Ver pedido</button>
      <button type="button" class="btn-ghost btn-block" data-close="drawer">Voltar à feira</button>`;
    return;
  }
  if (!state.cart.length) {
    list.innerHTML = '<div class="cart-empty"><strong>O carrinho ainda está vazio.</strong><p>A banca está aberta aqui embaixo. Escolha um maço, uma polpa, um pão.</p></div>';
    foot.innerHTML = '<button type="button" class="btn-ghost btn-block" id="goto-ofertas">Ver ofertas</button>';
    return;
  }
  list.innerHTML = state.cart.map((line) => {
    const p = byId(line.id);
    if (!p) return '';
    return `<article class="line">
      <div class="line-art">${artwork(p)}</div>
      <div>
        <p class="line-name">${esc(p.name)}</p>
        <p class="line-unit">${esc(formatUnit(p))} · ${brl.format(p.price)}</p>
        <div class="stepper-slot stepper-inline" data-stepper="${p.id}">${stepperHTML(p.id)}</div>
      </div>
      <div class="line-end">
        <strong>${brl.format(p.price * line.qty)}</strong>
        <button type="button" data-remove="${p.id}">Remover</button>
      </div>
    </article>`;
  }).join('');
  const sub = cartSubtotal();
  const fee = feeFor(sub);
  const feeRow = fee == null ? '' : `<div class="subtotal"><span>Taxa</span><strong>${fee === 0 ? 'Grátis' : brl.format(fee)}</strong></div>
    <div class="subtotal"><span>Total</span><strong>${brl.format(sub + fee)}</strong></div>`;
  foot.innerHTML = `<div class="subtotal"><span>Subtotal</span><strong>${brl.format(sub)}</strong></div>
    ${feeRow}
    <p class="ship-note">${esc(shipNote())}</p>
    <button type="button" class="btn-primary btn-block" id="reserve">Reservar pedido</button>`;
  list.scrollTop = top;
}

function persistCart() {
  try { localStorage.setItem(cartStorageKey(), JSON.stringify(state.cart)); } catch { /* ignore */ }
}
function setQty(id, qty) {
  const p = byId(id);
  if (!p) return;
  qty = Math.max(0, Math.min(p.stock, qty));
  if (qty === qtyOf(id)) return;
  const i = state.cart.findIndex((l) => l.id === id);
  if (qty === 0) {
    if (i >= 0) state.cart.splice(i, 1);
  } else if (i >= 0) state.cart[i].qty = qty;
  else state.cart.push({ id, qty });
  state.confirmed = null;
  persistCart();
  paintBadge();
  if (!document.getElementById('drawer').hidden) renderDrawer();
  paintSteppers();
  document.getElementById('live').textContent = qty === 0
    ? `${p.name} saiu do carrinho.`
    : `${qty} de ${p.name} no carrinho.`;
}

function openLayer(id, opts = {}) {
  if (!opts.keep) {
    document.querySelectorAll('[data-layer]').forEach((el) => { el.hidden = true; });
  }
  const el = document.getElementById(id);
  el.hidden = false;
  document.body.classList.add('locked');
  const auto = [...el.querySelectorAll('[data-autofocus]')].find((n) => n.offsetParent !== null);
  const focus = auto || el.querySelector('.dialog, .drawer-panel');
  if (focus) focus.focus();
}
function closeLayer(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.hidden = true;
  if (id === 'drawer') state.confirmed = null;
  const any = [...document.querySelectorAll('[data-layer]')].some((node) => !node.hidden);
  if (!any) document.body.classList.remove('locked');
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

function openProduct(id) {
  const p = byId(id);
  if (!p) return;
  const editorial = Boolean(p.editorial);
  document.getElementById('product-body').innerHTML = `
    <div class="product-layout">
      <div class="media">${artwork(p)}<div class="stepper-slot" data-stepper="${p.id}">${stepperHTML(p.id)}</div></div>
      <div class="product-copy">
        ${sealsHTML(p)}
        <h2 id="product-title">${esc(p.name)}</h2>
        <p class="product-text${editorial ? ' is-editorial' : ''}">${esc(editorial ? p.editorial : p.blurb)}</p>
        <div class="price-row" style="margin-top:14px">${priceBits(p)}</div>
        <p class="stock">${stockLabel(p.stock)}</p>
        <p class="origin">${esc(STORE.name)} · ${esc(STORE.city)}</p>
      </div>
    </div>`;
  openLayer('modal-product');
}

function chooseDelivery(id) {
  const d = deliveryById(id);
  if (!d || !d.open) return;
  state.delivery = d;
  try { localStorage.setItem(DELIVERY_KEY, d.id); } catch { /* ignore */ }
  paintDelivery();
  closeLayer('modal-cep');
  if (!document.getElementById('drawer').hidden) renderDrawer();
  toast(d.title);
}
function reserve() {
  if (!state.cart.length) return;
  if (!state.user) {
    openAuth();
    toast('Entre para reservar o pedido.');
    return;
  }
  const d = state.delivery;
  if (!d || !d.open) {
    paintLoc();
    openLayer('modal-cep', { keep: true });
    toast('Escolha uma entrega aberta.');
    return;
  }
  const sub = cartSubtotal();
  if (sub < d.min) {
    toast(`O mínimo desta rota é ${brl.format(d.min)}.`);
    return;
  }
  openCheckout();
}

function buyerAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (state.user && state.user.token) headers.Authorization = `Bearer ${state.user.token}`;
  else if (state.user && state.user.admin) {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}
function fmtDay(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR');
}
function fmtWhen(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function waDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}
function blankAddress() {
  const user = state.user || {};
  const saved = state.address || {};
  return {
    name: saved.name || user.name || '',
    email: saved.email || user.email || '',
    phone: saved.phone || '',
    cep: saved.cep || '',
    street: saved.street || '',
    number: saved.number || '',
    complement: saved.complement || '',
    district: saved.district || '',
    city: saved.city || '',
    state: saved.state || '',
    recipient: saved.recipient || saved.name || user.name || '',
    deliveryType: saved.deliveryType || 'residence',
  };
}
function addressFields(address) {
  const a = address || blankAddress();
  const required = new Set(['name', 'phone', 'street', 'number', 'district', 'city']);
  const input = (label, name, value, wide) => `<label class="${wide ? 'span-2' : ''}">${label}<input name="${name}" value="${esc(value || '')}"${required.has(name) ? ' required' : ''} /></label>`;
  return `<div class="checkout-grid">
    ${input('Nome', 'name', a.name, true)}
    ${input('Email', 'email', a.email)}
    ${input('Telefone', 'phone', a.phone)}
    ${input('CEP', 'cep', a.cep)}
    ${input('Rua', 'street', a.street)}
    ${input('Número', 'number', a.number)}
    ${input('Complemento', 'complement', a.complement)}
    ${input('Bairro', 'district', a.district)}
    ${input('Cidade', 'city', a.city)}
    ${input('Estado', 'state', a.state)}
    ${input('Destinatário', 'recipient', a.recipient)}
    <label>Entrega
      <select name="deliveryType">
        <option value="residence"${a.deliveryType !== 'concierge' ? ' selected' : ''}>Entregar na minha residência</option>
        <option value="concierge"${a.deliveryType === 'concierge' ? ' selected' : ''}>Entregar na portaria</option>
      </select>
    </label>
  </div>`;
}
function readAddressForm(form) {
  const data = new FormData(form);
  const address = {};
  ['name', 'email', 'phone', 'cep', 'street', 'number', 'complement', 'district', 'city', 'state', 'recipient', 'deliveryType'].forEach((key) => {
    address[key] = String(data.get(key) || '').trim();
  });
  return address;
}
function openCheckout() {
  const d = state.delivery;
  const sub = cartSubtotal();
  const fee = feeFor(sub);
  document.getElementById('checkout-route').textContent = `${d.title} · na casa do cliente. Produtos ${brl.format(sub)}, frete ${fee === 0 ? 'grátis' : brl.format(fee || 0)}.`;
  document.getElementById('checkout-form').innerHTML = `${addressFields(blankAddress())}
    <button type="submit" class="btn-primary btn-block" id="checkout-submit">Confirmar pedido</button>`;
  openLayer('modal-checkout');
}
async function loadAddress() {
  if (!state.user) return;
  try {
    const res = await fetch('/feira/api/address', { headers: buyerAuthHeaders(), cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    state.address = data.address || null;
  } catch { /* ignore */ }
}
async function loadPix() {
  try {
    const res = await fetch(`/feira/api/pix?store=${encodeURIComponent(currentStoreSlug())}`, { cache: 'no-store' });
    if (!res.ok) return;
    state.pix = await res.json();
  } catch { /* ignore */ }
}
function applyBuyer(data) {
  const producer = data.role === 'producer';
  state.user = {
    name: data.name,
    email: data.email || '',
    admin: false,
    guest: !producer,
    role: data.role || 'buyer',
    storeId: data.storeId || '',
    storeSlug: data.storeSlug || '',
    buyerId: data.buyerId,
    token: data.token,
  };
  writeSession({
    admin: false,
    guest: !producer,
    role: state.user.role,
    storeId: state.user.storeId,
    storeSlug: state.user.storeSlug,
    name: data.name,
    email: data.email || '',
    buyerId: data.buyerId,
    token: data.token,
  });
  paintUser();
  renderVitrine();
  if (producer && data.storeSlug && currentStoreSlug() !== data.storeSlug) {
    location.assign(`/feira/loja/${encodeURIComponent(data.storeSlug)}`);
  }
}
function showAccount(tab, orderId) {
  if (tab === 'shop') {
    document.body.classList.remove('is-account', 'is-bench');
    document.getElementById('orders-screen').hidden = true;
    return;
  }
  if (!state.user) {
    openAuth();
    return;
  }
  document.body.classList.add('is-account');
  document.body.classList.toggle('is-bench', tab === 'bench');
  document.getElementById('orders-screen').hidden = false;
  document.querySelectorAll('[data-account]').forEach((btn) => {
    btn.classList.toggle('is-on', btn.dataset.account === tab);
  });
  if (tab === 'address') renderAddressBook();
  else if (tab === 'week') {
    if (!state.user.admin && state.user.role !== 'producer') {
      renderOrdersList();
      return;
    }
    const step = ['separar', 'entregar', 'entrega'].includes(state.triageStep) ? state.triageStep : 'separar';
    state.triageStep = step;
    if (location.hash !== `#${step}`) history.replaceState(null, '', `#${step}`);
    renderTriage();
  } else if (tab === 'lab') {
    if (!state.user.admin) {
      renderOrdersList();
      return;
    }
    if (location.hash !== '#testar') history.replaceState(null, '', '#testar');
    renderLab();
  } else if (tab === 'stores') {
    if (!state.user.admin) {
      renderOrdersList();
      return;
    }
    if (location.hash !== '#lojas') history.replaceState(null, '', '#lojas');
    renderStores();
  } else if (tab === 'bench') {
    if (!state.user.admin && state.user.role !== 'producer') {
      renderOrdersList();
      return;
    }
    if (location.hash !== '#produtos') history.replaceState(null, '', '#produtos');
    adminDraft = PRODUCTS.map((p) => normalizeDraft({ ...p, seals: [...(p.seals || [])] }));
    loadPix().then(() => renderAdmin());
  } else if (orderId) renderOrderDetail(orderId);
  else renderOrdersList();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function payKey(order) {
  return order && (order.paymentStatus === 'paid' || order.paymentStatus === 'refused') ? order.paymentStatus : 'pending';
}
function payControl(order, staff) {
  const key = payKey(order);
  if (!staff) return `<span class="pay-pill is-${key}">${PAY_STATUS[key]}</span>`;
  const options = ['pending', 'paid', 'refused'].map((id) => (
    `<option value="${id}"${key === id ? ' selected' : ''}>${PAY_STATUS[id]}</option>`
  )).join('');
  return `<select class="status-select pay-select is-${key}" data-pay="${esc(order.id)}">${options}</select>`;
}
function timelineHTML(order) {
  const stage = order.stage || '';
  const line = order.timeline && typeof order.timeline === 'object' ? order.timeline : {};
  const steps = [
    ['feito', 'Feito', line.feito || order.createdAt, true],
    ['separado', 'Separado', line.separado, stage === 'entregar' || stage === 'entrega' || stage === 'entregue' || order.status === 'preparado' || order.status === 'entregue'],
    ['caminho', 'A caminho', line.caminho, stage === 'entrega' || stage === 'entregue'],
    ['entregue', 'Entregue', line.entregue, stage === 'entregue' || order.status === 'entregue'],
  ];
  return `<ol class="order-steps">${steps.map(([id, label, when, on]) => `
    <li class="${on ? 'is-on' : ''}">
      <strong>${label}</strong>
      <span>${when ? esc(fmtWhen(when)) : (on ? 'Atualizado' : 'Aguardando')}</span>
    </li>`).join('')}</ol>`;
}
function statusControl(order, admin) {
  if (!admin) return `<span class="status-pill is-${esc(order.status)}">${esc(ORDER_STATUS[order.status] || order.status)}</span>`;
  const options = Object.entries(ORDER_STATUS).map(([id, label]) => (
    `<option value="${id}"${order.status === id ? ' selected' : ''}>${label}</option>`
  )).join('');
  return `<select class="status-select is-${esc(order.status)}" data-status="${esc(order.id)}">${options}</select>`;
}
async function renderOrdersList() {
  state.accountOrderId = null;
  const main = document.getElementById('orders-main');
  main.innerHTML = '<div class="orders-card"><div class="orders-empty">Carregando pedidos…</div></div>';
  try {
    const res = await fetch('/feira/api/orders', { headers: buyerAuthHeaders(), cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não foi possível carregar os pedidos.');
    const staff = Boolean(data.staff || data.admin);
    state.ordersAdmin = staff;
    const orders = data.orders || [];
    const title = data.admin ? 'Pedidos da banca' : (staff ? 'Pedidos da loja' : 'Pedidos');
    if (!orders.length) {
      main.innerHTML = `<div class="orders-card"><div class="orders-head"><h2>${title}</h2></div><p class="orders-empty">Nenhum pedido ainda. Reserve na banca para ver a encomenda aqui.</p></div>`;
      return;
    }
    main.innerHTML = `<div class="orders-card">
      <div class="orders-head"><h2>${title}</h2></div>
      <div class="orders-table-wrap"><table class="orders-table">
        <thead><tr>
          <th>Pedido</th><th>Loja</th><th>Total</th><th>A receber</th><th>Entrega</th><th>Feito em</th><th>Data entrega</th><th>Forma</th>
        </tr></thead>
        <tbody>${orders.map((order) => `<tr>
          <td><div class="order-actions"><button type="button" class="order-badge" data-order="${esc(order.id)}">#${esc(order.number)}</button>${order.lab ? '<em class="lab-tag">Teste</em>' : ''}${order.archived ? '<em class="lab-tag">Arquivado</em>' : ''}${staff ? '' : `<button type="button" class="repeat-link" data-repeat="${esc(order.id)}">Repetir compra</button>`}</div></td>
          <td><div class="store-cell"><img src="/img/leucaena-earth-logo.png" alt="" /><span>${esc(order.store)}</span></div></td>
          <td>${brl.format(order.total)}</td>
          <td><span class="pay-pill is-${payKey(order)}">${brl.format(order.total)} <span>(PIX · ${PAY_STATUS[payKey(order)]})</span></span></td>
          <td>${statusControl(order, staff)}</td>
          <td>${esc(fmtDay(order.createdAt))}</td>
          <td>${esc(order.delivery && order.delivery.title)}</td>
          <td>${esc(order.delivery && order.delivery.method)}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  } catch (err) {
    main.innerHTML = `<div class="orders-card"><p class="orders-empty">${esc(err.message || 'Sem conexão com a banca.')}</p></div>`;
  }
}
function fullAddress(address) {
  return [address.street, address.number, address.complement ? `(${address.complement})` : '', address.district, address.city, address.state]
    .filter(Boolean).join(', ');
}
function whatsText(order, pix) {
  const mark = {
    order: '\u{1F4E6}',
    cart: '\u{1F6D2}',
    money: '\u{1F4B0}',
    pay: '\u{1F4B3}',
    truck: '\u{1F69A}',
  };
  const lines = order.items.map((item, i) => `${i + 1}) ${item.qty} × ${item.name} (${item.unit}) = ${brl.format(item.line)}`);
  const address = order.address || {};
  const pay = pix && typeof pix === 'object' ? pix : {};
  let text = `*${mark.order} Pedido #${order.number} - ${order.store}*\n\n`;
  text += `*${mark.cart} Produtos*\n\n${lines.join('\n')}\n`;
  text += `\n*${mark.money} Financeiro*\n\nProdutos: ${brl.format(order.products)}\nFrete: ${brl.format(order.freight)}\nContribuição: ${brl.format(order.contribution)}\nTOTAL: ${brl.format(order.total)}\n`;
  text += `*${payKey(order) === 'paid' ? 'PAGO' : 'A PAGAR'}: ${brl.format(order.total)}*\n`;
  text += `\n*${mark.pay} Pagamento Pix*\n\n`;
  text += `Valor: ${brl.format(order.total)}\n`;
  if (pay.key) {
    if (pay.name) text += `Nome da conta: ${pay.name}\n`;
    if (pay.type) text += `Tipo da chave: ${pay.type}\n`;
    text += `Chave Pix: ${pay.key}\n`;
  } else {
    text += 'A banca ainda não cadastrou a chave Pix.\n';
  }
  text += `\n*${mark.truck} Entrega*\n\n*Prazo: ${order.delivery.title}*\nCliente: ${address.name}\nEndereço: ${fullAddress(address)}\n`;
  if (address.recipient) text += `Destinatário: ${address.recipient}\n`;
  text += `${ADDRESS_TYPES[address.deliveryType] || ADDRESS_TYPES.residence}\n`;
  return text;
}
async function copyOrderMessage() {
  const text = state.orderMessage || '';
  if (!text) {
    toast('Não há mensagem para copiar.');
    return;
  }
  const fallback = () => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        if (!fallback()) throw new Error('copy');
      }
    } else if (!fallback()) {
      throw new Error('copy');
    }
    toast('Mensagem copiada.');
    const old = document.getElementById('copy-fallback');
    if (old) old.remove();
  } catch {
    let box = document.getElementById('copy-fallback');
    if (!box) {
      box = document.createElement('div');
      box.id = 'copy-fallback';
      box.className = 'copy-fallback';
      const anchor = document.querySelector('.order-msg-actions') || document.querySelector('[data-copy-order]');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor.nextSibling);
      else document.getElementById('orders-main').appendChild(box);
    }
    box.innerHTML = '<p>Selecione a mensagem e copie.</p><textarea readonly></textarea>';
    const area = box.querySelector('textarea');
    area.value = text;
    area.focus();
    area.select();
    toast('Selecione a mensagem e copie.');
  }
}
async function renderOrderDetail(id) {
  state.accountOrderId = id;
  const main = document.getElementById('orders-main');
  main.innerHTML = '<div class="orders-card"><div class="orders-empty">Abrindo o pedido…</div></div>';
  try {
    const orderRes = await fetch(`/feira/api/orders/${id}`, { headers: buyerAuthHeaders(), cache: 'no-store' });
    const data = await orderRes.json();
    if (!orderRes.ok) throw new Error(data.error || 'Pedido não encontrado.');
    const order = data.order;
    const pixStore = order.storeId || currentStoreSlug();
    const pixRes = await fetch(`/feira/api/pix?store=${encodeURIComponent(pixStore)}`, { cache: 'no-store' });
    if (pixRes.ok) state.pix = await pixRes.json();
    const pix = state.pix || {};
    const address = order.address || {};
    const route = deliveryById(order.delivery && order.delivery.id);
    const receipt = order.receipt
      ? (String(order.receipt).startsWith('data:application/pdf')
        ? '<p class="receipt-note">Comprovante em PDF anexado.</p>'
        : `<img class="receipt-preview" alt="Comprovante anexado" src="${order.receipt}" />`)
      : '';
    const pixBlock = pix.key
      ? `<h3>PIX: ${brl.format(order.total)}</h3>
        <p><strong>Nome:</strong> ${esc(pix.name)}</p>
        <p class="pix-line"><span><strong>Chave Pix:</strong> ${esc(pix.key)}</span>
          <button type="button" class="pix-copy" id="copy-pix">Copiar chave</button></p>
        <p><strong>Tipo de chave:</strong> ${esc(pix.type || 'e-mail')}</p>`
      : `<h3>PIX: ${brl.format(order.total)}</h3><p>A banca ainda não cadastrou a chave Pix.</p>`;
    main.innerHTML = `<div class="order-detail">
      <div class="orders-card">
        <div class="order-block">
          <button type="button" class="order-whatsapp back-orders" data-account-back>Pedidos</button>
          <h2 class="order-total">Pedido #${esc(order.number)} · ${esc(fmtWhen(order.createdAt))}</h2>
          ${(data.staff || data.admin) ? '' : `<button type="button" class="order-whatsapp" id="repeat-order">Repetir compra</button>
          <p class="repeat-note">A banca atualiza o estoque toda semana. O que acabou não volta para o carrinho.</p>`}
          <p class="order-msg-actions">
            <button type="button" class="order-whatsapp" id="order-whatsapp">Enviar cópia do pedido para o WhatsApp</button>
            <button type="button" class="order-whatsapp" data-copy-order>Copiar mensagem</button>
          </p>
          <hr />
          <p class="order-kicker">Comprovante</p>
          <label class="btn-ghost" style="display:inline-flex;align-items:center;height:40px;padding:0 14px;cursor:pointer;">
            ${order.receipt ? 'Alterar comprovante' : 'Anexar comprovante'}
            <input id="receipt-file" type="file" accept="image/png,image/jpeg,application/pdf" hidden />
          </label>
          ${order.receipt ? '<button type="button" class="pix-copy" id="receipt-delete">Excluir</button>' : ''}
          ${receipt}
          <p class="order-kicker">Valor a pagar</p>
          ${pixBlock}
          <p class="order-kicker">Informações da loja</p>
          <div class="store-cell"><img src="/img/leucaena-earth-logo.png" alt="" /><h3>${esc(order.store)}</h3></div>
          <p><button type="button" class="store-zap" id="store-whatsapp">Enviar mensagem por WhatsApp</button></p>
          <p>${esc(STORE.phone)}</p>
          <p>${esc(STORE.email)}</p>
          <p class="order-kicker">Informações da entrega</p>
          <p><button type="button" class="order-whatsapp" data-copy-order>Copiar mensagem</button></p>
          <h3>${esc(address.name)}</h3>
          ${address.email ? `<p>${esc(address.email)}</p>` : ''}
          <p>${esc(fullAddress(address))}</p>
          ${address.cep ? `<p>CEP: ${esc(address.cep)}</p>` : ''}
          ${address.complement ? `<p>Complemento: ${esc(address.complement)}</p>` : ''}
          ${address.recipient ? `<p>Destinatário: ${esc(address.recipient)}</p>` : ''}
          <p>${esc(ADDRESS_TYPES[address.deliveryType] || ADDRESS_TYPES.residence)}</p>
          <p>Contato: ${esc(address.phone)}</p>
          <p class="order-kicker">Pedido</p>
          <ul class="order-lines">${order.items.map((item) => `<li><span>${esc(item.qty)} × ${esc(item.name)} (${esc(item.unit)})</span><strong>${brl.format(item.line)}</strong></li>`).join('')}</ul>
          <p class="order-kicker">Valor do pedido</p>
          <p>Produtos: ${brl.format(order.products)}</p>
          <p>Frete: ${brl.format(order.freight)}</p>
          <p>Contribuição: ${brl.format(order.contribution)}</p>
          <p class="order-total">TOTAL: ${brl.format(order.total)}</p>
          <p class="order-kicker">Pagamento</p>
          <h3>${payKey(order) === 'paid' ? 'PAGO' : 'A PAGAR'}: ${brl.format(order.total)}</h3>
          ${payControl(order, Boolean(data.staff || data.admin))}
        </div>
      </div>
      <aside class="order-side">
        <h3>Entrega/Retirada</h3>
        <p><strong>${esc(order.delivery.method)}</strong> ${esc(order.delivery.title)}</p>
        <p>Entrega: <strong>na casa do cliente</strong></p>
        ${route ? `<p>${esc(route.note).replace(/\n/g, '<br />')}</p>` : ''}
        <p class="order-kicker">Andamento</p>
        ${timelineHTML(order)}
        <p class="order-kicker">Status</p>
        ${statusControl(order, Boolean(data.staff || data.admin))}
        <p class="order-kicker">Pix</p>
        ${payControl(order, Boolean(data.staff || data.admin))}
      </aside>
    </div>`;
    state.repeatSource = order;
    state.orderMessage = whatsText(order, pix);
    main.dataset.clientPhone = waDigits(address.phone);
  } catch (err) {
    main.innerHTML = `<div class="orders-card"><p class="orders-empty">${esc(err.message || 'Sem conexão com a banca.')}</p></div>`;
  }
}
function renderAddressBook() {
  const main = document.getElementById('orders-main');
  main.innerHTML = `<div class="orders-card"><div class="order-block">
    <h2 class="order-total">Meus endereços</h2>
    <p>Este endereço entra na encomenda e no detalhe do pedido.</p>
    <form id="address-form" class="address-form">
      ${addressFields(blankAddress())}
      <button type="submit" class="btn-primary">Salvar endereço</button>
      <p id="address-status" class="hint"></p>
    </form>
  </div></div>`;
}
async function submitOrder(form) {
  const button = document.getElementById('checkout-submit');
  const address = readAddressForm(form);
  button.disabled = true;
  button.textContent = 'Anotando…';
  try {
    const res = await fetch('/feira/api/orders', {
      method: 'POST',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({
        deliveryId: state.delivery && state.delivery.id,
        address,
        storeId: (state.store && state.store.id) || currentStoreSlug(),
        items: state.cart.map((line) => {
          const product = byId(line.id);
          return { id: line.id, qty: line.qty, name: product && product.name, unit: product && product.unit, price: product && product.price };
        }),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não foi possível anotar o pedido.');
    state.address = address;
    const n = state.cart.reduce((sum, line) => sum + line.qty, 0);
    state.confirmed = {
      n,
      who: address.name,
      title: state.delivery.title,
      area: 'casa',
      number: data.order.number,
      id: data.order.id,
    };
    state.accountOrderId = data.order.id;
    state.cart = [];
    persistCart();
    paintBadge();
    paintSteppers();
    closeLayer('modal-checkout');
    renderDrawer();
    if (document.getElementById('drawer').hidden) openLayer('drawer');
    document.getElementById('live').textContent = `Pedido ${data.order.number} anotado.`;
  } catch (err) {
    button.disabled = false;
    button.textContent = 'Confirmar pedido';
    toast(err.message || 'Não foi possível anotar o pedido.');
  }
}
async function saveAddress(form) {
  const status = document.getElementById('address-status');
  status.textContent = 'Salvando…';
  try {
    const res = await fetch('/feira/api/address', {
      method: 'PUT',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({ address: readAddressForm(form) }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não salvou o endereço.');
    state.address = data.address;
    status.textContent = 'Endereço salvo.';
  } catch (err) {
    status.textContent = err.message || 'Não salvou o endereço.';
  }
}
async function patchOrder(id, body) {
  const res = await fetch(`/feira/api/orders/${id}`, {
    method: 'PATCH',
    headers: buyerAuthHeaders(),
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    toast(data.error || 'Não foi possível atualizar o pedido.');
    return false;
  }
  return true;
}

function applyRepeat(order) {
  if (state.user && (state.user.admin || state.user.role === 'producer')) return;
  const kept = [];
  const missing = [];
  const trimmed = [];
  for (const item of order.items || []) {
    const product = byId(item.id);
    if (!product || product.active === false || product.stock < 1) {
      missing.push(item.name);
      continue;
    }
    const qty = Math.min(item.qty, product.stock);
    if (qty < item.qty) trimmed.push(`${item.name} (fica ${qty})`);
    kept.push({ id: item.id, qty });
  }
  if (!kept.length) {
    toast('Nenhum item deste pedido está na banca esta semana.');
    return;
  }
  state.cart = kept;
  persistCart();
  paintBadge();
  paintSteppers();
  state.confirmed = null;
  document.body.classList.remove('is-account', 'is-bench');
  document.getElementById('orders-screen').hidden = true;
  renderDrawer();
  if (document.getElementById('drawer').hidden) openLayer('drawer');
  const bits = [`${kept.length} ${kept.length === 1 ? 'item voltou' : 'itens voltaram'} para o carrinho, no preço de agora.`];
  if (trimmed.length) bits.push(`Estoque menor: ${trimmed.join(', ')}.`);
  if (missing.length) bits.push(`Fora esta semana: ${missing.join(', ')}.`);
  toast(bits.join(' '));
  document.getElementById('live').textContent = bits.join(' ');
}
async function repeatFromId(id) {
  if (state.user && (state.user.admin || state.user.role === 'producer')) return;
  try {
    const res = await fetch(`/feira/api/orders/${id}`, { headers: buyerAuthHeaders(), cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não foi possível repetir o pedido.');
    applyRepeat(data.order);
  } catch (err) {
    toast(err.message || 'Não foi possível repetir o pedido.');
  }
}
const TRIAGE_STEPS = [
  ['separar', 'A separar'],
  ['entregar', 'A entregar'],
  ['entrega', 'Entrega'],
];
const CITY_RANK = { baependi: 1, caxambu: 2 };

function triageOrders(step) {
  return (state.triageOrders || []).filter((order) => order.stage === step);
}
function groupByCity(orders) {
  const map = new Map();
  orders.forEach((order) => {
    const city = (order.address && order.address.city) || 'Sem cidade';
    const stateName = (order.address && order.address.state) || '';
    const key = norm(city);
    if (!map.has(key)) map.set(key, { key, city, state: stateName, orders: [] });
    map.get(key).orders.push(order);
  });
  return [...map.values()].sort((a, b) => {
    const rankA = CITY_RANK[a.key] || 50;
    const rankB = CITY_RANK[b.key] || 50;
    if (rankA !== rankB) return rankA - rankB;
    return a.city.localeCompare(b.city, 'pt');
  });
}
function itemSplit(item) {
  const qty = Number(item.qty) || 0;
  const s = Math.max(0, Number(item.separado) || 0);
  const f = Math.max(0, Number(item.falta) || 0);
  if (item.separado != null || item.falta != null) return { s, f, done: qty > 0 && s + f === qty };
  if (item.mark === 'separado') return { s: qty, f: 0, done: qty > 0 };
  if (item.mark === 'falta') return { s: 0, f: qty, done: qty > 0 };
  return { s: 0, f: 0, done: false };
}
function stageReady(order) {
  if (!order.items.length) return false;
  if (order.stage === 'separar') return order.items.every((item) => state.harvest[item.id] && state.harvest[item.id].on);
  if (order.stage === 'entregar') return order.items.every((item) => itemSplit(item).done);
  return false;
}
function basketValue(order) {
  const splits = order.items.map(itemSplit);
  if (splits.every((split, index) => split.s === Number(order.items[index].qty) && !split.f)) return Number(order.total) || 0;
  const selected = order.items.reduce((sum, item, index) => {
    const qty = Number(item.qty) || 1;
    return sum + (Number(item.line) || 0) * (splits[index].s / qty);
  }, 0);
  const freight = splits.some((split) => split.f > 0) ? Number(order.freight) || 0 : 0;
  return Math.round((selected + freight) * 100) / 100;
}
function basketMessage(order) {
  const address = order.address || {};
  const lines = [`Olá, ${address.name}. Cesta #${order.number} da Raiz da Mantiqueira.`, '', 'Selecionado:'];
  const selected = [];
  const missing = [];
  order.items.forEach((item) => {
    const split = itemSplit(item);
    if (split.s) selected.push(`- ${split.s} × ${item.name} (${item.unit}) — ${brl.format((Number(item.line) || 0) * (split.s / (Number(item.qty) || 1)))}`);
    if (split.f) missing.push(`- ${split.f} × ${item.name} (${item.unit})`);
  });
  lines.push(selected.length ? selected.join('\n') : '- Nenhum item separado.');
  if (missing.length) lines.push('', 'Em falta:', missing.join('\n'));
  lines.push('', `Valor: ${brl.format(basketValue(order))}`);
  return lines.join('\n');
}
function routeAddress(order) {
  const address = order.address || {};
  const street = [address.street, address.number].filter(Boolean).join(', ');
  return [street, address.district, address.city, address.state, 'Brasil'].filter(Boolean).join(', ');
}
function mapsRouteUrl(addresses) {
  const origin = 'Aiuruoca, MG';
  if (!addresses.length) return '';
  if (addresses.length === 1) {
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(addresses[0])}&travelmode=driving`;
  }
  const destination = addresses[addresses.length - 1];
  const middle = addresses.slice(0, -1).join('|');
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&waypoints=${encodeURIComponent(`optimize:true|${middle}`)}&travelmode=driving`;
}
function triageBar(step) {
  const counts = Object.fromEntries(TRIAGE_STEPS.map(([id]) => [id, triageOrders(id).length]));
  return `<nav class="triage-bar" aria-label="Triagem">${TRIAGE_STEPS.map(([id, label], index) => (
    `<a href="#${id}" class="${step === id ? 'is-on' : ''}"${step === id ? ' aria-current="step"' : ''}><span>${index + 1}</span> ${label} <em>${counts[id]}</em></a>`
  )).join('')}</nav>`;
}
function openHarvestOrders() {
  return (state.triageOrders || []).filter((order) => order.stage !== 'entregue');
}
function pickSection(id) {
  const product = byId(id);
  return (product && product.section) || '';
}
function pickTone(have, qty) {
  if (have >= qty && qty > 0) return 'is-full';
  if (have > 0) return 'is-partial';
  return 'is-none';
}
function pickHave(row) {
  const el = row && row.querySelector('[data-have]');
  if (!el) return 0;
  return Math.max(0, Math.round(Number(el.dataset.haveValue || el.textContent) || 0));
}
function pickLineClass(on, have, qty) {
  return `pick-line${on ? ` is-on ${pickTone(have, qty)}` : ''}`;
}
function harvestRows() {
  const compiled = new Map();
  openHarvestOrders().forEach((order) => {
    order.items.forEach((item) => {
      const row = compiled.get(item.id) || { id: item.id, name: item.name, unit: item.unit, qty: 0, people: [], section: pickSection(item.id) };
      row.qty += Number(item.qty) || 0;
      const who = (order.address && order.address.name) || order.number;
      if (!row.people.includes(who)) row.people.push(who);
      compiled.set(item.id, row);
    });
  });
  return [...compiled.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt'));
}
function syncHarvestFromDom() {
  document.querySelectorAll('[data-pick-row]').forEach((row) => {
    const id = row.dataset.pickRow;
    const box = row.querySelector('[data-pick]');
    state.harvest[id] = { on: Boolean(box && box.checked), have: pickHave(row) };
  });
}
function paintPickRow(row) {
  if (!row) return;
  const haveEl = row.querySelector('[data-have]');
  const short = row.querySelector('[data-short]');
  const box = row.querySelector('[data-pick]');
  const dec = row.querySelector('[data-have-dec]');
  const inc = row.querySelector('[data-have-inc]');
  if (!haveEl) return;
  const max = Number(haveEl.dataset.max) || 0;
  const have = Math.max(0, Math.min(max, pickHave(row)));
  haveEl.dataset.haveValue = String(have);
  haveEl.textContent = String(have);
  if (short) short.textContent = have < max ? `Falta ${max - have}` : '';
  if (dec) dec.disabled = have <= 0;
  if (inc) inc.disabled = have >= max;
  const on = Boolean(box && box.checked);
  row.className = pickLineClass(on, have, max);
}
function renderSeparar() {
  const orders = openHarvestOrders();
  if (!orders.length) return '<p class="orders-empty">Nenhuma encomenda para separar.</p>';
  const rows = harvestRows();
  const cats = ADMIN_SECTIONS.filter(([id]) => rows.some((row) => row.section === id));
  if (state.pickCat && !cats.some(([id]) => id === state.pickCat)) state.pickCat = '';
  const visible = state.pickCat ? rows.filter((row) => row.section === state.pickCat) : rows;
  const pending = orders.filter((order) => order.stage === 'separar');
  const ready = pending.length > 0 && pending.every(stageReady);
  const filters = `<div class="pick-cats" role="toolbar" aria-label="Filtrar por categoria">
      <button type="button" class="pick-cat${!state.pickCat ? ' is-on' : ''}" data-pick-cat="">Todas</button>
      ${cats.map(([id, label]) => `<button type="button" class="pick-cat${state.pickCat === id ? ' is-on' : ''}" data-pick-cat="${id}">${esc(label)}</button>`).join('')}
    </div>`;
  const list = visible.map((row) => {
    const saved = state.harvest[row.id];
    const on = Boolean(saved && saved.on);
    const have = saved ? Math.max(0, Math.min(row.qty, Number(saved.have) || 0)) : row.qty;
    const gap = row.qty - have;
    return `<li class="${pickLineClass(on, have, row.qty)}" data-pick-row="${esc(row.id)}">
      <label class="pick-row">
        <input type="checkbox" data-pick="${esc(row.id)}"${on ? ' checked' : ''} />
        <span>
          <strong>${esc(row.qty)} × ${esc(row.name)}</strong>
          <em>${esc(row.unit)} · ${row.people.length} ${row.people.length === 1 ? 'cesta' : 'cestas'}</em>
          <small class="pick-people">${esc(row.people.join(', '))}</small>
        </span>
      </label>
      <div class="pick-have">
        <span>Tenho</span>
        <div class="pick-step">
          <button type="button" class="pick-nudge" data-have-dec="${esc(row.id)}" aria-label="Diminuir ${esc(row.name)}"${have <= 0 ? ' disabled' : ''}>−</button>
          <span data-have="${esc(row.id)}" data-max="${row.qty}" data-have-value="${have}">${have}</span>
          <button type="button" class="pick-nudge" data-have-inc="${esc(row.id)}" aria-label="Aumentar ${esc(row.name)}"${have >= row.qty ? ' disabled' : ''}>+</button>
        </div>
        <em data-short>${gap > 0 ? `Falta ${gap}` : ''}</em>
      </div>
    </li>`;
  }).join('');
  const note = pending.length
    ? 'Marque o item quando a contagem estiver certa. Igual ao pedido fica verde, menos do que o pedido fica amarelo e zero fica vermelho. O botão só segue com todos os itens das cestas que ainda estão nesta etapa.'
    : 'As cestas já seguiram. A contagem fica nesta aba: se chegar mais muda, é aqui que a quantidade em mãos aumenta.';
  return `${filters}
    <div class="lab-actions">
      <button type="button" class="btn-ghost" data-pick-all>Selecionar todos</button>
      <button type="button" class="btn-ghost" data-pick-none>Apagar todos</button>
    </div>
    ${visible.length ? `<ul class="pick-list">${list}</ul>` : '<p class="orders-empty">Nenhum item desta categoria nas encomendas.</p>'}
    <button type="button" class="btn-primary" data-advance-ready ${ready ? '' : 'disabled'}>Tudo OK — seguir para A entregar</button>
    <p class="repeat-note">${note}</p>`;
}
function paintTriage() {
  const main = document.getElementById('orders-main');
  const step = state.triageStep || 'separar';
  const orders = triageOrders(step);
  const intro = {
    separar: 'Some o que as encomendas pedem e anote quantos você tem em mãos. A diferença fica para distribuir nas cestas.',
    entregar: 'Cestas de cada cliente, por cidade. Separado fica riscado. O que faltou fica cinza, e a quantidade não passa do que está em mãos.',
    entrega: 'Monte a rota, marque quem já recebeu e arquive os pedidos terminados. Arquivar guarda o registro.',
  }[step];
  let body = '';
  if (step === 'separar') body = renderSeparar();
  else if (step === 'entregar') body = renderEntregar(orders);
  else body = renderEntrega(orders, (state.triageOrders || []).filter((order) => order.stage === 'entregue'));
  main.innerHTML = `<div class="orders-card"><div class="order-block triage">
      ${triageBar(step)}
      <h2 class="order-total">${esc(TRIAGE_STEPS.find(([id]) => id === step)[1])}</h2>
      <p>${intro}</p>
      ${body}
    </div></div>`;
}
function lineFace(item) {
  const split = itemSplit(item);
  const qty = Number(item.qty) || 0;
  let cls = '';
  if (split.s === qty && qty > 0) cls = 'is-separated';
  else if (split.f === qty && !split.s) cls = 'is-missing';
  else if (split.s > 0 && split.f > 0) cls = 'is-partial';
  const note = split.s && split.f ? `<small>${split.s} separado · ${split.f} em falta</small>` : '';
  return { cls, note, split };
}
function basketInner(order) {
  const address = order.address || {};
  const ready = stageReady(order);
  return `<header>
      <h4>${esc(address.name || 'Cliente')}</h4>
      <p>#${esc(order.number)}${address.phone ? ` · ${esc(address.phone)}` : ''} · Pix ${PAY_STATUS[payKey(order)]}</p>
    </header>
    <ul class="pack-list">${order.items.map((item) => {
      const face = lineFace(item);
      return `<li class="${face.cls}">
        <span><strong>${esc(item.qty)} × ${esc(item.name)}</strong> <em>${esc(item.unit)}</em> <b>${brl.format(item.line)}</b>${face.note}</span>
        <label><input type="checkbox" data-pack="${esc(order.id)}" data-item="${esc(item.id)}"${face.split.s > 0 && !face.split.f ? ' checked' : ''} /> Separado</label>
        <label><input type="checkbox" data-miss="${esc(order.id)}" data-item="${esc(item.id)}"${face.split.f > 0 && !face.split.s ? ' checked' : ''} /> Faltou</label>
      </li>`;
    }).join('')}</ul>
    <p class="basket-value">Valor: ${brl.format(basketValue(order))}</p>
    <div class="basket-actions">
      <button type="button" class="btn-ghost" data-pack-all="${esc(order.id)}">Tudo separado</button>
      <button type="button" class="btn-ghost" data-copy="${esc(order.id)}">Copiar mensagem</button>
      <button type="button" class="btn-primary" data-advance="${esc(order.id)}"${ready ? '' : 'disabled'}>Cesta OK</button>
    </div>`;
}
function renderEntregar(orders) {
  if (!orders.length) return '<p class="orders-empty">Nenhuma cesta aqui. Elas chegam quando a contagem de A separar segue para esta etapa.</p>';
  const readyCount = orders.filter(stageReady).length;
  const cities = groupByCity(orders).map((city) => `
    <section class="city-block">
      <h3>${esc(city.city)}${city.state ? ` · ${esc(city.state)}` : ''} <span>${city.orders.length} ${city.orders.length === 1 ? 'cesta' : 'cestas'}</span></h3>
      ${city.orders.map((order) => `<article class="basket" data-basket="${esc(order.id)}">${basketInner(order)}</article>`).join('')}
    </section>`).join('');
  const allReady = readyCount === orders.length;
  return `${cities}
    <button type="button" class="btn-primary" data-advance-ready ${readyCount ? '' : 'disabled'}>Tudo OK — seguir para Entrega${readyCount && !allReady ? ` (${readyCount})` : ''}</button>`;
}
function receivedRow(order) {
  const address = order.address || {};
  const done = order.stage === 'entregue';
  return `<label class="stop-row deliver-row${done ? ' is-on' : ''}">
    <input type="checkbox" data-delivered="${esc(order.id)}"${done ? ' checked disabled' : ''} />
    <span><strong>${esc(address.name || 'Cliente')}</strong> <em>#${esc(order.number)} · ${esc(address.city || '')}</em></span>
  </label>`;
}
function archiveRow(order) {
  const address = order.address || {};
  return `<label class="stop-row">
    <input type="checkbox" data-archive="${esc(order.id)}" />
    <span><strong>${esc(address.name || 'Cliente')}</strong> <em>#${esc(order.number)} · ${esc(address.city || '')}</em></span>
  </label>`;
}
function renderEntrega(pending, finished) {
  const done = finished || [];
  if (!pending.length && !done.length) return '<p class="orders-empty">Nenhuma cesta pronta para sair. Elas chegam aqui depois do OK em A entregar.</p>';
  const cities = pending.length ? groupByCity(pending).map((city) => `
    <fieldset class="city-block" data-city-box>
      <legend><label><input type="checkbox" data-city checked /> ${esc(city.city)}${city.state ? ` · ${esc(city.state)}` : ''}</label></legend>
      ${city.orders.map((order) => {
        const address = order.address || {};
        const missing = order.items.filter((item) => itemSplit(item).f > 0);
        return `<label class="stop-row">
          <input type="checkbox" data-stop="${esc(order.id)}" checked />
          <span>
            <strong>${esc(address.name || 'Cliente')}</strong>
            <em>#${esc(order.number)} · ${esc(routeAddress(order))}</em>
            ${missing.length ? `<small>Em falta: ${esc(missing.map((item) => item.name).join(', '))}</small>` : ''}
          </span>
        </label>`;
      }).join('')}
    </fieldset>`).join('') : '<p class="orders-empty">Ninguém nesta fila. Quem já recebeu está na sanfona de baixo.</p>';
  const received = pending.concat(done).map(receivedRow).join('');
  const archive = done.map(archiveRow).join('') || '<p class="orders-empty">Nenhum pedido entregue esperando arquivo.</p>';
  return `<details class="triage-fold" open>
      <summary>Rota</summary>
      <p>Escolha as cidades ou só alguns clientes. A rota sai de Aiuruoca e o Google reordena as paradas para encurtar o caminho. Dois pedidos da mesma pessoa, no mesmo número, viram uma parada só.</p>
      ${cities}
      <button type="button" class="btn-primary" id="build-route">Gerar rota</button>
      <div id="route-result"></div>
    </details>
    <details class="triage-fold">
      <summary>Quem já recebeu</summary>
      <div class="deliver-list">${received}</div>
    </details>
    <details class="triage-fold">
      <summary>Limpar registros</summary>
      <p>Escolha os pedidos que já terminaram. Arquivar tira da fila e guarda o registro. Nada é apagado.</p>
      <label class="stop-row"><input type="checkbox" data-archive-all /> <span><strong>Selecionar todos</strong></span></label>
      <div id="archive-list">${archive}</div>
      <button type="button" class="btn-primary" id="archive-go">Arquivar selecionados</button>
    </details>`;
}
function personStopKey(order) {
  const address = order.address || {};
  const city = norm(address.city || '');
  const number = String(address.number || '').replace(/\D/g, '');
  const name = norm(address.name || '');
  if (name && city && number) return `${name}|${city}|${number}`;
  return `order:${order.id}`;
}
function paintRouteResult(ids) {
  const box = document.getElementById('route-result');
  if (!box) return;
  const chosen = ids.map((id) => (state.triageOrders || []).find((order) => order.id === id)).filter(Boolean);
  chosen.sort((a, b) => {
    const rankA = CITY_RANK[norm((a.address && a.address.city) || '')] || 50;
    const rankB = CITY_RANK[norm((b.address && b.address.city) || '')] || 50;
    if (rankA !== rankB) return rankA - rankB;
    return ((a.address && a.address.city) || '').localeCompare((b.address && b.address.city) || '', 'pt');
  });
  if (!chosen.length) {
    box.innerHTML = '<p class="repeat-note">Escolha ao menos um cliente.</p>';
    return;
  }
  const groups = [];
  const seen = new Map();
  chosen.forEach((order) => {
    const key = personStopKey(order);
    if (!seen.has(key)) {
      seen.set(key, groups.length);
      groups.push([order]);
    } else groups[seen.get(key)].push(order);
  });
  const addresses = groups.map((group) => group.slice().sort((a, b) => routeAddress(b).length - routeAddress(a).length)[0]).map(routeAddress);
  const url = mapsRouteUrl(addresses);
  const stops = [`<li><span>1</span>Aiuruoca, MG</li>`].concat(groups.map((group, index) => {
    const sample = group.slice().sort((a, b) => routeAddress(b).length - routeAddress(a).length)[0];
    const name = (sample.address && sample.address.name) || 'Cliente';
    const numbers = group.map((order) => `#${order.number}`).join(', ');
    return `<li><span>${index + 2}</span><strong>${esc(name)}</strong> ${esc(numbers)} · ${esc(routeAddress(sample))}</li>`;
  })).join('');
  const merged = groups.some((group) => group.length > 1);
  box.innerHTML = `<ol class="week-stops">${stops}</ol>
    ${merged ? '<p class="repeat-note">Pedidos da mesma pessoa, no mesmo número, entraram na mesma parada.</p>' : ''}
    <a class="btn-primary week-map" href="${esc(url)}" target="_blank" rel="noopener">Abrir rota no Google Maps</a>`;
}
async function triagePost(body) {
  const payload = { ...body, storeId: (state.store && state.store.id) || currentStoreSlug() };
  const res = await fetch('/feira/api/triage', {
    method: 'POST',
    headers: buyerAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Não foi possível atualizar a triagem.');
  if (Array.isArray(data.orders)) state.triageOrders = data.orders;
  if (data.harvest && typeof data.harvest === 'object') state.harvest = data.harvest;
  return data;
}
function refreshBasket(orderId) {
  const order = (state.triageOrders || []).find((entry) => entry.id === orderId);
  const article = document.querySelector(`[data-basket="${orderId}"]`);
  if (order && article) article.innerHTML = basketInner(order);
}
function paintShort(row) {
  paintPickRow(row);
}
function refreshSepararButton() {
  const button = document.querySelector('[data-advance-ready]');
  if (!button || state.triageStep !== 'separar') return;
  const pending = triageOrders('separar');
  if (!pending.length) {
    button.disabled = true;
    return;
  }
  button.disabled = !pending.every((order) => order.items.every((item) => state.harvest[item.id] && state.harvest[item.id].on));
}
const stockTimers = new Map();
function scheduleStock(row) {
  if (!row) return;
  const id = row.dataset.pickRow;
  const on = Boolean(row.querySelector('[data-pick]') && row.querySelector('[data-pick]').checked);
  const have = pickHave(row);
  state.harvest[id] = { on, have };
  window.clearTimeout(stockTimers.get(id));
  stockTimers.set(id, window.setTimeout(() => {
    triagePost({ op: 'stock', productId: id, on, have }).catch((err) => toast(err.message || 'Não atualizou.'));
  }, 280));
}
function nudgeHave(row, delta) {
  if (!row) return;
  const haveEl = row.querySelector('[data-have]');
  if (!haveEl) return;
  const max = Number(haveEl.dataset.max) || 0;
  const next = Math.max(0, Math.min(max, pickHave(row) + delta));
  haveEl.dataset.haveValue = String(next);
  haveEl.textContent = String(next);
  paintPickRow(row);
  scheduleStock(row);
}
function askTriage(title, text) {
  const modal = document.getElementById('triage-confirm');
  document.getElementById('triage-confirm-title').textContent = title;
  document.getElementById('triage-confirm-text').textContent = text;
  modal.hidden = false;
  const cancel = document.getElementById('triage-confirm-cancel');
  const ok = document.getElementById('triage-confirm-ok');
  cancel.focus();
  return new Promise((resolve) => {
    const finish = (value) => {
      modal.hidden = true;
      cancel.removeEventListener('click', onCancel);
      ok.removeEventListener('click', onOk);
      modal.removeEventListener('click', onBackdrop);
      document.removeEventListener('keydown', onKey);
      resolve(value);
    };
    const onCancel = () => finish(false);
    const onOk = () => finish(true);
    const onBackdrop = (e) => { if (e.target === modal) finish(false); };
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); finish(false); } };
    cancel.addEventListener('click', onCancel);
    ok.addEventListener('click', onOk);
    modal.addEventListener('click', onBackdrop);
    document.addEventListener('keydown', onKey);
  });
}
function applyPickAll(on) {
  harvestRows().forEach((row) => {
    state.harvest[row.id] = { on, have: on ? row.qty : 0 };
  });
  paintTriage();
  refreshSepararButton();
  triagePost({ op: 'stock-all', on }).catch((err) => toast(err.message || 'Não atualizou.'));
}
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Não leu a foto.'));
    reader.readAsDataURL(blob);
  });
}
async function shrinkThumb(file) {
  const bitmap = await createImageBitmap(file);
  const max = 480;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F7F4EE';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (bitmap.close) bitmap.close();
  let quality = 0.72;
  let blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  while (blob && blob.size > 90000 && quality > 0.42) {
    quality = Math.round((quality - 0.1) * 100) / 100;
    blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  }
  if (!blob || blob.size > 120000) throw new Error('Essa foto continua pesada demais para o thumbnail.');
  return blobToDataUrl(blob);
}
async function shrinkAndSaveThumb(file, productId, index) {
  const note = () => document.getElementById('admin-status');
  if (note()) note().textContent = 'Afinando a foto…';
  try {
    const jpeg = await shrinkThumb(file);
    const res = await fetch('/feira/api/thumb', {
      method: 'POST',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({
        storeId: (state.store && state.store.id) || currentStoreSlug(),
        productId,
        jpeg,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não guardou a foto.');
    if (adminDraft && adminDraft[index]) adminDraft[index].thumb = data.thumb;
    if (state.editDraft && state.editDraft.id === productId) state.editDraft.thumb = data.thumb;
    const live = byId(productId);
    if (live) live.thumb = data.thumb;
    renderVitrine();
    if (state.editKey) restoreEditSpot(state.editKey);
    const bench = document.getElementById('orders-screen');
    if (bench && !bench.hidden) {
      renderAdmin();
      const row = document.querySelector(`.bench-row[data-i="${state.benchOpen}"]`);
      if (row) row.scrollIntoView({ block: 'nearest' });
    }
    const status = document.getElementById('admin-status');
    if (status) status.textContent = 'Thumbnail leve guardado. Ele aparece só no cartão do produto.';
    const editStatus = document.querySelector('[data-edit-status]');
    if (editStatus) editStatus.textContent = 'Foto guardada neste item.';
  } catch (err) {
    const bench = document.getElementById('orders-screen');
    if (bench && !bench.hidden) renderAdmin();
    const status = document.getElementById('admin-status');
    if (status) status.textContent = err.message || 'Não guardou a foto.';
    const editStatus = document.querySelector('[data-edit-status]');
    if (editStatus) editStatus.textContent = err.message || 'Não guardou a foto.';
  }
}
async function renderStores() {
  const main = document.getElementById('orders-main');
  main.innerHTML = '<div class="orders-card"><div class="orders-empty">Abrindo as lojas…</div></div>';
  try {
    const res = await fetch('/feira/api/stores', { headers: buyerAuthHeaders(), cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não abriu as lojas.');
    const rows = (data.stores || []).map((store) => `
      <li>
        <strong>${esc(store.name)}</strong>
        <em>${esc(store.city || '')}</em>
        <span>${store.producer ? `Produtor ${esc(store.producer.username)}` : 'Sua banca'}</span>
        ${store.template ? '<a href="/feira/">Abrir</a>' : `<a href="/feira/loja/${esc(store.slug)}">Abrir loja</a>`}
      </li>`).join('');
    main.innerHTML = `<div class="orders-card"><div class="order-block">
      <h2 class="order-total">Lojas</h2>
      <p>Cada produtor recebe uma cópia desta banca e a senha que você escolher. A foto de cada produto vira um thumbnail leve.</p>
      <form id="store-create-form" class="address-form">
        <label>Nome da loja<input name="name" required maxlength="80" /></label>
        <label>Cidade<input name="city" required maxlength="80" placeholder="Cidade, UF" /></label>
        <label>Usuário do produtor<input name="username" required maxlength="32" autocapitalize="none" /></label>
        <label>Senha<input name="password" type="text" required minlength="4" maxlength="80" autocomplete="off" /></label>
        <label>Telefone<input name="phone" maxlength="30" /></label>
        <button type="submit" class="btn-primary">Criar loja</button>
      </form>
      <ul class="store-list">${rows}</ul>
    </div></div>`;
  } catch (err) {
    main.innerHTML = `<div class="orders-card"><p class="orders-empty">${esc(err.message || 'Sem conexão.')}</p></div>`;
  }
}
async function createStore(form) {
  const data = new FormData(form);
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const res = await fetch('/feira/api/stores', {
      method: 'POST',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({
        name: data.get('name'),
        city: data.get('city'),
        username: data.get('username'),
        password: data.get('password'),
        phone: data.get('phone'),
        products: PRODUCTS.map((product) => {
          const copy = { ...product, seals: [...(product.seals || [])] };
          delete copy.thumb;
          return copy;
        }),
      }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'Não criou a loja.');
    toast(`Loja criada. Passe o usuário ${body.store.producer.username} e a senha que você digitou.`);
    renderStores();
  } catch (err) {
    toast(err.message || 'Não criou a loja.');
    button.disabled = false;
  }
}
async function renderTriage() {
  const main = document.getElementById('orders-main');
  const step = state.triageStep || 'separar';
  if (!main.querySelector('.triage')) {
    main.innerHTML = '<div class="orders-card"><div class="orders-empty">Abrindo a triagem…</div></div>';
  }
  try {
    const storeKey = (state.store && state.store.id) || currentStoreSlug();
    const res = await fetch(`/feira/api/triage?store=${encodeURIComponent(storeKey)}`, { headers: buyerAuthHeaders(), cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não foi possível abrir a triagem.');
    state.triageOrders = data.orders || [];
    state.harvest = data.harvest && typeof data.harvest === 'object' ? data.harvest : {};
    paintTriage();
  } catch (err) {
    main.innerHTML = `<div class="orders-card"><p class="orders-empty">${esc(err.message || 'Sem conexão com a banca.')}</p></div>`;
  }
}

const LAB_FIELDS = [
  ['name', 'Nome'],
  ['phone', 'Telefone'],
  ['street', 'Rua'],
  ['number', 'Número'],
  ['district', 'Bairro'],
  ['city', 'Cidade'],
  ['state', 'UF'],
];
let labSaveTimer = 0;
function hortasEmEstoque() {
  return PRODUCTS.filter((p) => p.section === 'hortalicas' && p.active !== false && Number(p.stock) > 0);
}
function pickGreens(count) {
  const copy = hortasEmEstoque();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = copy[i];
    copy[i] = copy[j];
    copy[j] = swap;
  }
  return copy.slice(0, count).map((p) => ({ id: p.id, name: p.name, unit: p.unit, price: p.price, qty: 1 }));
}
function readLabPeople() {
  return (state.labPeople || []).map((person) => {
    const card = document.querySelector(`[data-lab="${person.id}"]`);
    const address = { ...(person.address || {}) };
    if (card) card.querySelectorAll('[data-lab-field]').forEach((el) => { address[el.dataset.labField] = el.value.trim(); });
    const countEl = card && card.querySelector('[data-lab-count]');
    const count = countEl ? Number(countEl.textContent) : person.count;
    return { ...person, count: count || person.count || 4, address };
  });
}
function scheduleLabSave() {
  window.clearTimeout(labSaveTimer);
  labSaveTimer = window.setTimeout(() => {
    const people = readLabPeople();
    state.labPeople = people;
    fetch('/feira/api/lab', {
      method: 'PUT',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({ people: people.map((p) => ({ id: p.id, count: p.count, address: p.address })) }),
    }).catch(() => {});
  }, 400);
}
function nudgeLab(id, delta) {
  const card = document.querySelector(`[data-lab="${id}"]`);
  const el = card && card.querySelector('[data-lab-count]');
  if (!el) return;
  const max = Math.max(1, state.labGreens || hortasEmEstoque().length || 1);
  const next = Math.max(1, Math.min(max, Number(el.textContent) + delta));
  el.textContent = String(next);
  const person = (state.labPeople || []).find((entry) => entry.id === id);
  if (person) person.count = next;
  scheduleLabSave();
}
function paintLab() {
  const main = document.getElementById('orders-main');
  const people = state.labPeople || [];
  const cards = people.map((person) => {
    const address = person.address || {};
    const fields = LAB_FIELDS.map(([key, label]) => `
      <label class="${key === 'street' || key === 'name' ? 'span-2' : ''}">${label}
        <input data-lab-field="${key}" value="${esc(address[key] || '')}" ${key === 'state' ? 'maxlength="2"' : ''} />
      </label>`).join('');
    const orders = (person.orders || []).map((order) => `
      <div class="lab-order">
        <p>#${esc(order.number)}</p>
        <ul>${(order.items || []).map((item) => `<li>${esc(item.qty)} × ${esc(item.name)} <em>${esc(item.unit)}</em></li>`).join('')}</ul>
      </div>`).join('');
    return `<article class="basket" data-lab="${esc(person.id)}">
      <header>
        <h4>${esc(person.name)}</h4>
        <p>${esc(person.id)}</p>
      </header>
      <div class="lab-step">
        <button type="button" data-lab-dec="${esc(person.id)}" aria-label="Menos produtos">−</button>
        <strong data-lab-count="${esc(person.id)}">${esc(person.count || 4)}</strong>
        <button type="button" data-lab-inc="${esc(person.id)}" aria-label="Mais produtos">+</button>
        <em>hortaliças</em>
      </div>
      <div class="checkout-grid lab-address">${fields}</div>
      ${orders || '<p class="repeat-note">Ainda sem encomenda.</p>'}
    </article>`;
  }).join('');
  main.innerHTML = `<div class="orders-card"><div class="order-block">
    <h2 class="order-total">Testar</h2>
    <p>Contas só para exercitar <a href="#separar">A separar</a>, <a href="#entregar">A entregar</a> e <a href="#entrega">Entrega</a>. Cada clique cria uma encomenda nova, com hortaliças sorteadas. O bairro começa em Centro e o endereço pode ser trocado.</p>
    <div class="lab-actions">
      <button type="button" class="btn-primary" id="lab-generate">Gerar produtos aleatórios</button>
      <button type="button" class="btn-ghost" id="lab-clear">Limpar encomendas de teste</button>
    </div>
    <div class="lab-grid">${cards}</div>
  </div></div>`;
}
async function renderLab() {
  const main = document.getElementById('orders-main');
  main.innerHTML = '<div class="orders-card"><div class="orders-empty">Abrindo as contas de teste…</div></div>';
  try {
    const res = await fetch('/feira/api/lab', { headers: buyerAuthHeaders(), cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não foi possível abrir o teste.');
    state.labPeople = data.people || [];
    state.labGreens = data.greens || hortasEmEstoque().length;
    paintLab();
  } catch (err) {
    main.innerHTML = `<div class="orders-card"><p class="orders-empty">${esc(err.message || 'Sem conexão com a banca.')}</p></div>`;
  }
}
async function generateLab() {
  const people = readLabPeople();
  const available = hortasEmEstoque().length;
  const over = people.find((person) => person.count > available);
  if (over) {
    toast(`Há ${available} hortaliças com estoque.`);
    return;
  }
  const missing = people.find((person) => !person.address.name || !person.address.phone || !person.address.street || !person.address.number || !person.address.district || !person.address.city);
  if (missing) {
    toast(`Complete o endereço de ${missing.name}.`);
    return;
  }
  const button = document.getElementById('lab-generate');
  if (button) button.disabled = true;
  try {
    const res = await fetch('/feira/api/lab/generate', {
      method: 'POST',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({
        people: people.map((person) => ({
          id: person.id,
          count: person.count,
          address: person.address,
          items: pickGreens(person.count),
        })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não gerou as encomendas.');
    state.labPeople = data.people || people;
    state.labGreens = data.greens || available;
    paintLab();
    toast('Encomendas criadas. Elas entraram em A separar.');
  } catch (err) {
    toast(err.message || 'Não gerou as encomendas.');
    if (button) button.disabled = false;
  }
}
async function clearLab() {
  if (!window.confirm('Apagar as encomendas de teste?')) return;
  try {
    const res = await fetch('/feira/api/lab/orders', { method: 'DELETE', headers: buyerAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Não apagou as encomendas.');
    state.labPeople = data.people || state.labPeople;
    paintLab();
    toast('Encomendas de teste apagadas.');
  } catch (err) {
    toast(err.message || 'Não apagou as encomendas.');
  }
}
function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(cartStorageKey()) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((l) => l && byId(l.id) && l.qty > 0).map((l) => ({
      id: l.id,
      qty: Math.min(byId(l.id).stock, Math.round(Number(l.qty) || 0)),
    })).filter((l) => l.qty > 0);
  } catch {
    return [];
  }
}
function loadDelivery() {
  try {
    const d = deliveryById(localStorage.getItem(DELIVERY_KEY));
    return d && d.open ? d : null;
  } catch {
    return null;
  }
}
function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
}
function writeSession(value) {
  try {
    if (value == null) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(value));
  } catch { /* ignore */ }
}
async function fetchMe(token) {
  if (!token) return null;
  try {
    const res = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
function paintStore(store) {
  if (!store) return;
  state.store = store;
  STORE.name = store.name || STORE.name;
  STORE.city = store.city || STORE.city;
  STORE.phone = store.phone || STORE.phone;
  if (store.whatsapp) STORE.whatsapp = String(store.whatsapp).replace(/\D/g, '');
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('store-name', STORE.name);
  set('stamp-title', STORE.name);
  set('stamp-sub', STORE.city);
  set('store-place-text', STORE.city);
  set('store-phone-text', STORE.phone);
  set('foot-store-name', STORE.name);
  set('foot-phone', STORE.phone);
  document.title = `${STORE.name} · Feira · leucaena.earth`;
}
function applyCatalog(list) {
  PRODUCTS.splice(0, PRODUCTS.length, ...list.map((p) => ({ ...p, seals: [...(p.seals || [])] })));
  PRODUCT_MAP.clear();
  PRODUCTS.forEach((p) => PRODUCT_MAP.set(p.id, p));
  state.cart = state.cart.filter((line) => byId(line.id) && byId(line.id).active !== false);
}
async function loadCatalog() {
  try {
    const res = await fetch(`/feira/api/catalog?store=${encodeURIComponent(currentStoreSlug())}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data.store) paintStore(data.store);
    if (Array.isArray(data.products) && data.products.length) applyCatalog(data.products);
  } catch { /* keep the seed */ }
}
function stripAuthQuery() {
  const url = new URL(location.href);
  ['google_auth_code', 'feira_guest', 'auth_error'].forEach((key) => url.searchParams.delete(key));
  history.replaceState({}, '', url.pathname + url.search + url.hash);
}
async function adoptUser() {
  const params = new URLSearchParams(location.search);
  const googleCode = params.get('google_auth_code');
  const guestCode = params.get('feira_guest');
  const authError = params.get('auth_error');
  if (googleCode || guestCode || authError) stripAuthQuery();
  if (authError) toast('Não foi possível entrar com o Google.');
  if (googleCode) {
    try {
      const res = await fetch('/api/auth/exchange-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: googleCode }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.username === 'msb' && data.token) {
          localStorage.setItem(TOKEN_KEY, data.token);
          const me = await fetchMe(data.token);
          const name = (me && (me.full_name || me.username)) || 'msb';
          state.user = { name, admin: true, email: (me && me.email) || '' };
          writeSession({ admin: true, name });
          toast('Banca aberta para você.');
          return;
        }
      }
    } catch { /* fall through */ }
  }
  if (guestCode) {
    try {
      const res = await fetch('/feira/api/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: guestCode }),
      });
      if (res.ok) {
        const data = await res.json();
        applyBuyer(data);
        toast(`Olá, ${data.name}.`);
        return;
      }
    } catch { /* fall through */ }
  }
  const session = readSession();
  if (session && session.signedOut) {
    state.user = null;
    return;
  }
  if (session && session.admin) {
    const me = await fetchMe(localStorage.getItem(TOKEN_KEY));
    if (me && me.username === 'msb') {
      state.user = { name: me.full_name || me.username, admin: true, email: me.email || '' };
      return;
    }
    writeSession(null);
  }
  if (session && session.guest && session.token) {
    try {
      const res = await fetch('/feira/api/me', {
        headers: { Authorization: `Bearer ${session.token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const me = await res.json();
        const producer = me.role === 'producer' || session.role === 'producer';
        state.user = {
          ...session,
          ...me,
          admin: false,
          guest: !producer,
          role: me.role || session.role || 'buyer',
          storeId: me.storeId || session.storeId || '',
          storeSlug: me.storeSlug || session.storeSlug || '',
          token: session.token,
        };
        if (producer && state.user.storeSlug && currentStoreSlug() !== state.user.storeSlug) {
          location.replace(`/feira/loja/${encodeURIComponent(state.user.storeSlug)}`);
        }
        return;
      }
    } catch { /* ignore */ }
    writeSession(null);
  }
  const me = await fetchMe(localStorage.getItem(TOKEN_KEY));
  if (me && me.username === 'msb') {
    state.user = { name: me.full_name || me.username, admin: true, email: me.email || '' };
    writeSession({ admin: true, name: state.user.name });
  }
}

const ADMIN_SECTIONS = [
  ['organicos', 'Orgânicos certificados'],
  ['hortalicas', 'Hortaliças, frutas e grãos'],
  ['agro', 'Artesanais da roça'],
  ['chas', 'Chás e temperos'],
  ['polpas', 'Polpas de fruta'],
  ['bio', 'Cosmética natural'],
];
const SALE_OPTS = [
  ['unidade', 'Unidade'],
  ['peso', 'Por peso'],
  ['maco', 'Maço'],
  ['duzia', 'Dúzia'],
  ['caixa', 'Caixa'],
  ['litro', 'Litro'],
];
function normalizeDraft(p) {
  const pack = packOf(p);
  return {
    ...p,
    seals: [...(p.seals || [])],
    sale: pack.sale,
    netQty: pack.netQty,
    netUnit: pack.netUnit || '',
    offer: isOffer(p),
    editorial: clipWords(p.editorial || '', 35),
    unit: formatUnit({ ...p, sale: pack.sale, netQty: pack.netQty, netUnit: pack.netUnit || '' }),
  };
}
function benchPreview(p) {
  state.previewing = true;
  const html = `<div class="dual-side">${mediaHTML(p, isOffer(p))}${metaHTML(p)}</div>`;
  state.previewing = false;
  return html;
}
function shopWrapWidth() {
  const probe = document.createElement('div');
  probe.className = 'wrap';
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;';
  document.body.appendChild(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}
function dualSideBox() {
  const sample = (PRODUCTS || []).find((p) => p.dualWhere) || (PRODUCTS || [])[0];
  if (!sample) return null;
  const host = document.createElement('div');
  host.style.cssText = `position:absolute;left:-9999px;top:0;width:${shopWrapWidth()}px;`;
  state.previewing = true;
  host.innerHTML = `<div class="grid">${dualHTML(sample, false)}</div>`;
  state.previewing = false;
  document.body.appendChild(host);
  const side = host.querySelector('.dual-side');
  const box = side ? side.getBoundingClientRect() : null;
  host.remove();
  return box;
}
function applyDualSideSize(root) {
  const box = dualSideBox();
  const bench = document.querySelector('.bench');
  if (!box || !bench) return;
  const width = `${Math.round(box.width)}px`;
  bench.style.setProperty('--dual-side-w', width);
  (root || document).querySelectorAll('.bench-line, .bench-preview').forEach((el) => {
    el.style.width = width;
  });
}
function syncBenchHeights(root) {
  const scope = root || document;
  const stacked = window.matchMedia('(max-width: 900px)').matches;
  scope.querySelectorAll('.bench-edit').forEach((box) => {
    const preview = box.querySelector('.bench-preview');
    const fields = box.querySelector('.bench-fields');
    if (!preview || !fields) return;
    fields.style.height = '';
    const origin = box.closest('.item-edit');
    const card = origin && origin.previousElementSibling;
    const live = card && card.querySelector('.dual-side, .pcard');
    const line = box.closest('.bench-row') && box.closest('.bench-row').querySelector('.bench-line .dual-side');
    if (live) preview.style.width = `${Math.round(live.getBoundingClientRect().width)}px`;
    else if (line) preview.style.width = `${Math.round(line.getBoundingClientRect().width)}px`;
    else preview.style.width = '';
    if (stacked) return;
    const side = preview.querySelector('.dual-side') || preview;
    fields.style.height = `${Math.round(side.getBoundingClientRect().height)}px`;
  });
}
function editFieldsHTML(p) {
  const sectionOpts = ADMIN_SECTIONS.map(([id, label]) => (
    `<option value="${id}"${p.section === id ? ' selected' : ''}>${label}</option>`
  )).join('');
  const saleOpts = SALE_OPTS.map(([id, label]) => (
    `<option value="${id}"${p.sale === id ? ' selected' : ''}>${label}</option>`
  )).join('');
  const netOpts = [['', 'Sem peso'], ['g', 'g'], ['kg', 'kg'], ['ml', 'ml'], ['L', 'L']].map(([id, label]) => (
    `<option value="${id}"${(p.netUnit || '') === id ? ' selected' : ''}>${label}</option>`
  )).join('');
  const tags = Object.entries(SEAL).map(([id, label]) => (
    `<label><input type="checkbox" data-f="seal" value="${id}"${(p.seals || []).includes(id) ? ' checked' : ''} /> ${esc(label)}</label>`
  )).join('');
  const custom = (p.seals || []).filter((s) => !SEAL[s]).map((s) => (
    `<button type="button" class="tag-chip" data-untag="${esc(s)}">${esc(s)} ×</button>`
  )).join('');
  const words = wordsOf(p.editorial).length;
  return `<div class="bench-block">
      <p class="bench-kicker">O que é</p>
      <div class="admin-grid bench-id">
        <label>Nome<input data-f="name" value="${esc(p.name)}" /></label>
        <label>Categoria<select data-f="section">${sectionOpts}</select></label>
      </div>
    </div>
    <div class="bench-block">
      <p class="bench-kicker">Preço e estoque</p>
      <div class="admin-grid bench-money">
        <label>Preço<input data-f="price" inputmode="decimal" value="${p.price}" /></label>
        <label>De, preço cheio<input data-f="compareAt" inputmode="decimal" value="${p.compareAt ?? ''}" placeholder="vazio" /></label>
        <label>Estoque<input data-f="stock" inputmode="numeric" value="${p.stock}" /></label>
      </div>
    </div>
    <div class="bench-block">
      <p class="bench-kicker">Como vende</p>
      <div class="admin-grid">
        <label>Tipo<select data-f="sale">${saleOpts}</select></label>
        <label>Quantidade<input data-f="netQty" inputmode="decimal" value="${p.netQty ?? ''}" placeholder="200" /></label>
        <label>Peso ou volume<select data-f="netUnit">${netOpts}</select></label>
      </div>
      <p class="hint">Na banca aparece como <strong data-unit-now>${esc(formatUnit(p))}</strong>.</p>
    </div>
    <div class="bench-block">
      <p class="bench-kicker">Selos e tags</p>
      <div class="tag-picks">${tags}</div>
      <div class="tag-custom">${custom}</div>
      <div class="tag-add">
        <label>Nova tag<input data-f="newtag" maxlength="40" placeholder="Sem glúten" /></label>
        <button type="button" class="btn-ghost" data-add-tag>Adicionar tag</button>
      </div>
    </div>
    <div class="admin-checks">
      <label><input type="checkbox" data-f="active"${p.active === false ? '' : ' checked'} /> À venda</label>
      <label><input type="checkbox" data-f="offer"${p.offer ? ' checked' : ''} /> Oferta da semana</label>
      <label><input type="checkbox" data-f="destaque"${p.dualWhere ? ' checked' : ''} /> Destaque</label>
    </div>
    <div class="admin-wide"><label>Frase curta<textarea data-f="blurb">${esc(p.blurb || '')}</textarea></label></div>
    ${p.dualWhere ? `<div class="admin-wide"><label>Texto do destaque, até 35 palavras<textarea data-f="editorial">${esc(p.editorial || '')}</textarea></label><p class="hint" data-words>${words}/35</p></div>` : ''}
    <div class="photo-row">
      ${p.thumb ? `<img class="admin-thumb" alt="" src="${esc(p.thumb)}" />` : '<p class="hint">Sem foto, o desenho fica no cartão.</p>'}
      <label class="photo-pick">Foto do cartão<input type="file" accept="image/*" data-photo="${esc(p.id)}" /></label>
    </div>`;
}
function shopEditHTML(p, key) {
  return `<div class="bench-row shop-edit item-edit is-open" data-edit-panel data-edit-key="${esc(key)}">
    <div class="bench-edit">
      <div class="bench-fields">
        ${editFieldsHTML(p)}
        <div class="item-edit-actions">
          <button type="button" class="btn-ghost" data-edit-close>Fechar</button>
          <button type="button" class="btn-primary" data-edit-save>Salvar</button>
        </div>
        <p class="hint" data-edit-status></p>
      </div>
      <div class="bench-preview" data-preview>${benchPreview(p)}</div>
    </div>
  </div>`;
}
function itemEditHTML(p) {
  return shopEditHTML(p, state.editKey);
}
function cardAnchor(key) {
  if (!key) return null;
  return document.querySelector(`[data-card="${CSS.escape(key)}"]`);
}
function restoreEditSpot(key) {
  const card = cardAnchor(key);
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function closeQuickEdit() {
  const key = state.editKey;
  state.editKey = '';
  state.editDraft = null;
  renderVitrine();
  restoreEditSpot(key);
}
function openQuickEdit(key) {
  if (!canEditShop()) return;
  if (state.editKey === key) {
    closeQuickEdit();
    return;
  }
  const cut = key.indexOf(':');
  const id = cut >= 0 ? key.slice(cut + 1) : key;
  const p = byId(id);
  if (!p) return;
  state.editKey = key;
  state.editDraft = normalizeDraft({ ...p, seals: [...(p.seals || [])] });
  renderVitrine();
  restoreEditSpot(key);
}
function paintQuickEdit() {
  const p = state.editDraft;
  const panel = document.querySelector('[data-edit-panel]');
  if (!p || !panel) return;
  p.unit = formatUnit(p);
  const now = panel.querySelector('[data-unit-now]');
  if (now) now.textContent = formatUnit(p);
  const words = panel.querySelector('[data-words]');
  if (words) words.textContent = `${wordsOf(p.editorial).length}/35`;
  const preview = panel.querySelector('[data-preview]');
  if (preview) preview.innerHTML = benchPreview(p);
  syncBenchHeights(panel);
}
async function saveQuickEdit() {
  const p = state.editDraft;
  const status = document.querySelector('[data-edit-status]');
  if (!p || !canEditShop()) return;
  if (status) status.textContent = 'Salvando…';
  p.unit = formatUnit(p);
  if (p.dualWhere) p.editorial = clipWords(p.editorial, 35);
  const products = PRODUCTS.map((item) => (item.id === p.id ? { ...p, seals: [...(p.seals || [])] } : item));
  try {
    const res = await fetch('/feira/api/catalog', {
      method: 'PUT',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({ products, storeId: (state.store && state.store.id) || currentStoreSlug() }),
    });
    if (!res.ok) {
      if (status) status.textContent = 'Não salvou. Entre de novo como quem cuida desta loja.';
      return;
    }
    const data = await res.json();
    applyCatalog(Array.isArray(data.products) ? data.products : products);
    persistCart();
    const key = state.editKey;
    state.editKey = '';
    state.editDraft = null;
    renderVitrine();
    paintBadge();
    restoreEditSpot(key);
    toast('Item atualizado.');
  } catch {
    if (status) status.textContent = 'Sem conexão com a banca.';
  }
}
function benchLine(p, i) {
  state.previewing = true;
  const html = `<div class="bench-line" data-bench-open="${i}" role="button" tabindex="0" aria-expanded="${state.benchOpen === i ? 'true' : 'false'}" aria-label="Editar ${esc(p.name || 'item')}">
    <div class="dual-side">${mediaHTML(p, isOffer(p))}${metaHTML(p)}</div>
  </div>`;
  state.previewing = false;
  return html;
}
function benchRow(p, i) {
  const open = state.benchOpen === i;
  return `<article class="bench-row${open ? ' is-open' : ''}" data-i="${i}">
    ${benchLine(p, i)}
    ${open ? `<div class="bench-edit">
      <div class="bench-fields">
        ${editFieldsHTML(p)}
        <button type="button" class="linkish" data-admin-remove="${i}">Remover este item</button>
      </div>
      <div class="bench-preview" data-preview>${benchPreview(p)}</div>
    </div>` : ''}
  </article>`;
}
function paintBenchPreview(index) {
  const p = adminDraft[index];
  const row = document.querySelector(`.bench-row[data-i="${index}"]`);
  if (!p || !row) return;
  p.unit = formatUnit(p);
  const preview = row.querySelector('[data-preview]');
  if (preview) preview.innerHTML = benchPreview(p);
  const line = row.querySelector('.bench-line');
  if (line) line.outerHTML = benchLine(p, index);
  const now = row.querySelector('[data-unit-now]');
  if (now) now.textContent = formatUnit(p);
  const words = row.querySelector('[data-words]');
  if (words) words.textContent = `${wordsOf(p.editorial).length}/35`;
  applyDualSideSize(row);
  syncBenchHeights(row);
}
function renderAdmin() {
  const pix = state.pix || {};
  const store = state.store || { id: 'raiz', name: STORE.name, city: STORE.city, phone: STORE.phone, whatsapp: STORE.whatsapp };
  const main = document.getElementById('orders-main');
  const y = window.scrollY;
  main.innerHTML = `<div class="bench">
    <div class="bench-bar">
      <div>
        <h2 class="order-total">Produtos</h2>
        <p>Cada item aparece no cartão da vitrine. Abra para editar e ver a prévia ao lado.</p>
      </div>
      <button type="button" class="btn-ghost" id="admin-add">Novo item</button>
      <button type="button" class="btn-primary" id="admin-save">Salvar banca</button>
    </div>
    <p id="admin-status" class="hint"></p>
    <div class="bench-settings">
      <section class="bench-setting${state.settingsOpen === 'store' ? ' is-open' : ''}">
        <button type="button" class="bench-setting-btn" data-settings="store" aria-expanded="${state.settingsOpen === 'store' ? 'true' : 'false'}">
          <span class="bench-setting-kicker">A loja</span>
          <strong>${esc(store.name || 'Loja')}</strong>
          <span>${esc(store.city || 'Cidade')}</span>
        </button>
        <form id="store-profile" class="admin-pix"${state.settingsOpen === 'store' ? '' : ' hidden'}>
          <label>Nome<input name="name" value="${esc(store.name || '')}" maxlength="80" required /></label>
          <label>Cidade<input name="city" value="${esc(store.city || '')}" maxlength="80" required /></label>
          <label>Telefone<input name="phone" value="${esc(store.phone || '')}" maxlength="30" /></label>
          <label>WhatsApp, só números<input name="whatsapp" value="${esc(store.whatsapp || '')}" maxlength="20" /></label>
          <button type="submit" class="btn-primary">Salvar loja</button>
        </form>
      </section>
      <section class="bench-setting${state.settingsOpen === 'pix' ? ' is-open' : ''}">
        <button type="button" class="bench-setting-btn" data-settings="pix" aria-expanded="${state.settingsOpen === 'pix' ? 'true' : 'false'}">
          <span class="bench-setting-kicker">Pix da banca</span>
          <strong>${esc(pix.name || 'Conta Pix')}</strong>
          <span>${pix.key ? 'Chave cadastrada' : 'Ainda sem chave'}</span>
        </button>
        <form id="admin-pix" class="admin-pix"${state.settingsOpen === 'pix' ? '' : ' hidden'}>
          <label>Nome da conta<input name="name" value="${esc(pix.name || '')}" maxlength="80" /></label>
          <label>Chave Pix<input name="key" value="${esc(pix.key || '')}" maxlength="120" /></label>
          <label>Tipo
            <select name="type">
              ${['e-mail', 'telefone', 'CPF', 'aleatória'].map((type) => `<option${(pix.type || 'e-mail') === type ? ' selected' : ''}>${type}</option>`).join('')}
            </select>
          </label>
          <button type="submit" class="btn-primary">Salvar Pix</button>
        </form>
      </section>
    </div>
    <div class="bench-list">${(adminDraft || []).map(benchRow).join('')}</div>
  </div>`;
  window.scrollTo(0, y);
  applyDualSideSize(main);
  syncBenchHeights(main);
}
function placeDestaque(p) {
  if (!p.dualWhere) return;
  p.dualWhere = p.offer ? 'ofertas' : p.section;
  p.tag = String(p.name || 'DESTAQUE').toUpperCase();
  p.editorial = clipWords(p.editorial || p.blurb || p.name || '', 35);
  p.dot = p.dot || '#B8522E';
}
function patchDraft(index, field, el) {
  const p = adminDraft && adminDraft[index];
  if (!p) return;
  patchItem(p, field, el);
}
function patchItem(p, field, el) {
  if (!p || field === 'newtag') return;
  if (field === 'price' || field === 'stock' || field === 'netQty') {
    const n = Number(String(el.value).replace(',', '.'));
    if (field === 'netQty') p.netQty = Number.isFinite(n) && n > 0 ? n : null;
    else if (Number.isFinite(n)) p[field] = field === 'stock' ? Math.round(n) : n;
    p.unit = formatUnit(p);
    return;
  }
  if (field === 'compareAt') {
    if (String(el.value).trim() === '') p.compareAt = null;
    else {
      const n = Number(String(el.value).replace(',', '.'));
      p.compareAt = Number.isFinite(n) ? n : null;
    }
    if (p.compareAt && p.compareAt > p.price) p.offer = true;
    return;
  }
  if (field === 'section') {
    p.section = el.value;
    placeDestaque(p);
    return;
  }
  if (field === 'sale' || field === 'netUnit') {
    p[field] = el.value;
    if (field === 'netUnit' && !el.value) p.netQty = null;
    p.unit = formatUnit(p);
    return;
  }
  if (field === 'seal') {
    const row = el.closest('.bench-row, .item-edit');
    const preset = [...row.querySelectorAll('[data-f="seal"]:checked')].map((box) => box.value);
    const custom = (p.seals || []).filter((s) => !SEAL[s]);
    p.seals = preset.concat(custom);
    return;
  }
  if (field === 'active') {
    p.active = el.checked;
    return;
  }
  if (field === 'offer') {
    p.offer = el.checked;
    if (!el.checked) p.compareAt = null;
    placeDestaque(p);
    return;
  }
  if (field === 'destaque') {
    if (el.checked) {
      p.dualWhere = p.section;
      placeDestaque(p);
    } else {
      delete p.dualWhere;
    }
    return;
  }
  if (field === 'editorial') {
    const clipped = clipWords(el.value, 35);
    p.editorial = clipped;
    if (el.value !== clipped) el.value = clipped;
    return;
  }
  p[field] = el.value;
  if (field === 'name') placeDestaque(p);
  if (field === 'sale' || field === 'netQty' || field === 'netUnit') p.unit = formatUnit(p);
}
async function openAdmin() {
  if (!state.user || (!state.user.admin && state.user.role !== 'producer')) return;
  showAccount('bench');
}
async function saveAdmin() {
  const status = document.getElementById('admin-status');
  status.textContent = 'Salvando…';
  try {
    adminDraft.forEach((p) => {
      p.unit = formatUnit(p);
      if (p.dualWhere) p.editorial = clipWords(p.editorial, 35);
    });
    const res = await fetch('/feira/api/catalog', {
      method: 'PUT',
      headers: buyerAuthHeaders(),
      body: JSON.stringify({ products: adminDraft, storeId: (state.store && state.store.id) || currentStoreSlug() }),
    });
    if (!res.ok) {
      status.textContent = 'Não salvou. Entre de novo como quem cuida desta loja.';
      return;
    }
    const data = await res.json();
    applyCatalog(Array.isArray(data.products) ? data.products : adminDraft);
    persistCart();
    renderVitrine();
    paintBadge();
    status.textContent = 'Banca atualizada para todo mundo.';
  } catch {
    status.textContent = 'Sem conexão com a banca.';
  }
}

function openAuth() {
  const inn = document.getElementById('auth-in');
  const out = document.getElementById('auth-out');
  if (state.user) {
    inn.hidden = true;
    out.hidden = false;
    const role = state.user.admin ? ' Você administra a banca.' : (state.user.role === 'producer' ? ' Você cuida desta loja.' : '');
    document.getElementById('auth-hello').textContent = `Você entrou como ${state.user.name}.${role}`;
    document.getElementById('auth-title').textContent = 'Sua entrada';
  } else {
    inn.hidden = false;
    out.hidden = true;
    document.getElementById('auth-title').textContent = 'Entrar na feira';
  }
  openLayer('modal-auth');
}

async function boot() {
  if (new Set(PRODUCTS.map((p) => p.id)).size !== PRODUCTS.length) {
    console.error('ids duplicados na feira');
  }
  await loadCatalog();
  await loadDeliveries();
  state.cart = loadCart();
  state.delivery = loadDelivery();
  await adoptUser();
  await loadAddress();
  paintUser();
  paintDelivery();
  paintLoc();
  watchOrders();
  paintBadge();
  renderVitrine();

  const qInput = document.getElementById('q');
  qInput.addEventListener('input', () => {
    state.query = qInput.value;
    document.getElementById('search-clear').hidden = !state.query;
    renderVitrine();
  });
  document.getElementById('search-form').addEventListener('submit', (e) => e.preventDefault());
  document.getElementById('seal-filters').addEventListener('click', (e) => {
    if (e.target.closest('#filter-open')) openFilterModal();
  });
  document.getElementById('filter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    readFilterForm();
    closeLayer('modal-filters');
    renderVitrine();
  });
  document.getElementById('filter-clear').addEventListener('click', () => {
    clearFilters();
    fillFilterForm();
    renderVitrine();
  });
  document.getElementById('order-watch').addEventListener('click', async () => {
    if (!window.Notification) {
      toast('Este navegador não mostra aviso. O pedido novo aparece aqui na página.');
      return;
    }
    const permission = await Notification.requestPermission();
    toast(permission === 'granted' ? 'Aviso de pedido novo ligado.' : 'Sem permissão do navegador. O aviso continua nesta página.');
  });
  document.getElementById('order-alert').addEventListener('click', async (e) => {
    if (e.target.closest('#order-alert-close')) {
      document.getElementById('order-alert').hidden = true;
      return;
    }
    if (e.target.closest('#order-alert-copy')) {
      const text = document.querySelector('#order-alert p');
      try {
        await navigator.clipboard.writeText(text ? text.textContent : '');
        toast('Aviso copiado.');
      } catch {
        toast('Não copiou o aviso.');
      }
    }
  });
  document.getElementById('search-clear').addEventListener('click', () => {
    qInput.value = '';
    state.query = '';
    document.getElementById('search-clear').hidden = true;
    renderVitrine();
    qInput.focus();
  });
  const vitrine = document.getElementById('vitrine');
  vitrine.addEventListener('input', (e) => {
    const panel = e.target.closest('.item-edit');
    const field = e.target.dataset.f;
    if (!panel || !state.editDraft || !field || field === 'active' || field === 'destaque' || field === 'offer') return;
    patchItem(state.editDraft, field, e.target);
    paintQuickEdit();
  });
  vitrine.addEventListener('change', (e) => {
    if (e.target.matches('[data-photo]')) {
      const file = e.target.files && e.target.files[0];
      if (file && state.editDraft) shrinkAndSaveThumb(file, e.target.dataset.photo, -1);
      return;
    }
    const panel = e.target.closest('.item-edit');
    const field = e.target.dataset.f;
    if (!panel || !state.editDraft || !field) return;
    patchItem(state.editDraft, field, e.target);
    if (field === 'destaque' || field === 'offer' || field === 'section' || field === 'sale') {
      renderVitrine();
      restoreEditSpot(state.editKey);
    } else paintQuickEdit();
  });
  vitrine.addEventListener('click', (e) => {
    if (e.target.closest('[data-edit-close]')) {
      closeQuickEdit();
      return;
    }
    if (e.target.closest('[data-edit-save]')) {
      saveQuickEdit();
      return;
    }
    const addTag = e.target.closest('[data-add-tag]');
    if (addTag && state.editDraft) {
      const panel = addTag.closest('.item-edit');
      const input = panel && panel.querySelector('[data-f="newtag"]');
      const tag = String((input && input.value) || '').trim().slice(0, 40);
      if (tag && !(state.editDraft.seals || []).includes(tag)) state.editDraft.seals.push(tag);
      renderVitrine();
      return;
    }
    const untag = e.target.closest('[data-untag]');
    if (untag && state.editDraft) {
      state.editDraft.seals = (state.editDraft.seals || []).filter((s) => s !== untag.dataset.untag);
      renderVitrine();
    }
  });

  const nudgeCat = (dir) => {
    const bar = document.getElementById('catlinks');
    if (bar) bar.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };
  document.getElementById('cat-prev').addEventListener('click', () => nudgeCat(-1));
  document.getElementById('cat-next').addEventListener('click', () => nudgeCat(1));
  window.addEventListener('resize', () => {
    syncCatOverflow();
    applyDualSideSize();
    syncBenchHeights();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncCatOverflow);
  document.getElementById('catlinks').addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const el = document.querySelector(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('bio-toggle').addEventListener('click', () => {
    const rest = document.getElementById('bio-rest');
    const open = rest.hidden;
    rest.hidden = !open;
    document.getElementById('bio-toggle').textContent = open ? 'menos' : '...mais';
    document.getElementById('bio-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  document.getElementById('delivery-btn').addEventListener('click', () => {
    paintLoc();
    openLayer('modal-cep');
  });
  document.getElementById('modal-cep').addEventListener('submit', async (e) => {
    if (e.target.id !== 'loc-edit-form') return;
    e.preventDefault();
    const next = readLocEdit();
    if (!next || !String(next.title || '').trim()) {
      toast('Dê um prazo para esta entrega.');
      return;
    }
    const list = deliveryList().filter((d) => d.id !== next.id).concat([next]);
    try {
      await saveDeliveries(list);
    } catch (err) {
      toast(err.message || 'Não salvou a entrega.');
    }
  });
  document.getElementById('cart-btn').addEventListener('click', () => {
    state.confirmed = null;
    renderDrawer();
    openLayer('drawer');
  });
  document.getElementById('enter-btn').addEventListener('click', openAuth);
  document.getElementById('orders-btn').addEventListener('click', () => showAccount('orders'));
  document.getElementById('admin-btn').addEventListener('click', openAdmin);
  document.getElementById('test-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = document.getElementById('test-login-status');
    status.hidden = false;
    status.textContent = 'Entrando…';
    try {
      const res = await fetch('/feira/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: document.getElementById('test-user').value,
          password: document.getElementById('test-pass').value,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Não entrou.');
      applyBuyer(data);
      await loadAddress();
      status.textContent = '';
      closeLayer('modal-auth');
      toast(data.role === 'producer' ? `Olá, ${data.name}. A loja é sua.` : `Olá, ${data.name}. Pode reservar o pedido.`);
    } catch (err) {
      status.textContent = err.message || 'Não entrou.';
    }
  });
  document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitOrder(e.target);
  });
  document.getElementById('orders-screen').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-account]');
    if (tab) {
      showAccount(tab.dataset.account);
      return;
    }
    if (e.target.closest('[data-account-back]')) {
      renderOrdersList();
      return;
    }
    const pickCat = e.target.closest('[data-pick-cat]');
    if (pickCat) {
      syncHarvestFromDom();
      state.pickCat = pickCat.dataset.pickCat || '';
      paintTriage();
      return;
    }
    const haveDec = e.target.closest('[data-have-dec]');
    if (haveDec) {
      nudgeHave(haveDec.closest('[data-pick-row]'), -1);
      return;
    }
    const haveInc = e.target.closest('[data-have-inc]');
    if (haveInc) {
      nudgeHave(haveInc.closest('[data-pick-row]'), 1);
      return;
    }
    if (e.target.closest('[data-pick-all]')) {
      askTriage('Selecionar todos', 'Marcar tudo como em mãos, na quantidade pedida? O número que você já digitou em cada item será substituído.').then((ok) => { if (ok) applyPickAll(true); });
      return;
    }
    if (e.target.closest('[data-pick-none]')) {
      askTriage('Apagar todos', 'Apagar a contagem de todos os itens? As cestas deixam de estar prontas para seguir.').then((ok) => { if (ok) applyPickAll(false); });
      return;
    }
    const packAll = e.target.closest('[data-pack-all]');
    if (packAll) {
      const orderId = packAll.dataset.packAll;
      triagePost({ op: 'pack-all', orderId })
        .then(() => {
          refreshBasket(orderId);
          const order = (state.triageOrders || []).find((entry) => entry.id === orderId);
          const short = order && order.items.filter((item) => itemSplit(item).f > 0);
          if (short && short.length) toast(`Faltou por estoque: ${short.map((item) => item.name).join(', ')}.`);
        })
        .catch((err) => toast(err.message || 'Não separou a cesta.'));
      return;
    }
    const labDec = e.target.closest('[data-lab-dec]');
    if (labDec) {
      nudgeLab(labDec.dataset.labDec, -1);
      return;
    }
    const labInc = e.target.closest('[data-lab-inc]');
    if (labInc) {
      nudgeLab(labInc.dataset.labInc, 1);
      return;
    }
    if (e.target.closest('#lab-generate')) {
      generateLab();
      return;
    }
    if (e.target.closest('#lab-clear')) {
      clearLab();
      return;
    }
    if (e.target.closest('#archive-go')) {
      const ids = [...document.querySelectorAll('[data-archive]:checked')].map((el) => el.dataset.archive);
      if (!ids.length) {
        toast('Escolha ao menos um pedido.');
        return;
      }
      const n = ids.length;
      askTriage('Arquivar', `Arquivar ${n} ${n === 1 ? 'pedido' : 'pedidos'}? Eles saem desta tela e ficam guardados. Nada é apagado.`).then((ok) => {
        if (!ok) return;
        triagePost({ op: 'archive', orderIds: ids })
          .then(() => renderTriage())
          .catch((err) => toast(err.message || 'Não arquivou.'));
      });
      return;
    }
    const repeatBtn = e.target.closest('[data-repeat]');
    if (repeatBtn) {
      if (state.user && (state.user.admin || state.user.role === 'producer')) return;
      repeatFromId(repeatBtn.dataset.repeat);
      return;
    }
    if (e.target.closest('#repeat-order') && state.repeatSource) {
      if (state.user && (state.user.admin || state.user.role === 'producer')) return;
      applyRepeat(state.repeatSource);
      return;
    }
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const order = (state.triageOrders || []).find((entry) => entry.id === copyBtn.dataset.copy);
      if (!order) return;
      const text = basketMessage(order);
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Mensagem copiada'));
      else toast('Não foi possível copiar.');
      return;
    }
    const advanceOne = e.target.closest('[data-advance]');
    if (advanceOne && !advanceOne.disabled) {
      triagePost({ op: 'advance', orderIds: [advanceOne.dataset.advance] })
        .then(() => { toast('Cesta foi para Entrega.'); return renderTriage(); })
        .catch((err) => toast(err.message || 'Não avançou a cesta.'));
      return;
    }
    const advanceAll = e.target.closest('[data-advance-ready]');
    if (advanceAll && !advanceAll.disabled) {
      const ids = triageOrders(state.triageStep).filter(stageReady).map((order) => order.id);
      const next = state.triageStep === 'separar' ? 'entregar' : 'entrega';
      triagePost({ op: 'advance', orderIds: ids })
        .then(() => {
          state.triageStep = next;
          if (location.hash !== `#${next}`) history.replaceState(null, '', `#${next}`);
          toast('Triagem atualizada.');
          return renderTriage();
        })
        .catch((err) => toast(err.message || 'Não avançou a triagem.'));
      return;
    }
    if (e.target.closest('#build-route')) {
      const ids = [...document.querySelectorAll('[data-stop]:checked')].map((el) => el.dataset.stop);
      paintRouteResult(ids);
      return;
    }
    const orderBtn = e.target.closest('[data-order]');
    if (orderBtn) {
      renderOrderDetail(orderBtn.dataset.order);
      return;
    }
    if (e.target.closest('#order-whatsapp')) {
      const main = document.getElementById('orders-main');
      const phone = main.dataset.clientPhone || '';
      const text = encodeURIComponent(state.orderMessage || '');
      window.open(`https://wa.me/${phone}?text=${text}`, '_blank', 'noopener');
      return;
    }
    if (e.target.closest('[data-copy-order]')) {
      copyOrderMessage();
      return;
    }
    if (e.target.closest('#store-whatsapp')) {
      window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent('Olá')}`, '_blank', 'noopener');
      return;
    }
    if (e.target.closest('#copy-pix')) {
      const key = state.pix && state.pix.key;
      if (key && navigator.clipboard) navigator.clipboard.writeText(key).then(() => toast('Chave copiada'));
      else toast(key || 'Sem chave Pix');
      return;
    }
    if (e.target.closest('#receipt-delete') && state.accountOrderId) {
      patchOrder(state.accountOrderId, { receipt: null }).then((ok) => { if (ok) renderOrderDetail(state.accountOrderId); });
    }
  });
  document.getElementById('orders-screen').addEventListener('input', (e) => {
    if (e.target.matches('[data-lab-field]')) scheduleLabSave();
  });
  document.getElementById('orders-screen').addEventListener('change', async (e) => {
    if (e.target.matches('[data-lab-field]')) {
      scheduleLabSave();
      return;
    }
    try {
      if (e.target.matches('[data-pick]')) {
        const row = e.target.closest('[data-pick-row]');
        if (row) {
          paintPickRow(row);
          state.harvest[e.target.dataset.pick] = { on: e.target.checked, have: pickHave(row) };
        }
        refreshSepararButton();
        await triagePost({
          op: 'stock',
          productId: e.target.dataset.pick,
          on: e.target.checked,
          have: row ? pickHave(row) : 0,
        });
        return;
      }
      if (e.target.matches('[data-pack]') || e.target.matches('[data-miss]')) {
        const orderId = e.target.dataset.pack || e.target.dataset.miss;
        const mark = !e.target.checked ? '' : (e.target.matches('[data-miss]') ? 'falta' : 'separado');
        await triagePost({ op: 'line', orderId, itemId: e.target.dataset.item, mark });
        refreshBasket(orderId);
        const order = (state.triageOrders || []).find((entry) => entry.id === orderId);
        const item = order && order.items.find((entry) => entry.id === e.target.dataset.item);
        if (mark === 'separado' && item && itemSplit(item).f > 0) {
          toast(`Em mãos só deu para ${itemSplit(item).s}. ${itemSplit(item).f} ficou em falta.`);
        }
        return;
      }
      if (e.target.matches('[data-delivered]')) {
        if (!e.target.checked) {
          e.target.checked = true;
          return;
        }
        const row = e.target.closest('.deliver-row');
        if (row) row.classList.add('is-on');
        e.target.disabled = true;
        const orderId = e.target.dataset.delivered;
        await triagePost({ op: 'deliver', orderIds: [orderId] });
        const stop = document.querySelector(`[data-stop="${orderId}"]`);
        if (stop) {
          const label = stop.closest('.stop-row');
          const box = label && label.closest('[data-city-box]');
          if (label) label.remove();
          if (box && !box.querySelector('[data-stop]')) box.remove();
        }
        const order = (state.triageOrders || []).find((entry) => entry.id === orderId);
        const list = document.getElementById('archive-list');
        if (order && list && !list.querySelector(`[data-archive="${orderId}"]`)) {
          const empty = list.querySelector('.orders-empty');
          if (empty) empty.remove();
          list.insertAdjacentHTML('beforeend', archiveRow(order));
        }
        toast('Entrega anotada.');
        return;
      }
      if (e.target.matches('[data-archive-all]')) {
        document.querySelectorAll('[data-archive]').forEach((el) => { el.checked = e.target.checked; });
        return;
      }
    } catch (err) {
      toast(err.message || 'Não atualizou.');
      renderTriage();
      return;
    }
    if (e.target.matches('[data-city]')) {
      const box = e.target.closest('[data-city-box]');
      box.querySelectorAll('[data-stop]').forEach((el) => { el.checked = e.target.checked; });
      const result = document.getElementById('route-result');
      if (result) result.innerHTML = '';
      return;
    }
    if (e.target.matches('[data-stop]')) {
      const box = e.target.closest('[data-city-box]');
      const stops = [...box.querySelectorAll('[data-stop]')];
      const city = box.querySelector('[data-city]');
      city.checked = stops.every((el) => el.checked);
      city.indeterminate = stops.some((el) => el.checked) && !city.checked;
      const result = document.getElementById('route-result');
      if (result) result.innerHTML = '';
      return;
    }
    const pay = e.target.closest('[data-pay]');
    if (pay) {
      const ok = await patchOrder(pay.dataset.pay, { paymentStatus: pay.value });
      if (ok) toast('Pix atualizado.');
      else if (state.accountOrderId) renderOrderDetail(state.accountOrderId);
      else renderOrdersList();
      return;
    }
    const select = e.target.closest('[data-status]');
    if (!select) return;
    const ok = await patchOrder(select.dataset.status, { status: select.value });
    if (ok) toast('Status atualizado.');
    else if (state.accountOrderId) renderOrderDetail(state.accountOrderId);
    else renderOrdersList();
  });
  document.getElementById('orders-screen').addEventListener('submit', (e) => {
    if (e.target.id === 'store-create-form') {
      e.preventDefault();
      createStore(e.target);
      return;
    }
    if (e.target.id !== 'address-form') return;
    e.preventDefault();
    saveAddress(e.target);
  });
  document.getElementById('orders-main').addEventListener('change', (e) => {
    const input = e.target.closest('#receipt-file');
    if (!input || !input.files || !input.files[0] || !state.accountOrderId) return;
    const file = input.files[0];
    if (file.size > 300000) {
      toast('O comprovante precisa ter até 300 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const ok = await patchOrder(state.accountOrderId, { receipt: reader.result });
      if (ok) renderOrderDetail(state.accountOrderId);
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('orders-screen').addEventListener('submit', async (e) => {
    if (e.target.id === 'store-profile') {
      e.preventDefault();
      const data = new FormData(e.target);
      const status = document.getElementById('admin-status');
      try {
        const res = await fetch('/feira/api/store', {
          method: 'PUT',
          headers: buyerAuthHeaders(),
          body: JSON.stringify({
            id: (state.store && state.store.id) || currentStoreSlug(),
            name: data.get('name'),
            city: data.get('city'),
            phone: data.get('phone'),
            whatsapp: data.get('whatsapp'),
          }),
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'Não salvou a loja.');
        paintStore(body.store);
        status.textContent = 'Dados da loja atualizados.';
      } catch (err) {
        status.textContent = err.message || 'Não salvou a loja.';
      }
      return;
    }
    if (e.target.id !== 'admin-pix') return;
    e.preventDefault();
    const data = new FormData(e.target);
    const pix = {
      name: data.get('name'),
      key: data.get('key'),
      type: data.get('type'),
      storeId: (state.store && state.store.id) || currentStoreSlug(),
    };
    const status = document.getElementById('admin-status');
    try {
      const res = await fetch('/feira/api/pix', {
        method: 'PUT',
        headers: buyerAuthHeaders(),
        body: JSON.stringify(pix),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Não salvou o Pix.');
      state.pix = body.pix;
      status.textContent = 'Pix da banca atualizado.';
    } catch (err) {
      status.textContent = err.message || 'Não salvou o Pix.';
    }
  });
  document.getElementById('orders-open').addEventListener('click', () => {
    closeLayer('modal-auth');
    showAccount('orders');
  });
  document.getElementById('google-btn').addEventListener('click', () => {
    writeSession(null);
    location.href = '/auth/google?return=/feira';
  });
  document.getElementById('logout-btn').addEventListener('click', () => {
    if (state.user && state.user.admin) writeSession({ signedOut: true });
    else writeSession(null);
    state.user = null;
    state.editKey = '';
    state.editDraft = null;
    paintUser();
    renderVitrine();
    closeLayer('modal-auth');
  });
  document.getElementById('admin-open').addEventListener('click', () => {
    closeLayer('modal-auth');
    openAdmin();
  });
  document.getElementById('orders-screen').addEventListener('input', (e) => {
    const card = e.target.closest('.bench-row');
    const field = e.target.dataset.f;
    if (!card || !field || field === 'active' || field === 'destaque' || field === 'offer') return;
    const index = Number(card.dataset.i);
    patchDraft(index, field, e.target);
    paintBenchPreview(index);
  });
  document.getElementById('orders-screen').addEventListener('change', (e) => {
    if (e.target.matches('[data-photo]')) {
      const file = e.target.files && e.target.files[0];
      const card = e.target.closest('.bench-row');
      if (file && card) shrinkAndSaveThumb(file, e.target.dataset.photo, Number(card.dataset.i));
      return;
    }
    const card = e.target.closest('.bench-row');
    const field = e.target.dataset.f;
    if (!card || !field) return;
    const index = Number(card.dataset.i);
    patchDraft(index, field, e.target);
    if (field === 'destaque' || field === 'offer' || field === 'section' || field === 'sale') {
      card.outerHTML = benchRow(adminDraft[index], index);
    } else paintBenchPreview(index);
  });
  document.getElementById('orders-screen').addEventListener('click', (e) => {
    const settingsBtn = e.target.closest('[data-settings]');
    if (settingsBtn) {
      const key = settingsBtn.dataset.settings;
      state.settingsOpen = state.settingsOpen === key ? '' : key;
      document.querySelectorAll('.bench-setting').forEach((box) => {
        const btn = box.querySelector('[data-settings]');
        const form = box.querySelector('form');
        const open = btn && btn.dataset.settings === state.settingsOpen;
        box.classList.toggle('is-open', open);
        if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (form) form.hidden = !open;
      });
      return;
    }
    const benchOpen = e.target.closest('[data-bench-open]');
    if (benchOpen) {
      const index = Number(benchOpen.dataset.benchOpen);
      state.benchOpen = state.benchOpen === index ? -1 : index;
      renderAdmin();
      const row = document.querySelector(`.bench-row[data-i="${state.benchOpen}"]`);
      if (row) row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (e.target.closest('#admin-add')) {
      state.benchOpen = 0;
      adminDraft.unshift(normalizeDraft({
        id: `item-${Date.now()}`,
        name: 'Novo item',
        section: 'organicos',
        seals: ['ORG'],
        sale: 'unidade',
        netQty: null,
        netUnit: '',
        unit: 'unidade',
        price: 10,
        compareAt: null,
        stock: 1,
        art: 'greens',
        wash: '#E7F0E4',
        blurb: '',
        active: true,
        offer: false,
      }));
      renderAdmin();
      window.scrollTo(0, 0);
      return;
    }
    const addTag = e.target.closest('[data-add-tag]');
    if (addTag) {
      const row = addTag.closest('.bench-row');
      const index = Number(row.dataset.i);
      const input = row.querySelector('[data-f="newtag"]');
      const tag = String(input.value || '').trim().slice(0, 40);
      if (tag && !(adminDraft[index].seals || []).includes(tag)) adminDraft[index].seals.push(tag);
      input.value = '';
      row.outerHTML = benchRow(adminDraft[index], index);
      return;
    }
    const untag = e.target.closest('[data-untag]');
    if (untag) {
      const row = untag.closest('.bench-row');
      const index = Number(row.dataset.i);
      adminDraft[index].seals = (adminDraft[index].seals || []).filter((s) => s !== untag.dataset.untag);
      row.outerHTML = benchRow(adminDraft[index], index);
      return;
    }
    if (e.target.closest('#admin-save')) {
      saveAdmin();
      return;
    }
    const remove = e.target.closest('[data-admin-remove]');
    if (remove) {
      adminDraft.splice(Number(remove.dataset.adminRemove), 1);
      renderAdmin();
    }
  });

  const socialCopy = {
    whatsapp: 'WhatsApp da banca: 73 998273001',
    facebook: 'Facebook da Raiz da Mantiqueira',
    instagram: 'Instagram da Raiz da Mantiqueira',
  };
  document.querySelectorAll('[data-social]').forEach((btn) => {
    btn.addEventListener('click', () => toast(socialCopy[btn.dataset.social] || 'Contato do coletivo'));
  });

  document.querySelectorAll('[data-layer]').forEach((layer) => {
    layer.addEventListener('click', (e) => {
      if (e.target === layer) closeLayer(layer.id);
    });
  });

  document.addEventListener('click', (e) => {
    const closer = e.target.closest('[data-close]');
    if (closer) {
      closeLayer(closer.dataset.close);
      return;
    }
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    if (inc || dec) {
      const id = inc ? inc.dataset.inc : dec.dataset.dec;
      setQty(id, qtyOf(id) + (inc ? 1 : -1));
      return;
    }
    const remove = e.target.closest('[data-remove]');
    if (remove) {
      setQty(remove.dataset.remove, 0);
      return;
    }
    if (e.target.closest('#reserve')) {
      reserve();
      return;
    }
    if (e.target.closest('#see-order')) {
      const id = state.confirmed && state.confirmed.id;
      closeLayer('drawer');
      showAccount('orders', id);
      return;
    }
    if (e.target.closest('#goto-ofertas')) {
      closeLayer('drawer');
      const ofertas = document.getElementById('ofertas');
      if (ofertas) ofertas.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const locEdit = e.target.closest('[data-loc-edit]');
    if (locEdit) {
      state.editDeliveryId = locEdit.dataset.locEdit;
      paintLoc();
      return;
    }
    const locDel = e.target.closest('[data-loc-del]');
    if (locDel) {
      const id = locDel.dataset.locDel;
      const list = deliveryList().filter((d) => d.id !== id);
      if (!list.length) {
        toast('Deixe ao menos uma entrega na casa.');
        return;
      }
      saveDeliveries(list).catch((err) => toast(err.message || 'Não apagou a entrega.'));
      return;
    }
    if (e.target.closest('#loc-add')) {
      state.editDeliveryId = 'new';
      paintLoc();
      return;
    }
    if (e.target.closest('[data-loc-cancel]')) {
      state.editDeliveryId = '';
      state.newDeliveryId = '';
      paintLoc();
      return;
    }
    const pick = e.target.closest('[data-delivery]');
    if (pick) {
      chooseDelivery(pick.dataset.delivery);
      return;
    }
    const pencil = e.target.closest('[data-edit]');
    if (pencil) {
      openQuickEdit(pencil.dataset.edit);
      return;
    }
    const open = e.target.closest('[data-open]');
    if (open) openProduct(open.dataset.open);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const open = [...document.querySelectorAll('[data-layer]')].filter((el) => !el.hidden);
      if (open.length) closeLayer(open[open.length - 1].id);
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('div[data-open]')) {
      e.preventDefault();
      openProduct(e.target.dataset.open);
    }
  });

  const openTriageHash = () => {
    const step = location.hash.slice(1);
    if (step === 'testar') {
      if (!state.user || !state.user.admin) return false;
      showAccount('lab');
      return true;
    }
    if (step === 'lojas') {
      if (!state.user || !state.user.admin) return false;
      showAccount('stores');
      return true;
    }
    if (step === 'produtos') {
      if (!state.user || (!state.user.admin && state.user.role !== 'producer')) return false;
      showAccount('bench');
      return true;
    }
    if (!['separar', 'entregar', 'entrega'].includes(step)) return false;
    if (!state.user || (!state.user.admin && state.user.role !== 'producer')) return false;
    state.triageStep = step;
    showAccount('week');
    return true;
  };
  window.addEventListener('hashchange', openTriageHash);
  if (!openTriageHash() && location.hash && document.querySelector(location.hash)) {
    document.querySelector(location.hash).scrollIntoView();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
