export const DEFAULT_SETTINGS = {
  teacherName: 'Halil Şenlen',
  brandSubtitle: 'Matematik & Geometri Özel Ders',
  instagramHandle: 'halilhocamat_01',
  instagramUrl: 'https://instagram.com/halilhocamat_01',
  whatsappNumber: '905550000000', // Yönetici panelinden kendi numaranızla güncelleyin
  city: 'Adana (Yüz Yüze) & Türkiye Geneli Online',
  grades: '3, 4, 5, 6, 7, 8, 9, 10, 11 ve 12. Sınıflar',
  profilePhotoUrl: '',
  adminPin: '0101',
  aboutText:
    'Öğrencilere matematiği sevdirmek istiyorum. Öğrencilere onların bakış açısı ile yaklaşıp yeni nesil eğitim anlayışı ile verimli şekilde ders işleyip başarılı olmalarını sağlamak istiyorum. Derslerde teknolojiden faydalanıp en kısa sürede en çok verimi sağlamak istiyorum. Öğrencilerin başarısını arttırmak beni mutlu ediyor. Bu işi severek yapıyorum.',
  lessonText:
    'Derslerimi tablet aracılığı ile yayınevlerinin mobil kütüphaneleri ile işliyorum. Böylelikle ücretsiz şekilde birçok yayınevinden farklı soru tipleri ile her soruya hazırlıklı olmanızı sağlıyorum. Öğrenciye özel çalışma yapıyorum. Matematik ve geometri alanında özel ders veriyorum. Matematiğin zor olmadığını görmenizi istiyorum. Benimle tanış matematikle yeniden tanış!',
};

export const DEFAULT_VIDEOS = [
  {
    id: 'reel-1',
    title: 'Derslerden Kesit #1',
    subtitle: 'Mantığını kavrayarak yeni nesil soru çözümü',
    tag: 'Instagram Reels',
    url: 'https://www.instagram.com/reel/DMfzFzQCcPo/?avpt=Nzlnd2V1MXl3cmt6',
  },
  {
    id: 'reel-2',
    title: 'Derslerden Kesit #2',
    subtitle: 'Tablet üzerinden akıcı ve görsel anlatım',
    tag: 'Instagram Reels',
    url: 'https://www.instagram.com/reel/DbdrxpRinOg/?fqnt=NTFsa3A4YmxpaGti',
  },
];

export const DEFAULT_SCHEDULE = [
  {
    day: 'Pazartesi',
    slots: [
      { id: 'pzt-16', time: '16:00 - 17:00', status: 'musait' },
      { id: 'pzt-1730', time: '17:30 - 18:30', status: 'dolu' },
      { id: 'pzt-19', time: '19:00 - 20:00', status: 'musait' },
    ],
  },
  {
    day: 'Salı',
    slots: [
      { id: 'sal-16', time: '16:00 - 17:00', status: 'musait' },
      { id: 'sal-18', time: '18:00 - 20:00', status: 'dolu' },
    ],
  },
  {
    day: 'Çarşamba',
    slots: [
      { id: 'car-16', time: '16:00 - 17:00', status: 'musait' },
      { id: 'car-1730', time: '17:30 - 18:30', status: 'musait' },
      { id: 'car-19', time: '19:00 - 20:00', status: 'dolu' },
    ],
  },
  {
    day: 'Perşembe',
    slots: [
      { id: 'per-1630', time: '16:30 - 17:30', status: 'musait' },
      { id: 'per-18', time: '18:00 - 19:00', status: 'musait' },
      { id: 'per-1930', time: '19:30 - 20:30', status: 'dolu' },
    ],
  },
  {
    day: 'Cuma',
    slots: [
      { id: 'cum-15', time: '15:00 - 16:00', status: 'musait' },
      { id: 'cum-17', time: '17:00 - 18:00', status: 'musait' },
      { id: 'cum-19', time: '19:00 - 20:00', status: 'dolu' },
    ],
  },
  {
    day: 'Cumartesi',
    slots: [
      { id: 'cmt-10', time: '10:00 - 11:00', status: 'dolu' },
      { id: 'cmt-1130', time: '11:30 - 12:30', status: 'musait' },
      { id: 'cmt-14', time: '14:00 - 15:00', status: 'musait' },
      { id: 'cmt-16', time: '16:00 - 17:00', status: 'musait' },
    ],
  },
  {
    day: 'Pazar',
    slots: [
      { id: 'paz-11', time: '11:00 - 12:00', status: 'musait' },
      { id: 'paz-1330', time: '13:30 - 14:30', status: 'dolu' },
      { id: 'paz-1530', time: '15:30 - 16:30', status: 'musait' },
    ],
  },
];

