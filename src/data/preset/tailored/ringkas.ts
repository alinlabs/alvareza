import { CvContentType } from '../../../types';

type ExpConciseMap = Record<string, Record<string, string>>;

/**
 * Deskripsi ringkas 1 paragraf per peran & per pengalaman kerja (Versi Bahasa Indonesia)
 */
export const RINGKAS_EXPERIENCES_IN: ExpConciseMap = {
  optimal: {
    'exp-1':
      'Memimpin operasional terpadu 100+ proyek komersial dan residensial lintas 6 divisi (Admin, Marketing, Desain, Workshop, Logistik, Finance) dengan merancang 20+ SOP lintas departemen dan mengimplementasikan web Logistor App; memangkas hambatan kerja hingga 90%, menjaga On-Time Delivery 95%+, skor CSAT 98%, serta efisiensi biaya 15%.',
    'exp-2':
      'Mengelola 100+ akun B2B korporat di 4 kawasan industri dengan retensi 10+ akun kunci dan akuisisi 5–7 prospek baru per bulan melalui NextMark CRM, Google Maps Routing, dan direktori 4.000+ perusahaan (5.200+ PIC), sekaligus mewakili cabang pada peluncuran produk nasional bersama Konica Minolta.',
    'exp-4':
      'Mengelola strategi komunikasi pemasaran, kampanye Meta Ads & TikTok Ads berbasis data POS, serta supervisi operasional harian di 5 cabang gerai ritel gadget; sukses meningkatkan kunjungan pelanggan, mengoptimalkan ROAS, dan memastikan kepatuhan visual merchandising serta stock opname.',
    'exp-3':
      'Mengawasi promosi ritel terpadu di 8 cabang gerai serta menjalin kemitraan co-branding dengan 10+ brand principal teknologi, mengarahkan produksi 60+ konten dan kampanye Meta Ads tertarget, serta melaksanakan audit rutin standar etalase, SOP kasir, dan ROI inventaris.',
  },
  business_operations: {
    'exp-1':
      'Mengorkestrasi operasional end-to-end 100+ proyek desain-bangun dan manufaktur furniture lintas 6 divisi dengan pelaporan SLA ke Direksi; membangun 20+ SOP serta sistem tracking Logistor App yang menekan bottleneck 90%, menjaga OTD 95%+, CSAT 98%, dan efisiensi biaya 15%.',
    'exp-2':
      'Mengelola akun korporat B2B pada 4 kawasan industri (100+ akun aktif, 5–7 akuisisi baru/bulan) dengan dukungan sistem pipeline NextMark CRM dan pemetaan rute kunjungan berbasis Google Maps Geolocation serta database 4.000+ entitas industri.',
    'exp-4':
      'Memimpin operasional harian dan promosi di 5 gerai ritel gadget melalui sinkronisasi kampanye digital Ads dengan data transaksi POS, pembinaan frontliner, standardisasi visual merchandising, serta pengendalian kas dan stock opname berkala.',
    'exp-3':
      'Melaksanakan audit operasional, supervisi kepatuhan SOP kasir dan penataan etalase di 8 toko cabang, serta mengoordinasikan program promosi dan kemitraan co-branding dengan 10+ brand principal untuk memaksimalkan perputaran stok.',
  },
  hr_operations: {
    'exp-1':
      'Menangani tata kelola SDM, kepatuhan prosedur kerja, dan koordinasi operasional lintas 6 divisi untuk 100+ proyek; menyusun 20+ SOP peran dan alur koordinasi berbasis Logistor App yang memangkas miskomunikasi tim 90% dengan capaian OTD 95%+ dan CSAT 98%.',
    'exp-2':
      'Membangun relasi korporat dan komunikasi pengambil keputusan (5.200+ kontak PIC HRGA, Purchasing, GM dari 4.000+ perusahaan) di 4 kawasan industri dengan pengelolaan 100+ akun korporat aktif dan akuisisi 5–7 klien baru per bulan.',
    'exp-4':
      'Mengelola pembinaan SDM toko, pelatihan teknik pelayanan & upselling frontliner, serta evaluasi operasional di 5 gerai ritel Purwakarta, selaras dengan kampanye promosi dan rekonsiliasi target transaksi POS.',
    'exp-3':
      'Mengoordinasikan komunikasi pemasaran dan pendampingan kedisiplinan SOP pelayanan tim di 8 cabang ritel bersama 10+ mitra brand principal, disertai produksi 60+ konten kampanye dan audit operasional berkala.',
  },
  hrga_generalist: {
    'exp-1':
      'Mengintegrasikan fungsi HRGA dan General Affairs serta tata kelola lintas 6 divisi pada 100+ proyek melalui penerapan 20+ SOP operasional, pengelolaan fasilitas workshop, dan sistem Logistor App untuk memangkas hambatan 90% dan menjaga OTD 95%+.',
    'exp-2':
      'Menangani komunikasi eksternal dan manajemen akun untuk 100+ perusahaan B2B di 4 kawasan industri dengan pemetaan 5.200+ kontak PIC HRGA, GA, dan Purchasing menggunakan NextMark CRM.',
    'exp-4':
      'Mengawasi operasional fasilitas, administrasi kas, stock opname, serta pelatihan staf frontliner di 5 cabang gerai ritel guna menjaga standar layanan dan performa penjualan toko.',
    'exp-3':
      'Melaksanakan supervisi operasional dan audit standar kebersihan, display gerai, prosedur kasir, serta penanganan garansi di 8 cabang toko sekaligus mengoordinasikan aktivitas co-branding dengan 10+ brand partner.',
  },
  general_affairs: {
    'exp-1':
      'Memimpin manajemen fasilitas workshop, pengadaan utilitas proyek, dan kepatuhan 20+ SOP lintas 6 divisi untuk kelancaran 100+ proyek dengan dukungan tracking Logistor App, memangkas hambatan operasional 90% dan mengefisienkan biaya 15%.',
    'exp-2':
      'Menjalin hubungan kemitraan dan penyediaan solusi document printing korporat untuk 100+ akun B2B di 4 kawasan industri serta mengelola basis data 4.000+ perusahaan melalui NextMark CRM.',
    'exp-4':
      'Mengelola kelayakan operasional 5 cabang gerai meliputi perawatan fasilitas display POS, kontrol keamanan stok barang melalui stock opname rutin, dan rekonsiliasi administrasi harian.',
    'exp-3':
      'Melakukan inspeksi fasilitas cabang, kepatuhan standar display dan SOP kasir di 8 toko ritel serta berkoordinasi dengan 10+ brand partner dalam kelancaran aktivitas promosi dan layanan garansi.',
  },
  hospital_office_admin: {
    'exp-1':
      'Mengelola tata kelola administrasi proyek, kepatuhan SLA, dan standardisasi 20+ SOP lintas 6 divisi pada 100+ proyek melalui sistem Logistor App; menekan kendala koordinasi hingga 90% dan menjaga ketepatan waktu layanan 95%+.',
    'exp-2':
      'Mengelola administrasi portofolio 100+ klien korporat dan mengkurasi direktori terstruktur berisi 4.000+ profil perusahaan beserta 5.200+ kontak PIC resmi via NextMark CRM dan Google Sheets Automation.',
    'exp-4':
      'Mengawasi tertib administrasi harian, rekonsiliasi kas, akurasi inventaris stok, serta pelaporan performa promosi di 5 cabang gerai melalui sistem POS dan Google Workspace.',
    'exp-3':
      'Melaksanakan audit kepatuhan SOP administrasi kasir, pencatatan garansi layanan, serta evaluasi perputaran stok pada 8 cabang gerai ritel dengan dukungan sistem pelaporan terstruktur.',
  },
  branch_manager: {
    'exp-1':
      'Memimpin operasional unit bisnis untuk 100+ proyek komersial & residensial across 6 divisi, menegakkan 20+ SOP dan pengawasan produksi via Logistor App yang menaikkan efisiensi biaya 15%, OTD 95%+, dan kepuasan klien 98%.',
    'exp-2':
      'Mengelola portofolio akun korporat pada 4 zona industri dengan retensi 10+ akun utama per bulan serta mewakili kantor cabang 4 wilayah pada peluncuran produk nasional Konica Minolta.',
    'exp-4':
      'Memimpin operasional penuh 5 cabang gerai ritel mulai dari pengendalian target penjualan, optimasi iklan lokal berbasis POS, pelatihan upselling staf, hingga akurasi rekonsiliasi kas dan stok cabang.',
    'exp-3':
      'Mengaudit operasional dan standar merchandising 8 cabang toko di Purwakarta–Bandung, menjalin kemitraan 10+ brand teknologi, serta mengarahkan kampanye promosi guna mendorong trafik dan ROI cabang.',
  },
  manufacturing_operations: {
    'exp-1':
      'Mengelola alur produksi workshop manufaktur furniture, rantai pasok bahan baku, QC, dan pengiriman untuk 100+ proyek; menetapkan 20+ SOP dan Logistor App sehingga mengurangi rework, menghemat biaya 15%, dan menjaga OTD 95%+.',
    'exp-2':
      'Mengelola distribusi B2B solusi mesin production printing Konica Minolta kepada 100+ perusahaan manufaktur di kawasan industri Cikarang–Bekasi–Karawang–Purwakarta melalui sistem NextMark CRM.',
    'exp-4':
      'Mengendalikan operasional inventaris dan promosi perangkat keras teknologi di 5 gerai ritel dengan pemantauan stock opname ketat serta sinkronisasi stok dengan kampanye iklan POS.',
    'exp-3':
      'Melakukan audit berkala kualitas display produk, pengendalian inventaris, kepatuhan SOP teknis & garansi unit di 8 cabang toko ritel bersama 10+ prinsipal teknologi.',
  },
  sales_executive: {
    'exp-1':
      'Mendukung komersialisasi dan kelancaran eksekusi 100+ proyek klien bersama divisi Marketing dan Workshop, menjaga pemenuhan SLA dan skor kepuasan pelanggan 98% (CSAT) untuk mempertahankan repeat order.',
    'exp-2':
      'Mengeksekusi penjualan B2B solusi dokumentasi korporat untuk 100+ akun aktif di 4 kawasan industri dengan capaian retensi 10+ klien/bulan dan akuisisi 5–7 klien baru/bulan berbasis NextMark CRM dan direktori 4.000+ entitas.',
    'exp-4':
      'Menggenjot konversi penjualan gerai melalui eksekusi kampanye iklan Meta & TikTok Ads yang terhubung dengan transaksi POS serta melatih teknik upselling dan cross-selling staf di 5 gerai.',
    'exp-3':
      'Mendorong penetrasi pasar produk smartphone dan IoT di 8 cabang gerai lewat kemitraan co-branding dengan 10+ brand principal, kampanye Meta Ads, dan evaluasi rasio ROI promo per cabang.',
  },
  public_relations: {
    'exp-1':
      'Menjaga kualitas komunikasi stakeholder, reputasi layanan, dan kepuasan klien hingga 98% (CSAT) pada 100+ proyek lintas 6 divisi dengan tata kelola 20+ SOP dan pelaporan transparan ke Direksi.',
    'exp-2':
      'Mewakili perusahaan sebagai duta cabang 4 wilayah industri pada peluncuran nasional Konica Minolta serta membina hubungan eksekutif dengan 5.200+ pengambil keputusan korporat di 100+ akun aktif.',
    'exp-4':
      'Mengelola komunikasi merek dan kampanye aktivasi promosi publik di 5 cabang gerai ritel guna memperkuat citra gerai, interaksi konsumen, dan konversi kunjungan toko.',
    'exp-3':
      'Memimpin produksi 60+ materi komunikasi visual dan video kampanye serta menjalin kemitraan publikasi co-branding dengan 10+ brand teknologi ternama di 8 cabang toko.',
  },
  digital_transformation: {
    'exp-1':
      'Memelopori digitalisasi operasional dengan menginisiasi pengembangan Logistor App untuk pemantauan produksi & gudang real-time serta menyusun 20+ SOP terdigitalisasi lintas 6 divisi pada 100+ proyek (hemat biaya 15%, bottleneck -90%).',
    'exp-2':
      'Mengimplementasikan sistem NextMark CRM, automasi Google Sheets, dan Google Maps Routing untuk memetakan 4.000+ data perusahaan serta mengoptimalkan manajemen pipeline 100+ akun korporat B2B.',
    'exp-4':
      'Mengintegrasikan analitik kinerja kampanye iklan Meta & TikTok Ads dengan data transaksi sistem POS guna memantau efektivitas ROAS dan konversi ritel di 5 gerai.',
    'exp-3':
      'Mendigitalisasi pelaporan performa promosi dan produksi 60+ aset multimedia di 8 cabang toko dengan memadukan dashboard Meta Ads Manager, Canva/Figma, dan sistem pelaporan POS.',
  },
  project_management: {
    'exp-1':
      'Memimpin manajemen proyek end-to-end untuk 100+ proyek komersial & residensial lintas 6 divisi; mengimplementasikan 20+ SOP tata kelola dan Logistor App dengan capaian On-Time Delivery 95%+ dan CSAT 98%.',
    'exp-2':
      'Mengelola siklus proyek implementasi akun B2B enterprise dari tahap prospeksi hingga penawaran komersial di 4 kawasan industri (100+ klien aktif) menggunakan pipeline tracking NextMark CRM.',
    'exp-4':
      'Mengelola timeline peluncuran kampanye promosi toko, aktivasi event gerai, dan koordinasi operasional di 5 cabang guna memastikan eksekusi promosi tepat sasaran dan berdampak ke penjualan POS.',
    'exp-3':
      'Mengoordinasikan lini produksi 60+ materi kampanye, agenda co-branding 10+ brand principal, serta program audit operasional berkala pada jaringan 8 cabang toko ritel.',
  },
  finance_accounting: {
    'exp-1':
      'Mengawal tata kelola efisiensi biaya proyek dan koordinasi divisi Finance pada 100+ proyek dengan penerapan 20+ SOP dan pengendalian rework material, menghasilkan efisiensi biaya operasional sebesar 15%.',
    'exp-2':
      'Menyusun kalkulasi penawaran komersial dan struktur sewa/beli mesin B2B bernilai tambah bagi 100+ klien korporat dengan akurasi pipeline penagihan dan akuisisi 5–7 klien baru setiap bulan.',
    'exp-4':
      'Mengelola alokasi anggaran iklan digital (Meta & TikTok Ads) berbasis efisiensi ROAS serta melaksanakan kontrol rekonsiliasi kas harian dan audit akurasi stock opname di 5 gerai ritel.',
    'exp-3':
      'Mengevaluasi rasio ROI program promosi, pengawasan SOP kasir, dan kontrol akurasi perputaran inventaris produk bernilai tinggi di 8 cabang toko ritel smartphone & IoT.',
  },
  marketing: {
    'exp-4':
      'Merancang dan mengeksekusi strategi komunikasi pemasaran ritel, optimasi anggaran Meta Ads & TikTok Ads berbasis data POS, serta supervisi display & upselling staf di 5 gerai ritel guna mendongkrak trafik dan ROAS.',
    'exp-3':
      'Mengoordinasikan promosi terpadu dan kemitraan co-branding dengan 10+ brand teknologi di 8 cabang ritel, memproduksi 60+ konten visual/video, serta menjalankan iklan Meta Ads dan audit display gerai.',
    'exp-2':
      'Menerapkan CRM NextMark untuk manajemen pipeline 100+ klien B2B dengan kurasi 4.000+ database pasar serta tampil sebagai perwakilan cabang pada peluncuran produk nasional Konica Minolta.',
    'exp-1':
      'Menyelaraskan divisi Marketing bersama 5 divisi operasional lain pada eksekusi 100+ proyek komersial guna memastikan pemenuhan janji merek yang menghasilkan skor kepuasan pelanggan 98% (CSAT).',
  },
  business_development: {
    'exp-1':
      'Mengembangkan kapasitas layanan perusahaan pada 100+ proyek komersial & residensial dengan membangun 20+ SOP skalabilitas dan Logistor App, menjaga CSAT 98% untuk mendorong ekspansi dan repeat business.',
    'exp-2':
      'Mendorong ekspansi pasar B2B di 4 kawasan industri dengan mempertahankan 100+ klien korporat aktif, mengakuisisi 5–7 akun enterprise baru per bulan, serta mengompilasi 4.000+ intelijen pasar di NextMark CRM.',
    'exp-4':
      'Memperluas jangkauan pelanggan di 5 cabang gerai ritel melalui sinergi kampanye Ads multi-channel, aktivasi event toko, dan peningkatan kapasitas upselling tim penjualan gerai.',
    'exp-3':
      'Membangun kemitraan strategis co-branding bersama 10+ brand principal teknologi untuk memperluas penetrasi kategori smartphone dan IoT di jaringan 8 cabang gerai ritel Purwakarta–Bandung.',
  },
  supply_chain_logistics: {
    'exp-1':
      'Mengelola rantai pasok material, pengendalian stok gudang workshop, serta penjadwalan logistik instalasi untuk 100+ proyek melalui sistem Logistor App; berhasil menjaga ketepatan pengiriman 95%+ dan hemat biaya 15%.',
    'exp-2':
      'Mengoordinasikan pemenuhan unit mesin dan logistik rute kunjungan tim ke 100+ pabrik dan kantor korporat di 4 kawasan industri menggunakan Google Maps Routing dan NextMark CRM.',
    'exp-4':
      'Mengawasi akurasi distribusi stok antar 5 cabang gerai ritel gadget serta menyelenggarakan audit stock opname rutin guna menyelaraskan ketersediaan barang dengan permintaan kampanye promo.',
    'exp-3':
      'Melaksanakan audit perputaran inventaris, alur penerimaan barang dari 10+ brand partner, serta kepatuhan standar penyimpanan dan klaim garansi di 8 cabang toko ritel.',
  },
  software_development: {
    'exp-1':
      'Menginisiasi dan mengimplementasikan sistem web Logistor App untuk digitalisasi tracking progres produksi, inventaris gudang, dan logistik instalasi pada 100+ proyek lintas 6 divisi (hambatan operasional turun 90%).',
    'exp-2':
      'Mendesain dan menerapkan NextMark CRM, Google Sheets Automation, serta pemetaan rute Google Maps untuk menyusun direktori terstruktur berisi 4.000+ perusahaan dan 5.200+ data kontak pengambil keputusan.',
    'exp-4':
      'Memanfaatkan integrasi data POS dan pelacakan konversi iklan digital (Meta & TikTok Ads) untuk membangun evaluasi performa kampanye berbasis data secara akurat di 5 gerai ritel.',
    'exp-3':
      'Mengintegrasikan alur pelaporan POS lintas 8 cabang serta memproduksi 60+ aset digital berbasis Figma/Canva dan kampanye Meta Ads Manager.',
  },
  office_administration: {
    'exp-1':
      'Menyusun dan mengaudit 20+ SOP administrasi lintas 6 divisi serta pelaporan proyek terstruktur untuk 100+ proyek menggunakan Logistor App dan Google Workspace guna memperlancar alur persetujuan Direksi.',
    'exp-2':
      'Mengelola basis data terpusat 4.000+ profil korporat dan 5.200+ kontak PIC serta menata dokumen penawaran komersial untuk 100+ klien aktif melalui NextMark CRM dan Google Sheets Automation.',
    'exp-4':
      'Menjalankan tertib administrasi operasional harian di 5 cabang gerai meliputi verifikasi laporan kas POS, arsip dokumen promosi, serta rekonsiliasi hasil stock opname.',
    'exp-3':
      'Mengawal kepatuhan dokumentasi SOP kasir, pencatatan klaim garansi pelanggan, dan rekapitulasi administrasi inventaris lintas 8 cabang gerai ritel.',
  },
  strategic_management: {
    'exp-1':
      'Merumuskan transformasi tata kelola operasional pada 100+ proyek lintas 6 divisi melalui perancangan 20+ SOP strategis dan deployment Logistor App; memangkas hambatan 90%, mengefisienkan biaya 15%, serta meraih OTD 95%+ dan CSAT 98%.',
    'exp-2':
      'Mengembangkan strategi penetrasi akun enterprise B2B pada 4 kawasan industri utama (100+ akun aktif, 4.000+ intelijen pasar) sekaligus mewakili cabang wilayah pada peluncuran solusi korporat Konica Minolta.',
    'exp-4':
      'Menyelaraskan strategi pemasaran omnichannel berbasis ROI/ROAS dengan disiplin eksekusi operasional di jaringan 5 gerai ritel guna mengoptimalkan pertumbuhan pendapatan per cabang.',
    'exp-3':
      'Mengonsolidasikan aliansi co-branding dengan 10+ prinsipal teknologi serta mengimplementasikan audit kepatuhan operasional dan ROI promosi pada 8 cabang jaringan toko ritel.',
  },
};

