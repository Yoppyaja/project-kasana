import type {
  AttributeType,
  BusinessCategory,
  BusinessCategoryId,
  BusinessScale,
  BusinessSubCategory,
  BusinessType,
  DashboardInsights,
  EnabledFeatures,
} from '../types';

export interface TemplateAttribute {
  name: string;
  type: AttributeType;
  options?: string[];
  required?: boolean;
}

export interface TemplateCategory {
  name: string;
  description: string;
  attributes: TemplateAttribute[];
}

export interface TemplateInsights {
  summary: string;
  attention: { title: string; detail: string; tone: 'positive' | 'warning' | 'neutral' }[];
  opportunities: { title: string; detail: string; tone: 'positive' | 'warning' | 'neutral' }[];
}

export interface TemplateRecommendation {
  title: string;
  category: string;
  priority: 'tinggi' | 'sedang' | 'rendah';
  problem: string;
  action: string;
  reason: string;
  impact: string;
}

export interface BusinessTemplate {
  categoryId: BusinessCategoryId;
  productCategoryHeading: string;
  productLabel: string;
  productPluralLabel: string;
  productAnalysisTitle: string;
  productAnalysisDescription: string;
  salesMetricLabel: string;
  salesGrowthLabel: string;
  unitLabel: string;
  stockRecommendation: 'optional' | 'disabled';
  productCategories: TemplateCategory[];
  activityCategories: TemplateCategory[];
  insights: TemplateInsights;
  recommendations: TemplateRecommendation[];
}

export interface BusinessScaleMeta {
  id: BusinessScale;
  label: string;
  shortDescription: string;
  description: string;
  characteristics: string[];
  iconKey: 'store' | 'building2' | 'building' | 'factory';
  complexityLabel: string;
}

export interface RecommendedConfiguration {
  productCategories: TemplateCategory[];
  activityCategories: TemplateCategory[];
  stockManagement: boolean;
  enabledFeatures: EnabledFeatures;
}

const sub = (id: string, name: string, description = ''): BusinessSubCategory => ({ id, name, description });

const attr = (
  name: string,
  type: AttributeType,
  options: string[] = [],
  required = false,
): TemplateAttribute => ({ name, type, options, required });

export const businessScales: BusinessScaleMeta[] = [
  {
    id: 'mikro',
    label: 'Mikro',
    shortDescription: 'Operasional sederhana, dikelola sendiri atau keluarga.',
    description: 'Usaha dengan kegiatan harian yang ringkas dan pengelolaan masih terpusat pada pemilik.',
    characteristics: ['Dikelola sendiri atau bersama keluarga', 'Transaksi harian dalam jumlah kecil', 'Pencatatan sederhana dan cepat'],
    iconKey: 'store',
    complexityLabel: 'Rekomendasi konfigurasi ringkas',
  },
  {
    id: 'kecil',
    label: 'Kecil',
    shortDescription: 'Mulai berkembang dengan pembagian tugas sederhana.',
    description: 'Usaha yang sudah memiliki pelanggan tetap dan mulai membagi peran dalam operasional harian.',
    characteristics: ['Memiliki beberapa karyawan', 'Pelanggan tetap mulai bertambah', 'Perlu pemantauan produk rutin'],
    iconKey: 'building2',
    complexityLabel: 'Rekomendasi konfigurasi terarah',
  },
  {
    id: 'menengah',
    label: 'Menengah',
    shortDescription: 'Operasional lebih terstruktur di beberapa lini kegiatan.',
    description: 'Usaha dengan proses kerja yang lebih jelas dan volume kegiatan yang meningkat.',
    characteristics: ['Pembagian peran dan proses lebih jelas', 'Volume transaksi meningkat', 'Perlu analisis performa berkala'],
    iconKey: 'building',
    complexityLabel: 'Rekomendasi konfigurasi lengkap',
  },
  {
    id: 'besar',
    label: 'Besar',
    shortDescription: 'Skala luas dengan pengelolaan lebih kompleks.',
    description: 'Usaha dengan banyak produk atau layanan serta tim kerja yang lebih besar.',
    characteristics: ['Banyak produk/layanan dan tim kerja', 'Butuh pemantauan menyeluruh', 'Fokus pada efisiensi dan pertumbuhan'],
    iconKey: 'factory',
    complexityLabel: 'Rekomendasi konfigurasi komprehensif',
  },
];

