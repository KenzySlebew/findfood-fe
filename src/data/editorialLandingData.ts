import type { MenuItem } from '../types';

export type EditorialCategoryFilter = 'semua' | 'nasi_kotak' | 'prasmanan' | 'diet_sehat' | 'tumpeng';

export interface DailyHeroMenu {
  dayIndex: number; // 0 = Senin ... 6 = Minggu
  dayLabel: string;
  dayShort: string;
  id: string;
  name: string;
  shortDesc: string;
  vendorName: string;
  kategori: Exclude<EditorialCategoryFilter, 'semua'>;
  categoryLabel: string;
  price: number;
  minPortion: number;
  prepTime: string;
  bgHex: string;
  textHex: string;
  pillActiveBg: string;
  pillActiveText: string;
  plateImage: string;
  cartItem: MenuItem;
}

export interface EditorialMenuCard {
  id: string;
  name: string;
  vendorName: string;
  kategori: Exclude<EditorialCategoryFilter, 'semua'>;
  categoryLabel: string;
  harga: number;
  prepTime: string;
  minPortion: number;
  backdropHex: string;
  plateImage: string;
  fallbackPlateImage: string;
  isLivePhoto: boolean;
  cartItem: MenuItem;
}

export interface PromiseKpi {
  id: string;
  target: number;
  decimals: number;
  suffix: string;
  label: string;
}

export interface HowItWorksStep {
  stepNumber: string;
  title: string;
  description: string;
  plateImage: string;
  iconName: 'basket' | 'utensils' | 'cloche';
}

export interface KitchenPassReview {
  id: string;
  orderCode: string;
  dayTime: string;
  dishSummary: string;
  author: string;
  role: string;
  rating: number;
  quote: string;
  footerMeta: string;
  tiltDeg: number;
}

export type SimulatorTierId = 'hemat' | 'reguler' | 'eksekutif' | 'premium';

export interface SimulatorTier {
  id: SimulatorTierId;
  label: string;
  shortPrice: string;
  pricePerPortion: number;
  highlight: string;
}