/**
 * Concise 1-paragraph experience descriptions per role preset (English Version)
 */
export const RINGKAS_EXPERIENCES_EN: ExpConciseMap = {
  optimal: {
    'exp-1':
      'Directed end-to-end operations for 100+ commercial and residential projects across 6 divisions (Admin, Marketing, Design, Workshop, Logistics, Finance) by establishing 20+ SOPs and deploying the web-based Logistor App; cut bottlenecks by 90%, maintained 95%+ On-Time Delivery, 98% CSAT, and 15% cost efficiency.',
    'exp-2':
      'Managed 100+ active B2B corporate accounts across 4 industrial corridors with 10+ key monthly retentions and 5–7 new acquisitions/month using NextMark CRM, Google Maps Routing, and a 4,000+ company directory (5,200+ PICs), while representing the branch at Konica Minolta’s national product launch.',
    'exp-4':
      'Led integrated retail marketing communications, POS-synced Meta & TikTok Ads campaigns, and daily store operations across 5 smartphone/IoT outlets; drove consistent foot traffic, optimized ROAS, and enforced visual merchandising plus cash/stock reconciliation.',
    'exp-3':
      'Supervised integrated retail promotions across 8 branch stores and forged co-branding partnerships with 10+ tech principals, directed 60+ multimedia assets and targeted Meta Ads, and conducted routine audits covering store displays, cashier SOPs, and inventory ROI.',
  },
  business_operations: {
    'exp-1':
      'Orchestrated end-to-end design-build and fabrication operations for 100+ projects across 6 divisions with SLA reporting to the Board; instituted 20+ SOPs and Logistor App tracking, cutting bottlenecks 90% and sustaining 95%+ OTD, 98% CSAT, and 15% cost savings.',
    'exp-2':
      'Managed B2B corporate accounts across 4 industrial zones (100+ active clients, 5–7 monthly acquisitions) powered by NextMark CRM pipeline tracking, Google Maps visitation routing, and a 4,000+ corporate directory.',
    'exp-4':
      'Supervised daily store operations and promotions across 5 retail outlets by synchronizing digital ad campaigns with POS data, coaching frontliner upselling, enforcing display standards, and auditing daily cash & stock opname.',
    'exp-3':
      'Executed operational audits, cashier SOP compliance checks, and merchandising inspections across 8 branches while coordinating co-branding promos with 10+ brand principals to accelerate stock velocity.',
  },
  hr_operations: {
    'exp-1':
      'Oversaw workforce coordination, role SOP compliance, and cross-divisional operations across 6 teams for 100+ projects; established 20+ SOPs and Logistor App workflows that reduced miscoordination by 90% and upheld 95%+ OTD and 98% CSAT.',
    'exp-2':
      'Built corporate executive relationships with 5,200+ key decision-makers (HRGA, Purchasing, GM) across 4,000+ enterprises in 4 industrial zones, sustaining 100+ active accounts and 5–7 new B2B acquisitions monthly.',
    'exp-4':
      'Led retail personnel coaching, frontliner customer service & upselling training, and daily operational alignment across 5 outlets in sync with POS promotional targets.',
    'exp-3':
      'Coordinated team SOP adherence, service quality coaching, and co-branding communications with 10+ tech brand partners across 8 outlets alongside 60+ campaign productions.',
  },
  hrga_generalist: {
    'exp-1':
      'Integrated HRGA & General Affairs governance across 6 operating divisions for 100+ projects by authoring 20+ SOPs, managing workshop facilities, and deploying Logistor App to reduce bottlenecks 90% and sustain 95%+ OTD.',
    'exp-2':
      'Handled external stakeholder communication and corporate account management for 100+ B2B enterprises across 4 industrial corridors, curating 5,200+ HRGA, GA, and Purchasing contacts in NextMark CRM.',
    'exp-4':
      'Supervised branch facility readiness, daily cash administration, stock opname accuracy, and frontliner staff coaching across 5 retail gadget stores.',
    'exp-3':
      'Conducted branch compliance audits on store facilities, visual display standards, cashier service SOPs, and warranty handling across 8 outlets alongside 10+ brand partner activations.',
  },
  general_affairs: {
    'exp-1':
      'Directed workshop facility management, operational procurement, and compliance with 20+ cross-departmental SOPs for 100+ projects via Logistor App tracking, eliminating 90% of workflow bottlenecks and saving 15% in costs.',
    'exp-2':
      'Managed corporate client relations and enterprise document printing solutions for 100+ accounts across 4 industrial zones supported by a 4,000+ company database in NextMark CRM.',
    'exp-4':
      'Oversaw facility upkeep, POS display standards, periodic stock opname security, and daily administrative reconciliations across 5 branch retail stores.',
    'exp-3':
      'Executed routine branch facility inspections, cashier SOP compliance, and warranty service administration across 8 retail locations in coordination with 10+ brand principals.',
  },
  hospital_office_admin: {
    'exp-1':
      'Managed project governance administration, SLA compliance, and standardization of 20+ cross-divisional SOPs across 100+ projects via Logistor App; reduced coordination delays by 90% and maintained 95%+ OTD.',
    'exp-2':
      'Administered 100+ corporate account portfolios and maintained a structured directory of 4,000+ enterprises and 5,200+ official PIC contacts using NextMark CRM and Google Sheets Automation.',
    'exp-4':
      'Supervised daily administrative compliance, cash reconciliation, inventory accuracy, and promotional reporting across 5 retail outlets via POS systems and Google Workspace.',
    'exp-3':
      'Conducted systematic administrative audits of cashier SOPs, customer warranty documentation, and branch inventory turnover across 8 retail branches.',
  },
  branch_manager: {
    'exp-1':
      'Led business unit operations across 6 divisions for 100+ projects, enforcing 20+ SOPs and Logistor App production monitoring to drive 15% cost savings, 95%+ OTD, and 98% client satisfaction.',
    'exp-2':
      'Managed regional corporate accounts across 4 industrial zones with 10+ key monthly retentions and represented regional branches at Konica Minolta’s national product launch.',
    'exp-4':
      'Directed end-to-end operations for 5 retail outlets covering revenue targets, POS-linked ad optimization, staff upselling coaching, and daily cash/inventory reconciliation.',
    'exp-3':
      'Audited store operations and visual merchandising across 8 branches (Purwakarta–Bandung), managed partnerships with 10+ tech brands, and steered promotional campaigns to boost branch ROI.',
  },
  manufacturing_operations: {
    'exp-1':
      'Managed furniture workshop fabrication, raw material supply chain, QC standardization, and installation logistics for 100+ projects; instituted 20+ SOPs and Logistor App to curb rework, cut costs 15%, and hit 95%+ OTD.',
    'exp-2':
      'Delivered B2B production printing solutions from Konica Minolta to 100+ industrial manufacturing enterprises across Cikarang, Bekasi, Karawang, and Purwakarta via NextMark CRM.',
    'exp-4':
      'Controlled hardware device inventory, periodic stock opname accuracy, and POS-synced promotional campaigns across 5 retail smartphone and IoT stores.',
    'exp-3':
      'Performed routine product display quality audits, inventory control, and technical warranty compliance across 8 tech retail stores with 10+ brand principals.',
  },
  sales_executive: {
    'exp-1':
      'Supported commercial execution and client delivery across 100+ projects alongside Marketing and Workshop divisions, sustaining SLA compliance and 98% CSAT to drive repeat business.',
    'exp-2':
      'Executed B2B enterprise document solution sales for 100+ active accounts across 4 industrial corridors, retaining 10+ anchor clients monthly and acquiring 5–7 new clients/month via NextMark CRM and a 4,000+ company database.',
    'exp-4':
      'Accelerated retail sales conversion across 5 outlets through POS-integrated Meta & TikTok Ads campaigns and targeted frontliner upselling coaching.',
    'exp-3':
      'Expanded smartphone and IoT market share across 8 branches via co-branding alliances with 10+ tech principals, localized Meta Ads, and branch-level promotional ROI analysis.',
  },
  public_relations: {
    'exp-1':
      'Upheld external stakeholder communication, service reputation, and 98% client satisfaction (CSAT) across 100+ projects by standardizing 20+ cross-team SOPs and Board reporting.',
    'exp-2':
      'Represented regional branches across 4 industrial zones at Konica Minolta’s national launch and cultivated executive relationships with 5,200+ decision-makers across 100+ active corporate accounts.',
    'exp-4':
      'Directed brand communications and public retail store activations across 5 outlets to strengthen brand visibility, customer engagement, and store conversions.',
    'exp-3':
      'Led production of 60+ multimedia brand assets and video campaigns while forging co-branding media partnerships with 10+ leading tech brands across 8 outlets.',
  },
  digital_transformation: {
    'exp-1':
      'Spearheaded operational digitization by deploying the web-based Logistor App for real-time production/inventory tracking alongside 20+ digitalized SOPs across 6 divisions on 100+ projects (cost -15%, bottlenecks -90%).',
    'exp-2':
      'Implemented NextMark CRM, Google Sheets Automation, and Google Maps Routing to map 4,000+ corporate profiles and streamline pipeline execution for 100+ B2B clients.',
    'exp-4':
      'Integrated Meta & TikTok Ads analytics with POS transaction systems to measure real-time ROAS and omnichannel sales conversion across 5 retail outlets.',
    'exp-3':
      'Digitalized promotional performance tracking and 60+ creative campaign productions across 8 stores using Meta Ads Manager, Canva/Figma, and POS reporting.',
  },
  project_management: {
    'exp-1':
      'Directed end-to-end project management for 100+ commercial and residential projects across 6 divisions; instituted 20+ governance SOPs and Logistor App tracking to deliver 95%+ OTD and 98% CSAT.',
    'exp-2':
      'Managed B2B enterprise onboarding and proposal lifecycles across 4 industrial corridors (100+ active accounts) utilizing NextMark CRM milestone tracking.',
    'exp-4':
      'Coordinated campaign rollout timelines, in-store event activations, and cross-outlet operational alignment across 5 branches to maximize POS conversion.',
    'exp-3':
      'Managed production schedules for 60+ campaign collaterals, co-branding activations with 10+ tech principals, and multi-branch audit cycles across 8 outlets.',
  },
  finance_accounting: {
    'exp-1':
      'Drove project cost governance and Finance alignment across 100+ projects via 20+ SOPs and material rework minimization, achieving a 15% reduction in operational costs.',
    'exp-2':
      'Structured commercial B2B leasing/purchase proposals for 100+ corporate accounts while sustaining disciplined billing pipelines and 5–7 new client acquisitions monthly.',
    'exp-4':
      'Managed Meta & TikTok Ads budget allocation for maximum ROAS efficiency alongside daily POS cash register reconciliations and stock opname audits across 5 outlets.',
    'exp-3':
      'Evaluated promotional ROI ratios, cashier financial SOP compliance, and high-value device inventory turnover across 8 smartphone and IoT retail stores.',
  },
  marketing: {
    'exp-4':
      'Formulated retail marketing communication strategies, optimized POS-synced Meta & TikTok ad budgets, and supervised display merchandising & staff upselling across 5 stores to lift foot traffic and ROAS.',
    'exp-3':
      'Orchestrated integrated promotions and co-branding with 10+ tech principals across 8 outlets, directed 60+ multimedia assets and Meta Ads campaigns, and audited store display compliance.',
    'exp-2':
      'Deployed NextMark CRM for 100+ B2B client pipelines backed by 4,000+ market intelligence profiles and co-presented at Konica Minolta’s national product launch.',
    'exp-1':
      'Aligned the Marketing division with 5 operational teams across 100+ commercial projects, ensuring seamless brand promise delivery with a 98% CSAT score.',
  },
  business_development: {
    'exp-1':
      'Scaled commercial delivery capacity across 100+ projects by building 20+ scalable SOPs and Logistor App workflows, sustaining 98% CSAT to fuel repeat enterprise orders.',
    'exp-2':
      'Expanded B2B market share across 4 industrial zones by retaining 100+ corporate accounts, acquiring 5–7 new enterprise clients/month, and compiling 4,000+ corporate leads in NextMark CRM.',
    'exp-4':
      'Grew multi-branch retail customer base across 5 stores by uniting multi-channel digital ads, store activations, and consultative frontliner upselling.',
    'exp-3':
      'Established strategic co-branding partnerships with 10+ leading tech principals to widen smartphone and IoT penetration across 8 branches in Purwakarta and Bandung.',
  },
  supply_chain_logistics: {
    'exp-1':
      'Directed raw material supply chain, warehouse stock control, and installation dispatch across 100+ projects using Logistor App; achieved 95%+ On-Time Delivery and 15% cost efficiency.',
    'exp-2':
      'Coordinated enterprise hardware fulfillment and field visitation logistics for 100+ industrial clients across 4 zones via Google Maps Routing and NextMark CRM.',
    'exp-4':
      'Controlled inter-branch inventory accuracy across 5 retail stores with scheduled stock opname audits aligned with active promotional demand.',
    'exp-3':
      'Audited inventory turnover, inbound stock from 10+ brand principals, storage SOPs, and warranty service logistics across 8 retail locations.',
  },
  software_development: {
    'exp-1':
      'Spearheaded the deployment of the web-based Logistor App to digitize daily production milestones, warehouse stock, and dispatch across 100+ projects and 6 divisions (cutting bottlenecks 90%).',
    'exp-2':
      'Implemented NextMark CRM, Google Sheets Automation, and Google Maps Geolocation routing to structure an intelligence database of 4,000+ companies and 5,200+ decision-makers.',
    'exp-4':
      'Connected POS transaction tracking with Meta & TikTok Ads conversion analytics to evaluate campaign ROI accurately across 5 retail outlets.',
    'exp-3':
      'Streamlined POS sales reporting across 8 branches while producing 60+ digital assets in Canva/Figma and running targeted Meta Ads Manager campaigns.',
  },
  office_administration: {
    'exp-1':
      'Developed and audited 20+ administrative SOPs across 6 divisions and structured Board project reporting for 100+ projects using Logistor App and Google Workspace.',
    'exp-2':
      'Maintained a centralized database of 4,000+ corporate profiles and 5,200+ PIC contacts alongside commercial proposal documentation for 100+ clients in NextMark CRM.',
    'exp-4':
      'Oversaw daily store administrative compliance across 5 branches including POS cash verification, promo filing, and stock opname reconciliations.',
    'exp-3':
      'Audited cashier SOP documentation, customer warranty logs, and branch inventory administration across 8 retail stores.',
  },
  strategic_management: {
    'exp-1':
      'Led operational governance transformation for 100+ projects across 6 divisions via 20+ strategic SOPs and Logistor App deployment; cut bottlenecks 90%, reduced costs 15%, and delivered 95%+ OTD & 98% CSAT.',
    'exp-2':
      'Drove B2B enterprise market penetration across 4 industrial corridors (100+ active accounts, 4,000+ market intelligence profiles) and represented the region at Konica Minolta’s national launch.',
    'exp-4':
      'Aligned ROI-driven omnichannel marketing strategy with multi-branch operational discipline across 5 stores to optimize unit profitability.',
    'exp-3':
      'Consolidated co-branding alliances with 10+ tech principals while instituting operational audits and promotional ROI controls across 8 retail outlets.',
  },
};

