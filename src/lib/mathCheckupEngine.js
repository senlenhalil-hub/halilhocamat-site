/**
 * ============================================================================
 * HALİL HOCA MATEMATİK CHECK-UP & CANLI DERS SAATİ HESAPLAYICI MOTORU
 * ============================================================================
 * - Herkese açık ana sayfa vitrini için tasarlanmıştır.
 * - Hiçbir iç sistem jargonu (HBE, ZBP, Kazanım Kodu, 0 sınav vb.) içermez.
 * - 3. sınıftan 12. sınıfa kadar güncel 2026–2027 MEB/TYMM konularıyla çalışır.
 */

export const CHECKUP_GRADES = [
  { id: '3', label: '3. Sınıf', group: 'ilkokul', band: 'İlkokul' },
  { id: '4', label: '4. Sınıf', group: 'ilkokul', band: 'İlkokul' },
  { id: '5', label: '5. Sınıf', group: 'ortaokul', band: 'Ortaokul' },
  { id: '6', label: '6. Sınıf', group: 'ortaokul', band: 'Ortaokul' },
  { id: '7', label: '7. Sınıf', group: 'ortaokul', band: 'Ortaokul' },
  { id: '8', label: '8. Sınıf (LGS)', group: 'lgs', band: 'LGS' },
  { id: '9', label: '9. Sınıf', group: 'lise', band: 'Lise' },
  { id: '10', label: '10. Sınıf', group: 'lise', band: 'Lise' },
  { id: '11', label: '11. Sınıf', group: 'lise', band: 'Lise' },
  { id: '12', label: '12. Sınıf / Mezun (YKS)', group: 'yks', band: 'YKS' },
];

export const GOALS_BY_GROUP = {
  ilkokul: [
    { id: 'love_speed', title: 'Matematiği Sevme & İşlem Hızı', desc: 'Dört işlemde akıcılık ve derse özgüven' },
    { id: 'problem_build', title: 'Problem Kurma Becerisi', desc: 'Okuduğunu anlama ve günlük hayat problemleri' },
    { id: 'school_support', title: 'Okul Desteği', desc: 'Sınıf konularını eksiksiz ve kalıcı öğrenme' },
    { id: 'advanced_prep', title: 'Üst Düzey Hazırlık', desc: 'Mantık-muhakeme ve olimpiyat/bilsem temeli' },
  ],
  ortaokul: [
    { id: 'close_gaps', title: 'Temel Boşlukları Kapatma', desc: 'Önceki yıllardan gelen eksikleri hızla onarma' },
    { id: 'exam_90', title: 'Yazılılarda 90+ Hedefi', desc: 'Okul sınavlarında yüksek ve istikrarlı notlar' },
    { id: 'new_gen', title: 'Yeni Nesil Soruya Geçiş', desc: 'Görsel ve uzun soruları rahatça çözebilme' },
    { id: 'early_lgs', title: 'Erken LGS Temeli', desc: '8. sınıfa güçlü ve stressiz hazırlanma' },
  ],
  lgs: [
    { id: 'lgs_top', title: 'LGS %1–%5 Derece Hedefi', desc: 'Fen Lisesi ve nitelikli okullar için zirve planı' },
    { id: 'lgs_net', title: 'LGS Matematik Net Artırma', desc: 'Eksik konulardan net kazanıp istikrar yakalama' },
    { id: 'lgs_school', title: 'Okul Yazılısı + LGS Dengesi', desc: 'Hem OBP hem LGS denemelerini birlikte yürütme' },
    { id: 'lgs_rebuild', title: 'Temelden Toparlanma', desc: 'Korkuyu yenip adım adım temel ve orta netlere çıkma' },
  ],
  lise: [
    { id: 'obp_up', title: 'Yazılı & OBP Yükseltme', desc: 'Okul yazılılarında yüksek ortalama ve güçlü temel' },
    { id: 'tyt_speed', title: 'TYT Matematik Hız & Net', desc: 'Problemler ve temel matematikte erken hızlanma' },
    { id: 'ayt_build', title: 'AYT Konu İnşası', desc: 'Fonksiyon, polinom ve geometriyi sağlam kurma' },
    { id: 'base_camp', title: 'Temel Matematik Kampı', desc: 'Eksik işlem ve cebir altyapısını kökten çözme' },
  ],
  yks: [
    { id: 'tyt_speed', title: 'TYT Matematik Hız & Net', desc: 'Süre yönetimi, problemler ve yüksek TYT neti' },
    { id: 'ayt_build', title: 'AYT Konu İnşası', desc: 'Türev, integral, trigonometri ve derece soruları' },
    { id: 'obp_up', title: 'Yazılı & OBP Yükseltme', desc: '12. sınıf yazılıları ve sınav dengesini kurma' },
    { id: 'base_camp', title: 'Temel Matematik Kampı', desc: 'Temel boşlukları hızla kapatıp net bandını yükseltme' },
  ],
};