export const DAILY_HERO_MENUS: DailyHeroMenu[] = [
  {
    dayIndex: 0,
    dayLabel: 'Senin',
    dayShort: 'Sen',
    id: 'hero-senin-liwet',
    name: 'Nasi Liwet Ayam Bakar Madu',
    shortDesc: 'Nasi liwet daun salam, ayam bakar madu karamel, tahu tempe bacem, dan sambal terasi segar.',
    vendorName: 'Kurnia Boga Mandiri',
    kategori: 'nasi_kotak',
    categoryLabel: 'Nasi Kotak',
    price: 32000,
    minPortion: 20,
    prepTime: 'Siap H-1',
    bgHex: '#C8E29D',
    textHex: '#152D18',
    pillActiveBg: '#152D18',
    pillActiveText: '#F5F0E3',
    plateImage: '/images/plates/senin-liwet.png',
    cartItem: {
      id: 'hero-senin-liwet',
      name: 'Nasi Liwet Ayam Bakar Madu',
      category: 'nusantara',
      description: 'Nasi liwet daun salam, ayam bakar madu karamel, tahu tempe bacem, dan sambal terasi segar.',
      price: 32000,
      rating: 4.9,
      calories: 640,
      image: '/images/plates/senin-liwet.png',
      tag: 'Menu Senin',
    },
  },
  {
    dayIndex: 1,
    dayLabel: 'Selasa',
    dayShort: 'Sel',
    id: 'hero-selasa-soto',
    name: 'Soto Betawi & Emping Melinjo',
    shortDesc: 'Kuah santan rempah gurih, potongan daging sapi empuk, kentang goreng, dan emping renyah.',
    vendorName: 'Dapur Nusantara Raya',
    kategori: 'prasmanan',
    categoryLabel: 'Prasmanan',
    price: 35000,
    minPortion: 30,
    prepTime: 'Siap H-1',
    bgHex: '#C9B48B',
    textHex: '#152D18',
    pillActiveBg: '#152D18',
    pillActiveText: '#F5F0E3',
    plateImage: '/images/plates/selasa-soto.png',
    cartItem: {
      id: 'hero-selasa-soto',
      name: 'Soto Betawi & Emping Melinjo',
      category: 'nusantara',
      description: 'Kuah santan rempah gurih, potongan daging sapi empuk, kentang goreng, dan emping renyah.',
      price: 35000,
      rating: 4.8,
      calories: 590,
      image: '/images/plates/selasa-soto.png',
      tag: 'Menu Selasa',
    },
  },
  {
    dayIndex: 2,
    dayLabel: 'Rabu',
    dayShort: 'Rab',
    id: 'hero-rabu-salmon',
    name: 'Salmon Panggang & Nasi Merah Sehat',
    shortDesc: 'Fillet salmon teriyaki, nasi merah pulen organik, brokoli kukus, edamame, dan irisan lemon.',
    vendorName: 'Saji Fit Kitchen',
    kategori: 'diet_sehat',
    categoryLabel: 'Diet Sehat',
    price: 48000,
    minPortion: 15,
    prepTime: 'Siap H-1',
    bgHex: '#68A357',
    textHex: '#152D18',
    pillActiveBg: '#152D18',
    pillActiveText: '#F5F0E3',
    plateImage: '/images/plates/rabu-salmon.png',
    cartItem: {
      id: 'hero-rabu-salmon',
      name: 'Salmon Panggang & Nasi Merah Sehat',
      category: 'healthy',
      description: 'Fillet salmon teriyaki, nasi merah pulen organik, brokoli kukus, edamame, dan irisan lemon.',
      price: 48000,
      rating: 4.9,
      calories: 480,
      image: '/images/plates/rabu-salmon.png',
      tag: 'Menu Rabu',
    },
  },
  {
    dayIndex: 3,
    dayLabel: 'Kamis',
    dayShort: 'Kam',
    id: 'hero-kamis-sate',
    name: 'Sate Ayam Madura & Lontong',
    shortDesc: 'Sate ayam bakar arang bumbu kacang lembut, lontong daun pisang, bawang merah, dan acar segar.',
    vendorName: 'Warisan Rasa Katering',
    kategori: 'nasi_kotak',
    categoryLabel: 'Nasi Kotak',
    price: 30000,
    minPortion: 25,
    prepTime: 'Siap H-1',
    bgHex: '#F5B88E',
    textHex: '#152D18',
    pillActiveBg: '#152D18',
    pillActiveText: '#F5F0E3',
    plateImage: '/images/plates/kamis-sate.png',
    cartItem: {
      id: 'hero-kamis-sate',
      name: 'Sate Ayam Madura & Lontong',
      category: 'nusantara',
      description: 'Sate ayam bakar arang bumbu kacang lembut, lontong daun pisang, bawang merah, dan acar segar.',
      price: 30000,
      rating: 4.9,
      calories: 610,
      image: '/images/plates/kamis-sate.png',
      tag: 'Menu Kamis',
    },
  },
  {
    dayIndex: 4,
    dayLabel: 'Jumat',
    dayShort: 'Jum',
    id: 'hero-jumat-rendang',
    name: 'Nasi Rendang Padang Komplit',
    shortDesc: 'Rendang sapi bumbu Minang autentik, gulai daun singkong, telur balado, dan sambal ijo.',
    vendorName: 'Ranah Minang Catering',
    kategori: 'nasi_kotak',
    categoryLabel: 'Nasi Kotak',
    price: 38000,
    minPortion: 20,
    prepTime: 'Siap H-1',
    bgHex: '#E64A21',
    textHex: '#FAF6EC',
    pillActiveBg: '#FAF6EC',
    pillActiveText: '#152D18',
    plateImage: '/images/plates/jumat-rendang.png',
    cartItem: {
      id: 'hero-jumat-rendang',
      name: 'Nasi Rendang Padang Komplit',
      category: 'nusantara',
      description: 'Rendang sapi bumbu Minang autentik, gulai daun singkong, telur balado, dan sambal ijo.',
      price: 38000,
      rating: 5.0,
      calories: 720,
      image: '/images/plates/jumat-rendang.png',
      tag: 'Menu Jumat',
    },
  },
  {
    dayIndex: 5,
    dayLabel: 'Sabtu',
    dayShort: 'Sab',
    id: 'hero-sabtu-tumpeng',
    name: 'Nasi Kuning Empal Serundeng',
    shortDesc: 'Nasi kuning harum daun pandan, empal serundeng gurih, perkedel kentang, sambal goreng ati, dan mentimun.',
    vendorName: 'Tumpeng Kencana',
    kategori: 'tumpeng',
    categoryLabel: 'Tumpeng',
    price: 45000,
    minPortion: 15,
    prepTime: 'Siap H-2',
    bgHex: '#F2992E',
    textHex: '#152D18',
    pillActiveBg: '#152D18',
    pillActiveText: '#F5F0E3',
    plateImage: '/images/plates/sabtu-tumpeng.png',
    cartItem: {
      id: 'hero-sabtu-tumpeng',
      name: 'Nasi Kuning Empal Serundeng',
      category: 'nusantara',
      description: 'Nasi kuning harum daun pandan, empal serundeng gurih, perkedel kentang, sambal goreng ati, dan mentimun.',
      price: 45000,
      rating: 4.9,
      calories: 690,
      image: '/images/plates/sabtu-tumpeng.png',
      tag: 'Menu Sabtu',
    },
  },
  {
    dayIndex: 6,
    dayLabel: 'Minggu',
    dayShort: 'Min',
    id: 'hero-minggu-iga',
    name: 'Iga Bakar Rempah & Nasi Daun Jeruk',
    shortDesc: 'Iga sapi panggang bumbu kecap rempah, nasi daun jeruk wangi, sambal matah Bali, dan lalapan.',
    vendorName: 'Boga Eksekutif Jakarta',
    kategori: 'prasmanan',
    categoryLabel: 'Prasmanan',
    price: 52000,
    minPortion: 20,
    prepTime: 'Siap H-1',
    bgHex: '#DCE8C8',
    textHex: '#152D18',
    pillActiveBg: '#152D18',
    pillActiveText: '#F5F0E3',
    plateImage: '/images/plates/minggu-iga.png',
    cartItem: {
      id: 'hero-minggu-iga',
      name: 'Iga Bakar Rempah & Nasi Daun Jeruk',
      category: 'nusantara',
      description: 'Iga sapi panggang bumbu kecap rempah, nasi daun jeruk wangi, sambal matah Bali, dan lalapan.',
      price: 52000,
      rating: 4.9,
      calories: 760,
      image: '/images/plates/minggu-iga.png',
      tag: 'Menu Minggu',
    },
  },
];