/**
 * Deskripsi ringkas 1 paragraf untuk Konsultan Proyek (Versi Bahasa Indonesia)
 */
export const RINGKAS_PROJECTS_IN: Record<string, string> = {
  'proj-1':
    'Mengelola delivery 30+ proyek website, aplikasi, dan video komersial dengan tata kelola timeline ketat, sekaligus merancang ekosistem rekrutmen & asesmen online berbasis AI Talenty (SmartForm anti-kecurangan dan integrasi HRIS).',
  'proj-2':
    'Mengembangkan master database 100+ SKU produk alas kaki, memformulasikan model pricing ritel/marketplace (HPP, margin, pajak), serta membangun alur kemitraan reseller/afiliator dan automasi restock.',
  'proj-3':
    'Mengelola operasional akademik dan penjadwalan terintegrasi bagi 300+ siswa aktif serta mengoordinasikan 30 staf pengajar dan operasional guna memaksimalkan utilisasi ruang kelas tanpa bentrok jadwal.',
  'proj-4':
    'Menyusun master katalog 50+ SKU parfum dan menetapkan strategi harga ritel/e-commerce, disertai pembangunan skema reseller/afiliator serta standardisasi pelaporan keuangan dan restock berkala.',
  'proj-5':
    'Memimpin strategi media sosial, digital branding, dan kampanye promosi penerimaan mahasiswa baru selama 1,5 tahun, sekaligus menangani kontrak legal mitra, perizinan, dan koordinasi produksi video dokumentasi.',
  'proj-6':
    'Memproduksi video profil institusi berstandar profesional dan mengembangkan website resmi berbasis CMS untuk memodernisasi saluran informasi publik dan citra digital lembaga.',
  'proj-7':
    'Bertindak sebagai Master of Ceremony (MC) profesional pada 50+ acara formal/korporat/pernikahan, memimpin manajemen panggung 10+ event berskala besar, serta menjadi pembicara pada 15+ seminar kepemimpinan.',
  'proj-8':
    'Mengelola alokasi anggaran Meta Ads & TikTok Ads guna memaksimalkan ROAS penetrasi ritel fashion, serta memproduksi konten video promosi untuk kampanye Grand Opening Vany Villa Balige.',
  'proj-9':
    'Merumuskan strategi branding digital dan mengelola etalase produk di 3 marketplace utama, disertai eksekusi iklan Meta Ads terarah untuk membangun funnel akuisisi prospek B2B.',
  'proj-10':
    'Mengelola pembukuan keuangan operasional dan administrasi berkala bagi 2.000+ pelanggan air bersih, termasuk rekonsiliasi kas masuk, kalkulasi payroll, dan laporan pertanggungjawaban bulanan.',
  'proj-11':
    'Mengoordinasikan keseragaman operasional promosi, audit visual merchandising, dan briefing kinerja frontliner di jaringan 5 gerai ritel gadget serta mengevaluasi performa penjualan berbasis POS.',
  'proj-12':
    'Merestrukturisasi manajemen operasional, tata kelola keuangan proyek, dan standardisasi SOP alur kerja lintas divisi yang dilengkapi sistem pelaporan data terintegrasi untuk mempercepat keputusan eksekutif.',
  'proj-13':
    'Mengelola aktivasi influencer dan perancangan konten promosi digital produk kesehatan Ambefit serta mengevaluasi metrik engagement guna memperluas jangkauan audiens dan konversi penjualan.',
};