export const DURATION_OPTIONS = [
  { id: '1m', label: '1 Ay', sub: 'Acil Yazılı / Hızlı Kamp', baseWeeks: 4 },
  { id: '3m', label: '3 Ay', sub: 'Dönemlik Program', baseWeeks: 12 },
  { id: '6m', label: '6+ Ay', sub: 'Sınav Maratonu', baseWeeks: 24 },
];

export const STUDENT_PROFILES = [
  {
    id: 'gaps',
    title: 'Temelde Boşluklar Var',
    desc: 'Önceki sınıflardan gelen işlem veya kavram eksikleri hissediliyor',
    hourFactor: 1.25,
    phaseMix: { foundation: 50, practice: 35, mock: 15 },
  },
  {
    id: 'stuck',
    title: 'Konuyu Biliyor Ama Soruda Takılıyor',
    desc: 'Anlatılınca anlıyor ancak tek başına soru çözerken yöntem bulamıyor',
    hourFactor: 1.1,
    phaseMix: { foundation: 30, practice: 50, mock: 20 },
  },
  {
    id: 'newgen',
    title: 'Orta Düzey, Yeni Nesilde Zorlanıyor',
    desc: 'Klasik soruları çözüyor ama uzun/şekilli sorularda puan kaybediyor',
    hourFactor: 1.0,
    phaseMix: { foundation: 20, practice: 55, mock: 25 },
  },
  {
    id: 'peak',
    title: 'İyi Seviyede, Hız & Zirve İstiyor',
    desc: 'Temeli güçlü; dikkat hatasını sıfırlayıp zor sorularda fark atmak istiyor',
    hourFactor: 0.85,
    phaseMix: { foundation: 10, practice: 45, mock: 45 },
  },
];

export const STUDY_CAPACITIES = [
  { id: 'light', label: 'Haftada 2–3 saat', sub: 'Hafif Ritim', dailyMin: 30, dailyQ: 12 },
  { id: 'balanced', label: 'Haftada 4–6 saat', sub: 'Dengeli Ritim', dailyMin: 45, dailyQ: 20 },
  { id: 'intense', label: 'Haftada 7+ saat', sub: 'Yoğun Ritim', dailyMin: 60, dailyQ: 30 },
];

export const TOPICS_BY_GRADE = {
  '3': ['Doğal Sayılar & Basamak', 'Toplama ve Çıkarma Problemleri', 'Çarpma & Çarpım Tablosu', 'Bölme İşlemi', 'Kesirler', 'Zaman & Paralarımız', 'Geometrik Şekiller'],
  '4': ['Büyük Doğal Sayılar', 'Dört İşlem Problemleri', 'Kesirlerle İşlemler', 'Açılar & Üçgen-Kare', 'Çevre ve Alan Ölçme', 'Zaman ve Sıvı Ölçme'],
  '5': ['Doğal Sayılar & İşlemler', 'Kesirler ve Ondalık Gösterim', 'Yüzdeler', 'Açılar & Üçgen İnşası', 'Dikdörtgen Alan ve Çevre', 'Eşitlik & Dağılma Özelliği'],
  '6': ['Çarpanlar, Katlar & Bölünebilme', 'Kesirler ve Ondalık İşlemler', 'Oran ve Cebirsel İfadeler', 'Paralel Doğrular & Dörtgenler', 'Paralelkenar & Üçgen Alanı', 'Çember, π ve Alan Birimleri'],
  '7': ['Tam Sayılarla İşlemler', 'Rasyonel Sayılar', 'Cebirsel İfadeler & Denklemler', 'Oran-Orantı ve Yüzdeler', 'Daire, Yamuk & Eşkenar Dörtgen', '3B Prizmalar, Açınım ve Hacim'],
  '8': ['Çarpanlar ve Katlar (EBOB-EKOK)', 'Üslü İfadeler', 'Kareköklü İfadeler', 'Veri Analizi & Olasılık', 'Cebirsel İfadeler ve Özdeşlikler', 'Doğrusal Denklemler & Eğim', 'Eşitsizlikler & Üçgenler (Pisagor)', 'Eşlik, Benzerlik & Geometrik Cisimler'],
  '9': ['Sayılar ve Cebirsel Temeller', 'Denklemler ve Eşitsizlikler', 'Üçgenler (Geometri)', 'Veri ve İstatistik', 'Mantık ve Kümeler'],
  '10': ['Sayma ve Olasılık', 'Fonksiyonlar', 'Polinomlar ve Çarpanlara Ayırma', 'İkinci Dereceden Denklemler', 'Dörtgenler ve Çokgenler'],
  '11': ['Trigonometri', 'Analitik Geometri', 'Fonksiyon Uygulamaları', 'Denklem ve Eşitsizlik Sistemleri', 'Çember ve Daire'],
  '12': ['TYT Temel Kavramlar & Sayılar', 'TYT Problemler (Hız/Yaş/Yüzde)', 'Logaritma ve Diziler', 'Limit ve Süreklilik', 'Türev', 'İntegral', 'TYT-AYT Geometri'],
};