export const businessCategories: BusinessCategory[] = [
  {
    id: 'fashion',
    name: 'Fashion',
    description: 'Toko pakaian, thrift, sepatu, aksesori, dan produksi fashion.',
    subCategories: [
      sub('clothing-store', 'Clothing Store', 'Menjual pakaian siap pakai untuk pelanggan umum.'),
      sub('thrift-shop', 'Thrift Shop', 'Menjual pakaian atau barang preloved pilihan.'),
      sub('footwear-store', 'Footwear Store', 'Berfokus pada sepatu dan alas kaki.'),
      sub('accessories-store', 'Accessories Store', 'Tas, perhiasan, topi, dan aksesori fashion lainnya.'),
      sub('fashion-production', 'Fashion Production', 'Memproduksi pakaian dalam jumlah tertentu.'),
      sub('custom-fashion-business', 'Custom Fashion Business', 'Melayani pesanan pakaian atau desain khusus.'),
      sub('other', 'Other', 'Jenis usaha fashion lainnya yang tidak ada di daftar.'),
    ],
  },
  {
    id: 'kuliner',
    name: 'Kuliner',
    description: 'Restoran, warung, kafe, bakery, katering, dan makanan rumahan.',
    subCategories: [
      sub('restaurant', 'Restaurant', 'Menyajikan makanan dan minuman untuk makan di tempat.'),
      sub('food-stall', 'Food Stall', 'Warung atau gerai makanan dengan layanan cepat.'),
      sub('coffee-shop', 'Coffee Shop', 'Berfokus pada kopi dan minuman pendamping.'),
      sub('bakery', 'Bakery', 'Roti, kue, pastry, dan produk oven lainnya.'),
      sub('catering', 'Catering', 'Layanan makanan untuk acara dan pesanan jumlah banyak.'),
      sub('homemade-food', 'Homemade Food', 'Makanan rumahan yang dijual langsung atau dipesan.'),
      sub('other', 'Other', 'Jenis usaha kuliner lainnya yang tidak ada di daftar.'),
    ],
  },
  {
    id: 'retail',
    name: 'Retail',
    description: 'Toko sembako, minimarket, elektronik, alat rumah, dan alat tulis.',
    subCategories: [
      sub('grocery-store', 'Grocery Store / Toko Sembako', 'Kebutuhan pokok dan bahan harian.'),
      sub('convenience-store', 'Convenience Store', 'Produk harian dengan pembelian cepat.'),
      sub('minimarket', 'Minimarket', 'Ritel modern skala kecil dengan banyak item.'),
      sub('electronics-store', 'Electronics Store', 'Perangkat elektronik dan aksesori.'),
      sub('household-supplies', 'Household Supplies Store', 'Peralatan dan kebutuhan rumah tangga.'),
      sub('stationery-store', 'Stationery Store', 'Alat tulis dan perlengkapan sekolah/kantor.'),
      sub('other', 'Other', 'Jenis usaha retail lainnya yang tidak ada di daftar.'),
    ],
  },
  {
    id: 'jasa',
    name: 'Jasa',
    description: 'Laundry, salon, perbaikan, konsultasi, dan layanan digital.',
    subCategories: [
      sub('laundry', 'Laundry', 'Layanan cuci, setrika, dan perawatan pakaian.'),
      sub('beauty-salon', 'Beauty Salon', 'Perawatan rambut, wajah, dan kecantikan.'),
      sub('repair-service', 'Repair Service', 'Perbaikan barang atau kendaraan.'),
      sub('consulting', 'Consulting', 'Konsultasi dan pendampingan profesional.'),
      sub('digital-services', 'Digital Services', 'Desain, pengembangan, dan layanan digital.'),
      sub('other', 'Other', 'Jenis layanan jasa lainnya yang tidak ada di daftar.'),
    ],
  },
  {
    id: 'produksi',
    name: 'Produksi',
    description: 'Produksi makanan, pakaian, kerajinan, dan manufaktur.',
    subCategories: [
      sub('food-production', 'Food Production', 'Produksi makanan atau bahan pangan.'),
      sub('clothing-production', 'Clothing Production', 'Produksi pakaian dan tekstil.'),
      sub('handicraft-production', 'Handicraft Production', 'Kerajinan tangan dan produk dekoratif.'),
      sub('manufacturing', 'Manufacturing', 'Produksi barang jadi atau komponen.'),
      sub('other', 'Other', 'Jenis usaha produksi lainnya yang tidak ada di daftar.'),
    ],
  },
  {
    id: 'lainnya',
    name: 'Lainnya',
    description: 'Jenis usaha lain yang belum tercakup kategori di atas.',
    subCategories: [sub('custom-business-type', 'Custom Business Type', 'Tuliskan jenis usaha Anda sendiri.')],
  },
];

const fashionAttributes = (sizeType: 'dropdown' | 'number' = 'dropdown'): TemplateAttribute[] => [
  attr('Ukuran', sizeType, sizeType === 'dropdown' ? ['S', 'M', 'L', 'XL', 'XXL'] : [], true),
  attr('Warna', 'text', [], false),
  attr('Bahan', 'text', [], false),
  attr('Merek', 'text', [], false),
];