/**
 * Concise 1-paragraph descriptions for Consulting Projects (English Version)
 */
export const RINGKAS_PROJECTS_EN: Record<string, string> = {
  'proj-1':
    'Delivered 30+ web/app projects and commercial videos under strict timeline governance, while co-architecting the Talenty AI psychometric & HRIS assessment platform featuring SmartForm anti-cheating.',
  'proj-2':
    'Engineered a 100+ SKU footwear master database and retail/marketplace pricing models (COGS, margins, taxes), coupled with reseller/affiliate sales workflows and automated inventory restock triggers.',
  'proj-3':
    'Directed academic operations and integrated class scheduling for 300+ active students while supervising 30 instructional and operations staff to optimize classroom utilization with zero scheduling conflicts.',
  'proj-4':
    'Built a 50+ SKU fragrance master catalog and multi-tier retail/marketplace pricing framework, alongside reseller/affiliate partnership channels and standardized financial & stock replenishment reporting.',
  'proj-5':
    'Led social media operations, digital branding, and student admission campaigns over 1.5 years while managing legal partnership contracts, event permits, and campus video production logistics.',
  'proj-6':
    'Produced a professional institutional profile video and built a responsive official CMS website to modernize public communication channels and institutional digital visibility.',
  'proj-7':
    'Served as professional Master of Ceremonies (MC) across 50+ weddings and corporate events, directed stage operations for 10+ major productions, and delivered keynotes at 15+ leadership seminars.',
  'proj-8':
    'Managed Meta & TikTok Ads budgets to maximize ROAS for retail fashion penetration and produced promotional video campaigns for the Vany Villa Balige Grand Opening.',
  'proj-9':
    'Formulated digital branding strategies and managed storefronts across 3 major e-commerce platforms while executing targeted Meta Ads lead funnels for B2B prospect acquisition.',
  'proj-10':
    'Managed operational financial ledgers and customer administration for 2,000+ water utility subscribers, encompassing cash inflow reconciliations, payroll calculations, and monthly governance reports.',
  'proj-11':
    'Coordinated multi-store promotional SOPs, visual merchandising audits, and frontliner sales briefings across 5 retail gadget stores alongside POS-synced sales tracking.',
  'proj-12':
    'Restructured operational workflows, financial governance, and cross-departmental SOPs alongside integrated operational reporting dashboards to accelerate executive decision-making.',
  'proj-13':
    'Managed influencer activations and digital promotional content strategy for Ambefit wellness products while evaluating engagement ROI to expand audience reach and conversion rates.',
};