export const ERROR_DNA_OPTIONS = [
  {
    id: 'careless',
    title: 'Konuyu anlıyor ama işlem/dikkat hatası yapıyor',
    shortLabel: 'İşlem & Dikkat Hatası',
    diagnosis: 'Kavramı öğrenmesine rağmen son adımda işaret veya işlem dikkati yüzünden kolay puanlar kaçıyor.',
    method: 'Her soruda 2 aşamalı kontrol listesi (verilen kontrolü + son adım sağlaması) ile dikkat hatası sıfırlama.',
  },
  {
    id: 'newgen_block',
    title: 'Uzun yeni nesil soruları görünce tıkanıyor / pes ediyor',
    shortLabel: 'Yeni Nesil Kırılımı',
    diagnosis: 'Soru metni uzadığında hangi bilgiyi nasıl matematiksel modele dönüştüreceğini kestirmekte zorlanıyor.',
    method: 'Soru kökünü 3 parçaya bölme, görsel şema çizme ve kolay-orta-yeni nesil kademeli geçiş tekniği.',
  },
  {
    id: 'time_issue',
    title: 'Sınavda süre yetmiyor, yavaş kalıyor',
    shortLabel: 'Süre Yönetimi',
    diagnosis: 'Soruları çözebilecek bilgiye sahip ancak tek soruda fazla vakit kaybettiği için son sorulara yetişemiyor.',
    method: 'Turlama taktiği, kronometreli 10 soruluk mikro hız turları ve pratik işlem kısayolları.',
  },
  {
    id: 'weak_base',
    title: 'Temel işlem / kesir / denklem altyapısı zayıf',
    shortLabel: 'Temel Altyapı Eksikliği',
    diagnosis: 'Yeni konuyu anlamasını zorlaştıran asıl engel, kesir, tam sayı ve temel denklem reflekslerindeki boşluklar.',
    method: 'Her dersin ilk 15 dakikasında hedefli temel onarım ve görsel modelleme ile kalıcı altyapı kurma.',
  },
  {
    id: 'no_habit',
    title: 'Evde tek başına düzenli çalışma alışkanlığı yok',
    shortLabel: 'Düzenli Çalışma Ritmi',
    diagnosis: 'Ders dışında planlı tekrar yapılmadığı için öğrenilen konular sınav haftasına kadar unutuluyor.',
    method: 'Kısa, ulaşılabilir günlük görevler ve haftalık veli-öğretmen takip çizelgesiyle kalıcı rutin oluşturma.',
  },
];

export const TEMPO_OPTIONS = [
  { id: 'calm', weeklyHours: 1, icon: '🐢', label: 'Sakin Takip', sub: 'Haftada 1 Saat' },
  { id: 'balanced', weeklyHours: 2, icon: '⚡', label: 'Önerilen Denge', sub: 'Haftada 2 Saat', recommended: true },
  { id: 'intensive', weeklyHours: 3, icon: '🚀', label: 'Hızlandırılmış Kamp', sub: 'Haftada 3 Saat' },
];

export function getGradeMeta(gradeId) {
  return CHECKUP_GRADES.find((g) => g.id === String(gradeId)) || CHECKUP_GRADES[5];
}