const fashionTemplate: BusinessTemplate = {
  categoryId: 'fashion',
  productCategoryHeading: 'Kategori produk',
  productLabel: 'Produk Fashion',
  productPluralLabel: 'produk fashion',
  productAnalysisTitle: 'Analisis Produk Fashion',
  productAnalysisDescription: 'Sebaran produk fashion berdasarkan kategori, ukuran, dan status katalog.',
  salesMetricLabel: 'Performa Penjualan Produk',
  salesGrowthLabel: 'Pertumbuhan Penjualan Produk',
  unitLabel: 'unit produk',
  stockRecommendation: 'optional',
  productCategories: [
    {
      name: 'Baju',
      description: 'Kemeja, kaos, dress, dan atasan lainnya.',
      attributes: fashionAttributes(),
    },
    {
      name: 'Celana',
      description: 'Celana panjang, pendek, jeans, dan rok.',
      attributes: fashionAttributes(),
    },
    {
      name: 'Jaket',
      description: 'Jaket, outer, cardigan, dan hoodie.',
      attributes: fashionAttributes(),
    },
    {
      name: 'Sepatu',
      description: 'Sepatu, sandal, dan alas kaki lainnya.',
      attributes: [
        attr('Ukuran', 'number', [], true),
        attr('Warna', 'text', [], false),
        attr('Bahan', 'text', [], false),
        attr('Merek', 'text', [], false),
      ],
    },
  ],
  activityCategories: [
    {
      name: 'Produksi & Persiapan',
      description: 'Persiapan stok, pengecekan barang, dan pengemasan.',
      attributes: [
        attr('Durasi (jam)', 'number', [], true),
        attr('Shift', 'dropdown', ['Pagi', 'Siang', 'Malam'], true),
        attr('Catatan kualitas', 'text', [], false),
      ],
    },
    {
      name: 'Penjualan & Promosi',
      description: 'Kegiatan penjualan dan promosi produk fashion.',
      attributes: [
        attr('Kanal', 'dropdown', ['Toko', 'Online', 'Marketplace', 'Pesanan Langsung'], true),
        attr('Target unit', 'number', [], false),
        attr('Ada promo', 'boolean', [], false),
      ],
    },
    {
      name: 'Pelayanan Pelanggan',
      description: 'Interaksi, pesanan khusus, dan tindak lanjut pelanggan.',
      attributes: [
        attr('Jumlah pelanggan', 'number', [], false),
        attr('Kepuasan', 'dropdown', ['Sangat Puas', 'Puas', 'Cukup', 'Perlu Evaluasi'], false),
      ],
    },
  ],
  insights: {
    summary:
      'Performa {business} menunjukkan tren positif. Produk fashion bergerak stabil, dengan peluang peningkatan pada paket padu padan dan penataan atribut ukuran.',
    attention: [
      { title: 'Atribut ukuran belum konsisten', detail: 'Beberapa produk belum memiliki data ukuran yang lengkap di katalog.', tone: 'warning' },
      { title: 'Stok ukuran laris perlu dicek', detail: 'Pantau ketersediaan ukuran yang paling sering dicari pelanggan.', tone: 'warning' },
      { title: 'Deskripsi produk masih ringkas', detail: 'Lengkapi bahan dan warna agar pelanggan mudah memilih.', tone: 'neutral' },
    ],
    opportunities: [
      { title: 'Paket padu padan (outfit bundling)', detail: 'Kombinasikan baju, celana, dan aksesori untuk menaikkan nilai transaksi.', tone: 'positive' },
      { title: 'Konten katalog musiman', detail: 'Tampilkan koleksi musiman di kanal online untuk menjangkau pelanggan baru.', tone: 'positive' },
      { title: 'Fokus pada produk paling dicari', detail: 'Perkuat stok dan promosi produk fashion yang paling sering terjual.', tone: 'positive' },
    ],
  },
  recommendations: [
    {
      title: 'Lengkapi atribut ukuran dan warna pada produk unggulan',
      category: 'Katalog',
      priority: 'tinggi',
      problem: 'Data atribut produk fashion belum lengkap sehingga pelanggan sulit membandingkan pilihan.',
      action: 'Isi atribut ukuran, warna, bahan, dan merek untuk produk yang paling sering ditanyakan.',
      reason: 'Produk fashion dengan atribut lengkap lebih mudah dikelompokkan dan dianalisis performanya.',
      impact: 'Potensi peningkatan kejelasan katalog dan konversi penjualan 8–12%.',
    },
    {
      title: 'Buat paket padu padan untuk produk laris',
      category: 'Pemasaran',
      priority: 'sedang',
      problem: 'Pelanggan membeli produk secara terpisah sehingga nilai transaksi belum maksimal.',
      action: 'Gabungkan baju, celana, atau aksesori dalam satu paket dengan deskripsi yang jelas.',
      reason: 'Kategori produk fashion saling melengkapi dan cocok dikombinasikan dalam satu penawaran.',
      impact: 'Potensi kenaikan jumlah item per transaksi 10–15%.',
    },
    {
      title: 'Tinjau produk dengan atribut tidak lengkap',
      category: 'Operasional',
      priority: 'rendah',
      problem: 'Ada produk yang belum memiliki atribut lengkap sehingga analisis katalog kurang akurat.',
      action: 'Gunakan halaman Produk & Layanan untuk melengkapi atau menonaktifkan produk yang tidak relevan.',
      reason: 'Katalog yang rapi memudahkan analisis produk fashion dan pengambilan keputusan.',
      impact: 'Potensi perbaikan kualitas data katalog secara menyeluruh.',
    },
  ],
};