export const DEFAULT_QUOTES = [
  {
    id: 'q1',
    text: 'Matematik zor değildir; doğru bakış açısıyla tanışmayı bekleyen bir mantık oyunudur.',
    author: 'Halil Şenlen',
  },
  {
    id: 'q2',
    text: 'Bir soruyu ezberlemek günü kurtarır, mantığını anlamak tüm sınavları kazandırır.',
    author: 'Halil Şenlen',
  },
  {
    id: 'q3',
    text: 'Başarı, her gün atılan küçük ama istikrarlı adımların toplamıdır.',
    author: 'Eğitim Notu',
  },
  {
    id: 'q4',
    text: 'Her yanlış soru, sınavda yapacağın doğruya açılan en değerli ipucudur.',
    author: 'Halil Şenlen',
  },
];

export const DEFAULT_STUDENTS = [
  {
    code: 'KEREM-8A',
    name: 'Kerem Y.',
    grade: '8. Sınıf (LGS Hazırlık)',
    target: 'LGS Matematik 17+ Net',
    homeworkRate: 92,
    weeklyNote:
      'Üslü ifadeler ve kareköklü sayılarda işlem hızı belirgin şekilde arttı. Yeni nesil yorum sorularında soru kökünü parçalama tekniğini çok iyi uyguluyor. Bu hafta olasılık geçiş testleri çözülecek.',
    topics: [
      { id: 't1', date: '14 Aralık', title: 'Kareköklü İfadeler – Yeni Nesil Sorular', status: 'Tamamlandı' },
      { id: 't2', date: '10 Aralık', title: 'Veri Analizi ve Grafik Yorumlama', status: 'Tamamlandı' },
      { id: 't3', date: '18 Aralık', title: 'Basit Olayların Olma Olasılığı', status: 'Sıradaki Konu' },
    ],
    homeworks: [
      { id: 'h1', title: 'Mobil Kütüphane Karma Test 4 (40 Soru)', status: 'Tamamlandı' },
      { id: 'h2', title: 'LGS Deneme Yanlış Analiz Defteri', status: 'Tamamlandı' },
      { id: 'h3', title: 'Olasılık Giriş Föyü (25 Soru)', status: 'Devam Ediyor' },
    ],
    scores: [
      { label: 'Deneme 1', value: 11 },
      { label: 'Deneme 2', value: 13 },
      { label: 'Yazılı 1', value: 15 },
      { label: 'Deneme 3', value: 16 },
      { label: 'Deneme 4', value: 17.5 },
    ],
    maxScore: 20,
    scoreUnit: 'Net',
  },
  {
    code: 'ELIF-7B',
    name: 'Elif A.',
    grade: '7. Sınıf',
    target: 'Yazılılarda 90+ ve Güçlü LGS Temeli',
    homeworkRate: 88,
    weeklyNote:
      'Rasyonel sayılarla çok adımlı işlemlerde dikkatsizlik hataları büyük ölçüde azaldı. Cebirsel ifadelere geçişte modelleme etkinlikleriyle konuyu çok hızlı kavradı.',
    topics: [
      { id: 't4', date: '15 Aralık', title: 'Cebirsel İfadeler ve Örüntüler', status: 'Tamamlandı' },
      { id: 't5', date: '08 Aralık', title: 'Rasyonel Sayılarla Çok Adımlı İşlemler', status: 'Tamamlandı' },
      { id: 't6', date: '22 Aralık', title: 'Eşitlik ve Denklem Kurma', status: 'Sıradaki Konu' },
    ],
    homeworks: [
      { id: 'h4', title: 'Rasyonel Sayılar Tekrar Testi', status: 'Tamamlandı' },
      { id: 'h5', title: 'Cebirsel İfadeler 30 Soru', status: 'Devam Ediyor' },
    ],
    scores: [
      { label: '1. Quiz', value: 68 },
      { label: '1. Yazılı', value: 76 },
      { label: '2. Quiz', value: 84 },
      { label: 'Deneme', value: 88 },
      { label: '2. Yazılı', value: 94 },
    ],
    maxScore: 100,
    scoreUnit: 'Puan',
  },
];