export const CARD_BACKDROP_SEQUENCE = [
  '#E64A21',
  '#F2992E',
  '#C8E29D',
  '#C9B48B',
  '#68A357',
  '#F5B88E',
] as const;

export const CURATED_WEEKLY_MENUS: EditorialMenuCard[] = [
  DAILY_HERO_MENUS[4], // Jumat Rendang
  DAILY_HERO_MENUS[5], // Sabtu Tumpeng
  DAILY_HERO_MENUS[0], // Senin Liwet
  DAILY_HERO_MENUS[1], // Selasa Soto
  DAILY_HERO_MENUS[2], // Rabu Salmon
  DAILY_HERO_MENUS[3], // Kamis Sate
].map((item, idx) => ({
  id: item.id,
  name: item.name,
  vendorName: item.vendorName,
  kategori: item.kategori,
  categoryLabel: item.categoryLabel,
  harga: item.price,
  prepTime: item.prepTime,
  minPortion: item.minPortion,
  backdropHex: CARD_BACKDROP_SEQUENCE[idx % CARD_BACKDROP_SEQUENCE.length],
  plateImage: item.plateImage,
  fallbackPlateImage: item.plateImage,
  isLivePhoto: false,
  cartItem: item.cartItem,
}));

export const MENU_CATEGORY_PILLS: Array<{ id: EditorialCategoryFilter; label: string }> = [
  { id: 'semua', label: 'Semua' },
  { id: 'nasi_kotak', label: 'Nasi Kotak' },
  { id: 'prasmanan', label: 'Prasmanan' },
  { id: 'diet_sehat', label: 'Diet Sehat' },
  { id: 'tumpeng', label: 'Tumpeng' },
];

export const MARQUEE_ITEMS = [
  'Dual AI Smart Planner',
  'Vendor katering terverifikasi',
  'Tender RFQ sesuai budget',
  '100% Halal & higienis',
  'Antar tepat waktu',
  'Tanpa negosiasi rumit',
];