const kulinerTemplate: BusinessTemplate = {
  categoryId: 'kuliner',
  productCategoryHeading: 'Kategori produk',
  productLabel: 'Produk Kuliner',
  productPluralLabel: 'produk kuliner',
  productAnalysisTitle: 'Analisis Produk Makanan & Minuman',
  productAnalysisDescription: 'Sebaran menu makanan, minuman, dan dessert berdasarkan kategori serta status katalog.',
  salesMetricLabel: 'Performa Penjualan Menu',
  salesGrowthLabel: 'Pertumbuhan Penjualan Menu',
  unitLabel: 'porsi',
  stockRecommendation: 'optional',
  productCategories: [
    {
      name: 'Makanan',
      description: 'Menu makanan utama dan camilan.',
      attributes: [
        attr('Nama menu', 'text', [], true),
        attr('Jenis', 'dropdown', ['Makanan Berat', 'Camilan', 'Lainnya'], true),
        attr('Varian', 'text', [], false),
      ],
    },
    {
      name: 'Minuman',
      description: 'Minuman dingin, panas, dan racikan.',
      attributes: [
        attr('Nama menu', 'text', [], true),
        attr('Jenis', 'dropdown', ['Kopi', 'Teh', 'Jus', 'Lainnya'], true),
        attr('Varian', 'text', [], false),
      ],
    },
    {
      name: 'Dessert',
      description: 'Kue, es, puding, dan hidangan penutup.',
      attributes: [
        attr('Nama menu', 'text', [], true),
        attr('Jenis', 'dropdown', ['Kue', 'Es', 'Puding', 'Lainnya'], true),
        attr('Varian', 'text', [], false),
      ],
    },
  ],
  activityCategories: [
    {
      name: 'Produksi Harian',
      description: 'Persiapan bahan, memasak, dan pengemasan.',
      attributes: [
        attr('Durasi (jam)', 'number', [], true),
        attr('Shift', 'dropdown', ['Pagi', 'Siang', 'Malam'], true),
        attr('Catatan kualitas', 'text', [], false),
      ],
    },
    {
      name: 'Penjualan & Promosi',
      description: 'Penjualan langsung, online, dan promosi menu.',
      attributes: [
        attr('Kanal', 'dropdown', ['Toko', 'Online', 'Marketplace', 'Pesanan Langsung'], true),
        attr('Target unit', 'number', [], false),
        attr('Ada promo', 'boolean', [], false),
      ],
    },
    {
      name: 'Pelayanan Pelanggan',
      description: 'Pesanan pelanggan, katering, dan tindak lanjut.',
      attributes: [
        attr('Jumlah pelanggan', 'number', [], false),
        attr('Kepuasan', 'dropdown', ['Sangat Puas', 'Puas', 'Cukup', 'Perlu Evaluasi'], false),
      ],
    },
    {
      name: 'Operasional & Stok',
      description: 'Pengecekan bahan, perawatan alat, dan restock.',
      attributes: [
        attr('Jenis bahan', 'text', [], false),
        attr('Tanggal restock', 'date', [], false),
        attr('Kondisi aman', 'boolean', [], false),
      ],
    },
  ],
  insights: {
    summary:
      'Performa {business} menunjukkan tren positif. Volume penjualan menu Desember naik dibanding bulan sebelumnya, didorong oleh promo paket dan pesanan katering.',
    attention: [
      { title: 'Waktu tunggu produksi meningkat', detail: 'Aktivitas produksi batch besar sering melewati target durasi pada akhir pekan.', tone: 'warning' },
      { title: 'Tindak lanjut ulasan tertunda', detail: 'Evaluasi ulasan pelanggan belum diselesaikan dan perlu dijadwalkan rutin.', tone: 'warning' },
      { title: 'Menu nonaktif belum ditinjau', detail: 'Produk berstatus nonaktif belum dievaluasi apakah akan diaktifkan kembali.', tone: 'neutral' },
    ],
    opportunities: [
      { title: 'Perluas paket bundling', detail: 'Kombinasikan makanan, minuman, dan dessert untuk meningkatkan nilai pesanan.', tone: 'positive' },
      { title: 'Manfaatkan momentum akhir tahun', detail: 'Permintaan katering cenderung naik; siapkan kapasitas produksi tambahan.', tone: 'positive' },
      { title: 'Dokumentasikan proses produksi', detail: 'Konten proses produksi dapat memperkuat kepercayaan calon pelanggan online.', tone: 'positive' },
    ],
  },
  recommendations: [
    {
      title: 'Optimalkan jadwal produksi di akhir pekan',
      category: 'Operasional',
      priority: 'tinggi',
      problem: 'Aktivitas produksi akhir pekan melewati durasi target dan berisiko menurunkan kecepatan layanan.',
      action: 'Bagi produksi menjadi dua batch dan siapkan bahan dasar pada malam sebelumnya.',
      reason: 'Tren aktivitas akhir pekan lebih tinggi dibanding hari kerja.',
      impact: 'Potensi pengurangan waktu tunggu 15–20% dan peningkatan kapasitas pesanan.',
    },
    {
      title: 'Kembangkan paket bundling menu',
      category: 'Produk',
      priority: 'sedang',
      problem: 'Menu utama dan minuman belum dikombinasikan dalam penawaran paket.',
      action: 'Buat paket makan siang berisi makanan, minuman, dan camilan.',
      reason: 'Kategori makanan, minuman, dan dessert saling melengkapi.',
      impact: 'Potensi kenaikan jumlah item per pesanan sebesar 8–12%.',
    },
    {
      title: 'Tinjau menu berstatus nonaktif',
      category: 'Produk',
      priority: 'rendah',
      problem: 'Ada menu nonaktif tanpa catatan evaluasi di katalog.',
      action: 'Aktifkan kembali menu yang masih diminati atau arsipkan jika tidak layak.',
      reason: 'Katalog yang rapi memudahkan pelanggan memilih dan menyederhanakan analisis.',
      impact: 'Potensi perbaikan kejelasan katalog dan fokus promosi.',
    },
  ],
};