export function getLevelScaleMeta(gradeId) {
  const g = getGradeMeta(gradeId);
  if (g.group === 'lgs') {
    return { kind: 'lgs_net', label: 'Son Deneme Matematik Neti', targetLabel: 'Hedef LGS Neti', min: 0, max: 20, unit: 'Net', defaultCurrent: 10, defaultTarget: 17 };
  }
  if (g.group === 'yks') {
    return { kind: 'yks_net', label: 'Son TYT/AYT Matematik Neti', targetLabel: 'Hedef YKS Neti', min: 0, max: 40, unit: 'Net', defaultCurrent: 18, defaultTarget: 32 };
  }
  return { kind: 'school_score', label: 'Son Matematik Yazılı Notu', targetLabel: 'Hedef Yazılı Notu', min: 0, max: 100, unit: 'Puan', defaultCurrent: 68, defaultTarget: 92 };
}

/**
 * Seçilen gerçek girdilere göre deterministik Check-Up Raporu & Canlı Ders Saati Planı üretir.
 */
export function buildMathCheckupReport({
  studentName = '',
  gradeId = '8',
  goalId = '',
  durationId = '3m',
  currentScore = 65,
  targetScore = 90,
  unknownScore = false,
  profileId = 'newgen',
  capacityId = 'balanced',
  selectedTopics = [],
  errorDnaIds = [],
  tempoWeeklyHours = 2,
  customDailyMinutes = null,
  customDailyQuestions = null,
}) {
  const grade = getGradeMeta(gradeId);
  const scale = getLevelScaleMeta(gradeId);
  const goals = GOALS_BY_GROUP[grade.group] || GOALS_BY_GROUP.ortaokul;
  const goal = goals.find((x) => x.id === goalId) || goals[0];
  const duration = DURATION_OPTIONS.find((d) => d.id === durationId) || DURATION_OPTIONS[1];
  const profile = STUDENT_PROFILES.find((p) => p.id === profileId) || STUDENT_PROFILES[2];
  const capacity = STUDY_CAPACITIES.find((c) => c.id === capacityId) || STUDY_CAPACITIES[1];

  const fallbackTopics = (TOPICS_BY_GRADE[grade.id] || TOPICS_BY_GRADE['8']).slice(0, 3);
  const topics = selectedTopics.length > 0 ? selectedTopics : fallbackTopics;
  const dnaList = ERROR_DNA_OPTIONS.filter((e) => errorDnaIds.includes(e.id));
  const primaryDna = dnaList[0] || ERROR_DNA_OPTIONS[1];

  // Gerçekçi toplam gereken özel ders saati hesabı
  const gapRatio = unknownScore
    ? 0.35
    : Math.max(0.1, Math.min(0.85, (targetScore - currentScore) / Math.max(1, scale.max)));
  const topicNeedHours = Math.max(6, topics.length * 2.5);
  const rawTotalHours = Math.round(
    (topicNeedHours + gapRatio * 14 + dnaList.length * 1.5) * profile.hourFactor
  );
  const clampedTotalHours = Math.max(8, Math.min(48, rawTotalHours));

  // Seçilen tempoya (1 / 2 / 3 saat) göre hafta ve hedef tarih anlık hesaplanır
  const weeklyHours = Math.max(1, Math.min(3, Number(tempoWeeklyHours) || 2));
  const totalWeeks = Math.max(3, Math.ceil(clampedTotalHours / weeklyHours));
  const totalHours = totalWeeks * weeklyHours;

  const targetDateObj = new Date(Date.now() + totalWeeks * 7 * 24 * 60 * 60 * 1000);
  const estimatedFinishDate = targetDateObj.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // 3 Fazlı Yol Haritası hafta aralıkları (tempoyla canlı değişir!)
  const p1End = Math.max(1, Math.round(totalWeeks * (profile.phaseMix.foundation / 100)));
  const p2End = Math.max(p1End + 1, Math.round(totalWeeks * ((profile.phaseMix.foundation + profile.phaseMix.practice) / 100)));
  const p3End = Math.max(p2End + 1, totalWeeks);

  const phases = [
    {
      num: 1,
      title: 'Temel & Eksik Kapatma',
      weekRange: `Hafta 1–${p1End}`,
      hours: Math.max(2, Math.round(totalHours * (profile.phaseMix.foundation / 100))),
      summary: `${topics.slice(0, 3).join(', ')} konularında eksik kavramları görsel ve mantık temelli örneklerle kalıcı olarak oturtuyoruz.`,
    },
    {
      num: 2,
      title: 'Hata DNA’sına Özel Yöntem & Yeni Nesil',
      weekRange: `Hafta ${p1End + 1}–${p2End}`,
      hours: Math.max(2, Math.round(totalHours * (profile.phaseMix.practice / 100))),
      summary: `${primaryDna.method} ${topics.length > 3 ? `(${topics.slice(3).join(', ')} dahil)` : ''}`.trim(),
    },
    {
      num: 3,
      title: `${grade.group === 'lgs' ? 'LGS' : grade.group === 'yks' ? 'YKS' : 'Yazılı'} Provası & Kalıcılık`,
      weekRange: `Hafta ${p2End + 1}–${p3End}`,
      hours: Math.max(2, totalHours - Math.max(2, Math.round(totalHours * (profile.phaseMix.foundation / 100))) - Math.max(2, Math.round(totalHours * (profile.phaseMix.practice / 100)))),
      summary: `Süreli ${grade.group === 'lgs' || grade.group === 'yks' ? 'deneme' : 'yazılı'} simülasyonları, hız optimizasyonu ve hata defteri tekrarı ile hedef seviyeyi sabitliyoruz.`,
    },
  ];

  // Kişiselleştirilmiş tanı rozeti
  const diagnosisBadge =
    profile.id === 'gaps'
      ? 'Temel Onarım & Özgüven İnşası Adayı'
      : profile.id === 'stuck'
        ? 'Yöntem & Soru Stratejisi Kırılımı Adayı'
        : profile.id === 'peak'
          ? 'Zirve & Hız Optimizasyonu Adayı'
          : 'Potansiyeli Yüksek — Yeni Nesil Kırılım Aşamasında';

  // Halil Hoca'nın 2 cümlelik net teşhisi
  const namePrefix = studentName.trim() ? `${studentName.trim()} için` : `${grade.label} öğrencimiz için`;
  const diagnosisText = `${namePrefix} yaptığımız check-up’ta öncelikli odak alanı ${topics.slice(0, 2).join(' ve ')} olarak öne çıkıyor. ${primaryDna.diagnosis}`;

  // 7 günlük sade çalışma ritmi
  const dailyMinutes = customDailyMinutes ?? capacity.dailyMin;
  const dailyQuestions = customDailyQuestions ?? capacity.dailyQ;
  const weekDays = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const weeklyRhythm = weekDays.map((day, idx) => {
    const t = topics[idx % topics.length];
    if (day === 'Pazar') {
      return { day, focus: 'Haftalık Mini Tekrar & Hata Kontrolü', minutes: Math.max(20, Math.round(dailyMinutes * 0.7)), questions: Math.max(8, Math.round(dailyQuestions * 0.6)) };
    }
    return {
      day,
      focus: idx % 2 === 0 ? `${t} — Konu Pekiştirme` : `${t} — Hedefli Soru Pratiği`,
      minutes: dailyMinutes,
      questions: dailyQuestions,
    };
  });

  // WhatsApp hazır mesajı
  const scoreSummary = unknownScore
    ? 'Henüz net/yazılı verisi yok'
    : `${currentScore} ${scale.unit} → Hedef: ${targetScore}+ ${scale.unit}`;
  const whatsappMessage = [
    `Merhaba Halil Hocam, web sitenizdeki Matematik Check-Up sonucumu paylaşmak istiyorum:`,
    studentName.trim() ? `• Öğrenci: ${studentName.trim()}` : null,
    `• Sınıf: ${grade.label}`,
    `• Ana Hedef: ${goal.title} (${duration.label})`,
    `• Mevcut → Hedef: ${scoreSummary}`,
    `• Zorlanılan Konular: ${topics.join(', ')}`,
    dnaList.length > 0 ? `• Puan Kaybı Nedeni: ${dnaList.map((d) => d.shortLabel).join(', ')}` : null,
    `• Seçilen Ders Temposu: Haftada ${weeklyHours} saat × ${totalWeeks} hafta = Toplam ${totalHours} saat`,
    `• Günlük Bireysel Ritim: ${dailyMinutes} dk / ${dailyQuestions} soru`,
    `15 dakikalık ücretsiz ön görüşme için müsait saatinizi öğrenebilir miyim?`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    studentName: studentName.trim(),
    grade,
    scale,
    goal,
    duration,
    profile,
    capacity,
    topics,
    dnaList,
    diagnosisBadge,
    diagnosisText,
    scoreSummary,
    currentScore: unknownScore ? null : currentScore,
    targetScore,
    unknownScore,
    weeklyHours,
    totalWeeks,
    totalHours,
    estimatedFinishDate,
    phaseMix: profile.phaseMix,
    phases,
    dailyMinutes,
    dailyQuestions,
    weeklyRhythm,
    whatsappMessage,
  };
}