export const DEFAULT_REVIEWS = [
  {
    id: 'r1',
    author: 'Ayşe K.',
    role: '8. Sınıf Velisi • Adana',
    rating: 5,
    text: 'Oğlum matematiğe karşı tamamen ön yargılıydı. Halil Hocamızın tablet üzerinden farklı yayınlardan soru çözmesi ve sakin, anlaşılır anlatımı sayesinde hem dersleri sevmeye başladı hem de deneme netleri kısa sürede yükseldi.',
  },
  {
    id: 'r2',
    author: 'Murat D.',
    role: '7. Sınıf Velisi • Adana',
    rating: 5,
    text: 'Her dersten sonra ne işlendiğini ve ödev durumunu düzenli olarak takip edebilmek veli olarak çok güven veriyor. Ekstra kitap masrafı çıkmadan farklı kaynakları görmesi büyük avantaj.',
  },
  {
    id: 'r3',
    author: 'Zeynep T.',
    role: '9. Sınıf Öğrencisi • Online',
    rating: 5,
    text: 'Online derste tablet ekranı o kadar net ve düzenli ki yüz yüze gibi verim alıyorum. Formülleri ezberletmek yerine mantığını gösterdiği için sınavda hiç panik yapmıyorum.',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Tanışma & Seviye Tespiti',
    desc: 'Öğrencinin mevcut matematik temelini, okul müfredatındaki yerini ve öğrenme stilini analiz ediyoruz.',
  },
  {
    step: '02',
    title: 'Öğrenciye Özel Çalışma Planı',
    desc: 'Herkese aynı kalıp yerine; hedefe (yazılı, LGS, temel güçlendirme) göre kişiselleştirilmiş haftalık rota çıkarıyoruz.',
  },
  {
    step: '03',
    title: 'Tablet & Mobil Kütüphane ile Ders',
    desc: 'Farklı yayınevlerinin mobil kütüphanelerinden zengin ve yeni nesil soru tipleriyle akıcı, görsel dersler işliyoruz.',
  },
  {
    step: '04',
    title: 'Ödev & Canlı Veli Takibi',
    desc: 'İşlenen konular, ödev durumu ve sınav/deneme gelişimi düzenli olarak Veli Takip Ekranı üzerinden paylaşılır.',
  },
];