const retailTemplate: BusinessTemplate = {
  categoryId: 'retail',
  productCategoryHeading: 'Kategori produk',
  productLabel: 'Produk Retail',
  productPluralLabel: 'produk retail',
  productAnalysisTitle: 'Analisis Produk Retail',
  productAnalysisDescription: 'Sebaran barang retail berdasarkan kategori, merek, dan status ketersediaan.',
  salesMetricLabel: 'Performa Penjualan Barang',
  salesGrowthLabel: 'Pertumbuhan Penjualan Barang',
  unitLabel: 'unit barang',
  stockRecommendation: 'optional',
  productCategories: [
    {
      name: 'Sembako',
      description: 'Kebutuhan pokok dan bahan makanan harian.',
      attributes: [
        attr('Nama barang', 'text', [], true),
        attr('Merek', 'text', [], false),
        attr('Satuan', 'dropdown', ['Pcs', 'Kg', 'Liter', 'Pack', 'Dus'], true),
        attr('Jenis produk', 'dropdown', ['Makanan Pokok', 'Bumbu', 'Minuman', 'Lainnya'], false),
      ],
    },
    {
      name: 'Minuman',
      description: 'Minuman kemasan, teh, kopi, dan air mineral.',
      attributes: [
        attr('Nama barang', 'text', [], true),
        attr('Merek', 'text', [], false),
        attr('Satuan', 'dropdown', ['Pcs', 'Botol', 'Liter', 'Pack', 'Dus'], true),
        attr('Jenis produk', 'dropdown', ['Air Mineral', 'Teh', 'Kopi', 'Minuman Kemasan'], false),
      ],
    },
    {
      name: 'Kebutuhan Rumah',
      description: 'Alat kebersihan, dapur, dan perawatan diri.',
      attributes: [
        attr('Nama barang', 'text', [], true),
        attr('Merek', 'text', [], false),
        attr('Satuan', 'dropdown', ['Pcs', 'Pack', 'Dus', 'Liter'], true),
        attr('Jenis produk', 'dropdown', ['Alat Kebersihan', 'Peralatan Dapur', 'Perawatan Diri'], false),
      ],
    },
  ],
  activityCategories: [
    {
      name: 'Penjualan Toko',
      description: 'Transaksi harian dan layanan pembeli di toko.',
      attributes: [
        attr('Kanal', 'dropdown', ['Toko', 'Online', 'Marketplace', 'Pesanan Langsung'], true),
        attr('Jumlah transaksi', 'number', [], false),
      ],
    },
    {
      name: 'Stok & Restock',
      description: 'Pengecekan ketersediaan dan penerimaan barang.',
      attributes: [
        attr('Jenis barang', 'text', [], false),
        attr('Tanggal restock', 'date', [], false),
        attr('Kondisi aman', 'boolean', [], false),
      ],
    },
    {
      name: 'Pelayanan Pelanggan',
      description: 'Interaksi pelanggan dan tindak lanjut kebutuhan.',
      attributes: [
        attr('Jumlah pelanggan', 'number', [], false),
        attr('Kepuasan', 'dropdown', ['Sangat Puas', 'Puas', 'Cukup', 'Perlu Evaluasi'], false),
      ],
    },
  ],
  insights: {
    summary:
      'Performa {business} stabil dengan kontribusi utama dari kategori kebutuhan harian. Penjualan barang cepat laku menjadi pendorong utama pertumbuhan.',
    attention: [
      { title: 'Ketersediaan barang cepat laku', detail: 'Barang dengan perputaran tinggi perlu dipantau agar tidak kosong.', tone: 'warning' },
      { title: 'Data merek dan satuan belum lengkap', detail: 'Lengkapi atribut barang agar katalog dan analisis lebih akurat.', tone: 'neutral' },
      { title: 'Produk nonaktif perlu ditinjau', detail: 'Evaluasi barang yang jarang terjual agar ruang katalog lebih fokus.', tone: 'neutral' },
    ],
    opportunities: [
      { title: 'Paket kebutuhan harian', detail: 'Gabungkan beberapa barang pokok dalam satu paket hemat.', tone: 'positive' },
      { title: 'Kanal pemesanan online', detail: 'Tawarkan daftar barang melalui kanal online untuk pelanggan tetap.', tone: 'positive' },
      { title: 'Fokus pada barang paling cepat laku', detail: 'Pastikan stok barang prioritas selalu tersedia.', tone: 'positive' },
    ],
  },
  recommendations: [
    {
      title: 'Lengkapi data merek dan satuan barang',
      category: 'Katalog',
      priority: 'tinggi',
      problem: 'Sebagian barang belum memiliki data merek dan satuan yang konsisten.',
      action: 'Perbarui atribut merek, satuan, dan jenis produk pada katalog barang.',
      reason: 'Data retail yang rapi memudahkan pelanggan dan analisis kategori.',
      impact: 'Potensi perbaikan akurasi analisis produk retail 10–15%.',
    },
    {
      title: 'Buat paket kebutuhan harian',
      category: 'Pemasaran',
      priority: 'sedang',
      problem: 'Barang kebutuhan pokok dibeli terpisah tanpa penawaran paket.',
      action: 'Kombinasikan sembako dan kebutuhan rumah dalam paket hemat.',
      reason: 'Kategori retail saling melengkapi untuk kebutuhan pelanggan sehari-hari.',
      impact: 'Potensi kenaikan jumlah barang per transaksi sebesar 8–12%.',
    },
    {
      title: 'Tinjau produk nonaktif dan perputaran lambat',
      category: 'Operasional',
      priority: 'rendah',
      problem: 'Ada produk nonaktif yang belum dievaluasi.',
      action: 'Aktifkan kembali produk yang masih dicari atau arsipkan yang tidak relevan.',
      reason: 'Katalog yang fokus memudahkan pengelolaan barang.',
      impact: 'Potensi efisiensi pengelolaan katalog.',
    },
  ],
};

const produksiTemplate = (subCategoryId: string): BusinessTemplate => {
  const categoryMap: Record<string, string[]> = {
    'food-production': ['Produk Makanan', 'Produk Kemasan', 'Bahan Olahan'],
    'clothing-production': ['Pakaian Jadi', 'Bahan Kain', 'Aksesori Produksi'],
    'handicraft-production': ['Kerajinan Utama', 'Kerajinan Dekorasi', 'Souvenir'],
    manufacturing: ['Produk Jadi', 'Komponen', 'Produk Pendukung'],
    other: ['Produk Utama', 'Produk Turunan', 'Produk Pendukung'],
  };
  const names = categoryMap[subCategoryId] ?? categoryMap.other;
  return {
    categoryId: 'produksi',
    productCategoryHeading: 'Kategori produk',
    productLabel: 'Produk Produksi',
    productPluralLabel: 'produk produksi',
    productAnalysisTitle: 'Analisis Produk & Produksi',
    productAnalysisDescription: 'Sebaran hasil produksi berdasarkan kategori, spesifikasi, dan status katalog.',
    salesMetricLabel: 'Performa Volume Produksi',
    salesGrowthLabel: 'Pertumbuhan Volume Produksi',
    unitLabel: 'unit produksi',
    stockRecommendation: 'optional',
    productCategories: names.map((name, index) => ({
      name,
      description:
        index === 0
          ? 'Produk utama hasil produksi usaha.'
          : index === 1
            ? 'Produk turunan atau varian yang dihasilkan.'
            : 'Produk pendukung dan bahan olahan.',
      attributes: [
        attr('Nama produk', 'text', [], true),
        attr('Jenis produk', 'dropdown', ['Produk Utama', 'Produk Turunan', 'Bahan Baku', 'Lainnya'], true),
        attr('Spesifikasi', 'text', [], false),
      ],
    })),
    activityCategories: [
      {
        name: 'Produksi',
        description: 'Kegiatan produksi dan pengemasan hasil.',
        attributes: [
          attr('Durasi (jam)', 'number', [], true),
          attr('Jumlah batch', 'number', [], false),
          attr('Catatan kualitas', 'text', [], false),
        ],
      },
      {
        name: 'Persiapan Bahan',
        description: 'Persiapan dan pengecekan bahan produksi.',
        attributes: [
          attr('Jenis bahan', 'text', [], false),
          attr('Tanggal restock', 'date', [], false),
          attr('Kondisi aman', 'boolean', [], false),
        ],
      },
      {
        name: 'Distribusi & Pengiriman',
        description: 'Pengiriman hasil produksi ke pelanggan atau mitra.',
        attributes: [
          attr('Kanal', 'dropdown', ['Toko', 'Mitra', 'Online', 'Pesanan Langsung'], true),
          attr('Jumlah kirim', 'number', [], false),
        ],
      },
    ],
    insights: {
      summary:
        'Performa {business} menunjukkan kegiatan produksi yang stabil. Kapasitas batch dan konsistensi spesifikasi menjadi fokus utama pengembangan.',
      attention: [
        { title: 'Kapasitas produksi batch besar', detail: 'Durasi produksi batch besar perlu dipantau agar tidak melewati target.', tone: 'warning' },
        { title: 'Spesifikasi produk belum seragam', detail: 'Lengkapi atribut spesifikasi agar hasil produksi mudah dikelompokkan.', tone: 'warning' },
        { title: 'Persiapan bahan perlu dijadwalkan', detail: 'Pastikan ketersediaan bahan sebelum jadwal produksi dimulai.', tone: 'neutral' },
      ],
      opportunities: [
        { title: 'Efisiensi pembagian batch', detail: 'Pecah produksi menjadi batch terencana untuk menjaga kualitas.', tone: 'positive' },
        { title: 'Kemitraan distribusi', detail: 'Jajaki mitra untuk memperluas jangkauan hasil produksi.', tone: 'positive' },
        { title: 'Dokumentasikan standar kualitas', detail: 'Catat spesifikasi tiap produk agar hasil konsisten.', tone: 'positive' },
      ],
    },
    recommendations: [
      {
        title: 'Catat spesifikasi produk per batch produksi',
        category: 'Produksi',
        priority: 'tinggi',
        problem: 'Spesifikasi produk belum terdokumentasi konsisten antar batch.',
        action: 'Lengkapi atribut spesifikasi pada setiap produk dan catat jumlah batch produksi.',
        reason: 'Data produksi yang konsisten memudahkan evaluasi kualitas dan kapasitas.',
        impact: 'Potensi penurunan variasi kualitas dan peningkatan kepercayaan pelanggan.',
      },
      {
        title: 'Rencanakan kapasitas produksi mingguan',
        category: 'Operasional',
        priority: 'sedang',
        problem: 'Jadwal produksi belum mempertimbangkan lonjakan permintaan.',
        action: 'Bagi target produksi mingguan ke dalam beberapa batch dan siapkan bahan lebih awal.',
        reason: 'Aktivitas produksi yang tercatat membantu melihat pola beban kerja.',
        impact: 'Potensi peningkatan kapasitas produksi 10–15%.',
      },
      {
        title: 'Tinjau produk produksi yang jarang dicatat',
        category: 'Produk',
        priority: 'rendah',
        problem: 'Ada produk yang belum memiliki catatan lengkap di katalog.',
        action: 'Lengkapi atribut produk atau arsipkan produk yang tidak lagi diproduksi.',
        reason: 'Katalog yang tertata memudahkan analisis hasil produksi.',
        impact: 'Potensi perbaikan kejelasan analisis produk.',
      },
    ],
  };
};