const preserveAcronyms = new Set(['SOP', 'CRM', 'HR', 'GA', 'HRGA', 'B2B', 'POS', 'ROAS', 'ROI', 'CSAT', 'SLA', 'IT', 'ERP', 'SKU', 'HPP', 'COGS', 'MC', 'AI', 'HRIS', 'CMS', 'Meta', 'TikTok', 'Logistor']);

/**
 * Fallback synthesizer that cleanly fuses multi-bullet highlights into 1 cohesive paragraph
 */
export function synthesizeConciseParagraph(
  items: string[],
  lang: 'in' | 'en' | 'id' = 'in'
): string {
  const cleaned = (items || [])
    .map((s) => s.replace(/\*\*/g, '').trim().replace(/[.;]+$/, ''))
    .filter(Boolean);
  if (cleaned.length === 0) return '';
  if (cleaned.length === 1) return cleaned[0].endsWith('.') ? cleaned[0] : `${cleaned[0]}.`;

  const formatFollowClause = (str: string): string => {
    const firstWord = str.split(/\s+/)[0] || '';
    if (preserveAcronyms.has(firstWord) || /^[A-Z0-9]{2,}$/.test(firstWord)) {
      return str;
    }
    return str.charAt(0).toLowerCase() + str.slice(1);
  };

  const connector = lang === 'en' ? ', while ' : ', sekaligus ';
  const body = cleaned
    .map((item, idx) => (idx === 0 ? item : formatFollowClause(item)))
    .join(connector);
  return body.endsWith('.') ? body : `${body}.`;
}