export const PRINCIPLES = [
  {
    title: '24 Saat İptal & Telafi Kuralı',
    desc: 'Ders iptali veya saat değişikliği taleplerinin en az 24 saat önceden bildirilmesi gerekir. Zamanında bildirilen dersler için ortak uygun saatte mutlaka telafi yapılır.',
  },
  {
    title: 'Düzenli Ödev & Kaynak Takibi',
    desc: 'Verilen ödevler bir sonraki dersten önce kontrol edilir; yapılamayan soruların mantığı derste birlikte çözümlenerek eksik bırakılmaz.',
  },
  {
    title: 'Şeffaf Veli Geri Bildirimi',
    desc: 'Veliler, öğrencilerine özel erişim koduyla işlenen konuları, ödev durumunu ve puan/net gelişimini diledikleri zaman telefonlarından inceleyebilir.',
  },
  {
    title: 'Disiplinli & Motive Edici İlerleme',
    desc: 'Öğrenciyi baskılamadan, küçük başarıları görünür kılarak özgüven kazandıran ve sürdürülebilir çalışma alışkanlığı oluşturan bir yaklaşım benimsenir.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Dersler yüz yüze mi yoksa online mı işleniyor?',
    a: 'Adana içinde yüz yüze birebir ders, Türkiye’nin her yerinden öğrenciler için ise tablet ekran paylaşımlı yüksek verimli online ders seçenekleri mevcuttur.',
  },
  {
    q: 'Ekstra çok fazla kaynak kitap almamız gerekiyor mu?',
    a: 'Derslerde yayınevlerinin mobil kütüphaneleri üzerinden farklı soru tipleriyle detaylı soru çözümü yapıyoruz. Ancak öğrencinin öğrendiklerini unutmaması, kalıcı tekrar yapması ve konuyu pekiştirmesi için seviyesine uygun ekstra kaynak kitap aldırılıp düzenli ödevlendirme yapıyoruz.',
  },
  {
    q: 'Veli Takip Ekranı nasıl çalışıyor?',
    a: 'Derse başlayan her öğrencimize özel bir erişim kodu (ör. KEREM-8A) tanımlanır. Veliler bu kodla siteye girerek işlenen konuları, ödev durumunu, gelişim grafiğini ve haftalık değerlendirme notumu anlık görebilir.',
  },
  {
    q: 'Hangi sınıflara ve alanlara ders veriyorsunuz?',
    a: '3, 4, 5, 6, 7, 8, 9, 10, 11 ve 12. sınıflar için Matematik ve Geometri alanlarında; okul yazılılarına hazırlık, temel eksik giderme, LGS ve YKS odaklı birebir dersler veriyorum.',
  },
  {
    q: 'Ders süresi ve haftalık sıklık nasıl belirleniyor?',
    a: 'Öğrencinin seviyesi ve hedefine göre ilk görüşmede karar veriyoruz. Seviyeye göre haftalık 4 saatlik planı konu anlatımı ve soru çözümü dengesiyle (Temel: 3 saat konu + 1 saat soru, Orta: 2 saat konu + 2 saat soru, İleri: 1 saat konu + 3 saat soru) şekillendiriyoruz.',
  },
];

export const DEFAULT_RESOURCES = [
  {
    id: 'pdf-8-yazili',
    grade: '8. Sınıf',
    category: 'Yazılıya Hazırlık',
    title: '8. Sınıf 1. Dönem 2. Yazılı Hazırlık Föyü',
    desc: 'MEB örnek senaryolarına uyumlu, yeni nesil ve açık uçlu yazılı soruları.',
    url: 'https://instagram.com/halilhocamat_01',
  },
  {
    id: 'pdf-7-yazili',
    grade: '7. Sınıf',
    category: 'Yazılıya Hazırlık',
    title: '7. Sınıf Matematik Yazılı Çalışma Föyü',
    desc: 'Rasyonel sayılar ve cebirsel ifadeler odaklı tekrar ve yazılı provası.',
    url: 'https://instagram.com/halilhocamat_01',
  },
  {
    id: 'pdf-6-yazili',
    grade: '6. Sınıf',
    category: 'Konu & Soru Föyü',
    title: '6. Sınıf Matematik Yazılıya Hazırlık PDF',
    desc: 'Kazanım temelli özet notlar ve yazılıda çıkabilecek soru tipleri.',
    url: 'https://instagram.com/halilhocamat_01',
  },
];