const jasaTemplate = (subCategoryId: string): BusinessTemplate => {
  const categoryMap: Record<string, string[]> = {
    laundry: ['Cuci Kering', 'Cuci Setrika', 'Setrika Saja'],
    'beauty-salon': ['Potong & Styling', 'Perawatan Wajah', 'Perawatan Rambut'],
    'repair-service': ['Perbaikan Ringan', 'Perbaikan Berat', 'Pengecekan'],
    consulting: ['Konsultasi Dasar', 'Pendampingan', 'Evaluasi'],
    'digital-services': ['Desain', 'Pengembangan', 'Pemeliharaan'],
    other: ['Layanan Utama', 'Layanan Tambahan', 'Paket Layanan'],
  };
  const names = categoryMap[subCategoryId] ?? categoryMap.other;
  return {
    categoryId: 'jasa',
    productCategoryHeading: 'Kategori layanan',
    productLabel: 'Layanan',
    productPluralLabel: 'layanan',
    productAnalysisTitle: 'Analisis Layanan & Pelanggan',
    productAnalysisDescription: 'Sebaran layanan berdasarkan kategori, durasi, dan status layanan yang tersedia.',
    salesMetricLabel: 'Performa Layanan',
    salesGrowthLabel: 'Pertumbuhan Layanan',
    unitLabel: 'layanan',
    stockRecommendation: 'disabled',
    productCategories: names.map((name, index) => ({
      name,
      description:
        index === 0
          ? 'Layanan utama yang ditawarkan kepada pelanggan.'
          : index === 1
            ? 'Layanan pendukung atau lanjutan.'
            : 'Paket atau kombinasi layanan.',
      attributes: [
        attr('Nama layanan', 'text', [], true),
        attr('Durasi (menit)', 'number', [], true),
        attr('Deskripsi', 'text', [], false),
        attr('Jenis layanan', 'dropdown', ['Reguler', 'Premium', 'Paket'], false),
      ],
    })),
    activityCategories: [
      {
        name: 'Pelaksanaan Layanan',
        description: 'Kegiatan pengerjaan layanan untuk pelanggan.',
        attributes: [
          attr('Durasi (menit)', 'number', [], true),
          attr('Jumlah pelanggan', 'number', [], false),
          attr('Catatan kualitas', 'text', [], false),
        ],
      },
      {
        name: 'Penjadwalan Klien',
        description: 'Pengaturan jadwal dan konfirmasi pelanggan.',
        attributes: [
          attr('Jumlah jadwal', 'number', [], false),
          attr('Tanggal jadwal', 'date', [], false),
        ],
      },
      {
        name: 'Promosi Layanan',
        description: 'Kegiatan promosi dan penawaran layanan.',
        attributes: [
          attr('Kanal', 'dropdown', ['Toko', 'Online', 'Marketplace', 'Pesanan Langsung'], true),
          attr('Target pelanggan', 'number', [], false),
          attr('Ada promo', 'boolean', [], false),
        ],
      },
    ],
    insights: {
      summary:
        'Performa {business} menunjukkan kualitas layanan yang stabil. Fokus pengembangan ada pada standarisasi durasi layanan dan penawaran paket berulang.',
      attention: [
        { title: 'Durasi layanan belum konsisten', detail: 'Catat durasi setiap layanan agar penjadwalan lebih akurat.', tone: 'warning' },
        { title: 'Jadwal layanan padat', detail: 'Perhatikan jadwal klien pada periode sibuk agar tidak bentrok.', tone: 'neutral' },
        { title: 'Deskripsi layanan perlu diperjelas', detail: 'Lengkapi deskripsi layanan agar pelanggan memahami cakupan pekerjaan.', tone: 'neutral' },
      ],
      opportunities: [
        { title: 'Paket layanan berulang', detail: 'Tawarkan paket beberapa kali layanan dengan pengalaman pelanggan yang konsisten.', tone: 'positive' },
        { title: 'Kumpulkan ulasan pelanggan', detail: 'Testimoni pelanggan dapat memperkuat kepercayaan calon pelanggan.', tone: 'positive' },
        { title: 'Jadwal layanan terencana', detail: 'Kelompokkan jadwal untuk meningkatkan efisiensi waktu.', tone: 'positive' },
      ],
    },
    recommendations: [
      {
        title: 'Standarkan durasi layanan pada katalog',
        category: 'Layanan',
        priority: 'tinggi',
        problem: 'Durasi layanan belum konsisten sehingga penjadwalan dan estimasi waktu sulit dilakukan.',
        action: 'Lengkapi atribut durasi dan jenis layanan pada setiap kategori layanan.',
        reason: 'Layanan jasa membutuhkan estimasi waktu yang jelas untuk pengalaman pelanggan.',
        impact: 'Potensi peningkatan ketepatan jadwal dan kepuasan pelanggan.',
      },
      {
        title: 'Buat paket layanan berulang',
        category: 'Pemasaran',
        priority: 'sedang',
        problem: 'Layanan ditawarkan terpisah sehingga pelanggan belum memiliki pilihan paket.',
        action: 'Gabungkan layanan utama dan pendukung dalam paket yang mudah dipahami.',
        reason: 'Kategori layanan saling melengkapi dan cocok untuk penawaran paket.',
        impact: 'Potensi kenaikan pelanggan berulang 10–15%.',
      },
      {
        title: 'Jadwalkan evaluasi layanan mingguan',
        category: 'Operasional',
        priority: 'rendah',
        problem: 'Kegiatan evaluasi layanan belum tercatat rutin.',
        action: 'Catat aktivitas evaluasi layanan dan kumpulkan masukan pelanggan setiap minggu.',
        reason: 'Pencatatan aktivitas membantu menjaga konsistensi kualitas layanan.',
        impact: 'Potensi perbaikan kualitas layanan secara berkelanjutan.',
      },
    ],
  };
};

