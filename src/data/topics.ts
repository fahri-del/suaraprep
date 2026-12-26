import type { TopicCategory, TopicItem } from '../types';

export const TOPICS: TopicItem[] = [
  // SPASIAL & GIS (6)
  {
    id: 'spasial-tata-ruang',
    title: 'Tata Ruang Kota & Transportasi',
    englishTitle: 'Urban Spatial Planning & Transit',
    category: 'spasial',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Bahas kenapa beberapa kawasan kota terasa macet sedangkan kota lain nyaman untuk pejalan kaki dan pengguna MRT.',
    openerPrompt:
      'Start warmly by asking what the learner thinks about traffic and walkability in the city or neighborhood they know best.',
    ieltsCueCard: {
      prompt: 'Describe a neighborhood or city area that you think is well planned.',
      bullets: [
        'Where this area is located',
        'How transport, sidewalks, and buildings are arranged',
        'What spatial challenges it still faces',
        'Why you think people enjoy living or working there',
      ],
    },
    keywords: [
      { term: 'land use zoning', meaningId: 'zonasi pemanfaatan lahan' },
      { term: 'transit-oriented development', meaningId: 'pengembangan berorientasi transit' },
      { term: 'walkability', meaningId: 'kenyamanan pejalan kaki' },
      { term: 'urban sprawl', meaningId: 'pemekaran kota tak terkendali' },
      { term: 'spatial accessibility', meaningId: 'aksesibilitas spasial' },
    ],
    indonesianPrompts: [
      'Coba bayangin daerah rumah atau kampusmu sekarang—trotoarnya nyaman nggak buat jalan kaki?',
      'Kalau kamu jadi perencana kota, satu hal apa yang pengen kamu ubah duluan?',
      'Santai aja, sebutin dulu aja contoh kemacetan atau transportasi umum yang sering kamu temui.',
    ],
  },
  {
    id: 'spasial-risiko-banjir',
    title: 'Pemetaan Risiko Banjir & Bencana',
    englishTitle: 'Flood Risk Mapping & Disaster GIS',
    category: 'spasial',
    level: 'Mahir',
    durationMinutes: 7,
    description: 'Diskusi bagaimana data elevasi, daerah aliran sungai, dan peta kerentanan membantu kota lebih siap menghadapi banjir.',
    openerPrompt:
      'Open naturally by asking whether flooding or extreme rain ever disrupts daily life where the learner lives.',
    ieltsCueCard: {
      prompt: 'Talk about how digital mapping can reduce the impact of natural disasters.',
      bullets: [
        'Which type of hazard affects a region you know',
        'What spatial data helps predict risky zones',
        'How local communities can use early-warning maps',
        'Why planning before a disaster saves more lives',
      ],
    },
    keywords: [
      { term: 'floodplain mapping', meaningId: 'pemetaan dataran banjir' },
      { term: 'elevation model', meaningId: 'model ketinggian lahan (DEM)' },
      { term: 'vulnerability index', meaningId: 'indeks kerentanan' },
      { term: 'surface runoff', meaningId: 'limpasan permukaan' },
      { term: 'mitigation zone', meaningId: 'zona mitigasi bencana' },
    ],
    indonesianPrompts: [
      'Menurutmu, kenapa peta risiko banjir penting banget sebelum membangun perumahan baru?',
      'Nggak perlu istilah rumit dulu—ceritain aja pengalaman hujan deras atau genangan di sekitarmu.',
      'Kira-kira aplikasi peta apa yang paling membantu warga saat kondisi darurat?',
    ],
  },
  {
    id: 'spasial-citra-satelit',
    title: 'Penginderaan Jauh & Citra Satelit',
    englishTitle: 'Remote Sensing & Earth Observation',
    category: 'spasial',
    level: 'Mahir',
    durationMinutes: 6,
    description: 'Ceritakan manfaat foto satelit untuk memantau perubahan tutupan lahan, pertumbuhan kota, hingga kesehatan tanaman.',
    openerPrompt:
      'Start with curiosity about the first time the learner zoomed into their neighborhood on satellite maps and what surprised them.',
    ieltsCueCard: {
      prompt: 'Describe an interesting use of satellite imagery or digital maps you know about.',
      bullets: [
        'What the satellite data monitors',
        'How it reveals changes over time',
        'Who benefits most from this information',
        'What limits satellite images still have',
      ],
    },
    keywords: [
      { term: 'land cover change', meaningId: 'perubahan tutupan lahan' },
      { term: 'spatial resolution', meaningId: 'resolusi spasial' },
      { term: 'multispectral imagery', meaningId: 'citra multispektral' },
      { term: 'vegetation index', meaningId: 'indeks vegetasi (NDVI)' },
      { term: 'ground truthing', meaningId: 'validasi lapangan' },
    ],
    indonesianPrompts: [
      'Pernah iseng lihat perbandingan peta kota zaman dulu dan sekarang lewat satelit? Perubahan apa yang paling kelihatan?',
      'Coba sebutkan satu manfaat praktis citra satelit buat petani atau pemerintah daerah.',
      'Mulai dari bahasa sederhana aja, misalnya tentang melacak hutan atau pertumbuhan bangunan.',
    ],
  },
  {
    id: 'spasial-uhi',
    title: 'Urban Heat Island & Ruang Hijau',
    englishTitle: 'Urban Heat Island & Green Spaces',
    category: 'spasial',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Mengapa pusat kota terasa jauh lebih panas daripada pinggiran kota, dan bagaimana taman kota bisa menurunkannya.',
    openerPrompt:
      'Warmly ask if the learner notices a temperature difference between busy concrete areas and tree-lined parks.',
    ieltsCueCard: {
      prompt: 'Describe a public park or green space in a city that helps people cool down.',
      bullets: [
        'Where it is and what it looks like',
        'How it contrasts with surrounding concrete streets',
        'Why urban planners should protect more green corridors',
        'How local people use this space daily',
      ],
    },
    keywords: [
      { term: 'heat island effect', meaningId: 'efek pulau bahang kota' },
      { term: 'tree canopy cover', meaningId: 'tutupan tajuk pohon' },
      { term: 'impervious surface', meaningId: 'permukaan kedap air' },
      { term: 'cooling corridor', meaningId: 'koridor penyejuk kota' },
      { term: 'microclimate', meaningId: 'iklim mikro' },
    ],
    indonesianPrompts: [
      'Kalau lagi panas terik, lebih kerasa gerah di jalan beraspal atau di dekat taman? Kenapa ya?',
      'Menurutmu, kota di Indonesia masih kurang taman kota nggak sih?',
      'Santai aja, ceritain satu tempat adem favoritmu di tengah kota.',
    ],
  },
  {
    id: 'spasial-kemacetan',
    title: 'Navigasi, Peta Digital & Mobilitas',
    englishTitle: 'Digital Navigation & Commute Patterns',
    category: 'spasial',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Obrolan ringan tentang kebiasaan memakai aplikasi peta harian, mencari rute tercepat, dan pengalaman nyasar lucu.',
    openerPrompt:
      'Laugh lightly and ask if the learner ever followed a maps app shortcut that turned into a funny detour.',
    ieltsCueCard: {
      prompt: 'Talk about how navigation apps have changed the way people travel in daily life.',
      bullets: [
        'Which app you use most often',
        'A memorable time a map helped or misled you',
        'How it affects local drivers and delivery services',
        'Whether people rely too much on digital maps now',
      ],
    },
    keywords: [
      { term: 'real-time routing', meaningId: 'penentuan rute waktu nyata' },
      { term: 'bottleneck', meaningId: 'titik penyempitan macet' },
      { term: 'shortcut', meaningId: 'jalan pintas' },
      { term: 'commute time', meaningId: 'waktu perjalanan harian' },
      { term: 'landmark', meaningId: 'penanda lokasi' },
    ],
    indonesianPrompts: [
      'Pernah nggak ngikutin Google Maps malah masuk gang kecil? Ceritain dong!',
      'Kalau sehari-hari berangkat kerja atau kuliah, biasanya pakai rute yang sama atau cek peta dulu?',
      'Coba pakai kalimat pendek dulu aja nggak apa-apa banget.',
    ],
  },
  {
    id: 'spasial-konservasi-laut',
    title: 'Pemetaan Spasial & Konservasi Laut',
    englishTitle: 'Marine Spatial Planning & Reefs',
    category: 'spasial',
    level: 'Mahir',
    durationMinutes: 7,
    description: 'Bagaimana zonasi laut membantu menjaga terumbu karang sekaligus mendukung nelayan lokal dan jalur pelayaran.',
    openerPrompt:
      'Start warmly by mentioning how archipelagic nations balance fishing, tourism, and coral reef protection in the same sea.',
    ieltsCueCard: {
      prompt: 'Describe a coastal or marine area that deserves stronger spatial protection.',
      bullets: [
        'Where the coastal zone is located',
        'Which activities compete for space there',
        'How zoning maps can protect marine life',
        'Why local coastal communities must be involved',
      ],
    },
    keywords: [
      { term: 'marine protected area', meaningId: 'kawasan konservasi perairan' },
      { term: 'coastal zoning', meaningId: 'zonasi wilayah pesisir' },
      { term: 'coral reef mapping', meaningId: 'pemetaan terumbu karang' },
      { term: 'shipping lane', meaningId: 'jalur pelayaran' },
      { term: 'buffer zone', meaningId: 'zona penyangga' },
    ],
    indonesianPrompts: [
      'Menurutmu, gimana caranya supaya wisata pantai tetap jalan tapi terumbu karang nggak rusak?',
      'Kalau pernah main ke pantai atau pulau, apa hal yang paling kamu perhatikan di sana?',
      'Santai aja, sebutkan idemu singkat pakai bahasa sehari-hari dulu.',
    ],
  },

  // LINGKUNGAN & IKLIM (6)
  {
    id: 'lingkungan-polusi-udara',
    title: 'Polusi Udara & Kualitas Hidup Kota',
    englishTitle: 'Urban Air Quality & Daily Habits',
    category: 'lingkungan',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Bahas dampak udara kotor terhadap aktivitas harian, penggunaan masker, kendaraan listrik, dan solusi praktis di perkotaan.',
    openerPrompt:
      'Open naturally by asking whether the learner checks the air quality index before jogging or heading outdoors.',
    ieltsCueCard: {
      prompt: 'Discuss an air quality issue affecting big cities today.',
      bullets: [
        'What the main causes are in your view',
        'How poor air affects daily routines and health',
        'What individuals and governments can do differently',
        'Whether you feel hopeful about cleaner cities',
      ],
    },
    keywords: [
      { term: 'air quality index', meaningId: 'indeks kualitas udara' },
      { term: 'particulate matter', meaningId: 'partikulat halus (PM2.5)' },
      { term: 'exhaust emissions', meaningId: 'emisi gas buang' },
      { term: 'public transit shift', meaningId: 'peralihan ke transportasi umum' },
      { term: 'respiratory health', meaningId: 'kesehatan pernapasan' },
    ],
    indonesianPrompts: [
      'Di tempat tinggalmu sekarang, udara pagi masih kerasa segar atau sudah mulai berdebu?',
      'Menurutmu langkah paling realistis buat warga kota biar emisi berkurang apa ya?',
      'Kalau bingung kosakatanya, jawab pakai bahasa Indonesia dulu nanti kita rangkai bareng.',
    ],
  },
  {
    id: 'lingkungan-sampah',
    title: 'Pengelolaan Sampah & Ekonomi Sirkular',
    englishTitle: 'Waste Sorting & Circular Economy',
    category: 'lingkungan',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Ngobrol santai soal kebiasaan memilah sampah di rumah, botol minum ulang, dan tantangan mengurangi plastik sekali pakai.',
    openerPrompt:
      'Ask casually about one easy eco-friendly habit the learner actually sticks to—and one they find hardest.',
    ieltsCueCard: {
      prompt: 'Describe a practical habit that helps reduce household waste.',
      bullets: [
        'What the habit looks like in daily life',
        'Why reducing single-use plastic matters',
        'What makes recycling hard in many neighborhoods',
        'How schools or communities can encourage it',
      ],
    },
    keywords: [
      { term: 'single-use plastic', meaningId: 'plastik sekali pakai' },
      { term: 'circular economy', meaningId: 'ekonomi sirkular' },
      { term: 'composting', meaningId: 'pengomposan organik' },
      { term: 'waste sorting', meaningId: 'pemilahan sampah' },
      { term: 'landfill overflow', meaningId: 'penumpukan tempat pembuangan akhir' },
    ],
    indonesianPrompts: [
      'Jujur nih, kamu tim yang rajin bawa tumbler sendiri atau masih sering lupa?',
      'Kenapa sih menurutmu pilah sampah di rumah kadang susah konsisten?',
      'Nggak perlu panjang-panjang, satu contoh sederhana di rumah juga udah oke banget.',
    ],
  },
  {
    id: 'lingkungan-energi-bersih',
    title: 'Transisi Energi Terbarukan',
    englishTitle: 'Clean Energy Transition',
    category: 'lingkungan',
    level: 'Mahir',
    durationMinutes: 7,
    description: 'Eksplorasi potensi tenaga surya, panas bumi, dan angin dibandingkan tantangan biaya serta kesiapan jaringan listrik.',
    openerPrompt:
      'Start by wondering aloud why solar panels are suddenly popping up on more rooftops and what holds wider adoption back.',
    ieltsCueCard: {
      prompt: 'Evaluate how a country should transition toward renewable energy.',
      bullets: [
        'Which renewable sources suit tropical regions best',
        'What economic or infrastructure barriers exist',
        'How households can take part in energy efficiency',
        'Why reliable clean power shapes future jobs',
      ],
    },
    keywords: [
      { term: 'geothermal power', meaningId: 'tenaga panas bumi' },
      { term: 'solar rooftop', meaningId: 'panel surya atap' },
      { term: 'carbon footprint', meaningId: 'jejak karbon' },
      { term: 'grid storage', meaningId: 'penyimpanan energi jaringan' },
      { term: 'fossil fuel phase-out', meaningId: 'pengurangan bertahap bahan bakar fosil' },
    ],
    indonesianPrompts: [
      'Kalau listrik rumah bisa pakai panel surya dengan harga terjangkau, kamu tertarik pasang nggak?',
      'Menurutmu energi terbarukan apa yang paling cocok buat wilayah tropis seperti Indonesia?',
      'Coba ceritain aja dari sudut pandang biaya dan kepraktisan sehari-hari.',
    ],
  },
  {
    id: 'lingkungan-hutan',
    title: 'Restorasi Hutan Tropis & Mangrove',
    englishTitle: 'Tropical Forest & Mangrove Restoration',
    category: 'lingkungan',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Pentingnya hutan hujan dan bakau pesisir sebagai penyerap karbon sekaligus pelindung alami dari abrasi pantai.',
    openerPrompt:
      'Warmly ask if the learner has ever visited a mangrove boardwalk or tropical forest and what stood out most.',
    ieltsCueCard: {
      prompt: 'Describe a natural ecosystem that plays a vital role in protecting people.',
      bullets: [
        'What makes forests or mangroves unique',
        'How they help slow climate change and erosion',
        'What threats they face from human expansion',
        'How local ecotourism can support restoration',
      ],
    },
    keywords: [
      { term: 'mangrove belt', meaningId: 'sabuk hijau mangrove' },
      { term: 'carbon sink', meaningId: 'penyerap karbon' },
      { term: 'reforestation', meaningId: 'reboisasi / penghijauan kembali' },
      { term: 'biodiversity hotspot', meaningId: 'kawasan kaya keanekaragaman hayati' },
      { term: 'coastal erosion', meaningId: 'abrasi / erosi pantai' },
    ],
    indonesianPrompts: [
      'Pernah jalan-jalan ke hutan mangrove atau daerah perbukitan hijau? Gimana suasananya?',
      'Kira-kira apa yang bikin masyarakat lokal mau ikut menjaga hutan di sekitar mereka?',
      'Santai aja, sebutkan gambaran sederhana yang paling terlintas di kepalamu.',
    ],
  },
  {
    id: 'lingkungan-pesisir',
    title: 'Perubahan Iklim di Wilayah Pesisir',
    englishTitle: 'Climate Change & Coastal Communities',
    category: 'lingkungan',
    level: 'Mahir',
    durationMinutes: 7,
    description: 'Bicara tentang kenaikan muka air laut, banjir rob, penurunan muka tanah, dan ketangguhan warga pesisir.',
    openerPrompt:
      'Start gently by asking how weather patterns or coastal tides seem different compared to ten years ago.',
    ieltsCueCard: {
      prompt: 'Discuss how rising sea levels affect coastal towns and how people adapt.',
      bullets: [
        'What visible changes happen along coastlines',
        'How livelihoods like fishing and housing are impacted',
        'Comparing hard walls versus nature-based solutions',
        'What international cooperation can offer',
      ],
    },
    keywords: [
      { term: 'sea-level rise', meaningId: 'kenaikan muka air laut' },
      { term: 'tidal flooding', meaningId: 'banjir rob' },
      { term: 'land subsidence', meaningId: 'penurunan muka tanah' },
      { term: 'climate adaptation', meaningId: 'adaptasi perubahan iklim' },
      { term: 'nature-based solution', meaningId: 'solusi berbasis alam' },
    ],
    indonesianPrompts: [
      'Menurutmu, lebih efektif bikin tanggul laut besar atau menanam sabuk hijau alami di pesisir?',
      'Coba ceritain perubahan cuaca paling terasa yang pernah kamu alami akhir-akhir ini.',
      'Ambil napas sebentar, nggak usah buru-buru—jawab singkat dulu juga bagus kok.',
    ],
  },
  {
    id: 'lingkungan-pangan',
    title: 'Ketahanan Pangan & Food Waste',
    englishTitle: 'Sustainable Food & Reducing Waste',
    category: 'lingkungan',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Mulai dari kebiasaan menyisakan makanan di meja makan sampai memilih bahan pangan lokal yang ramah lingkungan.',
    openerPrompt:
      'Chat playfully about how easy it is to over-order food and ask how the learner avoids wasting groceries.',
    ieltsCueCard: {
      prompt: 'Talk about why food waste matters and how people can eat more sustainably.',
      bullets: [
        'Common reasons food gets thrown away',
        'How local ingredients help farmers and the planet',
        'One practical tip you use at home or work',
        'How restaurants could reduce leftover waste',
      ],
    },
    keywords: [
      { term: 'food waste', meaningId: 'sampah makanan' },
      { term: 'local produce', meaningId: 'hasil tani lokal' },
      { term: 'portion control', meaningId: 'pengaturan porsi makan' },
      { term: 'food security', meaningId: 'ketahanan pangan' },
      { term: 'supply chain', meaningId: 'rantai pasok' },
    ],
    indonesianPrompts: [
      'Pernah nggak beli sayur atau makanan terus lupa sampai akhirnya basi di kulkas?',
      'Menurutmu restoran atau kafe perlu bikin pilihan porsi kecil nggak?',
      'Ceritain aja pengalaman sehari-harimu yang paling relate!',
    ],
  },

  // GEOGRAFI & WILAYAH (6)
  {
    id: 'geografi-gunung-api',
    title: 'Gunung Api & Cincin Api Pasifik',
    englishTitle: 'Volcanoes & Living on the Ring of Fire',
    category: 'geografi',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Sisi ganda hidup di negeri vulkanik: tanah yang sangat subur dan pemandangan indah sekaligus risiko erupsi.',
    openerPrompt:
      'Ask warmly whether the learner grew up near mountains or volcanoes and what living near them feels like.',
    ieltsCueCard: {
      prompt: 'Describe a mountainous or volcanic landscape that shapes local life.',
      bullets: [
        'Where the mountain region is situated',
        'How volcanic soil benefits farming and culture',
        'How communities balance fertility with hazard preparedness',
        'Why travelers are drawn to volcanic landscapes',
      ],
    },
    keywords: [
      { term: 'tectonic ring of fire', meaningId: 'cincin api tektonik' },
      { term: 'fertile volcanic soil', meaningId: 'tanah vulkanik subur' },
      { term: 'evacuation route', meaningId: 'jalur evakuasi' },
      { term: 'geothermal hotspot', meaningId: 'titik panas bumi' },
      { term: 'early warning system', meaningId: 'sistem peringatan dini' },
    ],
    indonesianPrompts: [
      'Pernah mendaki gunung atau main ke daerah dingin pegunungan? Yang paling kamu suka apa?',
      'Unik ya, daerah gunung api itu rawan bahaya tapi tanahnya subur banget—menurutmu kenapa warga tetap betah tinggal di sana?',
      'Santai aja, ceritain versi paling simpel menurut pandanganmu.',
    ],
  },
  {
    id: 'geografi-kepulauan',
    title: 'Geografi Kepulauan & Logistik Maritim',
    englishTitle: 'Archipelago Geography & Sea Links',
    category: 'geografi',
    level: 'Mahir',
    durationMinutes: 7,
    description: 'Tantangan konektivitas antar pulau, harga logistik, jembatan, serta kekayaan budaya bahari di negara kepulauan.',
    openerPrompt:
      'Spark curiosity by asking what the learner thinks changes when a country is made of thousands of islands instead of one landmass.',
    ieltsCueCard: {
      prompt: 'Talk about the advantages and challenges of living in an archipelagic country.',
      bullets: [
        'How geography influences transport and trade',
        'Why cultural diversity thrives across separate islands',
        'What digital tech helps bridge geographic distance',
        'Which island region you dream of exploring next',
      ],
    },
    keywords: [
      { term: 'archipelago', meaningId: 'negara kepulauan' },
      { term: 'maritime corridor', meaningId: 'koridor maritim' },
      { term: 'inter-island logistics', meaningId: 'logistik antar pulau' },
      { term: 'regional disparity', meaningId: 'kesenjangan wilayah' },
      { term: 'strait', meaningId: 'selat' },
    ],
    indonesianPrompts: [
      'Menurutmu apa serunya tinggal di negara kepulauan dibanding negara daratan luas?',
      'Kalau punya kesempatan naik kapal atau pesawat ke satu pulau impian, kamu mau ke mana?',
      'Nggak perlu kaku—ceritain aja pengalaman kirim paket atau bepergian antar daerah.',
    ],
  },
  {
    id: 'geografi-urbanisasi',
    title: 'Urbanisasi & Migrasi ke Kota Besar',
    englishTitle: 'Urbanization & Rural-to-City Migration',
    category: 'geografi',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Mengapa banyak generasi muda merantau ke kota besar, plus peluang kerja remote yang mulai menghidupkan kota kecil.',
    openerPrompt:
      'Warmly ask whether the learner prefers the buzz of a big city or the calmer pace of a smaller hometown.',
    ieltsCueCard: {
      prompt: 'Discuss why young people move to major cities and whether that trend is changing.',
      bullets: [
        'Main reasons people leave smaller towns',
        'Pressures that fast urbanization puts on housing',
        'How remote work changes where people can live',
        'What your ideal city size looks like',
      ],
    },
    keywords: [
      { term: 'rural-to-urban migration', meaningId: 'migrasi desa ke kota' },
      { term: 'cost of living', meaningId: 'biaya hidup' },
      { term: 'remote work hub', meaningId: 'pusat kerja jarak jauh' },
      { term: 'population density', meaningId: 'kepadatan penduduk' },
      { term: 'hometown ties', meaningId: 'ikatan kampung halaman' },
    ],
    indonesianPrompts: [
      'Kalau kerjaanmu bisa dilakukan 100% remote, kamu tetap pilih kota besar atau balik ke kota kecil?',
      'Menurutmu apa tantangan paling berat saat pertama kali merantau?',
      'Santai aja, ceritain pengalaman pribadi atau teman dekatmu juga boleh banget.',
    ],
  },
  {
    id: 'geografi-ekowisata',
    title: 'Ekowisata & Pariwisata Berkelanjutan',
    englishTitle: 'Ecotourism & Responsible Travel',
    category: 'geografi',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Membahas destinasi alam favorit, dampak overtourism di tempat viral, dan cara liburan yang ikut membantu warga lokal.',
    openerPrompt:
      'Start enthusiastically by asking about a natural place that completely amazed the learner—maybe a lake, beach, or highland village.',
    ieltsCueCard: {
      prompt: 'Describe a natural tourist destination that should be preserved carefully.',
      bullets: [
        'Where it is and why visitors love it',
        'Problems caused by overcrowded tourism',
        'How travelers can respect local nature and culture',
        'What local guides add to the experience',
      ],
    },
    keywords: [
      { term: 'overtourism', meaningId: 'wisata berlebihan' },
      { term: 'ecotourism', meaningId: 'ekowisata berkelanjutan' },
      { term: 'carrying capacity', meaningId: 'daya dukung kawasan' },
      { term: 'local hospitality', meaningId: 'keramahan lokal' },
      { term: 'scenic landscape', meaningId: 'bentang alam indah' },
    ],
    indonesianPrompts: [
      'Pernah datang ke tempat wisata alam yang viral di medsos tapi ternyata penuh banget?',
      'Kalau liburan alam, kamu lebih suka jalan sendiri atau pakai pemandu warga lokal?',
      'Coba sebutkan satu tempat alam di Indonesia yang menurutmu wajib dijaga banget.',
    ],
  },
  {
    id: 'geografi-das',
    title: 'Sumber Daya Air & Daerah Aliran Sungai',
    englishTitle: 'Rivers, Watersheds & Clean Water',
    category: 'geografi',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Hubungan antara hulu pegunungan, aliran sungai di tengah kota, dan ketersediaan air bersih bagi masyarakat hilir.',
    openerPrompt:
      'Open smoothly by mentioning how a single river connects farmers in the hills with millions of city residents downstream.',
    ieltsCueCard: {
      prompt: 'Talk about the importance of rivers or lakes for a region you know.',
      bullets: [
        'Which river or water body is important there',
        'How people depend on it for water, food, or transport',
        'Challenges like pollution or seasonal drought',
        'Ideas to make riverfronts cleaner and friendlier',
      ],
    },
    keywords: [
      { term: 'watershed', meaningId: 'daerah aliran sungai (DAS)' },
      { term: 'upstream and downstream', meaningId: 'hulu dan hilir' },
      { term: 'riverbank revitalization', meaningId: 'revitalisasi tepian sungai' },
      { term: 'freshwater scarcity', meaningId: 'kelangkaan air bersih' },
      { term: 'groundwater recharge', meaningId: 'resapan air tanah' },
    ],
    indonesianPrompts: [
      'Kalau ada sungai besar di kotamu yang disulap jadi jalur jalan kaki bersih, bakal seru nggak menurutmu?',
      'Menurutmu, kenapa menjaga pohon di daerah hulu itu berpengaruh banget ke kota di bawahnya?',
      'Ambil waktumu aja—sebutkan contoh sungai atau danau yang kamu tahu.',
    ],
  },
  {
    id: 'geografi-budaya',
    title: 'Geografi Budaya & Identitas Daerah',
    englishTitle: 'Cultural Geography & Local Identity',
    category: 'geografi',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Bagaimana iklim, letak pantai atau pegunungan memengaruhi bentuk rumah adat, rasa makanan, sampai logat berbicara.',
    openerPrompt:
      'Smile and ask how the geography of the learner’s hometown shows up in its local food, weather, or slang.',
    ieltsCueCard: {
      prompt: 'Describe how geography influences culture in a region you know well.',
      bullets: [
        'The climate and landscape of the region',
        'Local dishes or architecture shaped by nature',
        'How people interact differently in coastal vs highland towns',
        'What tradition you feel proud to share with visitors',
      ],
    },
    keywords: [
      { term: 'vernacular architecture', meaningId: 'arsitektur tradisional lokal' },
      { term: 'regional dialect', meaningId: 'dialek / logat daerah' },
      { term: 'local heritage', meaningId: 'warisan budaya lokal' },
      { term: 'topography', meaningId: 'topografi / bentuk permukaan' },
      { term: 'community identity', meaningId: 'identitas komunitas' },
    ],
    indonesianPrompts: [
      'Coba ceritain makanan khas daerahmu—menurutmu terpengaruh iklim atau bahan alam sekitar nggak?',
      'Hal paling unik apa dari cara ngobrol atau kebiasaan warga di kota asalmu?',
      'Santai aja kayak lagi ngenalin kampung halaman ke teman baru.',
    ],
  },

  // KEHIDUPAN SEHARI-HARI (6)
  {
    id: 'harian-kedai-kopi',
    title: 'Obrolan Santai di Kedai Kopi',
    englishTitle: 'Casual Catch-Up at a Coffee Shop',
    category: 'sehari-hari',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Ngobrol ringan layaknya teleponan sama teman akrab—bahas minuman favorit, kabar minggu ini, dan suasana kafe nyaman.',
    openerPrompt:
      'Greet like an old friend calling from a sunny cafe and ask what they are drinking or how their week has been going.',
    ieltsCueCard: {
      prompt: 'Describe your favorite cafe or hangout spot to relax or work.',
      bullets: [
        'Where it is and how you found it',
        'What you usually order there',
        'The atmosphere, music, and lighting',
        'Why you prefer going back to this place',
      ],
    },
    keywords: [
      { term: 'go-to order', meaningId: 'pesanan andalan' },
      { term: 'cozy vibe', meaningId: 'suasana nyaman & hangat' },
      { term: 'unwind', meaningId: 'santai melepas penat' },
      { term: 'catch up', meaningId: 'bertukar kabar' },
      { term: 'ambient noise', meaningId: 'suara latar ruangan' },
    ],
    indonesianPrompts: [
      'Halo, lagi santai nggak? Kalau mampir ke kafe biasanya pesan kopi, teh, atau minuman manis nih?',
      'Minggu ini sibuk banget atau lumayan bisa istirahat?',
      'Nggak usah mikirin grammar dulu—cerita aja kayak chat sama teman dekat!',
    ],
  },
  {
    id: 'harian-rutinitas',
    title: 'Rutinitas Pagi & Work-Life Balance',
    englishTitle: 'Daily Routines & Work-Life Balance',
    category: 'sehari-hari',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Berbagi cerita tentang pagi hari, kebiasaan produktif, cara menjaga energi, dan batasan waktu istirahat setelah kerja.',
    openerPrompt:
      'Playfully ask if the learner is a morning person or definitely a night owl who hits snooze twice.',
    ieltsCueCard: {
      prompt: 'Describe a daily habit that keeps you grounded and productive.',
      bullets: [
        'When you usually do this habit',
        'How you started building the routine',
        'What happens on busy days when you skip it',
        'Why balance matters more than working nonstop',
      ],
    },
    keywords: [
      { term: 'morning person', meaningId: 'orang yang aktif pagi hari' },
      { term: 'burnout', meaningId: 'kelelahan mental karena kerja' },
      { term: 'recharge', meaningId: 'memulihkan energi' },
      { term: 'screen time', meaningId: 'durasi menatap layar' },
      { term: 'boundaries', meaningId: 'batasan waktu kerja & istirahat' },
    ],
    indonesianPrompts: [
      'Kamu tipe yang gampang bangun pagi atau justru paling fokus pas malam hari?',
      'Habis seharian sibuk, biasanya hal paling ampuh buat balikin mood apa?',
      'Jawab santai satu dua kalimat dulu juga udah keren banget.',
    ],
  },
  {
    id: 'harian-kuliner',
    title: 'Kuliner Lokal & Kebiasaan Makan',
    englishTitle: 'Street Food & Favorite Meals',
    category: 'sehari-hari',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Topik favorit semua orang: jajanan jalanan, comfort food saat hujan, dan pengalaman memasak atau berburu kuliner.',
    openerPrompt:
      'Warmly ask what single comfort food instantly fixes a long, tiring day for the learner.',
    ieltsCueCard: {
      prompt: 'Describe a local dish you would love to introduce to a foreign friend.',
      bullets: [
        'What the dish is called and looks like',
        'Key flavors, textures, and ingredients',
        'Where you can find the best version',
        'What memories are tied to this meal',
      ],
    },
    keywords: [
      { term: 'comfort food', meaningId: 'makanan penghibur mood' },
      { term: 'savory and spicy', meaningId: 'gurih dan pedas' },
      { term: 'hidden gem', meaningId: 'tempat makan enak tersembunyi' },
      { term: 'home-cooked meal', meaningId: 'masakan rumahan' },
      { term: 'signature dish', meaningId: 'hidangan andalan' },
    ],
    indonesianPrompts: [
      'Kalau lagi hujan sore-sore, makanan apa yang langsung kebayang di kepalamu?',
      'Lebih suka masak sendiri di rumah atau jajan ke luar?',
      'Coba gambarin rasa makanan favoritmu kayak lagi ngajak aku makan bareng!',
    ],
  },
  {
    id: 'harian-travel',
    title: 'Rencana Liburan & Cerita Perjalanan',
    englishTitle: 'Travel Stories & Dream Trips',
    category: 'sehari-hari',
    level: 'Menengah',
    durationMinutes: 6,
    description: 'Berbagi kenangan perjalanan paling berkesan, gaya liburan (santai vs penuh agenda), dan negara impian berikutnya.',
    openerPrompt:
      'Open eagerly by asking whether the learner plans every hour of a trip or prefers going with the flow.',
    ieltsCueCard: {
      prompt: 'Describe a memorable trip or weekend getaway you took recently.',
      bullets: [
        'Where you went and who joined you',
        'One unexpected moment that stood out',
        'How the place felt different from home',
        'What you would do differently next time',
      ],
    },
    keywords: [
      { term: 'go with the flow', meaningId: 'mengikuti alur dengan santai' },
      { term: 'itinerary', meaningId: 'rencana perjalanan' },
      { term: 'off the beaten path', meaningId: 'tempat unik jarang dikunjungi' },
      { term: 'culture shock', meaningId: 'kejutan budaya' },
      { term: 'solo travel', meaningId: 'bepergian sendiri' },
    ],
    indonesianPrompts: [
      'Kalau punya cuti 5 hari dan budget aman, sekarang banget pengen kabur ke mana?',
      'Kamu tipe liburan yang jadwalnya rapi atau yang penting nyampe terus eksplor?',
      'Ceritain aja satu momen lucu pas lagi liburan atau di jalan.',
    ],
  },
  {
    id: 'harian-karier',
    title: 'Wawancara Kerja & Rencana Karier',
    englishTitle: 'Job Interviews & Career Growth',
    category: 'sehari-hari',
    level: 'Menengah',
    durationMinutes: 7,
    description: 'Latihan menceritakan pengalaman proyek, kelebihan diri, alasan melamar posisi impian, dan target 2–3 tahun ke depan.',
    openerPrompt:
      'Welcome the learner like a friendly hiring mentor and ask them to introduce what they do or study in a relaxed way.',
    ieltsCueCard: {
      prompt: 'Talk about a skill or career project that you feel proud of.',
      bullets: [
        'What the project or role involved',
        'One obstacle you had to solve',
        'What you learned from working with others',
        'How this shapes your next career step',
      ],
    },
    keywords: [
      { term: 'cross-functional team', meaningId: 'tim lintas bidang' },
      { term: 'problem-solving', meaningId: 'pemecahan masalah' },
      { term: 'career pivot', meaningId: 'perpindahan arah karier' },
      { term: 'take ownership', meaningId: 'bertanggung jawab penuh' },
      { term: 'impactful outcome', meaningId: 'hasil yang berdampak nyata' },
    ],
    indonesianPrompts: [
      'Santai aja anggap aku teman yang lagi bantu latihan interview—coba kenalin singkat bidangmu sekarang.',
      'Pernah ada satu proyek atau tugas yang bikin kamu bangga pas selesai?',
      'Boleh banget jawab pakai poin sederhana dulu, nanti aku bantu rapikan kalimat Inggrisnya.',
    ],
  },
  {
    id: 'harian-hobi',
    title: 'Film, Musik & Hobi Akhir Pekan',
    englishTitle: 'Movies, Music & Weekend Hobbies',
    category: 'sehari-hari',
    level: 'Pemula',
    durationMinutes: 5,
    description: 'Latihan menyampaikan opini secara natural tentang rekomendasi film, lagu yang sering diputar, olahraga, atau buku.',
    openerPrompt:
      'Open warmly by asking what song, show, or hobby the learner keeps coming back to this month.',
    ieltsCueCard: {
      prompt: 'Describe a hobby or creative interest that helps you relax on weekends.',
      bullets: [
        'How you first got interested in it',
        'How often you make time for it',
        'Why it feels different from everyday work',
        'Whether you prefer doing it alone or with friends',
      ],
    },
    keywords: [
      { term: 'binge-watch', meaningId: 'maraton nonton serial' },
      { term: 'guilty pleasure', meaningId: 'hiburan ringan favorit' },
      { term: 'on repeat', meaningId: 'diputar berulang-ulang' },
      { term: 'unwind', meaningId: 'menenangkan pikiran' },
      { term: 'recommend', meaningId: 'merekomendasikan' },
    ],
    indonesianPrompts: [
      'Akhir-akhir ini ada film, series, atau lagu yang lagi sering banget kamu putar?',
      'Kalau weekend bebas tanpa tugas, kamu biasanya ngapain dari pagi sampai sore?',
      'Cerita aja kayak lagi kasih rekomendasi ke teman!',
    ],
  },
];

export function getTopicById(id: string): TopicItem {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0];
}

export function getTopicsByCategory(category: TopicCategory | 'semua'): TopicItem[] {
  if (category === 'semua') return TOPICS;
  return TOPICS.filter((t) => t.category === category);
}
