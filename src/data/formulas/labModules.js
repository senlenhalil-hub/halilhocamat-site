/**
 * 2026–2027 MEB / TYMM Uyumlu 24 Etkileşimli Matematik Laboratuvarı Modülü
 * - 5., 6., 7. Sınıflar: Türkiye Yüzyılı Maarif Modeli (TYMM 2026–2027)
 * - 8. Sınıf: 2018 MEB / LGS Programı
 */

const PI_APPROX = 3;

const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

export const LAB_MODULES = [
  /* ==========================================================================
   * 5. SINIF — TYMM (5 Modül)
   * ========================================================================== */
  {
    id: 'lab-5-angles',
    grade: 5,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.5.3.3–4',
    outcomeName: 'Açıları Ölçme, Sınıflandırma ve Açı İlişkileri',
    title: 'Dinamik Açıölçer & Kesişen Doğrular',
    subtitle: '0°–360° ışını sürükle; dar, dik, geniş, doğru, tam ve tümler/bütünler açıları keşfet.',
    is3D: false,
    visualType: 'protractor_angles',
    formulaLatex: '\\text{Tümler: } \\alpha + \\beta = 90^\\circ,\\quad \\text{Bütünler: } \\alpha + \\beta = 180^\\circ',
    defaultParams: { angle: 55 },
    defaultExtra: { showComplementary: true },
    sliders: [
      { key: 'angle', label: 'Açı Ölçüsü', symbol: 'α', unit: '°', min: 0, max: 360, step: 5 },
    ],
    proofLabel: 'Kesişen Doğrular & Ters Açıları Göster',
    computeAlgebra: ({ angle }) => {
      const a = Number(angle);
      const kind =
        a === 0 || a === 360
          ? 'Tam / Sıfır Açı'
          : a < 90
            ? 'Dar Açı'
            : a === 90
              ? 'Dik Açı'
              : a < 180
                ? 'Geniş Açı'
                : a === 180
                  ? 'Doğru Açı'
                  : 'Tam Açıya Tamamlanan (Refleks)';
      const comp = a <= 90 ? `${90 - a}^\\circ` : '\\text{Yok } (>90^\\circ)';
      const supp = a <= 180 ? `${180 - a}^\\circ` : '\\text{Yok } (>180^\\circ)';
      return {
        symbolic: '\\text{Açı Türü ve İlişkileri } (\\alpha)',
        substituted: `\\alpha = ${a}^\\circ \\implies \\text{Tümler: } ${comp},\\; \\text{Bütünler: } ${supp}`,
        result: `\\text{Sınıf: } \\mathbf{${kind}}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Tümleri 35° olan dar açıyı oluştur.',
        hint: 'Tümler iki açının toplamı 90° eder: 90° − 35° = ?',
        check: ({ angle }) => Number(angle) === 55,
      },
      {
        id: 'm2',
        prompt: 'Bütünleri 40° olan geniş açıyı kur.',
        hint: 'Bütünler iki açının toplamı 180° eder: 180° − 40° = ?',
        check: ({ angle }) => Number(angle) === 140,
      },
      {
        id: 'm3',
        prompt: 'Tam bir dik açı (90°) elde et.',
        hint: 'Işını tam yukarı (90°) konumuna getir.',
        check: ({ angle }) => Number(angle) === 90,
      },
    ],
    halilHocaNote: 'Tümler 2 heceli (90°), Bütünler 3 heceli (180°) — asla karıştırma!',
    examTrap: 'Geniş açının tümleri olmaz çünkü 90°’den büyüktür.',
  },
  {
    id: 'lab-5-two-circles-triangle',
    grade: 5,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.5.3.7',
    outcomeName: 'Çember Yardımıyla Üçgen İnşası',
    title: 'Kesişen İki Çemberle Üçgen İnşası',
    subtitle: 'İki çemberin yarıçapını sürükleyerek çeşitkenar, ikizkenar ve eşkenar üçgen inşa et.',
    is3D: false,
    visualType: 'two_circles_triangle',
    formulaLatex: '|r_1 - r_2| < d < r_1 + r_2',
    defaultParams: { d: 6, r1: 5, r2: 5 },
    sliders: [
      { key: 'd', label: 'Taban Uzaklığı', symbol: 'd', unit: 'cm', min: 3, max: 9, step: 1 },
      { key: 'r1', label: 'Sol Yarıçap', symbol: 'r₁', unit: 'cm', min: 2, max: 8, step: 1 },
      { key: 'r2', label: 'Sağ Yarıçap', symbol: 'r₂', unit: 'cm', min: 2, max: 8, step: 1 },
    ],
    proofLabel: 'Çember Yaylarını Vurgula',
    computeAlgebra: ({ d, r1, r2 }) => {
      const valid = r1 + r2 > d && Math.abs(r1 - r2) < d;
      const type = !valid
        ? 'Çemberler Kesişmiyor (Üçgen Oluşmaz)'
        : d === r1 && r1 === r2
          ? 'Eşkenar Üçgen'
          : d === r1 || d === r2 || r1 === r2
            ? 'İkizkenar Üçgen'
            : 'Çeşitkenar Üçgen';
      return {
        symbolic: '|r_1 - r_2| < d < r_1 + r_2',
        substituted: `${Math.abs(r1 - r2)} < ${d} < ${r1 + r2}`,
        result: `\\text{Sonuç: } \\mathbf{${type}}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Tüm kenarları 6 cm olan bir eşkenar üçgen inşa et.',
        hint: 'Taban d = 6 cm iken iki çemberin yarıçapını da 6 cm yap.',
        check: ({ d, r1, r2 }) => d === 6 && r1 === 6 && r2 === 6,
      },
      {
        id: 'm2',
        prompt: 'Tabanı 8 cm, yan kenarları eşit (ikizkenar) ama eşkenar olmayan bir üçgen kur.',
        hint: 'd = 8 seç; r₁ = r₂ olsun ama toplamları 8’den büyük ve 8’e eşit olmasın (ör. 5 ve 5).',
        check: ({ d, r1, r2 }) => d === 8 && r1 === r2 && r1 !== 8 && r1 + r2 > d,
      },
    ],
    halilHocaNote: 'Çemberlerin kesiştiği nokta, iki merkeze tam yarıçap kadar uzaktır — pergelin sırrı budur!',
    examTrap: 'r₁ + r₂ = d olursa çemberler yalnızca teğet olur, üçgen oluşmaz.',
  },
  {
    id: 'lab-5-rect-area-perim',
    grade: 5,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.5.4.1–3',
    outcomeName: 'Dikdörtgenin Alanı ve Çevresi İlişkisi',
    title: 'Dikdörtgen Alan–Çevre Keşif Tahtası',
    subtitle: 'Birim kare ızgarada aynı alanlı ama farklı çevreli (ve aynı çevreli–farklı alanlı) dikdörtgenleri keşfet.',
    is3D: false,
    visualType: 'rect_area_perimeter',
    formulaLatex: '\\text{Alan} = a \\cdot b,\\quad \\text{Çevre} = 2(a + b)',
    defaultParams: { a: 6, b: 4 },
    sliders: [
      { key: 'a', label: 'Uzunluk', symbol: 'a', unit: 'br', min: 1, max: 9, step: 1 },
      { key: 'b', label: 'Genişlik', symbol: 'b', unit: 'br', min: 1, max: 6, step: 1 },
    ],
    proofLabel: 'Aynı Alan / Farklı Çevre Tablosunu Vurgula',
    computeAlgebra: ({ a, b }) => ({
      symbolic: 'A = a \\cdot b,\\quad \\text{Ç} = 2(a + b)',
      substituted: `A = ${a} \\cdot ${b},\\quad \\text{Ç} = 2(${a} + ${b})`,
      result: `A = ${a * b}\\text{ br}^2,\\quad \\text{Ç} = ${2 * (a + b)}\\text{ br}`,
    }),
    missions: [
      {
        id: 'm1',
        prompt: 'Alanı 24 br² olan en küçük çevreli dikdörtgeni kur.',
        hint: 'Kenarlar birbirine ne kadar yakınsa çevre o kadar küçülür (24 = 6 × 4).',
        check: ({ a, b }) => a * b === 24 && 2 * (a + b) === 20,
      },
      {
        id: 'm2',
        prompt: 'Çevresi 16 br olan en büyük alanlı şekli (kareyi) kur.',
        hint: '2(a+b) = 16 ise a+b = 8; çarpımın en büyük olması için a = b = 4 seç.',
        check: ({ a, b }) => a === 4 && b === 4,
      },
    ],
    halilHocaNote: 'Aynı çevrede en büyük alanı daima KARE (kenarları en yakın dikdörtgen) verir.',
    examTrap: 'Alan eşitse çevre de eşit olmak zorunda değildir; 1×12 ile 3×4’ün alanları aynı, çevreleri farklıdır.',
  },
  {
    id: 'lab-5-distributive-balance',
    grade: 5,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.5.2.1',
    outcomeName: 'Eşitliğin Korunumu ve Dağılma Özelliği',
    title: 'Eşitliğin Korunumu & Dağılma Alan Modeli',
    subtitle: 'a(b + c) = ab + ac renkli dikdörtgen bölme ve iki kefeli eşitlik terazisiyle cebirin temelini keşfet.',
    is3D: false,
    visualType: 'distributive_balance',
    formulaLatex: 'a \\cdot (b + c) = a \\cdot b + a \\cdot c',
    defaultParams: { a: 4, b: 5, c: 3 },
    sliders: [
      { key: 'a', label: 'Ortak Çarpan', symbol: 'a', unit: 'br', min: 2, max: 6, step: 1 },
      { key: 'b', label: 'Birinci Parça', symbol: 'b', unit: 'br', min: 1, max: 7, step: 1 },
      { key: 'c', label: 'İkinci Parça', symbol: 'c', unit: 'br', min: 1, max: 6, step: 1 },
    ],
    proofLabel: 'İki Dikdörtgene Ayır (Dağılma İspatı)',
    computeAlgebra: ({ a, b, c }) => ({
      symbolic: 'a \\cdot (b + c) = a \\cdot b + a \\cdot c',
      substituted: `${a} \\cdot (${b} + ${c}) = ${a} \\cdot ${b} + ${a} \\cdot ${c}`,
      result: `${a * (b + c)} = ${a * b} + ${a * c} = ${a * (b + c)}`,
    }),
    missions: [
      {
        id: 'm1',
        prompt: 'Toplam alanı 36 br² olan ve ortak çarpanı a = 4 olan bir dağılma modeli kur.',
        hint: '4 × (b + c) = 36 olması için b + c = 9 olmalı (ör. b = 5, c = 4).',
        check: ({ a, b, c }) => a === 4 && b + c === 9,
      },
      {
        id: 'm2',
        prompt: 'İki renkli parçanın alanları birbirine eşit (ab = ac) ve toplamı 30 br² olsun.',
        hint: 'a = 5, b = 3, c = 3 veya a = 3, b = 5, c = 5 deneyebilirsin.',
        check: ({ a, b, c }) => b === c && a * (b + c) === 30,
      },
    ],
    halilHocaNote: 'Dikdörtgeni ortadan kestiğinde toplam alan değişmez; bu dağılma özelliğinin geometrik kanıtıdır.',
    examTrap: 'a(b + c) açılırken a yalnızca b ile değil, c ile de çarpılır.',
  },
  {
    id: 'lab-5-fraction-percent',
    grade: 5,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.5.1',
    outcomeName: 'Kesir, Ondalık Gösterim ve Yüzde İlişkisi',
    title: 'Kesir–Ondalık–Yüzde Birim Bütün',
    subtitle: 'Senkron kesir şeridi ve 10×10 yüzlük ızgarayla aynı miktarın 3 farklı gösterimini gör.',
    is3D: false,
    visualType: 'fraction_decimal_percent',
    formulaLatex: '\\frac{p}{q} = \\text{Ondalık} = \\%\\text{Yüzde}',
    defaultParams: { num: 3, den: 4 },
    sliders: [
      { key: 'den', label: 'Payda (Bölüm)', symbol: 'q', unit: 'parça', min: 2, max: 20, step: 1 },
      { key: 'num', label: 'Pay (Seçilen)', symbol: 'p', unit: 'parça', min: 1, max: 20, step: 1 },
    ],
    proofLabel: '10×10 Yüzlük Izgarayla Eşle',
    computeAlgebra: ({ num, den }) => {
      const safeNum = Math.min(num, den);
      const dec = round2(safeNum / den);
      const pct = round1((safeNum / den) * 100);
      return {
        symbolic: '\\frac{p}{q} = \\text{Ondalık} = \\%\\text{Yüzde}',
        substituted: `\\frac{${safeNum}}{${den}} = ${dec.toString().replace('.', ',')}`,
        result: `\\%${pct.toString().replace('.', ',')}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Tam %75’e karşılık gelen bir kesir oluştur.',
        hint: '3/4, 6/8, 9/12 veya 15/20 kesirlerinden birini seç.',
        check: ({ num, den }) => Math.abs((Math.min(num, den) / den) * 100 - 75) < 0.01,
      },
      {
        id: 'm2',
        prompt: '0,40 (%40) değerini gösteren bir kesir kur.',
        hint: '2/5, 4/10, 6/15 veya 8/20 kesirlerinden birini kur.',
        check: ({ num, den }) => Math.abs((Math.min(num, den) / den) * 100 - 40) < 0.01,
      },
    ],
    halilHocaNote: 'Paydayı 100’e genişletebiliyorsan yüzdeyi anında okuyabilirsin: 3/4 = 75/100 = %75.',
    examTrap: 'Pay, paydadan büyükse (%100’ü geçer) bileşik kesir olur.',
  },

  /* ==========================================================================
   * 6. SINIF — TYMM (5 Modül)
   * ========================================================================== */
  {
    id: 'lab-6-parallel-quads',
    grade: 6,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.6.3.1–3',
    outcomeName: 'Paralel Doğrular ve Köşegenlerden Dörtgen İnşası',
    title: 'Paralel Doğrular & Köşegenden Dörtgen İnşası',
    subtitle: 'Z–U–M açılarını incele; birbirini ortalayan iki köşegenle paralelkenar → dikdörtgen → eşkenar dörtgen → kare üret.',
    is3D: false,
    visualType: 'parallel_diagonals_quad',
    formulaLatex: '\\text{Köşegenler: } e,\\; f,\\quad \\text{Aradaki Açı: } \\theta',
    defaultParams: { e: 8, f: 6, theta: 65 },
    sliders: [
      { key: 'e', label: '1. Köşegen', symbol: 'e', unit: 'br', min: 4, max: 10, step: 1 },
      { key: 'f', label: '2. Köşegen', symbol: 'f', unit: 'br', min: 4, max: 10, step: 1 },
      { key: 'theta', label: 'Köşegen Açısı', symbol: 'θ', unit: '°', min: 30, max: 90, step: 5 },
    ],
    proofLabel: 'Paralel Doğrular & Z–U Açısını Göster',
    computeAlgebra: ({ e, f, theta }) => {
      const equalDiag = e === f;
      const perp = theta === 90;
      const quad =
        equalDiag && perp
          ? 'Kare'
          : equalDiag
            ? 'Dikdörtgen'
            : perp
              ? 'Eşkenar Dörtgen'
              : 'Paralelkenar';
      return {
        symbolic: 'e \\text{ ve } f \\text{ birbirini ortalar } (\\theta)',
        substituted: `e = ${e}\\text{ br},\\; f = ${f}\\text{ br},\\; \\theta = ${theta}^\\circ`,
        result: `\\text{Oluşan Dörtgen: } \\mathbf{${quad}}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Köşegenleri dik kesişen ama kare olmayan bir Eşkenar Dörtgen oluştur.',
        hint: 'θ = 90° yap, e ve f uzunluklarını farklı seç.',
        check: ({ e, f, theta }) => theta === 90 && e !== f,
      },
      {
        id: 'm2',
        prompt: 'Köşegenleri eşit ve dik kesişen bir Kare oluştur.',
        hint: 'e = f ve θ = 90° olmalı.',
        check: ({ e, f, theta }) => theta === 90 && e === f,
      },
    ],
    halilHocaNote: 'Köşegenler eşitse açılar 90° olur (Dikdörtgen); köşegenler dikse kenarlar eşit olur (Eşkenar Dörtgen); ikisi birden varsa KARE!',
    examTrap: 'Eşkenar dörtgenin köşegenleri dik kesişir ama eşit olmak zorunda değildir.',
  },
  {
    id: 'lab-6-para-tri-area',
    grade: 6,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.6.4.2',
    outcomeName: 'Paralelkenar ve Üçgenin Alan Bağıntısı',
    title: 'Dikdörtgenden Paralelkenar & Üçgen Alanı',
    subtitle: 'Sol üçgeni sağa kaydırarak dikdörtgene dönüştür; tepe noktasını paralel doğru boyunca sürükle, alanın değişmediğini gör.',
    is3D: false,
    visualType: 'parallelogram_triangle_area',
    formulaLatex: 'A_{\\text{paralelkenar}} = a \\cdot h,\\quad A_{\\text{üçgen}} = \\frac{a \\cdot h}{2}',
    defaultParams: { a: 7, h: 4, skew: 2 },
    defaultExtra: { shapeMode: 'parallelogram' },
    sliders: [
      { key: 'a', label: 'Taban', symbol: 'a', unit: 'br', min: 3, max: 10, step: 1 },
      { key: 'h', label: 'Yükseklik', symbol: 'h', unit: 'br', min: 2, max: 7, step: 1 },
      { key: 'skew', label: 'Tepe Kayması', symbol: 's', unit: 'br', min: -3, max: 5, step: 1 },
    ],
    proofLabel: 'Kes-Kaydır Dikdörtgen İspatı',
    computeAlgebra: ({ a, h }, extra) => {
      const isTri = extra?.shapeMode === 'triangle';
      if (isTri) {
        return {
          symbolic: 'A_{\\text{üçgen}} = \\frac{a \\cdot h}{2}',
          substituted: `A = \\frac{${a} \\cdot ${h}}{2}`,
          result: `A = ${round1((a * h) / 2)}\\text{ br}^2`,
        };
      }
      return {
        symbolic: 'A_{\\text{paralelkenar}} = a \\cdot h',
        substituted: `A = ${a} \\cdot ${h}`,
        result: `A = ${a * h}\\text{ br}^2`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Paralelkenarın alanını 28 br² yap ve Kes-Kaydır ispatını aç.',
        hint: 'a = 7, h = 4 seç (veya çarpımı 28 olan kenarlar).',
        check: ({ a, h }, extra) => (extra?.shapeMode || 'parallelogram') === 'parallelogram' && a * h === 28,
      },
      {
        id: 'm2',
        prompt: 'Üçgen moduna geçip tepeyi dışarı kaydırarak (s < 0) geniş açılı üçgende alanın 18 br² olmasını sağla.',
        hint: 'Üçgen modunda s < 0 ve a × h = 36 yap (ör. a = 9, h = 4).',
        check: ({ a, h, skew }, extra) => extra?.shapeMode === 'triangle' && skew < 0 && (a * h) / 2 === 18,
      },
    ],
    halilHocaNote: 'Taban ve yükseklik aynı kaldıkça tepeyi paralel doğru boyunca nereye kaydırırsan kaydır ALAN DEĞİŞMEZ.',
    examTrap: 'Geniş açılı üçgende yükseklik üçgenin DIŞINA iner; yan kenarı yükseklik sanma!',
  },
  {
    id: 'lab-6-pi-wheel',
    grade: 6,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.6.4.4–6',
    outcomeName: 'Çemberin Çevresi, π Sayısı ve Merkez Açı–Yay İlişkisi',
    title: 'π Keşif Tekerleği & Merkez Açı–Yay',
    subtitle: 'Çemberi sayı doğrusu üstünde yuvarlayarak Ç / d ≈ 3,14 oranını ölç ve merkez açıya göre yay uzunluğunu gör.',
    is3D: false,
    visualType: 'pi_wheel_arc',
    formulaLatex: '\\text{Ç} = 2\\pi r = \\pi d,\\quad \\text{Yay} = 2\\pi r \\cdot \\frac{\\alpha}{360^\\circ}',
    defaultParams: { r: 3, roll: 100, alpha: 120 },
    sliders: [
      { key: 'r', label: 'Yarıçap', symbol: 'r', unit: 'cm', min: 1, max: 6, step: 1 },
      { key: 'roll', label: 'Tekerlek Yuvarlanma', symbol: 'tur', unit: '%', min: 0, max: 100, step: 5 },
      { key: 'alpha', label: 'Merkez Açı', symbol: 'α', unit: '°', min: 30, max: 360, step: 15 },
    ],
    proofLabel: 'Tam Tur Yuvarla (Ç / d ≈ 3,14)',
    computeAlgebra: ({ r, alpha }) => {
      const d = 2 * r;
      const circExact = round2(Math.PI * d);
      const arcPi3 = round2(2 * PI_APPROX * r * (alpha / 360));
      return {
        symbolic: '\\frac{\\text{Ç}}{d} = \\pi \\approx 3{,}14,\\quad \\text{Yay} = 2\\pi r \\cdot \\frac{\\alpha}{360^\\circ}',
        substituted: `\\frac{${circExact}}{${d}} \\approx 3{,}14,\\quad \\text{Yay } (\\pi=3) = 2 \\cdot 3 \\cdot ${r} \\cdot \\frac{${alpha}^\\circ}{360^\\circ}`,
        result: `\\text{Ç} \\approx ${circExact}\\text{ cm},\\quad \\text{Yay} = ${arcPi3}\\text{ cm}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Tekerleği %100 yuvarlayarak çapı 8 cm olan çemberin çevresini ölç.',
        hint: 'Çap d = 8 cm için yarıçap r = 4 cm ve yuvarlanma %100 olmalı.',
        check: ({ r, roll }) => r === 4 && roll === 100,
      },
      {
        id: 'm2',
        prompt: 'r = 6 cm iken (π = 3) yay uzunluğunu 12 cm yapan merkez açıyı bul.',
        hint: 'Tam çevre 36 cm; 12 cm bunun 1/3’üdür → α = 120°.',
        check: ({ r, alpha }) => r === 6 && alpha === 120,
      },
    ],
    halilHocaNote: 'Çember ne kadar büyürse büyüsün 1 tam turda her zaman çapının yaklaşık 3,14 katı kadar yol alır.',
    examTrap: 'Soruda yarıçap (r) mı yoksa çap (d = 2r) mı verildiğini mutlaka altını çizerek kontrol et.',
  },
  {
    id: 'lab-6-area-units',
    grade: 6,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.6.4.1',
    outcomeName: 'Alan Ölçme Birimleri Arasındaki İlişki',
    title: 'Alan Birimleri 100× Görsel Merdiveni',
    subtitle: '1 m² karenin neden 10 değil 10×10 = 100 dm² olduğunu birim kare bölünmesiyle gör.',
    is3D: false,
    visualType: 'area_units_100x',
    formulaLatex: '1\\text{ m}^2 = 10\\text{ dm} \\times 10\\text{ dm} = 100\\text{ dm}^2',
    defaultParams: { sideM: 1, split: 10 },
    sliders: [
      { key: 'sideM', label: 'Kare Kenarı', symbol: 'a', unit: 'm', min: 1, max: 3, step: 1 },
      { key: 'split', label: 'Alt Bölünme', symbol: 'n', unit: '×', min: 1, max: 10, step: 1 },
    ],
    proofLabel: '10×10 = 100 Alt Kareye Böl',
    computeAlgebra: ({ sideM, split }) => {
      const m2 = sideM * sideM;
      const dm2 = m2 * 100;
      const cm2 = dm2 * 100;
      return {
        symbolic: 'A_{\\text{dm}^2} = A_{\\text{m}^2} \\times 100',
        substituted: `${m2}\\text{ m}^2 \\times 100 \\quad (${split}\\times${split} = ${split * split}\\text{ bölme})`,
        result: `${dm2}\\text{ dm}^2 = ${cm2.toLocaleString('tr-TR')}\\text{ cm}^2`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: '1 m² kareyi tam 10×10 = 100 dm² alt karelere böl.',
        hint: 'a = 1 m ve n = 10 seç.',
        check: ({ sideM, split }) => sideM === 1 && split === 10,
      },
      {
        id: 'm2',
        prompt: '400 dm² alana sahip kareyi oluştur.',
        hint: '400 dm² = 4 m² → kenar a = 2 m olmalı.',
        check: ({ sideM }) => sideM === 2,
      },
    ],
    halilHocaNote: 'Uzunlukta her basamak ×10, alanda iki boyut olduğu için her basamak 10×10 = ×100 büyür.',
    examTrap: '1 m = 10 dm diye 1 m² = 10 dm² yazmak en sık yapılan hatadır!',
  },
  {
    id: 'lab-6-pattern-algebra',
    grade: 6,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.6.2.1–2',
    outcomeName: 'Örüntüler ve Cebirsel İfadeler',
    title: 'Şekil Örüntüsü → Tablo → Cebirsel Kural',
    subtitle: 'Adım n arttıkça büyüyen geometrik örüntüyü gözlemle ve genel terim kuralını (an + b) doğrula.',
    is3D: false,
    visualType: 'shape_pattern_algebra',
    formulaLatex: 'T_n = d \\cdot n + c',
    defaultParams: { n: 4, diff: 3, offset: 1 },
    sliders: [
      { key: 'n', label: 'Adım Sayısı', symbol: 'n', unit: '. adım', min: 1, max: 8, step: 1 },
      { key: 'diff', label: 'Artış Miktarı', symbol: 'd', unit: 'kare', min: 1, max: 5, step: 1 },
      { key: 'offset', label: 'Sabit Parça', symbol: 'c', unit: 'kare', min: 0, max: 4, step: 1 },
    ],
    proofLabel: 'Sabit ve Büyüyen Parçaları Renklendir',
    computeAlgebra: ({ n, diff, offset }) => {
      const val = diff * n + offset;
      const rule = offset === 0 ? `${diff}n` : `${diff}n + ${offset}`;
      return {
        symbolic: `T_n = ${rule}`,
        substituted: `T_{${n}} = ${diff} \\cdot ${n}${offset ? ` + ${offset}` : ''}`,
        result: `T_{${n}} = ${val}\\text{ kare}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Genel terimi 3n + 2 olan örüntünün 5. adımını (17 kare) oluştur.',
        hint: 'd = 3, c = 2 ve n = 5 seç.',
        check: ({ n, diff, offset }) => diff === 3 && offset === 2 && n === 5,
      },
      {
        id: 'm2',
        prompt: 'Her adımda 4 artan ve 1. adımı 5 olan örüntüyü kur (4n + 1).',
        hint: 'd = 4 ve c = 1 seç.',
        check: ({ diff, offset }) => diff === 4 && offset === 1,
      },
    ],
    halilHocaNote: 'Kuralı bulmak için artış miktarını n ile çarp, sonra 1. adıma ulaşmak için gereken sayıyı ekle/çıkar.',
    examTrap: 'Artış miktarı sabit değilse kural dn + c şeklinde doğrusal olmaz.',
  },

  /* ==========================================================================
   * 7. SINIF — TYMM (6 Modül; İlk 3'ü Gerçek 3B WebGL)
   * ========================================================================== */
  {
    id: 'lab-7-unit-cubes-3d',
    grade: 7,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.7.4.1',
    outcomeName: 'Birim Küplerle Oluşturulan Yapıların Farklı Yönlerden Görünümleri',
    title: '3B Birim Küp Atölyesi & Görünümler',
    subtitle: '3B sahnede tıklayarak küp ekle/sil; Önden, Üstten ve Sağdan 2B izdüşümlerin anlık değişimini izle.',
    is3D: true,
    visualType: 'unit_cubes_3d',
    formulaLatex: 'V = \\text{Toplam Birim Küp Sayısı}',
    defaultParams: {},
    defaultExtra: {
      cubes: [
        [0, 0, 0],
        [1, 0, 0],
        [2, 0, 0],
        [0, 1, 0],
        [1, 0, 1],
      ],
    },
    sliders: [],
    proofLabel: 'L-Şekli Hazır Yapıyı Yükle',
    computeAlgebra: (_, extra) => {
      const cubes = Array.isArray(extra?.cubes) ? extra.cubes : [];
      const topSet = new Set(cubes.map((c) => `${c[0]},${c[2]}`));
      const frontSet = new Set(cubes.map((c) => `${c[0]},${c[1]}`));
      return {
        symbolic: 'V = \\text{Birim Küp Sayısı}',
        substituted: `\\text{Taban İz} = ${topSet.size}\\text{ br}^2,\\; \\text{Ön İz} = ${frontSet.size}\\text{ br}^2`,
        result: `V = ${cubes.length}\\text{ br}^3`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Sahnede küp ekleyerek toplam 8 birim küplük bir yapı kur.',
        hint: 'Üstteki "+ Küp Ekle" seçiliyken küplerin veya tabanın üzerine tıkla.',
        check: (_, extra) => (extra?.cubes?.length || 0) === 8,
      },
      {
        id: 'm2',
        prompt: 'En az 3 kat yüksekliğinde (y = 2) bir kule oluştur.',
        hint: 'Bir küpün üst yüzeyine iki kez tıklayarak 3 katlı kule yap.',
        check: (_, extra) => (extra?.cubes || []).some((c) => c[1] >= 2),
      },
    ],
    halilHocaNote: 'Üstten görünümdeki her karenin içine o sütundaki küp sayısını yazarsan hacmi anında bulursun.',
    examTrap: 'Önden bakarken arkada gizli kalan küpler görünümde ayrı kare oluşturmaz ama hacme eklenir.',
  },
  {
    id: 'lab-7-rect-prism-net-3d',
    grade: 7,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.7.4.2',
    outcomeName: 'Dikdörtgenler Prizmasının Açınımı ve Yüzey Alanı',
    title: '3B Dikdörtgenler Prizması: Çoklu Açınım & Yüzey Alanı',
    subtitle: '2 farklı açınım kesimini %0–%100 menteşeli katla; karşılıklı eş yüzlerin renk kodlu yüzey alanını canlı hesapla.',
    is3D: true,
    visualType: 'rect_prism_net_3d',
    formulaLatex: 'Y_A = 2(a\\cdot b + a\\cdot c + b\\cdot c)',
    defaultParams: { a: 4, b: 3, c: 2 },
    defaultExtra: { netLayout: 'cross' },
    sliders: [
      { key: 'a', label: 'Uzunluk', symbol: 'a', unit: 'cm', min: 2, max: 7, step: 1 },
      { key: 'b', label: 'Genişlik', symbol: 'b', unit: 'cm', min: 2, max: 6, step: 1 },
      { key: 'c', label: 'Yükseklik', symbol: 'c', unit: 'cm', min: 1, max: 6, step: 1 },
    ],
    proofLabel: 'Açınımı Tam Aç / Kapat',
    computeAlgebra: ({ a, b, c }) => {
      const ab = a * b;
      const ac = a * c;
      const bc = b * c;
      const ya = 2 * (ab + ac + bc);
      return {
        symbolic: 'Y_A = 2(a\\cdot b + a\\cdot c + b\\cdot c)',
        substituted: `Y_A = 2(${a}\\cdot${b} + ${a}\\cdot${c} + ${b}\\cdot${c}) = 2(${ab} + ${ac} + ${bc})`,
        result: `Y_A = ${ya}\\text{ cm}^2`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Yüzey alanı 54 cm² olan bir KÜP oluştur.',
        hint: 'Küpün 6 eş yüzü vardır: 54 / 6 = 9 → a = b = c = 3 cm.',
        check: ({ a, b, c }) => a === 3 && b === 3 && c === 3,
      },
      {
        id: 'm2',
        prompt: 'Yüzey alanı 52 cm² olan (a = 4, b = 3) dikdörtgenler prizmasını kur.',
        hint: '2(12 + 4c + 3c) = 52 → 12 + 7c = 26 → c = 2 cm.',
        check: ({ a, b, c }) => a === 4 && b === 3 && c === 2,
      },
    ],
    halilHocaNote: 'Prizmada 3 çift karşılıklı eş yüz vardır; her rengin alanını toplayıp 2 ile çarp.',
    examTrap: 'Üstü açık bir kutu sorulursa üst tabanı (a·b) bir kez çıkarmayı unutma!',
  },
  {
    id: 'lab-7-volume-fill-3d',
    grade: 7,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.7.4.3–5',
    outcomeName: 'Dikdörtgenler Prizmasının Hacmi ve Sıvı Ölçme (1 dm³ = 1 L)',
    title: '3B Hacim Doldurma & 1 dm³ = 1 L Laboratuvarı',
    subtitle: 'Katman katman birim küp doldurarak Taban × Yükseklik mantığını ve 1 dm³ = 1 Litre eşitliğini keşfet.',
    is3D: true,
    visualType: 'volume_fill_3d',
    formulaLatex: 'V = a \\cdot b \\cdot c,\\quad 1\\text{ dm}^3 = 1\\text{ L}',
    defaultParams: { a: 4, b: 3, c: 2 },
    defaultExtra: { literMode: false, fillProgress: 1 },
    sliders: [
      { key: 'a', label: 'Uzunluk', symbol: 'a', unit: 'dm', min: 1, max: 6, step: 1 },
      { key: 'b', label: 'Genişlik', symbol: 'b', unit: 'dm', min: 1, max: 5, step: 1 },
      { key: 'c', label: 'Yükseklik', symbol: 'c', unit: 'dm', min: 1, max: 5, step: 1 },
    ],
    proofLabel: 'Katmanlı Dolum Kontrolünü Aç',
    computeAlgebra: ({ a, b, c }) => {
      const v = a * b * c;
      const ya = 2 * (a * b + a * c + b * c);
      return {
        symbolic: 'V = A_{\\text{taban}} \\cdot h = a \\cdot b \\cdot c',
        substituted: `V = (${a} \\cdot ${b}) \\cdot ${c} = ${a * b} \\cdot ${c}`,
        result: `V = ${v}\\text{ dm}^3 = ${v}\\text{ L}\\quad (Y_A = ${ya}\\text{ dm}^2)`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Hacmi 24 dm³ (24 L) olan en küçük yüzey alanlı prizmayı kur.',
        hint: 'Ayrıtlar birbirine en yakın olmalı: 4 × 3 × 2 = 24 (Y_A = 52).',
        check: ({ a, b, c }) => a * b * c === 24 && 2 * (a * b + a * c + b * c) === 52,
      },
      {
        id: 'm2',
        prompt: 'Tam 27 Litre su alan küp biçiminde bir akvaryum oluştur.',
        hint: 'a = b = c = 3 dm seç (3 × 3 × 3 = 27 dm³ = 27 L).',
        check: ({ a, b, c }) => a === 3 && b === 3 && c === 3,
      },
    ],
    halilHocaNote: 'Hacim = 1. kattaki küp sayısı (a·b) × kat sayısı (c). 1 dm³ tam olarak 1 Litre su alır!',
    examTrap: '2026–2027 TYMM’de prizma hacmi 7. sınıftadır; cm³’ten dm³’e geçerken 1000’e bölünür.',
  },
  {
    id: 'lab-7-reflection-bisector',
    grade: 7,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.7.3.1–2',
    outcomeName: 'Yansıma Dönüşümü, Orta Dikme ve Açıortay İnşası',
    title: 'Yansıma Dönüşümü, Orta Dikme & Açıortay',
    subtitle: 'Simetri doğrusuna göre yansımayı ve pergel çember kesişimiyle orta dikme / açıortay inşasını keşfet.',
    is3D: false,
    visualType: 'reflection_bisector_2d',
    formulaLatex: 'd(P, \\ell) = d(P\', \\ell),\\quad \\widehat{AOB} \\text{ iki eş açıya bölünür}',
    defaultParams: { px: 3, py: 2, angle: 70 },
    defaultExtra: { mode: 'reflection', axis: 'y' },
    sliders: [
      { key: 'px', label: 'Nokta X', symbol: 'x', unit: 'br', min: -5, max: 5, step: 1 },
      { key: 'py', label: 'Nokta Y', symbol: 'y', unit: 'br', min: -4, max: 4, step: 1 },
      { key: 'angle', label: 'Açıortay Açısı', symbol: 'α', unit: '°', min: 30, max: 140, step: 10 },
    ],
    proofLabel: 'Pergel Yaylarını Göster',
    computeAlgebra: ({ px, py, angle }, extra) => {
      if (extra?.mode === 'bisector') {
        return {
          symbolic: '\\text{Açıortay: } m(\\widehat{AOC}) = m(\\widehat{COB}) = \\frac{\\alpha}{2}',
          substituted: `\\frac{${angle}^\\circ}{2}`,
          result: `${angle / 2}^\\circ + ${angle / 2}^\\circ = ${angle}^\\circ`,
        };
      }
      const axis = extra?.axis || 'y';
      const rx = axis === 'y' ? -px : axis === 'x' ? px : py;
      const ry = axis === 'y' ? py : axis === 'x' ? -py : px;
      const label = axis === 'y' ? 'y \\text{ ekseni}' : axis === 'x' ? 'x \\text{ ekseni}' : 'y = x';
      return {
        symbolic: `P(x,y) \\xrightarrow{${label}} P'(x',y')`,
        substituted: `P(${px}, ${py}) \\to P'(${rx}, ${ry})`,
        result: `P'(${rx}, ${ry})`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'y eksenine göre yansıması P\'(−4, 3) olan P noktasını ayarla.',
        hint: 'y eksenine göre yansımada x işaret değiştirir → P(4, 3).',
        check: ({ px, py }, extra) => (extra?.mode || 'reflection') === 'reflection' && (extra?.axis || 'y') === 'y' && px === 4 && py === 3,
      },
      {
        id: 'm2',
        prompt: 'Açıortay moduna geçip iki eş 45°’lik açı oluşturan 90°’lik açıyı kur.',
        hint: 'Açıortay sekmesine tıkla ve α = 90° yap.',
        check: ({ angle }, extra) => extra?.mode === 'bisector' && angle === 90,
      },
    ],
    halilHocaNote: 'Yansımada şeklin boyutu değişmez, sadece simetri doğrusuna olan dik uzaklığı korunur.',
    examTrap: 'x eksenine göre yansımada y işaret değiştirir; y eksenine göre yansımada x işaret değiştirir.',
  },
  {
    id: 'lab-7-circle-rhombus-trap',
    grade: 7,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.7.4.7–9',
    outcomeName: 'Daire, Eşkenar Dörtgen ve Yamuğun Alanı',
    title: 'Daire (Dilimle → Paralelkenar), Eşkenar Dörtgen & Yamuk',
    subtitle: 'Daireyi 4→64 dilime bölüp iç içe geçirerek πr² ispatını gör; eşkenar dörtgen ve yamuk alanlarını keşfet.',
    is3D: false,
    visualType: 'circle_rhombus_trapezoid',
    formulaLatex: 'A_{\\text{daire}} = \\pi r^2,\\quad A_{\\text{eşk.}} = \\frac{e\\cdot f}{2},\\quad A_{\\text{yamuk}} = \\frac{(a+c)\\cdot h}{2}',
    defaultParams: { r: 4, slices: 16, a: 8, c: 4, h: 5 },
    defaultExtra: { shape: 'circle' },
    sliders: [
      { key: 'r', label: 'Yarıçap', symbol: 'r', unit: 'cm', min: 2, max: 7, step: 1 },
      { key: 'slices', label: 'Daire Dilimi', symbol: 'n', unit: 'dilim', min: 4, max: 64, step: 4 },
      { key: 'a', label: 'Alt Taban / e', symbol: 'a', unit: 'cm', min: 4, max: 12, step: 1 },
      { key: 'c', label: 'Üst Taban / f', symbol: 'c', unit: 'cm', min: 2, max: 10, step: 1 },
      { key: 'h', label: 'Yükseklik', symbol: 'h', unit: 'cm', min: 2, max: 8, step: 1 },
    ],
    proofLabel: 'Dilimleri Paralelkenara Diz (πr × r İspatı)',
    computeAlgebra: ({ r, a, c, h }, extra) => {
      const sh = extra?.shape || 'circle';
      if (sh === 'rhombus') {
        return {
          symbolic: 'A_{\\text{eşk.}} = \\frac{e \\cdot f}{2}',
          substituted: `A = \\frac{${a} \\cdot ${c}}{2}`,
          result: `A = ${round1((a * c) / 2)}\\text{ cm}^2`,
        };
      }
      if (sh === 'trapezoid') {
        return {
          symbolic: 'A_{\\text{yamuk}} = \\frac{(a + c) \\cdot h}{2}',
          substituted: `A = \\frac{(${a} + ${c}) \\cdot ${h}}{2}`,
          result: `A = ${round1(((a + c) * h) / 2)}\\text{ cm}^2`,
        };
      }
      return {
        symbolic: 'A_{\\text{daire}} = (\\pi r) \\cdot r = \\pi r^2',
        substituted: `A \\;(\\pi = 3) = 3 \\cdot ${r}^2 = 3 \\cdot ${r * r}`,
        result: `A = ${3 * r * r}\\text{ cm}^2`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Daireyi en az 32 dilime bölüp alanı 75 cm² (π = 3) olan daireyi oluştur.',
        hint: '3r² = 75 → r = 5 cm ve dilim n ≥ 32 seç.',
        check: ({ r, slices }, extra) => (extra?.shape || 'circle') === 'circle' && r === 5 && slices >= 32,
      },
      {
        id: 'm2',
        prompt: 'Yamuk sekmesine geçip alanı 30 cm² olan bir yamuk kur.',
        hint: '((a + c) × h) / 2 = 30 (ör. a = 8, c = 4, h = 5).',
        check: ({ a, c, h }, extra) => extra?.shape === 'trapezoid' && ((a + c) * h) / 2 === 30,
      },
    ],
    halilHocaNote: 'Daire dilimleri çoğaldıkça tabanı πr, yüksekliği r olan dikdörtgene dönüşür → Alan = πr²!',
    examTrap: 'Eşkenar dörtgen ve yamukta “bölü 2” adımını unutmak en yaygın puansız hatadır.',
  },
  {
    id: 'lab-7-triangle-helpers',
    grade: 7,
    curriculumBadge: 'TYMM 2026–2027',
    outcomeCode: 'MAT.7.5.1',
    outcomeName: 'Üçgende Yardımcı Elemanlar ve Ağırlık Merkezi',
    title: 'Üçgende Yardımcı Elemanlar & Ağırlık Merkezi',
    subtitle: 'Üçgenin tepe noktasını sürükleyerek kenarortay, açıortay, yükseklik ve ağırlık merkezini incele.',
    is3D: false,
    visualType: 'triangle_helpers_centroid',
    formulaLatex: 'G = \\left(\\frac{x_A+x_B+x_C}{3},\\; \\frac{y_A+y_B+y_C}{3}\\right)',
    defaultParams: { topX: 2, topY: 5 },
    sliders: [
      { key: 'topX', label: 'Tepe X Konumu', symbol: 'x_A', unit: 'br', min: -4, max: 4, step: 1 },
      { key: 'topY', label: 'Tepe Yüksekliği', symbol: 'y_A', unit: 'br', min: 2, max: 7, step: 1 },
    ],
    proofLabel: 'İkizkenar Çakışmasını Göster (x_A = 0)',
    computeAlgebra: ({ topX, topY }) => {
      const isIso = topX === 0;
      const gx = round2(topX / 3);
      const gy = round2(topY / 3);
      return {
        symbolic: '\\text{Kenarortaylar } G \\text{ ağırlık merkezinde kesişir}',
        substituted: `A(${topX}, ${topY}),\\; B(-4, 0),\\; C(4, 0) \\implies G(${gx}, ${gy})`,
        result: isIso
          ? '\\mathbf{\\text{İkizkenar! } h_a = V_a = n_a \\text{ çakıştı}}'
          : '\\text{Çeşitkenar: } h_a \\le n_a \\le V_a',
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Yükseklik, açıortay ve kenarortayın tam çakıştığı ikizkenar üçgeni kur.',
        hint: 'Tepe noktasını tam ortaya (x_A = 0) getir.',
        check: ({ topX }) => topX === 0,
      },
      {
        id: 'm2',
        prompt: 'Ağırlık merkezinin y koordinatını tam 2 br yap.',
        hint: 'y_G = y_A / 3 = 2 olması için y_A = 6 seç.',
        check: ({ topY }) => topY === 6,
      },
    ],
    halilHocaNote: 'İkizkenar üçgende tepe açısından inen yükseklik aynı anda hem açıortay hem kenarortaydır (YA-Kİ kuralı).',
    examTrap: 'Ağırlık merkezi G her zaman üçgenin içindedir ama diklik merkezi geniş açılı üçgende dışarı taşar.',
  },

  /* ==========================================================================
   * 8. SINIF — 2018 MEB / LGS (8 Modül; İlk 4'ü Gerçek 3B WebGL)
   * ========================================================================== */
  {
    id: 'lab-8-right-prisms-3d',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.3.4.1',
    outcomeName: 'Dik Prizmaların Temel Elemanları, Açınımı, Alan ve Hacmi',
    title: '3B Dik Prizmalar Laboratuvarı',
    subtitle: 'Üçgen, kare, dikdörtgen ve altıgen dik prizmaları %0–%100 katlayarak yüzey alanı ve hacmini keşfet.',
    is3D: true,
    visualType: 'right_prisms_3d',
    formulaLatex: 'Y_A = 2A_{\\text{taban}} + \\text{Ç}_{\\text{taban}}\\cdot h,\\quad V = A_{\\text{taban}} \\cdot h',
    defaultParams: { a: 4, h: 5 },
    defaultExtra: { prismType: 'triangular' },
    sliders: [
      { key: 'a', label: 'Taban Kenarı', symbol: 'a', unit: 'cm', min: 2, max: 7, step: 1 },
      { key: 'h', label: 'Prizma Yüksekliği', symbol: 'h', unit: 'cm', min: 2, max: 8, step: 1 },
    ],
    proofLabel: 'Prizma Açınımını Tam Aç / Kapat',
    computeAlgebra: ({ a, h }, extra) => {
      const type = extra?.prismType || 'triangular';
      if (type === 'square') {
        const at = a * a;
        const per = 4 * a;
        return {
          symbolic: 'Y_A = 2a^2 + 4ah,\\quad V = a^2 \\cdot h',
          substituted: `Y_A = 2(${a}^2) + 4(${a})(${h}),\\; V = ${a}^2 \\cdot ${h}`,
          result: `Y_A = ${2 * at + per * h}\\text{ cm}^2,\\quad V = ${at * h}\\text{ cm}^3`,
        };
      }
      if (type === 'rectangular') {
        const b = Math.max(2, a - 1);
        const at = a * b;
        const per = 2 * (a + b);
        return {
          symbolic: 'Y_A = 2ab + 2(a+b)h,\\quad V = a\\cdot b\\cdot h',
          substituted: `a=${a},\\; b=${b},\\; h=${h}`,
          result: `Y_A = ${2 * at + per * h}\\text{ cm}^2,\\quad V = ${at * h}\\text{ cm}^3`,
        };
      }
      if (type === 'hexagonal') {
        const at = round1((3 * Math.sqrt(3) * a * a) / 2);
        const per = 6 * a;
        return {
          symbolic: 'Y_A = 2A_{\\text{taban}} + 6ah,\\quad V = A_{\\text{taban}} \\cdot h',
          substituted: `A_{\\text{taban}} \\approx ${at},\\; \\text{Ç} = ${per},\\; h = ${h}`,
          result: `Y_A \\approx ${round1(2 * at + per * h)}\\text{ cm}^2,\\; V \\approx ${round1(at * h)}\\text{ cm}^3`,
        };
      }
      // Eşkenar üçgen dik prizma
      const at = round1((Math.sqrt(3) / 4) * a * a);
      const per = 3 * a;
      return {
        symbolic: 'Y_A = 2A_{\\text{taban}} + 3ah,\\quad V = A_{\\text{taban}} \\cdot h',
        substituted: `A_{\\text{taban}} \\approx ${at},\\; \\text{Yanal} = ${per}\\cdot${h} = ${per * h}`,
        result: `Y_A \\approx ${round1(2 * at + per * h)}\\text{ cm}^2,\\; V \\approx ${round1(at * h)}\\text{ cm}^3`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Kare Dik Prizma seçip hacmi 80 cm³ olan (a = 4) prizmayı kur.',
        hint: 'Kare Dik Prizma’da a²·h = 80 → 16·h = 80 → h = 5 cm.',
        check: ({ a, h }, extra) => extra?.prismType === 'square' && a === 4 && h === 5,
      },
      {
        id: 'm2',
        prompt: 'Üçgen Dik Prizma’da yanal alanı (3·a·h) tam 60 cm² yap.',
        hint: '3·a·h = 60 → a·h = 20 (ör. a = 4, h = 5 veya a = 5, h = 4).',
        check: ({ a, h }, extra) => (extra?.prismType || 'triangular') === 'triangular' && 3 * a * h === 60,
      },
    ],
    halilHocaNote: 'Bütün dik prizmalarda tek kural geçerlidir: Yanal Alan = Taban Çevresi × h, Hacim = Taban Alanı × h!',
    examTrap: 'Üçgen dik prizmanın 2 üçgen tabanı + 3 dikdörtgen yan yüzü = 5 yüzü, 9 ayrıtı, 6 köşesi vardır.',
  },
  {
    id: 'lab-8-cylinder-3d',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.3.4.2–4',
    outcomeName: 'Dik Dairesel Silindir: Açınım, Yüzey Alanı, Hacim ve En Kısa Yol',
    title: '3B Dik Dairesel Silindir (Açınım & Karınca Yolu)',
    subtitle: 'r ve h değiştikçe açınımdaki 2πr × h dikdörtgenin ve teğet dairelerin ölçeklenmesini izle; LGS Karınca Yolu ispatını aç.',
    is3D: true,
    visualType: 'cylinder_3d',
    formulaLatex: 'Y_A = 2\\pi r^2 + 2\\pi r h,\\quad V = \\pi r^2 h',
    defaultParams: { r: 3, h: 6 },
    sliders: [
      { key: 'r', label: 'Taban Yarıçapı', symbol: 'r', unit: 'cm', min: 1, max: 6, step: 1 },
      { key: 'h', label: 'Yükseklik', symbol: 'h', unit: 'cm', min: 2, max: 10, step: 1 },
    ],
    proofLabel: 'En Kısa Karınca Yolu (LGS İspatı)',
    computeAlgebra: ({ r, h }, _, proofActive) => {
      const circ = 2 * PI_APPROX * r;
      const yanal = circ * h;
      const ya = 2 * PI_APPROX * r * r + yanal;
      const vol = PI_APPROX * r * r * h;
      if (proofActive) {
        const ant = round2(Math.hypot(circ, h));
        return {
          symbolic: 'd_{\\text{karınca}} = \\sqrt{(2\\pi r)^2 + h^2}',
          substituted: `d = \\sqrt{(${circ})^2 + ${h}^2} = \\sqrt{${circ * circ + h * h}}`,
          result: `d \\approx ${ant}\\text{ cm}\\quad (\\pi = 3)`,
        };
      }
      return {
        symbolic: 'V = \\pi r^2 h,\\quad Y_A = 2\\pi r^2 + 2\\pi r h',
        substituted: `V = 3 \\cdot ${r}^2 \\cdot ${h},\\quad Y_A = 2(3\\cdot${r}^2) + ${circ}\\cdot${h}`,
        result: `V = ${vol}\\text{ cm}^3,\\quad Y_A = ${ya}\\text{ cm}^2`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'π = 3 iken hacmi 108 cm³ ve yüksekliği 4 cm olan silindiri oluştur.',
        hint: '3·r²·4 = 108 → 12·r² = 108 → r² = 9 → r = 3 cm.',
        check: ({ r, h }) => r === 3 && h === 4,
      },
      {
        id: 'm2',
        prompt: 'Karınca Yolu modunu aç; r = 2, h = 5 seçip 5-12-13 özel dik üçgenini yakala!',
        hint: 'π = 3 ile 2πr = 12, h = 5 → √(12² + 5²) = 13 cm!',
        check: ({ r, h }, _, proofActive) => Boolean(proofActive) && r === 2 && h === 5,
      },
    ],
    halilHocaNote: 'Karınca silindirin yüzeyinde 1 tam tur atıyorsa açınımda 2πr ve h kenarlı dik üçgenin hipotenüsünü yürür!',
    examTrap: 'Silindir açınımında dikdörtgenin yatay kenarı yarıçap r değil, taban çevresi 2πr’dir.',
  },
  {
    id: 'lab-8-pyramid-3d',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.3.4.5',
    outcomeName: 'Dik Piramit: Temel Elemanlar, İç Pisagor ve Açınım',
    title: '3B Dik Piramit (İç Pisagor & Açınım)',
    subtitle: 'Yarı saydam gövde içinde parlayan h – (a/2) – h_y dik üçgenini ve %0–%100 menteşeli açınımı keşfet.',
    is3D: true,
    visualType: 'pyramid_3d',
    formulaLatex: 'h_y^2 = h^2 + \\left(\\frac{a}{2}\\right)^2,\\quad Y_A = a^2 + 2 a h_y',
    defaultParams: { a: 6, h: 4 },
    sliders: [
      { key: 'a', label: 'Taban Kenarı', symbol: 'a', unit: 'cm', min: 2, max: 10, step: 2 },
      { key: 'h', label: 'Cisim Yüksekliği', symbol: 'h', unit: 'cm', min: 2, max: 8, step: 1 },
    ],
    proofLabel: 'Piramit Açınımını Tam Aç / Kapat',
    computeAlgebra: ({ a, h }) => {
      const half = a / 2;
      const hy = round2(Math.hypot(h, half));
      const ya = round1(a * a + 2 * a * hy);
      return {
        symbolic: 'h_y = \\sqrt{h^2 + (a/2)^2},\\quad Y_A = a^2 + 2ah_y',
        substituted: `h_y = \\sqrt{${h}^2 + ${half}^2} = ${hy}\\text{ cm}`,
        result: `h_y = ${hy}\\text{ cm},\\quad Y_A = ${ya}\\text{ cm}^2`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'İç dik üçgende 3–4–5 özel üçgenini oluşturarak yan yüz yüksekliğini h_y = 5 cm yap.',
        hint: 'a/2 = 3 (yani a = 6 cm) ve h = 4 cm seç.',
        check: ({ a, h }) => a === 6 && h === 4,
      },
      {
        id: 'm2',
        prompt: 'a/2 = 4 cm ve h = 3 cm olacak şekilde ikinci 3–4–5 piramidini kur (h_y = 5 cm).',
        hint: 'Taban kenarı a = 8 cm ve cisim yüksekliği h = 3 cm seç.',
        check: ({ a, h }) => a === 8 && h === 3,
      },
    ],
    halilHocaNote: 'Piramidin cisim yüksekliği h ile yan yüz yüksekliği h_y farklıdır; ikisi tabanın yarısı (a/2) ile dik üçgen kurar.',
    examTrap: 'Yan yüz üçgenlerinin alanını bulurken cisim yüksekliği h’yi değil, yan yüz yüksekliği h_y’yi kullan!',
  },
  {
    id: 'lab-8-cone-3d',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.3.4.6',
    outcomeName: 'Dik Dairesel Koni: Ana Doğru, Açınım ve Merkez Açı',
    title: '3B Dik Dairesel Koni (Ana Doğru & Dilim Açınım)',
    subtitle: 'İçte parlayan h–r–l dik üçgenini ve %0–%100 açınımda α = (r/l)·360° daire dilimini canlı keşfet.',
    is3D: true,
    visualType: 'cone_3d',
    formulaLatex: 'l^2 = r^2 + h^2,\\quad \\frac{r}{l} = \\frac{\\alpha}{360^\\circ}',
    defaultParams: { r: 3, h: 4 },
    sliders: [
      { key: 'r', label: 'Taban Yarıçapı', symbol: 'r', unit: 'cm', min: 1, max: 6, step: 1 },
      { key: 'h', label: 'Yükseklik', symbol: 'h', unit: 'cm', min: 2, max: 8, step: 1 },
    ],
    proofLabel: 'Koni Açınımını Tam Aç / Kapat',
    computeAlgebra: ({ r, h }) => {
      const l = round2(Math.hypot(r, h));
      const alpha = Math.round((r / l) * 360);
      return {
        symbolic: 'l = \\sqrt{r^2 + h^2},\\quad \\alpha = \\frac{r}{l} \\cdot 360^\\circ',
        substituted: `l = \\sqrt{${r}^2 + ${h}^2} = ${l},\\quad \\alpha = \\frac{${r}}{${l}} \\cdot 360^\\circ`,
        result: `l = ${l}\\text{ cm},\\quad \\alpha \\approx ${alpha}^\\circ`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: '3–4–5 özel dik üçgeni ile ana doğrusu l = 5 cm olan koniyi kur (α = 216°).',
        hint: 'r = 3 cm ve h = 4 cm seç.',
        check: ({ r, h }) => r === 3 && h === 4,
      },
      {
        id: 'm2',
        prompt: 'r = 4 cm, h = 3 cm seçerek açınım merkez açısının 288° olduğunu keşfet.',
        hint: 'r = 4, h = 3 → l = 5 → α = (4/5)·360° = 288°.',
        check: ({ r, h }) => r === 4 && h === 3,
      },
    ],
    halilHocaNote: 'Koninin altın oranı r / l = α / 360° dir; açınımdaki daire diliminin yayı taban dairesinin çevresine (2πr) tam eşittir.',
    examTrap: 'Açınımdaki daire diliminin yarıçapı taban yarıçapı r değil, ana doğru l’dir!',
  },
  {
    id: 'lab-8-identities-tiles',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.2.1.3',
    outcomeName: 'Özdeşlikleri Modellerle Açıklama',
    title: 'Özdeşlikler Geometrik İspat (Cebir Karoları)',
    subtitle: '(a+b)², (a−b)² ve a²−b² özdeşliklerini renkli cebir karoları ve kes-çevir-birleştir animasyonuyla gör.',
    is3D: false,
    visualType: 'identities_tiles',
    formulaLatex: '(a+b)^2 = a^2 + 2ab + b^2,\\quad a^2 - b^2 = (a-b)(a+b)',
    defaultParams: { a: 5, b: 2 },
    defaultExtra: { identity: 'sumSq' },
    sliders: [
      { key: 'a', label: 'Büyük Kenar', symbol: 'a', unit: 'br', min: 3, max: 8, step: 1 },
      { key: 'b', label: 'Küçük Kenar', symbol: 'b', unit: 'br', min: 1, max: 5, step: 1 },
    ],
    proofLabel: 'Parçaları Ayır / Kes-Birleştir İspatı',
    computeAlgebra: ({ a, b }, extra) => {
      const id = extra?.identity || 'sumSq';
      if (id === 'diffSq') {
        const safeB = Math.min(b, a - 1);
        return {
          symbolic: '(a - b)^2 = a^2 - 2ab + b^2',
          substituted: `(${a} - ${safeB})^2 = ${a * a} - 2(${a})(${safeB}) + ${safeB * safeB}`,
          result: `${(a - safeB) ** 2} = ${a * a - 2 * a * safeB + safeB * safeB}`,
        };
      }
      if (id === 'twoSq') {
        const safeB = Math.min(b, a - 1);
        return {
          symbolic: 'a^2 - b^2 = (a - b)(a + b)',
          substituted: `${a}^2 - ${safeB}^2 = (${a} - ${safeB})(${a} + ${safeB})`,
          result: `${a * a - safeB * safeB} = ${(a - safeB) * (a + safeB)}`,
        };
      }
      return {
        symbolic: '(a + b)^2 = a^2 + 2ab + b^2',
        substituted: `(${a} + ${b})^2 = ${a * a} + 2(${a})(${b}) + ${b * b}`,
        result: `${(a + b) ** 2} = ${a * a} + ${2 * a * b} + ${b * b}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: '(a + b)² modelinde toplam alanı 49 br² yap (a = 5, b = 2).',
        hint: 'a = 5, b = 2 seç: 25 + 20 + 4 = 49.',
        check: ({ a, b }, extra) => (extra?.identity || 'sumSq') === 'sumSq' && a === 5 && b === 2,
      },
      {
        id: 'm2',
        prompt: 'İki Kare Farkı (a² − b²) sekmesine geç ve alanı 21 br² olan kesimi kur.',
        hint: '5² − 2² = 25 − 4 = 21 → a = 5, b = 2 seç.',
        check: ({ a, b }, extra) => extra?.identity === 'twoSq' && a * a - Math.min(b, a - 1) ** 2 === 21,
      },
    ],
    halilHocaNote: '(a + b)² asla a² + b² değildir — arada iki tane ab dikdörtgeni (2ab) durur!',
    examTrap: 'İki kare farkında b² parçasını kesip çıkardığında kalan L-şekli (a−b)×(a+b) dikdörtgenine dönüşür.',
  },
  {
    id: 'lab-8-linear-slope',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.2.2.2–6',
    outcomeName: 'Doğrusal Denklemler ve Eğim (m)',
    title: 'Doğrusal Denklemler & Eğim Rampası',
    subtitle: 'Koordinatta A ve B noktalarını doğrudan sürükle; y = mx + n denklemini, eksen kesimlerini ve Δy/Δx eğim üçgenini incele.',
    is3D: false,
    visualType: 'linear_slope_ramp',
    formulaLatex: 'm = \\frac{\\Delta y}{\\Delta x} = \\frac{y_2 - y_1}{x_2 - x_1},\\quad y = mx + n',
    defaultParams: { x1: -2, y1: -1, x2: 2, y2: 3 },
    sliders: [
      { key: 'x1', label: 'A Noktası X', symbol: 'x₁', unit: '', min: -5, max: 4, step: 1 },
      { key: 'y1', label: 'A Noktası Y', symbol: 'y₁', unit: '', min: -4, max: 4, step: 1 },
      { key: 'x2', label: 'B Noktası X', symbol: 'x₂', unit: '', min: -4, max: 5, step: 1 },
      { key: 'y2', label: 'B Noktası Y', symbol: 'y₂', unit: '', min: -4, max: 4, step: 1 },
    ],
    proofLabel: 'Δy / Δx Eğim Dik Üçgenini Vurgula',
    computeAlgebra: ({ x1, y1, x2, y2 }) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      if (dx === 0) {
        return {
          symbolic: 'm = \\frac{\\Delta y}{\\Delta x}',
          substituted: `x = ${x1} \\text{ (Dikey Doğru)}`,
          result: 'm = \\text{Tanımsız}',
        };
      }
      const m = round2(dy / dx);
      const n = round2(y1 - m * x1);
      const nSign = n > 0 ? `+ ${n}` : n < 0 ? `- ${Math.abs(n)}` : '';
      return {
        symbolic: 'm = \\frac{y_2 - y_1}{x_2 - x_1},\\quad y = mx + n',
        substituted: `m = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = \\frac{${dy}}{${dx}}`,
        result: `m = ${m},\\quad y = ${m}x ${nSign}`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Eğimi tam m = 1 ve orijinden geçen (n = 0) bir doğru oluştur.',
        hint: 'A(−2, −2) ve B(2, 2) gibi x = y noktalarını seç.',
        check: ({ x1, y1, x2, y2 }) => x2 !== x1 && (y2 - y1) / (x2 - x1) === 1 && y1 - x1 === 0,
      },
      {
        id: 'm2',
        prompt: 'Sola yatık, eğimi m = −0,5 (yüzde 50 iniş) olan bir rampa kur.',
        hint: 'Δx = 4 iken Δy = −2 olsun (ör. A(0, 2) ve B(4, 0)).',
        check: ({ x1, y1, x2, y2 }) => x2 !== x1 && Math.abs((y2 - y1) / (x2 - x1) + 0.5) < 0.01,
      },
    ],
    halilHocaNote: 'Sağa yatık doğru (+), sola yatık doğru (−), yatay doğru (0) eğimlidir. Eğim daima Dikey / Yatay!',
    examTrap: 'Eğim formülünde y’yi paydaya değil PAYA yaz: m = Δy / Δx.',
  },
  {
    id: 'lab-8-pythagoras-ineq',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.3.1.2–5',
    outcomeName: 'Üçgen Eşitsizliği ve Pisagor Bağıntısı',
    title: 'Üçgen Eşitsizliği & Pisagor Alan İspatı',
    subtitle: '3 çubukla kapanma testini dene; dik üçgende a² + b² = c² kare alan transferi ispatını gör.',
    is3D: false,
    visualType: 'triangle_ineq_pythagoras',
    formulaLatex: '|a - b| < c < a + b,\\quad a^2 + b^2 = c^2',
    defaultParams: { a: 3, b: 4, c: 5 },
    defaultExtra: { mode: 'pythagoras' },
    sliders: [
      { key: 'a', label: '1. Kenar', symbol: 'a', unit: 'cm', min: 2, max: 12, step: 1 },
      { key: 'b', label: '2. Kenar', symbol: 'b', unit: 'cm', min: 2, max: 12, step: 1 },
      { key: 'c', label: '3. Kenar', symbol: 'c', unit: 'cm', min: 2, max: 15, step: 1 },
    ],
    proofLabel: 'a² + b² = c² Alan Transferi İspatı',
    computeAlgebra: ({ a, b, c }, extra) => {
      if ((extra?.mode || 'pythagoras') === 'pythagoras') {
        const hyp = round2(Math.hypot(a, b));
        return {
          symbolic: 'a^2 + b^2 = c^2',
          substituted: `${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`,
          result: `c = \\sqrt{${a * a + b * b}} \\approx ${hyp}\\text{ cm}`,
        };
      }
      const valid = a + b > c && a + c > b && b + c > a;
      return {
        symbolic: '|a - b| < c < a + b',
        substituted: `${Math.abs(a - b)} < ${c} < ${a + b}`,
        result: valid ? '\\mathbf{\\text{Üçgen Çizilebilir ✓}}' : '\\mathbf{\\text{Kapanmaz! Üçgen Oluşmaz ✕}}',
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Pisagor modunda 5–12–13 özel dik üçgenini oluştur.',
        hint: 'a = 5 cm ve b = 12 cm seç → c = 13 cm.',
        check: ({ a, b }, extra) => (extra?.mode || 'pythagoras') === 'pythagoras' && ((a === 5 && b === 12) || (a === 12 && b === 5)),
      },
      {
        id: 'm2',
        prompt: 'Üçgen Eşitsizliği moduna geç ve kapanmayan (üçgen oluşturmayan) bir çubuk üçlüsü kur.',
        hint: 'İki kısa çubuğun toplamı en uzun çubuktan küçük veya eşit olsun (ör. 3, 4, 9).',
        check: ({ a, b, c }, extra) => extra?.mode === 'inequality' && !(a + b > c && a + c > b && b + c > a),
      },
    ],
    halilHocaNote: 'LGS’nin en sevdiği özel dik üçgenler: 3-4-5, 5-12-13, 8-15-17, 7-24-25 ve bunların katları!',
    examTrap: 'Hipotenüs her zaman 90°’nin karşısındaki EN UZUN kenardır.',
  },
  {
    id: 'lab-8-similarity-k2',
    grade: 8,
    curriculumBadge: 'MEB 2018 / LGS',
    outcomeCode: 'M.8.3.2–3',
    outcomeName: 'Dönüşüm Geometrisi ve Benzerlik Oranı (k vs k²)',
    title: 'Dönüşüm Geometrisi & Benzerlik (k vs k²)',
    subtitle: 'Koordinatta öteleme/yansıma yap; benzerlik oranı k artarken çevrenin k, alanın k² kat büyüdüğünü birim karelerle kanıtla.',
    is3D: false,
    visualType: 'transform_similarity_k2',
    formulaLatex: '\\frac{\\text{Ç}\'}{\\text{Ç}} = k,\\quad \\frac{A\'}{A} = k^2',
    defaultParams: { k: 2, tx: 3, ty: 1 },
    defaultExtra: { mode: 'similarity' },
    sliders: [
      { key: 'k', label: 'Benzerlik Oranı', symbol: 'k', unit: 'kat', min: 1, max: 4, step: 1 },
      { key: 'tx', label: 'Yatay Öteleme', symbol: 'Δx', unit: 'br', min: -4, max: 4, step: 1 },
      { key: 'ty', label: 'Dikey Öteleme', symbol: 'Δy', unit: 'br', min: -3, max: 3, step: 1 },
    ],
    proofLabel: 'k² Birim Kare Bölünmesini Göster',
    computeAlgebra: ({ k, tx, ty }, extra) => {
      if (extra?.mode === 'transform') {
        return {
          symbolic: 'P(x,y) \\xrightarrow{\\text{Öteleme}} P\'(x + \\Delta x,\\; y + \\Delta y)',
          substituted: `A(1, 1) \\to A'(${1 + tx},\\; ${1 + ty})`,
          result: `\\Delta x = ${tx},\\; \\Delta y = ${ty}\\; (\\text{Eş Şekil})`,
        };
      }
      const baseArea = 2; // 2x1 dikdörtgen
      const newArea = baseArea * k * k;
      return {
        symbolic: '\\frac{\\text{Ç}\'}{\\text{Ç}} = k,\\quad \\frac{A\'}{A} = k^2',
        substituted: `k = ${k} \\implies \\text{Çevre } ${k}\\text{ kat},\\; \\text{Alan } ${k}^2 = ${k * k}\\text{ kat}`,
        result: `A = ${baseArea}\\text{ br}^2 \\to A\' = ${newArea}\\text{ br}^2`,
      };
    },
    missions: [
      {
        id: 'm1',
        prompt: 'Benzerlik oranını k = 3 yap ve alanın 9 katına çıktığını gör.',
        hint: 'Benzerlik modunda k = 3 seç (3² = 9 kat).',
        check: ({ k }, extra) => (extra?.mode || 'similarity') === 'similarity' && k === 3,
      },
      {
        id: 'm2',
        prompt: 'Dönüşüm (Öteleme) moduna geçip şekli 4 br sağa, 2 br yukarı ötele.',
        hint: 'Öteleme modunda Δx = 4 ve Δy = 2 seç.',
        check: ({ tx, ty }, extra) => extra?.mode === 'transform' && tx === 4 && ty === 2,
      },
    ],
    halilHocaNote: 'Kenarlar k kat büyürse çevre k kat, ALAN ise k² kat büyür! 2 kat büyüyen karenin alanı 4 kat olur.',
    examTrap: 'Öteleme ve yansımada şeklin kenarları değişmez (eş şekil, k = 1); benzerlikte açılar aynı kalır, kenarlar orantılı büyür.',
  },
];

export const LAB_GRADE_TABS = [
  { id: 'all', label: 'Tümü (24)' },
  { id: 5, label: '5. Sınıf (TYMM)' },
  { id: 6, label: '6. Sınıf (TYMM)' },
  { id: 7, label: '7. Sınıf (TYMM)' },
  { id: 8, label: '8. Sınıf (LGS)' },
];