const lainnyaTemplate: BusinessTemplate = {
  categoryId: 'lainnya',
  productCategoryHeading: 'Kategori produk / layanan',
  productLabel: 'Produk / Layanan',
  productPluralLabel: 'produk/layanan',
  productAnalysisTitle: 'Analisis Produk & Layanan',
  productAnalysisDescription: 'Sebaran produk atau layanan berdasarkan kategori yang Anda konfigurasikan.',
  salesMetricLabel: 'Performa Usaha',
  salesGrowthLabel: 'Pertumbuhan Performa',
  unitLabel: 'unit',
  stockRecommendation: 'optional',
  productCategories: [
    {
      name: 'Produk / Layanan Utama',
      description: 'Produk atau layanan utama usaha Anda.',
      attributes: [
        attr('Nama item', 'text', [], true),
        attr('Jenis', 'text', [], true),
        attr('Deskripsi', 'text', [], false),
      ],
    },
    {
      name: 'Produk / Layanan Tambahan',
      description: 'Varian, pelengkap, atau layanan pendukung.',
      attributes: [
        attr('Nama item', 'text', [], true),
        attr('Jenis', 'text', [], false),
        attr('Deskripsi', 'text', [], false),
      ],
    },
    {
      name: 'Paket / Kombinasi',
      description: 'Gabungan produk atau layanan dalam satu penawaran.',
      attributes: [
        attr('Nama paket', 'text', [], true),
        attr('Isi paket', 'text', [], false),
        attr('Jumlah item', 'number', [], false),
      ],
    },
  ],
  activityCategories: [
    {
      name: 'Operasional Harian',
      description: 'Kegiatan utama operasional usaha.',
      attributes: [
        attr('Durasi (jam)', 'number', [], false),
        attr('Catatan', 'text', [], false),
      ],
    },
    {
      name: 'Penjualan & Promosi',
      description: 'Kegiatan penjualan dan promosi.',
      attributes: [
        attr('Kanal', 'dropdown', ['Toko', 'Online', 'Marketplace', 'Pesanan Langsung'], true),
        attr('Target unit', 'number', [], false),
      ],
    },
    {
      name: 'Pengembangan Usaha',
      description: 'Kegiatan evaluasi dan pengembangan usaha.',
      attributes: [
        attr('Fokus pengembangan', 'text', [], false),
        attr('Tanggal evaluasi', 'date', [], false),
      ],
    },
  ],
  insights: {
    summary:
      'Performa {business} ({type}) menunjukkan perkembangan yang positif. Fokus utama saat ini adalah melengkapi data {type} dan memahami pola aktivitas usaha.',
    attention: [
      { title: 'Atribut katalog belum lengkap', detail: 'Lengkapi atribut produk/layanan agar analisis usaha lebih relevan.', tone: 'warning' },
      { title: 'Aktivitas rutin perlu dicatat', detail: 'Catat aktivitas operasional secara konsisten untuk melihat tren usaha.', tone: 'neutral' },
      { title: 'Kategori perlu disesuaikan', detail: 'Tinjau kategori di Kategori & Atribut agar sesuai dengan {type}.', tone: 'neutral' },
    ],
    opportunities: [
      { title: 'Rancang penawaran paket', detail: 'Kombinasikan produk atau layanan utama dengan pelengkapnya.', tone: 'positive' },
      { title: 'Fokus pada keunggulan usaha', detail: 'Identifikasi produk atau layanan yang paling sering dicari pelanggan.', tone: 'positive' },
      { title: 'Perluas kanal pemasaran', detail: 'Gunakan kanal online untuk menjangkau lebih banyak pelanggan.', tone: 'positive' },
    ],
  },
  recommendations: [
    {
      title: 'Lengkapi struktur katalog usaha',
      category: 'Katalog',
      priority: 'tinggi',
      problem: 'Kategori dan atribut produk/layanan belum sepenuhnya menggambarkan usaha Anda.',
      action: 'Sesuaikan kategori dan atribut di menu Kategori & Atribut serta lengkapi data produk/layanan.',
      reason: 'Data yang sesuai jenis usaha membuat analisis dan rekomendasi lebih relevan.',
      impact: 'Potensi peningkatan kualitas analisis dan pengambilan keputusan.',
    },
    {
      title: 'Catat aktivitas usaha secara rutin',
      category: 'Operasional',
      priority: 'sedang',
      problem: 'Belum semua kegiatan usaha tercatat sehingga pola operasional belum terlihat jelas.',
      action: 'Tambahkan aktivitas utama setiap hari di menu Pencatatan Aktivitas.',
      reason: 'Tren aktivitas membantu memahami beban kerja dan peluang perbaikan.',
      impact: 'Potensi perbaikan visibilitas operasional usaha.',
    },
    {
      title: 'Tinjau produk atau layanan secara berkala',
      category: 'Produk',
      priority: 'rendah',
      problem: 'Katalog dapat berkembang tanpa evaluasi berkala.',
      action: 'Periksa status produk/layanan dan nonaktifkan yang tidak lagi ditawarkan.',
      reason: 'Katalog yang rapi memudahkan pelanggan dan analisis.',
      impact: 'Potensi perbaikan fokus penawaran usaha.',
    },
  ],
};

