/* Feira /feira — Raiz do Cedro on leucaena.earth
   Lucide-style stroke icons (ISC) for the chrome controls. */

const SECTIONS = [
  { id: 'ofertas', title: 'Ofertas' },
  { id: 'organicos', title: 'Diversos Orgânicos Certificados' },
  { id: 'hortalicas', title: 'Hortaliças, Chás, Frutas, Legumes, Condimentos, Grãos, Sementes e Mudas' },
  { id: 'agro', title: 'Diversos Agroecológicos, Caipira e Artesanais' },
  { id: 'chas', title: 'Temperos e Chás Desidratados' },
  { id: 'polpas', title: 'Polpas de Frutas Sem Adição de Água' },
  { id: 'bio', title: 'Incenso e Biocosmética' },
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

const STORE = { name: 'Raiz do Cedro', city: 'Gonçalves, MG' };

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
const USER_KEY = 'leucaena-feira-user';
const CEP_KEY = 'leucaena-feira-cep';

const state = {
  query: '',
  cart: [],
  user: null,
  cep: null,
  confirmed: null,
};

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
function storeHit(q) {
  if (q.length < 3) return false;
  return norm(`${STORE.name} ${STORE.city}`).includes(q);
}
function productHit(p, q) {
  const sealText = (p.seals || []).map((s) => `${s} ${SEAL_WORDS[s] || ''}`).join(' ');
  const blob = norm([p.name, p.blurb, p.editorial || '', p.tag || '', p.unit, sealText].join(' '));
  return blob.includes(q);
}
function visibleItems(section) {
  const q = queryNorm();
  let list = section.id === 'ofertas'
    ? PRODUCTS.filter((p) => p.compareAt)
    : PRODUCTS.filter((p) => p.section === section.id);
  if (section.id === 'ofertas') {
    list = list.slice().sort((a, b) => (a.offerRank ?? 50) - (b.offerRank ?? 50));
  }
  if (!q || storeHit(q)) return list;
  return list.filter((p) => productHit(p, q));
}
function isDual(section, p) {
  return p.dualWhere === section.id;
}

function priceBits(p) {
  const sale = p.compareAt && p.compareAt > p.price;
  return `<span class="price${sale ? ' is-sale' : ''}">${brl.format(p.price)}</span>${sale ? `<span class="price-old">${brl.format(p.compareAt)}</span>` : ''}<span class="unit">${esc(p.unit)}</span>`;
}
function sealsHTML(p) {
  return `<span class="seals">${p.seals.map((s) => `<abbr class="seal" title="${esc(SEAL[s] || s)}">${esc(s)}</abbr>`).join('')}</span>`;
}
function stepperHTML(id) {
  const p = byId(id);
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
function mediaHTML(p) {
  return `<div class="media">${artwork(p)}<div class="stepper-slot" data-stepper="${p.id}">${stepperHTML(p.id)}</div></div>`;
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
function cardHTML(p) {
  return `<article class="pcard">${mediaHTML(p)}${metaHTML(p)}</article>`;
}
function dualHTML(p) {
  return `<article class="dual">
    <div class="dual-copy" data-open="${p.id}" tabindex="0">
      <p class="dual-tag"><span class="dot" style="background:${p.dot || CLAY}"></span>${esc(p.tag || p.name)}</p>
      <p class="dual-text">${esc(p.editorial || p.blurb)}</p>
    </div>
    <div class="dual-side">${mediaHTML(p)}${metaHTML(p)}</div>
  </article>`;
}

function renderNav() {
  const html = SECTIONS.filter((s) => visibleItems(s).length).map((s) => (
    `<a href="#${s.id}">${esc(s.title)}</a>`
  )).join('');
  document.getElementById('catlinks').innerHTML = html;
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
  const matched = !q ? PRODUCTS : (storeHit(q) ? PRODUCTS : PRODUCTS.filter((p) => productHit(p, q)));
  renderNav();
  if (q && !matched.length) {
    results.textContent = '';
    shelves.innerHTML = '<div class="empty"><p class="empty-title">Nada com esse nome na banca.</p><p>Tente folha, polpa, mel, sabonete — ou o produtor, Raiz do Cedro.</p></div>';
    if (spy) spy.disconnect();
    return;
  }
  if (!q) results.textContent = '';
  else if (storeHit(q)) {
    results.innerHTML = `Toda a banca de ${esc(STORE.name)}. <button type="button" id="clear-results">Limpar</button>`;
  } else {
    const n = matched.length;
    results.innerHTML = `${n} ${n === 1 ? 'item' : 'itens'} para “${esc(state.query.trim())}”. <button type="button" id="clear-results">Limpar</button>`;
  }
  shelves.innerHTML = SECTIONS.map((section) => {
    const items = visibleItems(section);
    if (!items.length) return '';
    const lead = section.id === 'ofertas' && !q
      ? '<p class="section-lead">Preços de colheita, enquanto durar a banca.</p>'
      : '';
    const cards = items.map((p) => (isDual(section, p) ? dualHTML(p) : cardHTML(p))).join('');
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
}
function paintDelivery() {
  const label = document.getElementById('delivery-label');
  if (!state.cep) {
    label.textContent = 'Veja se entregamos na sua área';
    return;
  }
  label.textContent = state.cep.ok
    ? `Entregamos em ${state.cep.area}`
    : `Ainda não entregamos em ${state.cep.cep}`;
}
function shipNote() {
  if (!state.cep) return 'A entrega entra na rota depois da consulta de CEP. Esta reserva não cobra frete agora.';
  if (state.cep.ok) return `Entregamos em ${state.cep.area}. A reserva não cobra frete agora.`;
  return `O CEP ${state.cep.cep} ainda está fora da rota.`;
}
function renderDrawer() {
  const list = document.getElementById('drawer-list');
  const foot = document.getElementById('drawer-foot');
  const top = list.scrollTop;
  if (state.confirmed) {
    const c = state.confirmed;
    list.innerHTML = `<div class="confirm"><p class="dialog-kicker">Reserva</p><h3>Pedido anotado na banca.</h3><p>${c.n} ${c.n === 1 ? 'item' : 'itens'} para ${esc(c.who)}, na rota de ${esc(c.area)} (CEP ${esc(c.cep)}).</p></div>`;
    foot.innerHTML = '<button type="button" class="btn-primary btn-block" data-close="drawer">Voltar à feira</button>';
    return;
  }
  if (!state.cart.length) {
    list.innerHTML = '<div class="cart-empty"><strong>O carrinho ainda está vazio.</strong><p>A banca está aberta aqui embaixo. Escolha um maço, uma polpa, um pão.</p></div>';
    foot.innerHTML = '<button type="button" class="btn-ghost btn-block" id="goto-ofertas">Ver ofertas</button>';
    return;
  }
  list.innerHTML = state.cart.map((line) => {
    const p = byId(line.id);
    return `<article class="line">
      <div class="line-art">${artwork(p)}</div>
      <div>
        <p class="line-name">${esc(p.name)}</p>
        <p class="line-unit">${esc(p.unit)} · ${brl.format(p.price)}</p>
        <div class="stepper-slot stepper-inline" data-stepper="${p.id}">${stepperHTML(p.id)}</div>
      </div>
      <div class="line-end">
        <strong>${brl.format(p.price * line.qty)}</strong>
        <button type="button" data-remove="${p.id}">Remover</button>
      </div>
    </article>`;
  }).join('');
  const sub = state.cart.reduce((sum, l) => sum + byId(l.id).price * l.qty, 0);
  foot.innerHTML = `<div class="subtotal"><span>Subtotal</span><strong>${brl.format(sub)}</strong></div>
    <p class="ship-note">${esc(shipNote())}</p>
    <button type="button" class="btn-primary btn-block" id="reserve">Reservar pedido</button>`;
  list.scrollTop = top;
}

function persistCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch { /* ignore */ }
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
        <p class="origin">Raiz do Cedro · Gonçalves, MG</p>
      </div>
    </div>`;
  openLayer('modal-product');
}

const ROUTES = {
  11: 'Litoral Norte paulista',
  12: 'Vale do Paraíba',
  13: 'Piracicaba, Campinas e região',
  19: 'Limeira, Rio Claro e entorno',
  37: 'Sul de Minas e Serra da Mantiqueira',
};
function checkCep(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (d.length !== 8) return { error: 'Informe os 8 números do CEP.' };
  const cep = `${d.slice(0, 5)}-${d.slice(5)}`;
  const area = ROUTES[d.slice(0, 2)];
  if (area) return { cep, ok: true, area };
  return { cep, ok: false, area: '' };
}
function paintCepResult() {
  const box = document.getElementById('cep-result');
  const hint = document.getElementById('cep-hint');
  if (!state.cep || state.cep.error) {
    box.innerHTML = '';
    return;
  }
  hint.textContent = '';
  hint.className = 'hint';
  if (state.cep.ok) {
    box.innerHTML = `<div class="result-box"><strong>Sim, entregamos.</strong><p>${esc(state.cep.area)}. Pedidos até terça saem na quinta; até sexta, no sábado.</p></div>`;
  } else {
    box.innerHTML = `<div class="result-box is-no"><strong>Ainda não chegamos nesse CEP.</strong><p>A banca hoje cobre a Mantiqueira, o Sul de Minas, Campinas, Piracicaba e o Vale do Paraíba.</p></div>`;
  }
}
function reserve() {
  if (!state.cart.length) return;
  if (!state.cep) {
    const hint = document.getElementById('cep-hint');
    hint.textContent = 'Consulte o CEP para reservar na rota.';
    hint.className = 'hint';
    openLayer('modal-cep', { keep: true });
    return;
  }
  if (!state.cep.ok) {
    toast('Esse CEP ainda está fora da rota.');
    return;
  }
  const n = state.cart.reduce((sum, l) => sum + l.qty, 0);
  state.confirmed = {
    n,
    who: state.user ? state.user.name : 'a banca',
    cep: state.cep.cep,
    area: state.cep.area,
  };
  state.cart = [];
  persistCart();
  paintBadge();
  paintSteppers();
  renderDrawer();
  document.getElementById('live').textContent = 'Pedido anotado na banca.';
}

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((l) => l && byId(l.id) && l.qty > 0).map((l) => ({
      id: l.id,
      qty: Math.min(byId(l.id).stock, Math.round(Number(l.qty) || 0)),
    })).filter((l) => l.qty > 0);
  } catch {
    return [];
  }
}
function loadUser() {
  try {
    const u = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    if (u && typeof u.email === 'string' && typeof u.name === 'string') return u;
  } catch { /* ignore */ }
  return null;
}
function loadCep() {
  try {
    const c = JSON.parse(localStorage.getItem(CEP_KEY) || 'null');
    if (c && typeof c.cep === 'string' && typeof c.ok === 'boolean') return c;
  } catch { /* ignore */ }
  return null;
}

function openAuth() {
  const inn = document.getElementById('auth-in');
  const out = document.getElementById('auth-out');
  if (state.user) {
    inn.hidden = true;
    out.hidden = false;
    document.getElementById('auth-hello').textContent = `Você entrou como ${state.user.name}.`;
    document.getElementById('auth-title').textContent = 'Sua entrada';
  } else {
    inn.hidden = false;
    out.hidden = true;
    document.getElementById('auth-title').textContent = 'Entrar na feira';
  }
  openLayer('modal-auth');
}

function boot() {
  if (new Set(PRODUCTS.map((p) => p.id)).size !== PRODUCTS.length) {
    console.error('ids duplicados na feira');
  }
  state.cart = loadCart();
  state.user = loadUser();
  state.cep = loadCep();
  paintUser();
  paintDelivery();
  paintBadge();
  if (state.cep) paintCepResult();
  renderVitrine();

  const qInput = document.getElementById('q');
  qInput.addEventListener('input', () => {
    state.query = qInput.value;
    document.getElementById('search-clear').hidden = !state.query;
    renderVitrine();
  });
  document.getElementById('search-form').addEventListener('submit', (e) => e.preventDefault());
  document.getElementById('search-clear').addEventListener('click', () => {
    qInput.value = '';
    state.query = '';
    document.getElementById('search-clear').hidden = true;
    renderVitrine();
    qInput.focus();
  });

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
    const hint = document.getElementById('cep-hint');
    hint.textContent = '';
    hint.className = 'hint';
    if (state.cep) document.getElementById('cep').value = state.cep.cep;
    paintCepResult();
    openLayer('modal-cep');
  });
  document.getElementById('cart-btn').addEventListener('click', () => {
    state.confirmed = null;
    renderDrawer();
    openLayer('drawer');
  });
  document.getElementById('enter-btn').addEventListener('click', openAuth);

  document.getElementById('cep').addEventListener('input', (e) => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 8);
    e.target.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  });
  document.getElementById('cep-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = checkCep(document.getElementById('cep').value);
    const hint = document.getElementById('cep-hint');
    if (res.error) {
      state.cep = null;
      document.getElementById('cep-result').innerHTML = '';
      hint.textContent = res.error;
      hint.className = 'hint is-no';
      paintDelivery();
      return;
    }
    state.cep = res;
    try { localStorage.setItem(CEP_KEY, JSON.stringify(state.cep)); } catch { /* ignore */ }
    hint.textContent = '';
    paintDelivery();
    paintCepResult();
    if (!document.getElementById('drawer').hidden) renderDrawer();
  });

  document.getElementById('auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const err = document.getElementById('auth-error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.hidden = false;
      return;
    }
    err.hidden = true;
    const raw = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    const name = raw.replace(/\b\p{L}/gu, (c) => c.toLocaleUpperCase('pt-BR')).slice(0, 28) || 'Visitante';
    state.user = { email, name };
    try { localStorage.setItem(USER_KEY, JSON.stringify(state.user)); } catch { /* ignore */ }
    paintUser();
    closeLayer('modal-auth');
    toast(`Olá, ${name}. A banca já sabe o seu nome.`);
  });
  document.getElementById('logout-btn').addEventListener('click', () => {
    state.user = null;
    try { localStorage.removeItem(USER_KEY); } catch { /* ignore */ }
    paintUser();
    closeLayer('modal-auth');
  });

  const socialCopy = {
    whatsapp: 'WhatsApp do coletivo: @raizdocedro',
    facebook: 'Facebook do coletivo: Raiz do Cedro',
    instagram: 'Instagram do coletivo: @raizdocedro',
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
    if (e.target.closest('#goto-ofertas')) {
      closeLayer('drawer');
      const ofertas = document.getElementById('ofertas');
      if (ofertas) ofertas.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  if (location.hash && document.querySelector(location.hash)) {
    document.querySelector(location.hash).scrollIntoView();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
