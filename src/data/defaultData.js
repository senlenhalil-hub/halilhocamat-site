export const DEFAULT_SETTINGS = {
  teacherName: '',
  brandSubtitle: '',
  instagramHandle: '',
  instagramUrl: '',
  whatsappNumber: '',
  city: '',
  grades: '',
  profilePhotoUrl: '',
  adminPin: '0101',
  aboutText: '',
  lessonText: '',
};

export const DEFAULT_VIDEOS = [];

export const DEFAULT_SCHEDULE = [
  {
    day: 'Pazartesi',
    slots: [
      { id: 'pzt-16', time: '16:00 – 17:00', status: 'musait' },
      { id: 'pzt-1730', time: '17:30 – 18:30', status: 'dolu' },
      { id: 'pzt-19', time: '19:00 – 20:00', status: 'musait' },
    ],
  },
  {
    day: 'Salı',
    slots: [
      { id: 'sal-16', time: '16:00 – 17:00', status: 'musait' },
      { id: 'sal-18', time: '18:00 – 20:00', status: 'dolu' },
    ],
  },
  {
    day: 'Çarşamba',
    slots: [
      { id: 'car-16', time: '16:00 – 17:00', status: 'musait' },
      { id: 'car-1730', time: '17:30 – 18:30', status: 'musait' },
      { id: 'car-19', time: '19:00 – 20:00', status: 'dolu' },
    ],
  },
  {
    day: 'Perşembe',
    slots: [
      { id: 'per-1630', time: '16:30 – 17:30', status: 'musait' },
      { id: 'per-18', time: '18:00 – 19:00', status: 'musait' },
      { id: 'per-1930', time: '19:30 – 20:30', status: 'dolu' },
    ],
  },
  {
    day: 'Cuma',
    slots: [
      { id: 'cum-15', time: '15:00 – 16:00', status: 'musait' },
      { id: 'cum-17', time: '17:00 – 18:00', status: 'musait' },
      { id: 'cum-19', time: '19:00 – 20:00', status: 'dolu' },
    ],
  },
  {
    day: 'Cumartesi',
    slots: [
      { id: 'cmt-10', time: '10:00 – 11:00', status: 'dolu' },
      { id: 'cmt-1130', time: '11:30 – 12:30', status: 'musait' },
      { id: 'cmt-14', time: '14:00 – 15:00', status: 'musait' },
      { id: 'cmt-16', time: '16:00 – 17:00', status: 'musait' },
    ],
  },
  {
    day: 'Pazar',
    slots: [
      { id: 'paz-11', time: '11:00 – 12:00', status: 'musait' },
      { id: 'paz-1330', time: '13:30 – 14:30', status: 'dolu' },
      { id: 'paz-1530', time: '15:30 – 16:30', status: 'musait' },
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

export const DEFAULT_STUDENTS = [];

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