export const getBusinessCategory = (categoryId?: string | null): BusinessCategory | undefined =>
  businessCategories.find((category) => category.id === categoryId);

export const getBusinessSubCategory = (categoryId?: string | null, subCategoryId?: string | null) =>
  getBusinessCategory(categoryId)?.subCategories.find((subCategory) => subCategory.id === subCategoryId);

export const getSpecializationLabel = (
  categoryId?: string | null,
  subCategoryId?: string | null,
  customBusinessType?: string | null,
) => {
  const custom = (customBusinessType ?? '').trim();
  if (custom) return custom;
  const category = getBusinessCategory(categoryId);
  const subCategory = getBusinessSubCategory(categoryId, subCategoryId);
  if (subCategory) return subCategory.name;
  return category?.name ?? 'Jenis usaha';
};

export const getBusinessTypeLabel = (categoryId?: string | null, customBusinessType?: string | null) => {
  const custom = (customBusinessType ?? '').trim();
  if (custom) return custom;
  return getBusinessCategory(categoryId)?.name ?? 'Lainnya';
};

export const businessCategoryToType = (categoryId?: string | null): BusinessType => {
  switch (categoryId) {
    case 'fashion':
      return 'Fashion';
    case 'kuliner':
      return 'Kuliner';
    case 'retail':
      return 'Retail';
    case 'jasa':
      return 'Jasa';
    case 'produksi':
      return 'Produksi';
    default:
      return 'Lainnya';
  }
};

export const businessTypeToCategoryId = (type: BusinessType): BusinessCategoryId => {
  switch (type) {
    case 'Fashion':
      return 'fashion';
    case 'Kuliner':
      return 'kuliner';
    case 'Retail':
      return 'retail';
    case 'Jasa':
      return 'jasa';
    case 'Produksi':
      return 'produksi';
    default:
      return 'lainnya';
  }
};

export const getScaleMeta = (scale?: string | null): BusinessScaleMeta =>
  businessScales.find((item) => item.id === scale) ?? businessScales[1];

export const getBusinessTemplate = (
  categoryId?: string | null,
  subCategoryId?: string | null,
): BusinessTemplate => {
  switch (categoryId) {
    case 'fashion':
      return fashionTemplate;
    case 'kuliner':
      return kulinerTemplate;
    case 'retail':
      return retailTemplate;
    case 'jasa':
      return jasaTemplate(subCategoryId ?? 'other');
    case 'produksi':
      return produksiTemplate(subCategoryId ?? 'other');
    default:
      return lainnyaTemplate;
  }
};

export const getRecommendedConfiguration = (
  template: BusinessTemplate,
  scale?: string | null,
): RecommendedConfiguration => {
  const categoryCount =
    scale === 'mikro' ? Math.min(2, template.productCategories.length) : scale === 'kecil' ? Math.min(3, template.productCategories.length) : template.productCategories.length;
  const productCategories = template.productCategories.slice(0, Math.max(1, categoryCount));
  const optionalStock = template.stockRecommendation === 'optional';
  const stockManagement = optionalStock ? scale === 'menengah' || scale === 'besar' : false;
  const advancedAnalysis = scale === 'menengah' || scale === 'besar';
  return {
    productCategories,
    activityCategories: template.activityCategories,
    stockManagement,
    enabledFeatures: {
      stockManagement,
      advancedAnalysis,
      businessInsights: true,
    },
  };
};

export const buildTemplateInsights = (
  template: BusinessTemplate,
  businessName: string,
  typeLabel: string,
): DashboardInsights => {
  const replace = (value: string) =>
    value.replace(/\{business\}/g, businessName || 'Usaha Anda').replace(/\{type\}/g, typeLabel || 'usaha Anda');
  return {
    summary: replace(template.insights.summary),
    attention: template.insights.attention.map((item) => ({ ...item, title: replace(item.title), detail: replace(item.detail) })),
    opportunities: template.insights.opportunities.map((item) => ({
      ...item,
      title: replace(item.title),
      detail: replace(item.detail),
    })),
  };
};

export const buildTemplateRecommendations = (template: BusinessTemplate): TemplateRecommendation[] =>
  template.recommendations;