export function getConciseExperienceParagraph(
  baseKey: string,
  expId: string,
  lang: 'in' | 'en' | 'id' = 'in',
  fallbackHighlights?: string[]
): string {
  const pool = lang === 'en' ? RINGKAS_EXPERIENCES_EN : RINGKAS_EXPERIENCES_IN;
  const presetMatch = pool[baseKey]?.[expId] || pool['optimal']?.[expId];
  if (presetMatch) return presetMatch;
  return synthesizeConciseParagraph(fallbackHighlights || [], lang);
}

export function getConciseProjectParagraph(
  projId: string,
  lang: 'in' | 'en' | 'id' = 'in',
  roleHighlights?: string[]
): string {
  // If roleHighlights has 3+ customized points or doesn't match optimal 1:1, or we have curated dictionary:
  // Use curated concise dictionary for known IDs; if preset tailored highlights have significantly different context, synthesize if needed, otherwise curated is super crisp & avoids verbosity.
  const pool = lang === 'en' ? RINGKAS_PROJECTS_EN : RINGKAS_PROJECTS_IN;
  if (pool[projId]) {
    return pool[projId];
  }
  return synthesizeConciseParagraph(roleHighlights || [], lang);
}

/**
 * Merges digital solution impact cleanly into description without a separate Impact prefix.
 */
export function mergeSolutionDescriptionAndImpact(
  description: string,
  impact?: string,
  _lang: 'in' | 'en' | 'id' = 'in'
): string {
  const cleanDesc = (description || '').trim().replace(/[.;]+$/, '');
  const cleanImpact = (impact || '').trim().replace(/^(dampak|impact)\s*:\s*/i, '').replace(/[.]+$/, '');
  if (!cleanImpact) {
    return cleanDesc ? `${cleanDesc}.` : '';
  }
  if (!cleanDesc) {
    return `${cleanImpact}.`;
  }
  const formattedImpact = cleanImpact.charAt(0).toUpperCase() + cleanImpact.slice(1);
  return `${cleanDesc}. ${formattedImpact}.`;
}

export function normalizeContentType(value?: string | null): CvContentType {
  return value === 'ringkas' ? 'ringkas' : 'detail';
}