export const PROMISE_KPIS: PromiseKpi[] = [
  { id: 'days', target: 7, decimals: 0, suffix: ' Hari', label: 'Rotasi menu utama Nusantara Senin hingga Minggu' },
  { id: 'channels', target: 2, decimals: 0, suffix: ' Jalur', label: 'Pesan langsung dari katalog atau buka Tender RFQ' },
  { id: 'payment', target: 24, decimals: 0, suffix: ' Jam', label: 'Batas sesi pembayaran non-tunai terpantau sistem' },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    stepNumber: '01',
    title: 'Pilih atau Susun via AI',
    description: 'Pilih langsung dari katalog terverifikasi atau masukkan budget & jumlah porsi di AI Smart Planner.',
    plateImage: '/images/plates/stage-1-empty.png',
    iconName: 'basket',
  },
  {
    stepNumber: '02',
    title: 'Vendor Masak Higienis',
    description: 'Mitra dapur terpilih menakar bahan segar, memasak sesuai standar, dan mengemas rapi.',
    plateImage: '/images/plates/stage-2-prep.png',
    iconName: 'utensils',
  },
  {
    stepNumber: '03',
    title: 'Tiba Tepat di Acara',
    description: 'Armada mengantar hangat ke lokasi dengan pelacakan status hingga pesanan selesai.',
    plateImage: '/images/plates/stage-3-plated.png',
    iconName: 'cloche',
  },
];

export const SIMULATOR_PORTIONS = [20, 50, 100, 200, 500] as const;

export const SIMULATOR_TIERS: SimulatorTier[] = [
  { id: 'hemat', label: 'Hemat', shortPrice: 'Rp25rb', pricePerPortion: 25000, highlight: 'Nasi kotak harian praktis' },
  { id: 'reguler', label: 'Reguler', shortPrice: 'Rp35rb', pricePerPortion: 35000, highlight: 'Seminar & rapat kantor' },
  { id: 'eksekutif', label: 'Eksekutif', shortPrice: 'Rp50rb', pricePerPortion: 50000, highlight: 'Bento premium & buah segar' },
  { id: 'premium', label: 'Premium', shortPrice: 'Rp75rb', pricePerPortion: 75000, highlight: 'Prasmanan VIP & direksi' },
];

export const KITCHEN_PASS_REVIEWS: KitchenPassReview[] = [
  {
    id: 'rev-1',
    orderCode: 'CONTOH #SJ-001',
    dayTime: 'SEN 11:30',
    dishSummary: '150× Nasi Liwet Ayam Bakar Madu',
    author: 'Pratinjau PIC Rapat',
    role: 'Contoh skenario rapat direksi',
    rating: 5,
    quote: 'Input anggaran sekali di AI Smart Planner, langsung keluar draf menu dan RFQ siap dibandingkan antar vendor.',
    footerMeta: 'Pratinjau · Jalur Tender RFQ',
    tiltDeg: -1.4,
  },
  {
    id: 'rev-2',
    orderCode: 'CONTOH #SJ-002',
    dayTime: 'RAB 09:45',
    dishSummary: '200× Salmon Panggang & Nasi Merah',
    author: 'Pratinjau Event Lead',
    role: 'Contoh skenario seminar kantor',
    rating: 5,
    quote: 'Menu diet sehat tersusun sesuai batas harga per porsi tanpa perlu negosiasi manual satu per satu.',
    footerMeta: 'Pratinjau · Budget Guard AI',
    tiltDeg: 1.1,
  },
  {
    id: 'rev-3',
    orderCode: 'CONTOH #SJ-003',
    dayTime: 'JUM 12:00',
    dishSummary: '100× Nasi Rendang Padang Komplit',
    author: 'Pratinjau Tim HRGA',
    role: 'Contoh skenario konsumsi rutin',
    rating: 5,
    quote: 'Pesan langsung dari katalog vendor terverifikasi dan pantau perubahan status pesanan dari dapur sampai tiba.',
    footerMeta: 'Pratinjau · Jalur Katalog',
    tiltDeg: -0.9,
  },
  {
    id: 'rev-4',
    orderCode: 'CONTOH #SJ-004',
    dayTime: 'SAB 10:15',
    dishSummary: '80× Tumpeng Mini Ayam Lengkuas',
    author: 'Pratinjau Panitia Acara',
    role: 'Contoh skenario syukuran',
    rating: 5,
    quote: 'Ulasan terverifikasi hanya dapat dikirim setelah pesanan selesai, sehingga rating vendor tetap terjaga.',
    footerMeta: 'Pratinjau · Rating Terverifikasi',
    tiltDeg: 1.3,
  },
];
