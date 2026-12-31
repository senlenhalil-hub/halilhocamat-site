/**
 * 8. Sınıf Matematik (MEB 2018 Öğretim Programı) Seviye Tespit Soru Bankası
 * 12 Tema · 52 Kazanım · 156 Özgün LGS Düzeyi Soru (kolay / orta / zor)
 */

const grade8_2018 = {
  "grade": 8,
  "curriculum": "2018",
  "optionCount": 4,
  "themes": [
    {
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar"
    },
    {
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler"
    },
    {
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler"
    },
    {
      "themeId": "g8-t4",
      "themeTitle": "Veri Analizi"
    },
    {
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı"
    },
    {
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler"
    },
    {
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler"
    },
    {
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler"
    },
    {
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler"
    },
    {
      "themeId": "g8-t10",
      "themeTitle": "Eşlik ve Benzerlik"
    },
    {
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi"
    },
    {
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler"
    }
  ],
  "questions": [
    {
      "id": "g8-2018-q001",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.1",
      "outcomeText": "Verilen pozitif tam sayıların pozitif tam sayı çarpanlarını bulur, pozitif tam sayıların pozitif tam sayı çarpanlarını üslü ifadelerin çarpımı şeklinde yazar.",
      "difficulty": "kolay",
      "question": "$72$ sayısının asal çarpanlarının çarpımı şeklinde yazılışı aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$2^3 \\cdot 3^2$",
        "$2^2 \\cdot 3^3$",
        "$2^4 \\cdot 3$",
        "$2^2 \\cdot 3^2$"
      ],
      "correctIndex": 0,
      "solution": "$72 = 8 \\cdot 9 = 2^3 \\cdot 3^2$ şeklinde asal çarpanlarının çarpımı olarak yazılır."
    },
    {
      "id": "g8-2018-q002",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.1",
      "outcomeText": "Verilen pozitif tam sayıların pozitif tam sayı çarpanlarını bulur, pozitif tam sayıların pozitif tam sayı çarpanlarını üslü ifadelerin çarpımı şeklinde yazar.",
      "difficulty": "orta",
      "question": "$A = 2^a \\cdot 3^b \\cdot 5^c$ olmak üzere $180$ sayısının asal çarpanlarına ayrılmış biçimi için $a + b + c$ toplamı kaçtır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$7$",
        "$6$",
        "$5$"
      ],
      "correctIndex": 3,
      "solution": "$180 = 4 \\cdot 9 \\cdot 5 = 2^2 \\cdot 3^2 \\cdot 5^1$ olduğundan $a = 2, b = 2, c = 1$ ve $a + b + c = 5$ bulunur."
    },
    {
      "id": "g8-2018-q003",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.1",
      "outcomeText": "Verilen pozitif tam sayıların pozitif tam sayı çarpanlarını bulur, pozitif tam sayıların pozitif tam sayı çarpanlarını üslü ifadelerin çarpımı şeklinde yazar.",
      "difficulty": "zor",
      "question": "Bir dikdörtgenin kenar uzunlukları santimetre cinsinden $1$'den büyük tam sayılardır. Alanı $60\\text{ cm}^2$ olan bu dikdörtgenin çevresinin alabileceği en küçük değer kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "a cm",
          "b": "b cm"
        }
      },
      "options": [
        "$32$",
        "$34$",
        "$38$",
        "$64$"
      ],
      "correctIndex": 0,
      "solution": "$60$'ın $1$'den büyük çarpan çiftleri $(2,30), (3,20), (4,15), (5,12), (6,10)$ olur. Çevrenin en küçük olması için kenarlar birbirine en yakın seçilir: $2(6 + 10) = 32\\text{ cm}$."
    },
    {
      "id": "g8-2018-q004",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.2",
      "outcomeText": "İki doğal sayının en büyük ortak bölenini (EBOB) ve en küçük ortak katını (EKOK) hesaplar, ilgili problemleri çözer.",
      "difficulty": "kolay",
      "question": "$24$ ve $36$ sayılarının en büyük ortak böleni $\\text{EBOB}(24, 36)$ kaçtır?",
      "svgVisual": null,
      "options": [
        "$6$",
        "$8$",
        "$18$",
        "$12$"
      ],
      "correctIndex": 3,
      "solution": "$24 = 2^3 \\cdot 3$ ve $36 = 2^2 \\cdot 3^2$ olduğundan ortak asal çarpanların en küçük kuvvetleri çarpılır: $\\text{EBOB}(24, 36) = 2^2 \\cdot 3 = 12$."
    },
    {
      "id": "g8-2018-q005",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.2",
      "outcomeText": "İki doğal sayının en büyük ortak bölenini (EBOB) ve en küçük ortak katını (EKOK) hesaplar, ilgili problemleri çözer.",
      "difficulty": "orta",
      "question": "İki otomatik zil sırasıyla $18$ dakikada bir ve $24$ dakikada bir çalmaktadır. İlk kez saat $09.00$'da birlikte çaldıklarına göre ikinci kez birlikte saat kaçta çalarlar?",
      "svgVisual": null,
      "options": [
        "$09.42$",
        "$10.00$",
        "$10.24$",
        "$10.12$"
      ],
      "correctIndex": 3,
      "solution": "$\\text{EKOK}(18, 24) = 72$ dakikadır. $72\\text{ dk} = 1\\text{ saat } 12\\text{ dk}$ olduğundan $09.00 + 1.12 = 10.12$'de tekrar birlikte çalarlar."
    },
    {
      "id": "g8-2018-q006",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.2",
      "outcomeText": "İki doğal sayının en büyük ortak bölenini (EBOB) ve en küçük ortak katını (EKOK) hesaplar, ilgili problemleri çözer.",
      "difficulty": "zor",
      "question": "Boyutları $48\\text{ m}$ ve $64\\text{ m}$ olan dikdörtgen şeklindeki bir bahçenin etrafına köşelerine de gelmek şartıyla eşit aralıklarla en az kaç ağaç dikilebilir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "64 m",
          "b": "48 m"
        }
      },
      "options": [
        "$12$",
        "$28$",
        "$16$",
        "$14$"
      ],
      "correctIndex": 3,
      "solution": "İki ağaç arası en büyük mesafe $\\text{EBOB}(48, 64) = 16\\text{ m}$ olur. Çevre $2(48 + 64) = 224\\text{ m}$ olduğundan $224 \\div 16 = 14$ ağaç gerekir."
    },
    {
      "id": "g8-2018-q007",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.3",
      "outcomeText": "Verilen iki doğal sayının aralarında asal olup olmadığını belirler.",
      "difficulty": "kolay",
      "question": "Aşağıdaki sayı çiftlerinden hangisi aralarında asaldır?",
      "svgVisual": null,
      "options": [
        "$15$ ile $21$",
        "$14$ ile $35$",
        "$18$ ile $24$",
        "$8$ ile $27$"
      ],
      "correctIndex": 3,
      "solution": "$8 = 2^3$ ve $27 = 3^3$ sayılarının $1$'den başka ortak böleni yoktur; dolayısıyla $8$ ile $27$ aralarında asaldır."
    },
    {
      "id": "g8-2018-q008",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.3",
      "outcomeText": "Verilen iki doğal sayının aralarında asal olup olmadığını belirler.",
      "difficulty": "orta",
      "question": "Aralarında asal iki doğal sayının EKOK'u $84$ olduğuna göre bu iki sayının toplamı aşağıdakilerden hangisi olamaz?",
      "svgVisual": null,
      "options": [
        "$19$",
        "$25$",
        "$31$",
        "$20$"
      ],
      "correctIndex": 3,
      "solution": "Aralarında asal sayıların çarpımı EKOK'a eşittir: $a \\cdot b = 84$. Aralarında asal çarpan çiftleri $(1,84)\\to 85$, $(3,28)\\to 31$, $(4,21)\\to 25$, $(7,12)\\to 19$ olur. $20$ elde edilemez."
    },
    {
      "id": "g8-2018-q009",
      "grade": 8,
      "themeId": "g8-t1",
      "themeTitle": "Çarpanlar ve Katlar",
      "outcomeCode": "M.8.1.1.3",
      "outcomeText": "Verilen iki doğal sayının aralarında asal olup olmadığını belirler.",
      "difficulty": "zor",
      "question": "$2a - 1$ ve $b + 3$ aralarında asal iki doğal sayıdır. $\\dfrac{2a - 1}{b + 3} = \\dfrac{36}{48}$ olduğuna göre $a + b$ toplamı kaçtır?",
      "svgVisual": null,
      "options": [
        "$3$",
        "$4$",
        "$5$",
        "$6$"
      ],
      "correctIndex": 0,
      "solution": "$\\dfrac{36}{48}$ kesri en sade hâline getirildiğinde $\\dfrac{3}{4}$ olur. $2a - 1 = 3 \\Rightarrow a = 2$ ve $b + 3 = 4 \\Rightarrow b = 1$ bulunur. $a + b = 2 + 1 = 3$."
    },
    {
      "id": "g8-2018-q010",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.1",
      "outcomeText": "Tam sayıların, tam sayı kuvvetlerini hesaplar.",
      "difficulty": "kolay",
      "question": "$(-3)^2 + 2^{-2}$ işleminin sonucu kaçtır?",
      "svgVisual": null,
      "options": [
        "$-\\dfrac{35}{4}$",
        "$\\dfrac{19}{2}$",
        "$\\dfrac{35}{4}$",
        "$\\dfrac{37}{4}$"
      ],
      "correctIndex": 3,
      "solution": "$(-3)^2 = 9$ ve $2^{-2} = \\dfrac{1}{4}$ olduğundan $9 + \\dfrac{1}{4} = \\dfrac{37}{4}$ bulunur."
    },
    {
      "id": "g8-2018-q011",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.1",
      "outcomeText": "Tam sayıların, tam sayı kuvvetlerini hesaplar.",
      "difficulty": "orta",
      "question": "$x = -2$ için $x^3 - x^{-1}$ ifadesinin değeri kaçtır?",
      "svgVisual": null,
      "options": [
        "$-\\dfrac{17}{2}$",
        "$\\dfrac{17}{2}$",
        "$\\dfrac{15}{2}$",
        "$-\\dfrac{15}{2}$"
      ],
      "correctIndex": 3,
      "solution": "$(-2)^3 = -8$ ve $(-2)^{-1} = -\\dfrac{1}{2}$ olur. $-8 - \\left(-\\dfrac{1}{2}\\right) = -8 + \\dfrac{1}{2} = -\\dfrac{15}{2}$."
    },
    {
      "id": "g8-2018-q012",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.1",
      "outcomeText": "Tam sayıların, tam sayı kuvvetlerini hesaplar.",
      "difficulty": "zor",
      "question": "$a$ ve $b$ birer tam sayı olmak üzere $a^b = 64$ eşitliğini sağlayan kaç farklı $(a, b)$ sıralı ikilisi vardır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$5$",
        "$7$",
        "$6$"
      ],
      "correctIndex": 3,
      "solution": "$64 = 64^1 = 8^2 = (-8)^2 = 4^3 = 2^6 = (-2)^6$ olmak üzere toplam $6$ farklı $(a, b)$ tam sayı ikilisi vardır."
    },
    {
      "id": "g8-2018-q013",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.2",
      "outcomeText": "Üslü ifadelerle ilgili temel kuralları anlar, birbirine denk ifadeler oluşturur.",
      "difficulty": "kolay",
      "question": "$\\dfrac{2^5 \\cdot 2^{-2}}{2^{-1}}$ işleminin sonucu aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$2^2$",
        "$2^3$",
        "$2^6$",
        "$2^4$"
      ],
      "correctIndex": 3,
      "solution": "Pay $2^{5 + (-2)} = 2^3$ olur. $\\dfrac{2^3}{2^{-1}} = 2^{3 - (-1)} = 2^4$ bulunur."
    },
    {
      "id": "g8-2018-q014",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.2",
      "outcomeText": "Üslü ifadelerle ilgili temel kuralları anlar, birbirine denk ifadeler oluşturur.",
      "difficulty": "orta",
      "question": "$8^4 \\cdot 25^6$ işleminin sonucu kaç basamaklı bir doğal sayıdır?",
      "svgVisual": null,
      "options": [
        "$12$",
        "$15$",
        "$14$",
        "$13$"
      ],
      "correctIndex": 3,
      "solution": "$8^4 \\cdot 25^6 = (2^3)^4 \\cdot (5^2)^6 = 2^{12} \\cdot 5^{12} = 10^{12}$ olur. $10^{12}$ sayısı $1$'in yanında $12$ sıfır olduğundan $13$ basamaklıdır."
    },
    {
      "id": "g8-2018-q015",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.2",
      "outcomeText": "Üslü ifadelerle ilgili temel kuralları anlar, birbirine denk ifadeler oluşturur.",
      "difficulty": "zor",
      "question": "Bir laboratuvardaki bakteri sayısı her $20$ dakikada bir $2$ katına çıkmaktadır. Başlangıçta $4^3$ bakteri bulunan ortamda $2$ saat sonra toplam kaç bakteri olur?",
      "svgVisual": null,
      "options": [
        "$2^{10}$",
        "$2^{11}$",
        "$2^{14}$",
        "$2^{12}$"
      ],
      "correctIndex": 3,
      "solution": "$2\\text{ saat} = 120\\text{ dk}$ içinde $120 \\div 20 = 6$ kez bölünme gerçekleşir. $4^3 \\cdot 2^6 = 2^6 \\cdot 2^6 = 2^{12}$ bakteri olur."
    },
    {
      "id": "g8-2018-q016",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.3",
      "outcomeText": "Sayıların ondalık gösterimlerini 10’un tam sayı kuvvetlerini kullanarak çözümler.",
      "difficulty": "kolay",
      "question": "$3 \\cdot 10^1 + 5 \\cdot 10^0 + 4 \\cdot 10^{-2}$ şeklinde çözümlenen ondalık gösterim aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$35{,}4$",
        "$35{,}004$",
        "$305{,}04$",
        "$35{,}04$"
      ],
      "correctIndex": 3,
      "solution": "$30 + 5 + 0{,}04 = 35{,}04$ elde edilir."
    },
    {
      "id": "g8-2018-q017",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.3",
      "outcomeText": "Sayıların ondalık gösterimlerini 10’un tam sayı kuvvetlerini kullanarak çözümler.",
      "difficulty": "orta",
      "question": "$204{,}075$ ondalık gösteriminin $10$'un tam sayı kuvvetleriyle çözümlenmiş biçiminde aşağıdakilerden hangisi yer almaz?",
      "svgVisual": null,
      "options": [
        "$2 \\cdot 10^2$",
        "$4 \\cdot 10^0$",
        "$5 \\cdot 10^{-3}$",
        "$7 \\cdot 10^{-1}$"
      ],
      "correctIndex": 3,
      "solution": "$204{,}075 = 2 \\cdot 10^2 + 4 \\cdot 10^0 + 7 \\cdot 10^{-2} + 5 \\cdot 10^{-3}$ olduğundan $7 \\cdot 10^{-1}$ yer almaz."
    },
    {
      "id": "g8-2018-q018",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.3",
      "outcomeText": "Sayıların ondalık gösterimlerini 10’un tam sayı kuvvetlerini kullanarak çözümler.",
      "difficulty": "zor",
      "question": "Bir kargonun kütlesi $a \\cdot 10^1 + 2 \\cdot 10^0 + b \\cdot 10^{-1} + 5 \\cdot 10^{-2}\\text{ kg}$ olarak çözümlenmiştir. Kargonun kütlesi $12{,}35\\text{ kg}$ olduğuna göre $a + b$ toplamı kaçtır?",
      "svgVisual": null,
      "options": [
        "$3$",
        "$6$",
        "$5$",
        "$4$"
      ],
      "correctIndex": 3,
      "solution": "$12{,}35 = 1 \\cdot 10^1 + 2 \\cdot 10^0 + 3 \\cdot 10^{-1} + 5 \\cdot 10^{-2}$ olduğundan $a = 1$, $b = 3$ ve $a + b = 4$ bulunur."
    },
    {
      "id": "g8-2018-q019",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.4",
      "outcomeText": "Verilen bir sayıyı 10’un farklı tam sayı kuvvetlerini kullanarak ifade eder.",
      "difficulty": "kolay",
      "question": "$0{,}0045 \\cdot 10^5 = 45 \\cdot 10^k$ eşitliğinde $k$ tam sayısı kaçtır?",
      "svgVisual": null,
      "options": [
        "$1$",
        "$2$",
        "$3$",
        "$9$"
      ],
      "correctIndex": 0,
      "solution": "$0{,}0045$ sayısının virgülü $4$ basamak sağa kaydırılarak $45$ yapılırsa $10$'un kuvveti $4$ azalır: $k = 5 - 4 = 1$."
    },
    {
      "id": "g8-2018-q020",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.4",
      "outcomeText": "Verilen bir sayıyı 10’un farklı tam sayı kuvvetlerini kullanarak ifade eder.",
      "difficulty": "orta",
      "question": "$32000 \\cdot 10^{-7} = 0{,}32 \\cdot 10^m$ eşitliğini sağlayan $m$ değeri kaçtır?",
      "svgVisual": null,
      "options": [
        "$-12$",
        "$-3$",
        "$2$",
        "$-2$"
      ],
      "correctIndex": 3,
      "solution": "$32000 = 0{,}32 \\cdot 10^5$ olduğundan $0{,}32 \\cdot 10^5 \\cdot 10^{-7} = 0{,}32 \\cdot 10^{-2}$ olur. Böylece $m = -2$."
    },
    {
      "id": "g8-2018-q021",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.4",
      "outcomeText": "Verilen bir sayıyı 10’un farklı tam sayı kuvvetlerini kullanarak ifade eder.",
      "difficulty": "zor",
      "question": "$A = 0{,}0006 \\cdot 10^8$ ve $B = 1200 \\cdot 10^1$ olduğuna göre $\\dfrac{A}{B}$ oranı kaçtır?",
      "svgVisual": null,
      "options": [
        "$0{,}5$",
        "$500$",
        "$50$",
        "$5$"
      ],
      "correctIndex": 3,
      "solution": "$A = 6 \\cdot 10^{-4} \\cdot 10^8 = 6 \\cdot 10^4 = 60000$, $B = 12000$ olur. $\\dfrac{60000}{12000} = 5$."
    },
    {
      "id": "g8-2018-q022",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.5",
      "outcomeText": "Çok büyük ve çok küçük sayıları bilimsel gösterimle ifade eder ve karşılaştırır.",
      "difficulty": "kolay",
      "question": "$0{,}000034$ sayısının bilimsel gösterimi aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$3{,}4 \\cdot 10^{-4}$",
        "$0{,}34 \\cdot 10^{-4}$",
        "$34 \\cdot 10^{-6}$",
        "$3{,}4 \\cdot 10^{-5}$"
      ],
      "correctIndex": 3,
      "solution": "Bilimsel gösterimde katsayı $1 \\le a < 10$ olmalıdır. Virgül $5$ basamak sağa kaydırıldığında $3{,}4 \\cdot 10^{-5}$ elde edilir."
    },
    {
      "id": "g8-2018-q023",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.5",
      "outcomeText": "Çok büyük ve çok küçük sayıları bilimsel gösterimle ifade eder ve karşılaştırır.",
      "difficulty": "orta",
      "question": "Bir şehrin yıllık elektrik tüketimi $420\\,000\\,000\\text{ kWh}$ olarak ölçülmüştür. Bu değerin bilimsel gösterimi aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$4{,}2 \\cdot 10^7$",
        "$0{,}42 \\cdot 10^9$",
        "$42 \\cdot 10^7$",
        "$4{,}2 \\cdot 10^8$"
      ],
      "correctIndex": 3,
      "solution": "$420\\,000\\,000 = 4{,}2 \\cdot 10^8$ olarak bilimsel gösterimle yazılır."
    },
    {
      "id": "g8-2018-q024",
      "grade": 8,
      "themeId": "g8-t2",
      "themeTitle": "Üslü İfadeler",
      "outcomeCode": "M.8.1.2.5",
      "outcomeText": "Çok büyük ve çok küçük sayıları bilimsel gösterimle ifade eder ve karşılaştırır.",
      "difficulty": "zor",
      "question": "Bir insan saç telinin kalınlığı yaklaşık $7{,}5 \\cdot 10^{-5}\\text{ m}$'dir. Yan yana dizilen $4000$ saç telinin toplam genişliğinin metre cinsinden bilimsel gösterimi nedir?",
      "svgVisual": null,
      "options": [
        "$3 \\cdot 10^{-1}$",
        "$3 \\cdot 10^{-2}$",
        "$3 \\cdot 10^0$",
        "$3{,}0 \\cdot 10^{-3}$"
      ],
      "correctIndex": 0,
      "solution": "$4000 \\cdot 7{,}5 \\cdot 10^{-5} = 4 \\cdot 10^3 \\cdot 7{,}5 \\cdot 10^{-5} = 30 \\cdot 10^{-2} = 3 \\cdot 10^{-1}\\text{ m}$ bulunur."
    },
    {
      "id": "g8-2018-q025",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.1",
      "outcomeText": "Tam kare pozitif tam sayılarla bu sayıların karekökleri arasındaki ilişkiyi belirler.",
      "difficulty": "kolay",
      "question": "Alanı $196\\text{ cm}^2$ olan bir karenin çevresi kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "square",
        "labels": {
          "a": "a",
          "b": "a"
        }
      },
      "options": [
        "$48$",
        "$52$",
        "$64$",
        "$56$"
      ],
      "correctIndex": 3,
      "solution": "Bir kenar uzunluğu $\\sqrt{196} = 14\\text{ cm}$ olduğundan çevre $4 \\cdot 14 = 56\\text{ cm}$ bulunur."
    },
    {
      "id": "g8-2018-q026",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.1",
      "outcomeText": "Tam kare pozitif tam sayılarla bu sayıların karekökleri arasındaki ilişkiyi belirler.",
      "difficulty": "orta",
      "question": "$\\sqrt{121} + \\sqrt{256} - \\sqrt{169}$ işleminin sonucu kaçtır?",
      "svgVisual": null,
      "options": [
        "$14$",
        "$12$",
        "$16$",
        "$18$"
      ],
      "correctIndex": 0,
      "solution": "$\\sqrt{121} = 11$, $\\sqrt{256} = 16$, $\\sqrt{169} = 13$ olduğundan $11 + 16 - 13 = 14$."
    },
    {
      "id": "g8-2018-q027",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.1",
      "outcomeText": "Tam kare pozitif tam sayılarla bu sayıların karekökleri arasındaki ilişkiyi belirler.",
      "difficulty": "zor",
      "question": "İki basamaklı kaç farklı tam kare doğal sayı vardır ve bu sayıların kareköklerinin toplamı kaçtır?",
      "svgVisual": null,
      "options": [
        "$5$ tane; toplam $30$",
        "$7$ tane; toplam $45$",
        "$6$ tane; toplam $42$",
        "$6$ tane; toplam $39$"
      ],
      "correctIndex": 3,
      "solution": "İki basamaklı tam kareler $16, 25, 36, 49, 64, 81$ olmak üzere $6$ tanedir. Karekökleri toplamı $4 + 5 + 6 + 7 + 8 + 9 = 39$ olur."
    },
    {
      "id": "g8-2018-q028",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.2",
      "outcomeText": "Tam kare olmayan kareköklü bir sayının hangi iki doğal sayı arasında olduğunu belirler.",
      "difficulty": "kolay",
      "question": "$\\sqrt{54}$ sayısı hangi iki ardışık doğal sayı arasındadır?",
      "svgVisual": {
        "type": "number_line",
        "min": 5,
        "max": 10,
        "points": [
          {
            "val": 7.35,
            "label": "√54",
            "color": "#38bdf8"
          }
        ]
      },
      "options": [
        "$7$ ile $8$",
        "$6$ ile $7$",
        "$8$ ile $9$",
        "$5$ ile $6$"
      ],
      "correctIndex": 0,
      "solution": "$49 < 54 < 64$ olduğundan $\\sqrt{49} < \\sqrt{54} < \\sqrt{64}$, yani $7 < \\sqrt{54} < 8$ bulunur."
    },
    {
      "id": "g8-2018-q029",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.2",
      "outcomeText": "Tam kare olmayan kareköklü bir sayının hangi iki doğal sayı arasında olduğunu belirler.",
      "difficulty": "orta",
      "question": "$\\sqrt{110}$ sayısına en yakın doğal sayı kaçtır?",
      "svgVisual": null,
      "options": [
        "$9$",
        "$12$",
        "$11$",
        "$10$"
      ],
      "correctIndex": 3,
      "solution": "$100 < 110 < 121$ aralığında $110 - 100 = 10$ ve $121 - 110 = 11$ olduğundan $\\sqrt{110}$ sayısı $\\sqrt{100} = 10$'a daha yakındır."
    },
    {
      "id": "g8-2018-q030",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.2",
      "outcomeText": "Tam kare olmayan kareköklü bir sayının hangi iki doğal sayı arasında olduğunu belirler.",
      "difficulty": "zor",
      "question": "Sayı doğrusunda $\\sqrt{20}$ ile $\\sqrt{95}$ sayıları arasında kaç tane doğal sayı vardır?",
      "svgVisual": null,
      "options": [
        "$5$",
        "$4$",
        "$6$",
        "$7$"
      ],
      "correctIndex": 0,
      "solution": "$4 < \\sqrt{20} < 5$ ve $9 < \\sqrt{95} < 10$ olduğundan bu aralıktaki doğal sayılar $5, 6, 7, 8, 9$ olmak üzere $5$ tanedir."
    },
    {
      "id": "g8-2018-q031",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.3",
      "outcomeText": "Kareköklü bir ifadeyi a b şeklinde yazar ve a b şeklindeki ifadede katsayıyı kök içine alır.",
      "difficulty": "kolay",
      "question": "$\\sqrt{75}$ ifadesinin $a\\sqrt{b}$ biçimindeki en sade yazılışı aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$3\\sqrt{5}$",
        "$25\\sqrt{3}$",
        "$5\\sqrt{5}$",
        "$5\\sqrt{3}$"
      ],
      "correctIndex": 3,
      "solution": "$\\sqrt{75} = \\sqrt{25 \\cdot 3} = 5\\sqrt{3}$ olur."
    },
    {
      "id": "g8-2018-q032",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.3",
      "outcomeText": "Kareköklü bir ifadeyi a b şeklinde yazar ve a b şeklindeki ifadede katsayıyı kök içine alır.",
      "difficulty": "orta",
      "question": "$a = 3\\sqrt{7}$, $b = 4\\sqrt{5}$ ve $c = 2\\sqrt{17}$ sayılarının küçükten büyüğe sıralanışı aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$a < c < b$",
        "$c < a < b$",
        "$a < b < c$",
        "$b < c < a$"
      ],
      "correctIndex": 0,
      "solution": "Katsayılar kök içine alınırsa $a = \\sqrt{63}$, $b = \\sqrt{80}$, $c = \\sqrt{68}$ olur. Dolayısıyla $a < c < b$."
    },
    {
      "id": "g8-2018-q033",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.3",
      "outcomeText": "Kareköklü bir ifadeyi a b şeklinde yazar ve a b şeklindeki ifadede katsayıyı kök içine alır.",
      "difficulty": "zor",
      "question": "$a$ ve $b$ pozitif tam sayılar olmak üzere $\\sqrt{108} = a\\sqrt{b}$ eşitliğini sağlayan kaç farklı $(a, b)$ sıralı ikilisi vardır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$3$",
        "$2$",
        "$5$"
      ],
      "correctIndex": 0,
      "solution": "$108 = 1^2 \\cdot 108 = 2^2 \\cdot 27 = 3^2 \\cdot 12 = 6^2 \\cdot 3$ olduğundan $(a,b)$ ikilileri $(1,108), (2,27), (3,12), (6,3)$ olmak üzere $4$ tanedir."
    },
    {
      "id": "g8-2018-q034",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.4",
      "outcomeText": "Kareköklü ifadelerde çarpma ve bölme işlemlerini yapar.",
      "difficulty": "kolay",
      "question": "$2\\sqrt{3} \\cdot 4\\sqrt{6}$ işleminin sonucu aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$8\\sqrt{2}$",
        "$16\\sqrt{2}$",
        "$24\\sqrt{3}$",
        "$24\\sqrt{2}$"
      ],
      "correctIndex": 3,
      "solution": "$2\\sqrt{3} \\cdot 4\\sqrt{6} = 8\\sqrt{18} = 8 \\cdot 3\\sqrt{2} = 24\\sqrt{2}$ bulunur."
    },
    {
      "id": "g8-2018-q035",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.4",
      "outcomeText": "Kareköklü ifadelerde çarpma ve bölme işlemlerini yapar.",
      "difficulty": "orta",
      "question": "$\\dfrac{\\sqrt{96} \\cdot \\sqrt{15}}{\\sqrt{40}}$ işleminin sonucu kaçtır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$6$",
        "$3\\sqrt{2}$",
        "$6\\sqrt{2}$"
      ],
      "correctIndex": 1,
      "solution": "Tek kök içinde $\\sqrt{\\dfrac{96 \\cdot 15}{40}} = \\sqrt{\\dfrac{1440}{40}} = \\sqrt{36} = 6$ bulunur."
    },
    {
      "id": "g8-2018-q036",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.4",
      "outcomeText": "Kareköklü ifadelerde çarpma ve bölme işlemlerini yapar.",
      "difficulty": "zor",
      "question": "Alanı $12\\sqrt{6}\\text{ cm}^2$ olan bir dikdörtgenin kenarlarından biri $2\\sqrt{3}\\text{ cm}$ ise diğer kenar uzunluğu kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "? cm",
          "b": "2√3 cm"
        }
      },
      "options": [
        "$3\\sqrt{2}$",
        "$6\\sqrt{2}$",
        "$4\\sqrt{2}$",
        "$6\\sqrt{3}$"
      ],
      "correctIndex": 1,
      "solution": "Diğer kenar $\\dfrac{12\\sqrt{6}}{2\\sqrt{3}} = 6\\sqrt{2}\\text{ cm}$ bulunur."
    },
    {
      "id": "g8-2018-q037",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.5",
      "outcomeText": "Kareköklü ifadelerde toplama ve çıkarma işlemlerini yapar.",
      "difficulty": "kolay",
      "question": "$\\sqrt{18} + \\sqrt{32} - \\sqrt{8}$ işleminin sonucu kaçtır?",
      "svgVisual": null,
      "options": [
        "$4\\sqrt{2}$",
        "$5\\sqrt{2}$",
        "$6\\sqrt{2}$",
        "$7\\sqrt{2}$"
      ],
      "correctIndex": 1,
      "solution": "$3\\sqrt{2} + 4\\sqrt{2} - 2\\sqrt{2} = 5\\sqrt{2}$ bulunur."
    },
    {
      "id": "g8-2018-q038",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.5",
      "outcomeText": "Kareköklü ifadelerde toplama ve çıkarma işlemlerini yapar.",
      "difficulty": "orta",
      "question": "Kenar uzunlukları $\\sqrt{27}\\text{ cm}$ ve $\\sqrt{48}\\text{ cm}$ olan bir dikdörtgenin çevresi kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "√48 cm",
          "b": "√27 cm"
        }
      },
      "options": [
        "$14\\sqrt{3}$",
        "$12\\sqrt{3}$",
        "$7\\sqrt{3}$",
        "$16\\sqrt{3}$"
      ],
      "correctIndex": 0,
      "solution": "$\\sqrt{27} = 3\\sqrt{3}$ ve $\\sqrt{48} = 4\\sqrt{3}$ olduğundan çevre $2(3\\sqrt{3} + 4\\sqrt{3}) = 14\\sqrt{3}\\text{ cm}$ olur."
    },
    {
      "id": "g8-2018-q039",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.5",
      "outcomeText": "Kareköklü ifadelerde toplama ve çıkarma işlemlerini yapar.",
      "difficulty": "zor",
      "question": "Uzunluğu $\\sqrt{200}\\text{ m}$ olan bir ipten önce $\\sqrt{18}\\text{ m}$, sonra kalan ipten $\\sqrt{50}\\text{ m}$ kesiliyor. Geriye kaç metre ip kalır?",
      "svgVisual": null,
      "options": [
        "$\\sqrt{8}$",
        "$\\sqrt{12}$",
        "$\\sqrt{18}$",
        "$\\sqrt{32}$"
      ],
      "correctIndex": 0,
      "solution": "$\\sqrt{200} = 10\\sqrt{2}$, $\\sqrt{18} = 3\\sqrt{2}$, $\\sqrt{50} = 5\\sqrt{2}$. Kalan ip: $10\\sqrt{2} - 3\\sqrt{2} - 5\\sqrt{2} = 2\\sqrt{2} = \\sqrt{8}\\text{ m}$."
    },
    {
      "id": "g8-2018-q040",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.6",
      "outcomeText": "Kareköklü bir ifade ile çarpıldığında, sonucu bir doğal sayı yapan çarpanlara örnek verir.",
      "difficulty": "kolay",
      "question": "$\\sqrt{28}$ sayısı aşağıdakilerden hangisi ile çarpılırsa sonuç bir doğal sayı olur?",
      "svgVisual": null,
      "options": [
        "$\\sqrt{2}$",
        "$\\sqrt{3}$",
        "$\\sqrt{14}$",
        "$\\sqrt{7}$"
      ],
      "correctIndex": 3,
      "solution": "$\\sqrt{28} = 2\\sqrt{7}$ olduğundan $\\sqrt{7}$ ile çarpıldığında $2 \\cdot 7 = 14$ (doğal sayı) elde edilir."
    },
    {
      "id": "g8-2018-q041",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.6",
      "outcomeText": "Kareköklü bir ifade ile çarpıldığında, sonucu bir doğal sayı yapan çarpanlara örnek verir.",
      "difficulty": "orta",
      "question": "$\\sqrt{45}$ sayısı aşağıdakilerden hangisi ile çarpıldığında sonuç bir doğal sayı OLMAZ?",
      "svgVisual": null,
      "options": [
        "$\\sqrt{5}$",
        "$\\sqrt{20}$",
        "$\\sqrt{80}$",
        "$\\sqrt{50}$"
      ],
      "correctIndex": 3,
      "solution": "$\\sqrt{45} = 3\\sqrt{5}$'tir. $\\sqrt{5}, \\sqrt{20}=2\\sqrt{5}, \\sqrt{80}=4\\sqrt{5}$ ile çarpımlar doğal sayı olur; $\\sqrt{50}=5\\sqrt{2}$ ile çarpım $15\\sqrt{10}$ olup irrasyoneldir."
    },
    {
      "id": "g8-2018-q042",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.6",
      "outcomeText": "Kareköklü bir ifade ile çarpıldığında, sonucu bir doğal sayı yapan çarpanlara örnek verir.",
      "difficulty": "zor",
      "question": "Kısa kenarı $\\sqrt{12}\\text{ cm}$ olan bir dikdörtgenin alanı santimetrekare cinsinden bir doğal sayıdır. Bu dikdörtgenin uzun kenarı aşağıdakilerden hangisi olabilir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "? cm",
          "b": "√12 cm"
        }
      },
      "options": [
        "$\\sqrt{27}$",
        "$\\sqrt{24}$",
        "$\\sqrt{18}$",
        "$\\sqrt{32}$"
      ],
      "correctIndex": 0,
      "solution": "$\\sqrt{12} = 2\\sqrt{3}$ olduğundan alanın doğal sayı olması için uzun kenar $k\\sqrt{3}$ biçiminde olmalıdır. $\\sqrt{27} = 3\\sqrt{3}$ bu koşulu sağlar ($2\\sqrt{3} \\cdot 3\\sqrt{3} = 18$)."
    },
    {
      "id": "g8-2018-q043",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.7",
      "outcomeText": "Ondalık ifadelerin kareköklerini belirler.",
      "difficulty": "kolay",
      "question": "$\\sqrt{0{,}64} + \\sqrt{1{,}44}$ işleminin sonucu kaçtır?",
      "svgVisual": null,
      "options": [
        "$1{,}8$",
        "$2$",
        "$2{,}2$",
        "$2{,}4$"
      ],
      "correctIndex": 1,
      "solution": "$\\sqrt{0{,}64} = 0{,}8$ ve $\\sqrt{1{,}44} = 1{,}2$ olduğundan $0{,}8 + 1{,}2 = 2$ bulunur."
    },
    {
      "id": "g8-2018-q044",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.7",
      "outcomeText": "Ondalık ifadelerin kareköklerini belirler.",
      "difficulty": "orta",
      "question": "$\\dfrac{\\sqrt{2{,}25} - \\sqrt{0{,}25}}{\\sqrt{0{,}04}}$ işleminin sonucu kaçtır?",
      "svgVisual": null,
      "options": [
        "$2{,}5$",
        "$5$",
        "$10$",
        "$25$"
      ],
      "correctIndex": 1,
      "solution": "$\\sqrt{2{,}25} = 1{,}5$, $\\sqrt{0{,}25} = 0{,}5$, $\\sqrt{0{,}04} = 0{,}2$ olur. $\\dfrac{1{,}5 - 0{,}5}{0{,}2} = \\dfrac{1}{0{,}2} = 5$."
    },
    {
      "id": "g8-2018-q045",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.7",
      "outcomeText": "Ondalık ifadelerin kareköklerini belirler.",
      "difficulty": "zor",
      "question": "Bir kenarı $\\sqrt{0{,}09}\\text{ m}$ olan kare fayanslardan $100$ tanesi yan yana getirilerek boşluk kalmadan bir kare zemin kaplanıyor. Oluşan büyük karenin çevresi kaç metredir?",
      "svgVisual": null,
      "options": [
        "$6$",
        "$9$",
        "$15$",
        "$12$"
      ],
      "correctIndex": 3,
      "solution": "Bir fayansın kenarı $\\sqrt{0{,}09} = 0{,}3\\text{ m}$'dir. $100$ fayans $10 \\times 10$ düzeninde dizilir; büyük karenin kenarı $10 \\cdot 0{,}3 = 3\\text{ m}$ ve çevresi $4 \\cdot 3 = 12\\text{ m}$ olur."
    },
    {
      "id": "g8-2018-q046",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.8",
      "outcomeText": "Gerçek sayıları tanır, rasyonel ve irrasyonel sayılarla ilişkilendirir.",
      "difficulty": "kolay",
      "question": "Aşağıdaki sayılardan hangisi irrasyonel bir sayıdır?",
      "svgVisual": null,
      "options": [
        "$\\sqrt{12}$",
        "$0{,}\\overline{3}$",
        "$\\sqrt{49}$",
        "$-\\dfrac{5}{2}$"
      ],
      "correctIndex": 0,
      "solution": "$\\sqrt{49}=7$, $0{,}\\overline{3}=\\dfrac{1}{3}$ ve $-\\dfrac{5}{2}$ rasyoneldir. $\\sqrt{12}=2\\sqrt{3}$ iki tam sayının oranı şeklinde yazılamadığı için irrasyoneldir."
    },
    {
      "id": "g8-2018-q047",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.8",
      "outcomeText": "Gerçek sayıları tanır, rasyonel ve irrasyonel sayılarla ilişkilendirir.",
      "difficulty": "orta",
      "question": "$\\sqrt{0{,}36}$, $\\pi$, $-\\sqrt{25}$, $2\\sqrt{5}$, $1{,}2\\overline{4}$ sayılarından kaç tanesi rasyonel sayıdır?",
      "svgVisual": null,
      "options": [
        "$2$",
        "$3$",
        "$4$",
        "$5$"
      ],
      "correctIndex": 1,
      "solution": "$\\sqrt{0{,}36} = 0{,}6$, $-\\sqrt{25} = -5$ ve $1{,}2\\overline{4}$ devirli ondalık sayısı rasyoneldir ($3$ tane). $\\pi$ ve $2\\sqrt{5}$ irrasyoneldir."
    },
    {
      "id": "g8-2018-q048",
      "grade": 8,
      "themeId": "g8-t3",
      "themeTitle": "Kareköklü İfadeler",
      "outcomeCode": "M.8.1.3.8",
      "outcomeText": "Gerçek sayıları tanır, rasyonel ve irrasyonel sayılarla ilişkilendirir.",
      "difficulty": "zor",
      "question": "$x$ bir irrasyonel sayı ve $y$ sıfırdan farklı bir rasyonel sayı olmak üzere aşağıdakilerden hangisi HER ZAMAN irrasyoneldir?",
      "svgVisual": null,
      "options": [
        "$x^2$",
        "$x \\cdot y$",
        "$x + (-x)$",
        "$\\dfrac{x}{x}$"
      ],
      "correctIndex": 1,
      "solution": "Örneğin $x = \\sqrt{2}$ iken $x^2 = 2$, $x+(-x)=0$, $\\dfrac{x}{x}=1$ rasyoneldir. Sıfırdan farklı bir rasyonel sayı ile irrasyonel bir sayının çarpımı ($x \\cdot y$) her zaman irrasyoneldir."
    },
    {
      "id": "g8-2018-q049",
      "grade": 8,
      "themeId": "g8-t4",
      "themeTitle": "Veri Analizi",
      "outcomeCode": "M.8.4.1.1",
      "outcomeText": "En fazla üç veri grubuna ait çizgi ve sütun grafiklerini yorumlar.",
      "difficulty": "kolay",
      "question": "Yukarıdaki sütun grafiğinde bir öğrencinin dört günde çözdüğü soru sayıları verilmiştir. Bu öğrenci dört günde toplam kaç soru çözmüştür?",
      "svgVisual": {
        "type": "bar_chart",
        "title": "Günlük Çözülen Soru Sayısı",
        "bars": [
          {
            "label": "Pzt",
            "value": 45,
            "color": "#38bdf8"
          },
          {
            "label": "Sal",
            "value": 60,
            "color": "#34d399"
          },
          {
            "label": "Çar",
            "value": 55,
            "color": "#fbbf24"
          },
          {
            "label": "Per",
            "value": 80,
            "color": "#f472b6"
          }
        ]
      },
      "options": [
        "$220$",
        "$230$",
        "$250$",
        "$240$"
      ],
      "correctIndex": 3,
      "solution": "Toplam soru sayısı $45 + 60 + 55 + 80 = 240$ bulunur."
    },
    {
      "id": "g8-2018-q050",
      "grade": 8,
      "themeId": "g8-t4",
      "themeTitle": "Veri Analizi",
      "outcomeCode": "M.8.4.1.1",
      "outcomeText": "En fazla üç veri grubuna ait çizgi ve sütun grafiklerini yorumlar.",
      "difficulty": "orta",
      "question": "Yukarıdaki çizgi grafiği bir mağazanın beş aylık satış adetlerini göstermektedir. En yüksek satış ile en düşük satış arasındaki fark, beş aylık ortalamadan kaç eksiktir?",
      "svgVisual": {
        "type": "line_chart",
        "title": "Aylık Satış Adetleri",
        "points": [
          {
            "label": "Oca",
            "value": 40
          },
          {
            "label": "Şub",
            "value": 55
          },
          {
            "label": "Mar",
            "value": 70
          },
          {
            "label": "Nis",
            "value": 60
          },
          {
            "label": "May",
            "value": 75
          }
        ]
      },
      "options": [
        "$20$",
        "$25$",
        "$30$",
        "$35$"
      ],
      "correctIndex": 1,
      "solution": "Ortalama $\\dfrac{40 + 55 + 70 + 60 + 75}{5} = \\dfrac{300}{5} = 60$'tır. En yüksek ile en düşük farkı $75 - 40 = 35$ olduğundan $60 - 35 = 25$ eksiktir."
    },
    {
      "id": "g8-2018-q051",
      "grade": 8,
      "themeId": "g8-t4",
      "themeTitle": "Veri Analizi",
      "outcomeCode": "M.8.4.1.1",
      "outcomeText": "En fazla üç veri grubuna ait çizgi ve sütun grafiklerini yorumlar.",
      "difficulty": "zor",
      "question": "Yukarıdaki sütun grafiği bir kütüphanedeki kitap türlerinin sayısını göstermektedir. Roman sayısı, diğer üç türün toplam sayısının yüzde kaçıdır?",
      "svgVisual": {
        "type": "bar_chart",
        "title": "Kütüphane Kitap Dağılımı",
        "bars": [
          {
            "label": "Roman",
            "value": 90,
            "color": "#38bdf8"
          },
          {
            "label": "Bilim",
            "value": 45,
            "color": "#34d399"
          },
          {
            "label": "Tarih",
            "value": 65,
            "color": "#fbbf24"
          },
          {
            "label": "Şiir",
            "value": 40,
            "color": "#f472b6"
          }
        ]
      },
      "options": [
        "$60$",
        "$55$",
        "$50$",
        "$65$"
      ],
      "correctIndex": 0,
      "solution": "Diğer üç türün toplamı $45 + 65 + 40 = 150$'dir. Romanların oranı $\\dfrac{90}{150} = \\dfrac{3}{5} = \\%60$ olur."
    },
    {
      "id": "g8-2018-q052",
      "grade": 8,
      "themeId": "g8-t4",
      "themeTitle": "Veri Analizi",
      "outcomeCode": "M.8.4.1.2",
      "outcomeText": "Verileri sütun, daire veya çizgi grafiği ile gösterir ve bu gösterimler arasında uygun olan dönüşümleri yapar.",
      "difficulty": "kolay",
      "question": "Yukarıdaki daire grafiği $180$ öğrencinin katıldığı spor kurslarının dağılımını göstermektedir. Basketbol kursuna katılan kaç öğrenci vardır?",
      "svgVisual": {
        "type": "pie_chart",
        "slices": [
          {
            "label": "Futbol",
            "angle": 140,
            "color": "#38bdf8"
          },
          {
            "label": "Basketbol",
            "angle": 100,
            "color": "#34d399"
          },
          {
            "label": "Voleybol",
            "angle": 120,
            "color": "#fbbf24"
          }
        ]
      },
      "options": [
        "$40$",
        "$45$",
        "$60$",
        "$50$"
      ],
      "correctIndex": 3,
      "solution": "$360^\\circ$ tamamı $180$ öğrenciye karşılık geliyorsa her $2^\\circ$ bir öğrencidir. $100^\\circ \\div 2 = 50$ öğrenci bulunur."
    },
    {
      "id": "g8-2018-q053",
      "grade": 8,
      "themeId": "g8-t4",
      "themeTitle": "Veri Analizi",
      "outcomeCode": "M.8.4.1.2",
      "outcomeText": "Verileri sütun, daire veya çizgi grafiği ile gösterir ve bu gösterimler arasında uygun olan dönüşümleri yapar.",
      "difficulty": "orta",
      "question": "Bir çiftlikte $40$ koyun, $50$ keçi ve $90$ tavuk vardır. Bu veriler daire grafiğiyle gösterildiğinde keçilere ait merkez açı kaç derece olur?",
      "svgVisual": null,
      "options": [
        "$100^\\circ$",
        "$90^\\circ$",
        "$80^\\circ$",
        "$120^\\circ$"
      ],
      "correctIndex": 0,
      "solution": "Toplam hayvan sayısı $40 + 50 + 90 = 180$'dir. Keçilerin merkez açısı $\\dfrac{50}{180} \\cdot 360^\\circ = 100^\\circ$ olur."
    },
    {
      "id": "g8-2018-q054",
      "grade": 8,
      "themeId": "g8-t4",
      "themeTitle": "Veri Analizi",
      "outcomeCode": "M.8.4.1.2",
      "outcomeText": "Verileri sütun, daire veya çizgi grafiği ile gösterir ve bu gösterimler arasında uygun olan dönüşümleri yapar.",
      "difficulty": "zor",
      "question": "Yukarıdaki daire grafiğinde bir fabrikada üretilen $A$, $B$, $C$ ve $D$ ürünlerinin dağılımı verilmiştir. $B$ ürününden $C$ ürününden $45$ adet fazla üretildiğine göre toplam kaç ürün üretilmiştir?",
      "svgVisual": {
        "type": "pie_chart",
        "slices": [
          {
            "label": "A",
            "angle": 110,
            "color": "#38bdf8"
          },
          {
            "label": "B",
            "angle": 135,
            "color": "#34d399"
          },
          {
            "label": "C",
            "angle": 75,
            "color": "#fbbf24"
          },
          {
            "label": "D",
            "angle": 40,
            "color": "#f472b6"
          }
        ]
      },
      "options": [
        "$240$",
        "$270$",
        "$300$",
        "$360$"
      ],
      "correctIndex": 1,
      "solution": "$B$ ve $C$ arasındaki açı farkı $135^\\circ - 75^\\circ = 60^\\circ$'dir. $60^\\circ$ dilimi $45$ ürüne karşılık geliyorsa $360^\\circ = 6 \\cdot 60^\\circ$ olduğundan toplam $6 \\cdot 45 = 270$ ürün üretilmiştir."
    },
    {
      "id": "g8-2018-q055",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.1",
      "outcomeText": "Bir olaya ait olası durumları belirler.",
      "difficulty": "kolay",
      "question": "\"MATEMATİK\" kelimesinin her bir harfi özdeş kartlara yazılıp bir torbaya atılıyor. Rastgele çekilen bir kart için kaç olası durum vardır?",
      "svgVisual": null,
      "options": [
        "$6$",
        "$7$",
        "$8$",
        "$9$"
      ],
      "correctIndex": 3,
      "solution": "M-A-T-E-M-A-T-İ-K kelimesinde $9$ harf bulunduğu için rastgele çekilen bir kartta $9$ olası durum vardır."
    },
    {
      "id": "g8-2018-q056",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.1",
      "outcomeText": "Bir olaya ait olası durumları belirler.",
      "difficulty": "orta",
      "question": "$1$'den $20$'ye kadar (dâhil) numaralandırılmış özdeş toplardan rastgele biri seçiliyor. Seçilen topun numarasının asal sayı olması olayı için kaç olası durum vardır?",
      "svgVisual": null,
      "options": [
        "$7$",
        "$8$",
        "$9$",
        "$10$"
      ],
      "correctIndex": 1,
      "solution": "$1$ ile $20$ arasındaki asal sayılar $2, 3, 5, 7, 11, 13, 17, 19$ olmak üzere $8$ tanedir."
    },
    {
      "id": "g8-2018-q057",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.1",
      "outcomeText": "Bir olaya ait olası durumları belirler.",
      "difficulty": "zor",
      "question": "İki basamaklı doğal sayılar özdeş kartlara yazılıp bir kutuya atılıyor. Çekilen karttaki sayının rakamları toplamının $5$ olması olayı için kaç olası durum vardır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$5$",
        "$6$",
        "$7$"
      ],
      "correctIndex": 1,
      "solution": "Rakamları toplamı $5$ olan iki basamaklı sayılar $14, 23, 32, 41, 50$ olmak üzere toplam $5$ olası durum vardır."
    },
    {
      "id": "g8-2018-q058",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.2",
      "outcomeText": "“Daha fazla”, “eşit”, “daha az” olasılıklı olayları ayırt eder, örnek verir.",
      "difficulty": "kolay",
      "question": "Bir torbada $5$ kırmızı, $7$ mavi ve $5$ sarı özdeş bilye vardır. Rastgele çekilen bir bilyenin rengi ile ilgili aşağıdakilerden hangisi doğrudur?",
      "svgVisual": null,
      "options": [
        "Kırmızı ve sarı gelme olasılığı eşittir.",
        "En az olasılıklı renk mavidir.",
        "Sarı gelme olasılığı maviden fazladır.",
        "Tüm renklerin gelme olasılığı eşittir."
      ],
      "correctIndex": 0,
      "solution": "Kırmızı ($5$) ve sarı ($5$) bilye sayıları eşit olduğundan kırmızı ve sarı gelme olasılıkları eşittir."
    },
    {
      "id": "g8-2018-q059",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.2",
      "outcomeText": "“Daha fazla”, “eşit”, “daha az” olasılıklı olayları ayırt eder, örnek verir.",
      "difficulty": "orta",
      "question": "Hilesiz bir zar atıldığında üst yüze gelen sayının asal sayı olması olayı ile çift sayı olması olayının olasılıkları nasıl karşılaştırılır?",
      "svgVisual": null,
      "options": [
        "Asal gelmesi daha fazladır.",
        "Çift gelmesi daha fazladır.",
        "İkisi de kesin olaydır.",
        "İki olayın olasılıkları eşittir."
      ],
      "correctIndex": 3,
      "solution": "Asal sayılar $\\{2, 3, 5\\}$ ($3$ durum) ve çift sayılar $\\{2, 4, 6\\}$ ($3$ durum) olduğundan iki olayın olma olasılıkları eşittir."
    },
    {
      "id": "g8-2018-q060",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.2",
      "outcomeText": "“Daha fazla”, “eşit”, “daha az” olasılıklı olayları ayırt eder, örnek verir.",
      "difficulty": "zor",
      "question": "Bir kutuda $4$ beyaz, $6$ siyah ve $x$ tane yeşil top vardır. Rastgele çekilen bir topun siyah olma olasılığı yeşil olma olasılığından az, beyaz olma olasılığından fazla olduğuna göre $x$ en az kaçtır?",
      "svgVisual": null,
      "options": [
        "$7$",
        "$6$",
        "$5$",
        "$8$"
      ],
      "correctIndex": 0,
      "solution": "Siyah ($6$), yeşilden ($x$) az olduğuna göre $x > 6$ olmalıdır. Dolayısıyla $x$ en az $7$ olur."
    },
    {
      "id": "g8-2018-q061",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.3",
      "outcomeText": "Eşit şansa sahip olan olaylarda her bir çıktının olasılık değerinin eşit olduğunu ve bu değerin 1/n olduğunu açıklar.",
      "difficulty": "kolay",
      "question": "Eşit dilimlere ayrılmış $8$ bölmeli bir çark çevrildiğinde okun belirli bir dilime gelme olasılığı kaçtır?",
      "svgVisual": null,
      "options": [
        "$\\dfrac{1}{4}$",
        "$\\dfrac{1}{6}$",
        "$\\dfrac{1}{10}$",
        "$\\dfrac{1}{8}$"
      ],
      "correctIndex": 3,
      "solution": "Eşit şansa sahip $8$ çıktı olduğundan her bir çıktının olasılığı $\\dfrac{1}{8}$'dir."
    },
    {
      "id": "g8-2018-q062",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.3",
      "outcomeText": "Eşit şansa sahip olan olaylarda her bir çıktının olasılık değerinin eşit olduğunu ve bu değerin 1/n olduğunu açıklar.",
      "difficulty": "orta",
      "question": "Rakamların tamamı ($0$'dan $9$'a kadar) özdeş kartlara yazılıp torbaya atılıyor. Rastgele çekilen bir kartın üzerinde $7$ yazma olasılığı kaçtır?",
      "svgVisual": null,
      "options": [
        "$\\dfrac{1}{10}$",
        "$\\dfrac{1}{9}$",
        "$\\dfrac{1}{7}$",
        "$\\dfrac{7}{10}$"
      ],
      "correctIndex": 0,
      "solution": "Toplam $10$ rakam vardır ve her biri eşit şansa sahiptir; $7$ gelme olasılığı $\\dfrac{1}{10}$'dur."
    },
    {
      "id": "g8-2018-q063",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.3",
      "outcomeText": "Eşit şansa sahip olan olaylarda her bir çıktının olasılık değerinin eşit olduğunu ve bu değerin 1/n olduğunu açıklar.",
      "difficulty": "zor",
      "question": "Eşit şansa sahip $n$ çıktısı olan bir deneyde her bir çıktının olasılığı $\\dfrac{1}{2n - 9}$ olarak ifade edilmiştir. Buna göre bu deneyde kaç olası durum vardır?",
      "svgVisual": null,
      "options": [
        "$7$",
        "$8$",
        "$10$",
        "$9$"
      ],
      "correctIndex": 3,
      "solution": "Eşit şansa sahip $n$ çıktılı deneyde her çıktının olasılığı $\\dfrac{1}{n}$'dir. $\\dfrac{1}{n} = \\dfrac{1}{2n - 9} \\Rightarrow n = 2n - 9 \\Rightarrow n = 9$."
    },
    {
      "id": "g8-2018-q064",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.4",
      "outcomeText": "Olasılık değerinin 0 ile 1 arasında (0 ve 1 dâhil) olduğunu anlar.",
      "difficulty": "kolay",
      "question": "Aşağıdakilerden hangisi bir olayın olma olasılığı OLAMAZ?",
      "svgVisual": null,
      "options": [
        "$0$",
        "$\\dfrac{3}{5}$",
        "$1$",
        "$\\dfrac{7}{6}$"
      ],
      "correctIndex": 3,
      "solution": "Bir olayın olasılığı $0$ ile $1$ arasında ($0$ ve $1$ dâhil) olmalıdır. $\\dfrac{7}{6} > 1$ olduğundan olasılık değeri olamaz."
    },
    {
      "id": "g8-2018-q065",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.4",
      "outcomeText": "Olasılık değerinin 0 ile 1 arasında (0 ve 1 dâhil) olduğunu anlar.",
      "difficulty": "orta",
      "question": "Bir olayın olma olasılığı $\\dfrac{5}{12}$ ise bu olayın OLMAMA olasılığı kaçtır?",
      "svgVisual": null,
      "options": [
        "$\\dfrac{5}{12}$",
        "$\\dfrac{6}{12}$",
        "$\\dfrac{7}{12}$",
        "$\\dfrac{11}{12}$"
      ],
      "correctIndex": 2,
      "solution": "Bir olayın olma ve olmama olasılıkları toplamı $1$'dir: $1 - \\dfrac{5}{12} = \\dfrac{7}{12}$."
    },
    {
      "id": "g8-2018-q066",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.4",
      "outcomeText": "Olasılık değerinin 0 ile 1 arasında (0 ve 1 dâhil) olduğunu anlar.",
      "difficulty": "zor",
      "question": "Bir olayın olma olasılığı $\\dfrac{2k - 3}{9}$ olduğuna göre $k$ doğal sayısının alabileceği kaç farklı değer vardır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$5$",
        "$6$",
        "$7$"
      ],
      "correctIndex": 1,
      "solution": "$0 \\le \\dfrac{2k - 3}{9} \\le 1 \\Rightarrow 0 \\le 2k - 3 \\le 9 \\Rightarrow 3 \\le 2k \\le 12 \\Rightarrow 1{,}5 \\le k \\le 6$. Doğal sayı değerleri $k \\in \\{2, 3, 4, 5, 6\\}$ olmak üzere $5$ tanedir."
    },
    {
      "id": "g8-2018-q067",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.5",
      "outcomeText": "Basit bir olayın olma olasılığını hesaplar.",
      "difficulty": "kolay",
      "question": "Bir sınıfta $14$ kız ve $10$ erkek öğrenci vardır. Rastgele seçilen bir öğrencinin erkek olma olasılığı kaçtır?",
      "svgVisual": null,
      "options": [
        "$\\dfrac{5}{12}$",
        "$\\dfrac{7}{12}$",
        "$\\dfrac{5}{7}$",
        "$\\dfrac{1}{2}$"
      ],
      "correctIndex": 0,
      "solution": "Toplam $24$ öğrenci vardır. Erkek olma olasılığı $\\dfrac{10}{24} = \\dfrac{5}{12}$ bulunur."
    },
    {
      "id": "g8-2018-q068",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.5",
      "outcomeText": "Basit bir olayın olma olasılığını hesaplar.",
      "difficulty": "orta",
      "question": "$1$'den $30$'a kadar (dâhil) numaralandırılmış kartlardan rastgele biri çekiliyor. Çekilen kartın tam kare bir sayı olma olasılığı kaçtır?",
      "svgVisual": null,
      "options": [
        "$\\dfrac{1}{5}$",
        "$\\dfrac{1}{6}$",
        "$\\dfrac{2}{15}$",
        "$\\dfrac{7}{30}$"
      ],
      "correctIndex": 1,
      "solution": "$1$ ile $30$ arasındaki tam kareler $1, 4, 9, 16, 25$ olmak üzere $5$ tanedir. Olasılık $\\dfrac{5}{30} = \\dfrac{1}{6}$ olur."
    },
    {
      "id": "g8-2018-q069",
      "grade": 8,
      "themeId": "g8-t5",
      "themeTitle": "Basit Olayların Olma Olasılığı",
      "outcomeCode": "M.8.5.1.5",
      "outcomeText": "Basit bir olayın olma olasılığını hesaplar.",
      "difficulty": "zor",
      "question": "Bir torbada yalnızca mavi ve kırmızı toplar vardır. Torbadaki mavi top sayısı $9$'dur. Torbadan rastgele çekilen bir topun kırmızı olma olasılığı $\\dfrac{5}{8}$ olduğuna göre torbada kaç kırmızı top vardır?",
      "svgVisual": null,
      "options": [
        "$12$",
        "$15$",
        "$18$",
        "$24$"
      ],
      "correctIndex": 1,
      "solution": "Mavi olma olasılığı $1 - \\dfrac{5}{8} = \\dfrac{3}{8}$'dir. $\\dfrac{3}{8} = \\dfrac{9}{\\text{Toplam}} \\Rightarrow \\text{Toplam} = 24$ olur. Kırmızı top sayısı $24 - 9 = 15$ bulunur."
    },
    {
      "id": "g8-2018-q070",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.1",
      "outcomeText": "Basit cebirsel ifadeleri anlar ve farklı biçimlerde yazar.",
      "difficulty": "kolay",
      "question": "$4x^2 - 7x + 5y - 3$ cebirsel ifadesinin katsayılar toplamı kaçtır?",
      "svgVisual": null,
      "options": [
        "$-1$",
        "$1$",
        "$2$",
        "$9$"
      ],
      "correctIndex": 0,
      "solution": "Katsayılar $4, -7, +5, -3$ olup toplamı $4 - 7 + 5 - 3 = -1$ bulunur."
    },
    {
      "id": "g8-2018-q071",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.1",
      "outcomeText": "Basit cebirsel ifadeleri anlar ve farklı biçimlerde yazar.",
      "difficulty": "orta",
      "question": "$3x^2 - 2xy + 5x^2 + 6xy - 4$ cebirsel ifadesi en sade biçimde yazıldığında sabit terim ile $xy$'li terimin katsayısının toplamı kaç olur?",
      "svgVisual": null,
      "options": [
        "$-8$",
        "$0$",
        "$4$",
        "$8$"
      ],
      "correctIndex": 1,
      "solution": "Benzer terimler birleştirilirse $8x^2 + 4xy - 4$ elde edilir. Sabit terim $-4$, $xy$'li terimin katsayısı $4$ olup toplamları $-4 + 4 = 0$ olur."
    },
    {
      "id": "g8-2018-q072",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.1",
      "outcomeText": "Basit cebirsel ifadeleri anlar ve farklı biçimlerde yazar.",
      "difficulty": "zor",
      "question": "Kısa kenarı $(2x - 1)\\text{ cm}$, uzun kenarı $(3x + 4)\\text{ cm}$ olan bir dikdörtgenin çevresini santimetre cinsinden veren cebirsel ifadenin katsayılar toplamı kaçtır?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "3x + 4",
          "b": "2x - 1"
        }
      },
      "options": [
        "$12$",
        "$14$",
        "$16$",
        "$18$"
      ],
      "correctIndex": 2,
      "solution": "Çevre $2[(2x - 1) + (3x + 4)] = 2(5x + 3) = 10x + 6$ olur. Katsayılar toplamı $10 + 6 = 16$ bulunur."
    },
    {
      "id": "g8-2018-q073",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.2",
      "outcomeText": "Cebirsel ifadelerin çarpımını yapar.",
      "difficulty": "kolay",
      "question": "$(2x - 3)(x + 4)$ çarpımının sonucu aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$2x^2 + 5x - 12$",
        "$2x^2 - 5x - 12$",
        "$2x^2 + 11x - 12$",
        "$2x^2 + 5x + 12$"
      ],
      "correctIndex": 0,
      "solution": "$2x \\cdot x + 2x \\cdot 4 - 3 \\cdot x - 3 \\cdot 4 = 2x^2 + 8x - 3x - 12 = 2x^2 + 5x - 12$."
    },
    {
      "id": "g8-2018-q074",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.2",
      "outcomeText": "Cebirsel ifadelerin çarpımını yapar.",
      "difficulty": "orta",
      "question": "$(3x - 2)(2x + a) = 6x^2 + bx - 10$ özdeşliğinde $a + b$ toplamı kaçtır?",
      "svgVisual": null,
      "options": [
        "$14$",
        "$16$",
        "$18$",
        "$20$"
      ],
      "correctIndex": 1,
      "solution": "Sabit terimler çarpımı $-2a = -10 \\Rightarrow a = 5$ olur. $(3x - 2)(2x + 5) = 6x^2 + 11x - 10$ olduğundan $b = 11$ ve $a + b = 16$ bulunur."
    },
    {
      "id": "g8-2018-q075",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.2",
      "outcomeText": "Cebirsel ifadelerin çarpımını yapar.",
      "difficulty": "zor",
      "question": "Kenar uzunlukları $(4x + 2)\\text{ cm}$ ve $(2x + 3)\\text{ cm}$ olan dikdörtgen kartondan bir kenarı $2x\\text{ cm}$ olan kare bir parça kesilip çıkarılıyor. Kalan kartonun alanını veren cebirsel ifade nedir?",
      "svgVisual": null,
      "options": [
        "$4x^2 + 16x + 6$",
        "$8x^2 + 16x + 6$",
        "$4x^2 + 12x + 6$",
        "$6x^2 + 16x + 6$"
      ],
      "correctIndex": 0,
      "solution": "Dikdörtgen alanı $(4x + 2)(2x + 3) = 8x^2 + 16x + 6$, kare alanı $(2x)^2 = 4x^2$ olur. Kalan alan $8x^2 + 16x + 6 - 4x^2 = 4x^2 + 16x + 6$."
    },
    {
      "id": "g8-2018-q076",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.3",
      "outcomeText": "Özdeşlikleri modellerle açıklar.",
      "difficulty": "kolay",
      "question": "$(3x - 4)^2$ özdeşliğinin açılımı aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$9x^2 - 12x + 16$",
        "$9x^2 - 24x + 16$",
        "$9x^2 + 24x + 16$",
        "$9x^2 - 16$"
      ],
      "correctIndex": 1,
      "solution": "$(a - b)^2 = a^2 - 2ab + b^2$ özdeşliğinden $(3x)^2 - 2(3x)(4) + 4^2 = 9x^2 - 24x + 16$ elde edilir."
    },
    {
      "id": "g8-2018-q077",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.3",
      "outcomeText": "Özdeşlikleri modellerle açıklar.",
      "difficulty": "orta",
      "question": "$a + b = 10$ ve $a \\cdot b = 21$ olduğuna göre $a^2 + b^2$ ifadesinin değeri kaçtır?",
      "svgVisual": null,
      "options": [
        "$48$",
        "$54$",
        "$58$",
        "$79$"
      ],
      "correctIndex": 2,
      "solution": "$(a + b)^2 = a^2 + 2ab + b^2 \\Rightarrow 100 = a^2 + b^2 + 42 \\Rightarrow a^2 + b^2 = 58$."
    },
    {
      "id": "g8-2018-q078",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.3",
      "outcomeText": "Özdeşlikleri modellerle açıklar.",
      "difficulty": "zor",
      "question": "Bir kenarı $a\\text{ cm}$ olan kare şeklindeki bir kâğıttan, köşesinden bir kenarı $b\\text{ cm}$ olan kare parça kesiliyor. $a - b = 4\\text{ cm}$ ve kalan bölgenin alanı $48\\text{ cm}^2$ ise $a + b$ kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "square",
        "labels": {
          "a": "a cm",
          "b": "a cm"
        }
      },
      "options": [
        "$8$",
        "$10$",
        "$12$",
        "$16$"
      ],
      "correctIndex": 2,
      "solution": "Kalan alan $a^2 - b^2 = (a - b)(a + b) = 48$. $a - b = 4$ olduğundan $4(a + b) = 48 \\Rightarrow a + b = 12\\text{ cm}$."
    },
    {
      "id": "g8-2018-q079",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.4",
      "outcomeText": "Cebirsel ifadeleri çarpanlara ayırır.",
      "difficulty": "kolay",
      "question": "$16x^2 - 25$ ifadesinin çarpanlarına ayrılmış biçimi aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$(4x - 5)^2$",
        "$(4x - 5)(4x + 5)$",
        "$(8x - 5)(8x + 5)$",
        "$(4x - 25)(4x + 1)$"
      ],
      "correctIndex": 1,
      "solution": "İki kare farkı özdeşliğinden $(4x)^2 - 5^2 = (4x - 5)(4x + 5)$ bulunur."
    },
    {
      "id": "g8-2018-q080",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.4",
      "outcomeText": "Cebirsel ifadeleri çarpanlara ayırır.",
      "difficulty": "orta",
      "question": "$3x^2 - 18x + 27$ cebirsel ifadesinin çarpanlarına ayrılmış hâli aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$3(x - 3)^2$",
        "$3(x + 3)^2$",
        "$3(x - 3)(x + 3)$",
        "$(3x - 9)^2$"
      ],
      "correctIndex": 0,
      "solution": "Önce $3$ ortak çarpan parantezine alınır: $3(x^2 - 6x + 9) = 3(x - 3)^2$."
    },
    {
      "id": "g8-2018-q081",
      "grade": 8,
      "themeId": "g8-t6",
      "themeTitle": "Cebirsel İfadeler ve Özdeşlikler",
      "outcomeCode": "M.8.2.1.4",
      "outcomeText": "Cebirsel ifadeleri çarpanlara ayırır.",
      "difficulty": "zor",
      "question": "Alanı $(2x^2 - 18)\\text{ cm}^2$ olan bir dikdörtgenin kenar uzunlukları aşağıdakilerden hangisi olabilir?",
      "svgVisual": null,
      "options": [
        "$(2x - 6)$ ve $(x + 3)$",
        "$(2x - 3)$ ve $(x + 6)$",
        "$(x - 9)$ ve $(2x + 2)$",
        "$(2x - 9)$ ve $(x + 2)$"
      ],
      "correctIndex": 0,
      "solution": "$2x^2 - 18 = 2(x^2 - 9) = 2(x - 3)(x + 3) = (2x - 6)(x + 3)$ olarak çarpanlarına ayrılır."
    },
    {
      "id": "g8-2018-q082",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.1",
      "outcomeText": "Birinci dereceden bir bilinmeyenli denklemleri çözer.",
      "difficulty": "kolay",
      "question": "$\\dfrac{2x - 1}{3} = 5$ denklemini sağlayan $x$ değeri kaçtır?",
      "svgVisual": null,
      "options": [
        "$6$",
        "$7$",
        "$8$",
        "$9$"
      ],
      "correctIndex": 2,
      "solution": "$2x - 1 = 15 \\Rightarrow 2x = 16 \\Rightarrow x = 8$ bulunur."
    },
    {
      "id": "g8-2018-q083",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.1",
      "outcomeText": "Birinci dereceden bir bilinmeyenli denklemleri çözer.",
      "difficulty": "orta",
      "question": "$\\dfrac{x + 2}{3} - \\dfrac{x - 1}{4} = 2$ denkleminin kökü kaçtır?",
      "svgVisual": null,
      "options": [
        "$11$",
        "$13$",
        "$15$",
        "$17$"
      ],
      "correctIndex": 1,
      "solution": "Her iki taraf $12$ ile çarpılırsa $4(x + 2) - 3(x - 1) = 24 \\Rightarrow 4x + 8 - 3x + 3 = 24 \\Rightarrow x + 11 = 24 \\Rightarrow x = 13$."
    },
    {
      "id": "g8-2018-q084",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.1",
      "outcomeText": "Birinci dereceden bir bilinmeyenli denklemleri çözer.",
      "difficulty": "zor",
      "question": "Bir depo suyun önce $\\dfrac{1}{3}$'ü, sonra kalanın $\\dfrac{1}{4}$'ü kullanılıyor. Depoda $60\\text{ litre}$ su kaldığına göre depo başlangıçta kaç litre su alıyordu?",
      "svgVisual": null,
      "options": [
        "$90$",
        "$100$",
        "$120$",
        "$150$"
      ],
      "correctIndex": 2,
      "solution": "Başlangıçtaki su $x$ olsun. $\\dfrac{1}{3}$'ü kullanılınca $\\dfrac{2x}{3}$ kalır. Bunun $\\dfrac{1}{4}$'ü kullanılınca $\\dfrac{3}{4} \\cdot \\dfrac{2x}{3} = \\dfrac{x}{2}$ kalır. $\\dfrac{x}{2} = 60 \\Rightarrow x = 120\\text{ L}$."
    },
    {
      "id": "g8-2018-q085",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.2",
      "outcomeText": "Koordinat sistemini özellikleriyle tanır ve sıralı ikilileri gösterir.",
      "difficulty": "kolay",
      "question": "Koordinat sisteminde $A(-3, 4)$ noktası hangi bölgededir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": -3,
            "y": 4,
            "label": "A(-3,4)"
          }
        ]
      },
      "options": [
        "I. Bölge",
        "II. Bölge",
        "III. Bölge",
        "IV. Bölge"
      ],
      "correctIndex": 1,
      "solution": "Apsisi negatif ($x < 0$), ordinatı pozitif ($y > 0$) olan noktalar II. bölgededir."
    },
    {
      "id": "g8-2018-q086",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.2",
      "outcomeText": "Koordinat sistemini özellikleriyle tanır ve sıralı ikilileri gösterir.",
      "difficulty": "orta",
      "question": "Koordinat sisteminde $P(2a - 6, a + 4)$ noktası $y$ ekseni üzerinde olduğuna göre $P$ noktasının ordinatı kaçtır?",
      "svgVisual": null,
      "options": [
        "$3$",
        "$5$",
        "$7$",
        "$10$"
      ],
      "correctIndex": 2,
      "solution": "$y$ ekseni üzerindeki noktaların apsisi $0$'dır: $2a - 6 = 0 \\Rightarrow a = 3$. Ordinat $a + 4 = 3 + 4 = 7$ olur."
    },
    {
      "id": "g8-2018-q087",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.2",
      "outcomeText": "Koordinat sistemini özellikleriyle tanır ve sıralı ikilileri gösterir.",
      "difficulty": "zor",
      "question": "Koordinat sisteminde köşeleri $A(-2, 1)$, $B(4, 1)$, $C(4, -3)$ ve $D(-2, -3)$ olan dikdörtgenin alanı kaç birimkaredir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": -2,
            "y": 1,
            "label": "A"
          },
          {
            "x": 4,
            "y": 1,
            "label": "B"
          },
          {
            "x": 4,
            "y": -3,
            "label": "C"
          },
          {
            "x": -2,
            "y": -3,
            "label": "D"
          }
        ]
      },
      "options": [
        "$18$",
        "$20$",
        "$24$",
        "$28$"
      ],
      "correctIndex": 2,
      "solution": "Yatay kenar $|4 - (-2)| = 6$ birim, dikey kenar $|1 - (-3)| = 4$ birimdir. Alan $6 \\cdot 4 = 24$ birimkare olur."
    },
    {
      "id": "g8-2018-q088",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.3",
      "outcomeText": "Aralarında doğrusal ilişki bulunan iki değişkenden birinin diğerine bağlı olarak nasıl değiştiğini tablo ve denklem ile ifade eder.",
      "difficulty": "kolay",
      "question": "$x$ değeri $1, 2, 3, 4$ iken $y$ değeri sırasıyla $5, 8, 11, 14$ olmaktadır. $x$ ile $y$ arasındaki doğrusal ilişkiyi gösteren denklem aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$y = 3x + 2$",
        "$y = 3x - 2$",
        "$y = 2x + 3$",
        "$y = 4x + 1$"
      ],
      "correctIndex": 0,
      "solution": "$x$ her $1$ arttığında $y$, $3$ artıyor (katsayı $3$). $x = 1$ için $3(1) + 2 = 5$ sağlandığından denklem $y = 3x + 2$ olur."
    },
    {
      "id": "g8-2018-q089",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.3",
      "outcomeText": "Aralarında doğrusal ilişki bulunan iki değişkenden birinin diğerine bağlı olarak nasıl değiştiğini tablo ve denklem ile ifade eder.",
      "difficulty": "orta",
      "question": "Kumbarasında $45\\text{ TL}$ bulunan Deniz, her gün kumbarasına $15\\text{ TL}$ atıyor. $x$ gün sonunda kumbarada biriken toplam para $y$ TL olduğuna göre $y$ ile $x$ arasındaki doğrusal ilişki denklemi nedir?",
      "svgVisual": null,
      "options": [
        "$y = 45x + 15$",
        "$y = 15x + 45$",
        "$y = 15x - 45$",
        "$y = 60x$"
      ],
      "correctIndex": 1,
      "solution": "Başlangıç miktarı $45\\text{ TL}$ (sabit), günlük artış $15\\text{ TL}$ olduğundan $y = 15x + 45$ olur."
    },
    {
      "id": "g8-2018-q090",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.3",
      "outcomeText": "Aralarında doğrusal ilişki bulunan iki değişkenden birinin diğerine bağlı olarak nasıl değiştiğini tablo ve denklem ile ifade eder.",
      "difficulty": "zor",
      "question": "Bir taksinin açılış ücreti $30\\text{ TL}$ olup gidilen her kilometre için $18\\text{ TL}$ ücret alınmaktadır. $y = 18x + 30$ denklemine göre $210\\text{ TL}$ ödeyen bir yolcu kaç kilometre yol gitmiştir?",
      "svgVisual": null,
      "options": [
        "$8$",
        "$9$",
        "$10$",
        "$12$"
      ],
      "correctIndex": 2,
      "solution": "$18x + 30 = 210 \\Rightarrow 18x = 180 \\Rightarrow x = 10\\text{ km}$ bulunur."
    },
    {
      "id": "g8-2018-q091",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.4",
      "outcomeText": "Doğrusal denklemlerin grafiğini çizer.",
      "difficulty": "kolay",
      "question": "$2x + 3y = 12$ doğrusunun $x$ eksenini kestiği noktanın koordinatları aşağıdakilerden hangisidir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": 6,
            "y": 0,
            "label": "(6,0)"
          },
          {
            "x": 0,
            "y": 4,
            "label": "(0,4)"
          }
        ]
      },
      "options": [
        "$(0, 4)$",
        "$(4, 0)$",
        "$(6, 0)$",
        "$(0, 6)$"
      ],
      "correctIndex": 2,
      "solution": "$x$ eksenini kestiği noktada $y = 0$ olur: $2x = 12 \\Rightarrow x = 6$. Nokta $(6, 0)$'dır."
    },
    {
      "id": "g8-2018-q092",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.4",
      "outcomeText": "Doğrusal denklemlerin grafiğini çizer.",
      "difficulty": "orta",
      "question": "$y = 2x - 5$ doğrusu üzerindeki bir noktanın apsisi $4$ olduğuna göre ordinatı kaçtır?",
      "svgVisual": null,
      "options": [
        "$1$",
        "$2$",
        "$3$",
        "$4$"
      ],
      "correctIndex": 2,
      "solution": "$x = 4$ yazılırsa $y = 2(4) - 5 = 8 - 5 = 3$ bulunur."
    },
    {
      "id": "g8-2018-q093",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.4",
      "outcomeText": "Doğrusal denklemlerin grafiğini çizer.",
      "difficulty": "zor",
      "question": "$3x + 4y = 24$ doğrusunun eksenlerle oluşturduğu dik üçgenin alanı kaç birimkaredir?",
      "svgVisual": null,
      "options": [
        "$12$",
        "$18$",
        "$24$",
        "$48$"
      ],
      "correctIndex": 2,
      "solution": "$y = 0 \\Rightarrow x = 8$ ve $x = 0 \\Rightarrow y = 6$ olur. Dik kenarları $8$ ve $6$ birim olan dik üçgenin alanı $\\dfrac{8 \\cdot 6}{2} = 24$ birimkaredir."
    },
    {
      "id": "g8-2018-q094",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.5",
      "outcomeText": "Doğrusal ilişki içeren gerçek hayat durumlarına ait denklem, tablo ve grafiği oluşturur ve yorumlar.",
      "difficulty": "kolay",
      "question": "Yukarıdaki grafik, başlangıçta boyu $20\\text{ cm}$ olan bir fidanın aylara göre uzamasını göstermektedir. Bu fidanın $6$. ay sonundaki boyu kaç santimetre olur?",
      "svgVisual": {
        "type": "line_chart",
        "title": "Fidan Boyu (cm)",
        "points": [
          {
            "label": "0. ay",
            "value": 20
          },
          {
            "label": "1. ay",
            "value": 28
          },
          {
            "label": "2. ay",
            "value": 36
          },
          {
            "label": "3. ay",
            "value": 44
          }
        ]
      },
      "options": [
        "$60$",
        "$64$",
        "$68$",
        "$72$"
      ],
      "correctIndex": 2,
      "solution": "Fidan her ay $8\\text{ cm}$ uzamaktadır: $y = 20 + 8x$. $x = 6$ için $20 + 8(6) = 68\\text{ cm}$ olur."
    },
    {
      "id": "g8-2018-q095",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.5",
      "outcomeText": "Doğrusal ilişki içeren gerçek hayat durumlarına ait denklem, tablo ve grafiği oluşturur ve yorumlar.",
      "difficulty": "orta",
      "question": "Deposunda $54\\text{ litre}$ yakıt bulunan bir araç her $100\\text{ km}$'de $6\\text{ litre}$ yakıt tüketmektedir. Araç $500\\text{ km}$ yol gittiğinde deposunda kaç litre yakıt kalır?",
      "svgVisual": null,
      "options": [
        "$18$",
        "$24$",
        "$30$",
        "$36$"
      ],
      "correctIndex": 1,
      "solution": "$500\\text{ km}$'de $5 \\cdot 6 = 30\\text{ L}$ yakıt tüketilir. Kalan yakıt $54 - 30 = 24\\text{ L}$ olur."
    },
    {
      "id": "g8-2018-q096",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.5",
      "outcomeText": "Doğrusal ilişki içeren gerçek hayat durumlarına ait denklem, tablo ve grafiği oluşturur ve yorumlar.",
      "difficulty": "zor",
      "question": "Boyu $24\\text{ cm}$ olan A mumu saatte $3\\text{ cm}$, boyu $18\\text{ cm}$ olan B mumu saatte $1{,}5\\text{ cm}$ erimektedir. Aynı anda yakıldıktan kaç saat sonra iki mumun boyları eşit olur?",
      "svgVisual": null,
      "options": [
        "$3$",
        "$4$",
        "$5$",
        "$6$"
      ],
      "correctIndex": 1,
      "solution": "$t$ saat sonra boylar eşit olsun: $24 - 3t = 18 - 1{,}5t \\Rightarrow 6 = 1{,}5t \\Rightarrow t = 4$ saat bulunur."
    },
    {
      "id": "g8-2018-q097",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.6",
      "outcomeText": "Doğrunun eğimini modellerle açıklar, doğrusal denklemleri ve grafiklerini eğimle ilişkilendirir.",
      "difficulty": "kolay",
      "question": "Yüksekliği $12\\text{ m}$ ve yatay uzunluğu $20\\text{ m}$ olan bir rampanın eğimi yüzde kaçtır?",
      "svgVisual": {
        "type": "polygon",
        "shape": "triangle",
        "labels": {
          "h": "12 m",
          "base": "20 m"
        }
      },
      "options": [
        "$40$",
        "$50$",
        "$60$",
        "$75$"
      ],
      "correctIndex": 2,
      "solution": "Eğim $= \\dfrac{\\text{Dikey}}{\\text{Yatay}} = \\dfrac{12}{20} = \\dfrac{60}{100} = \\%60$ bulunur."
    },
    {
      "id": "g8-2018-q098",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.6",
      "outcomeText": "Doğrunun eğimini modellerle açıklar, doğrusal denklemleri ve grafiklerini eğimle ilişkilendirir.",
      "difficulty": "orta",
      "question": "$4x - 2y + 7 = 0$ doğrusunun eğimi kaçtır?",
      "svgVisual": null,
      "options": [
        "$-2$",
        "$-\\dfrac{1}{2}$",
        "$\\dfrac{1}{2}$",
        "$2$"
      ],
      "correctIndex": 3,
      "solution": "$y$ yalnız bırakılırsa $2y = 4x + 7 \\Rightarrow y = 2x + \\dfrac{7}{2}$ olur. $x$'in katsayısı olan eğim $m = 2$'dir."
    },
    {
      "id": "g8-2018-q099",
      "grade": 8,
      "themeId": "g8-t7",
      "themeTitle": "Doğrusal Denklemler",
      "outcomeCode": "M.8.2.2.6",
      "outcomeText": "Doğrunun eğimini modellerle açıklar, doğrusal denklemleri ve grafiklerini eğimle ilişkilendirir.",
      "difficulty": "zor",
      "question": "Koordinat düzleminde $A(-2, 3)$ ve $B(4, k)$ noktalarından geçen doğrunun eğimi $\\dfrac{1}{2}$ olduğuna göre $k$ kaçtır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$5$",
        "$6$",
        "$7$"
      ],
      "correctIndex": 2,
      "solution": "$m = \\dfrac{k - 3}{4 - (-2)} = \\dfrac{k - 3}{6} = \\dfrac{1}{2} \\Rightarrow k - 3 = 3 \\Rightarrow k = 6$."
    },
    {
      "id": "g8-2018-q100",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.1",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlik içeren günlük hayat durumlarına uygun matematik cümleleri yazar.",
      "difficulty": "kolay",
      "question": "\"Bir sayının $3$ katının $4$ eksiği en fazla $20$'dir.\" cümlesini ifade eden eşitsizlik aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$3x - 4 < 20$",
        "$3x - 4 \\le 20$",
        "$3(x - 4) \\le 20$",
        "$3x - 4 \\ge 20$"
      ],
      "correctIndex": 1,
      "solution": "\"En fazla $20$\" ifadesi \"$20$ veya daha küçük\" ($\\le 20$) anlamına gelir: $3x - 4 \\le 20$."
    },
    {
      "id": "g8-2018-q101",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.1",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlik içeren günlük hayat durumlarına uygun matematik cümleleri yazar.",
      "difficulty": "orta",
      "question": "Bir asansörün taşıma kapasitesi en çok $450\\text{ kg}$'dır. İçinde toplam $210\\text{ kg}$ yük bulunan asansöre her biri $x\\text{ kg}$ olan $3$ kişi bindiğinde uyarı vermediğine göre $x$ için uygun eşitsizlik nedir?",
      "svgVisual": null,
      "options": [
        "$3x + 210 < 450$",
        "$3x + 210 \\le 450$",
        "$3x + 210 \\ge 450$",
        "$210x + 3 \\le 450$"
      ],
      "correctIndex": 1,
      "solution": "Toplam kütle $3x + 210$, en çok $450\\text{ kg}$ olabileceğinden $3x + 210 \\le 450$ yazılır."
    },
    {
      "id": "g8-2018-q102",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.1",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlik içeren günlük hayat durumlarına uygun matematik cümleleri yazar.",
      "difficulty": "zor",
      "question": "Bir sınavdan başarılı olmak için iki yazılı notunun ortalamasının en az $70$ olması gerekiyor. İlk yazılıdan $58$ alan bir öğrencinin ikinci yazılıdan alması gereken not $x$ ise uygun eşitsizlik aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$\\dfrac{58 + x}{2} > 70$",
        "$\\dfrac{58 + x}{2} \\ge 70$",
        "$58 + x \\ge 70$",
        "$\\dfrac{58 + x}{2} \\le 70$"
      ],
      "correctIndex": 1,
      "solution": "Ortalama $\\dfrac{58 + x}{2}$ olup \"en az $70$\" ifadesi $\\ge 70$ demektir: $\\dfrac{58 + x}{2} \\ge 70$."
    },
    {
      "id": "g8-2018-q103",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.2",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlikleri sayı doğrusunda gösterir.",
      "difficulty": "kolay",
      "question": "$-2 < x \\le 3$ eşitsizliğini sağlayan tam sayıların sayısı kaçtır?",
      "svgVisual": {
        "type": "number_line",
        "min": -4,
        "max": 5,
        "points": [
          {
            "val": -2,
            "label": "-2 (açık)",
            "color": "#f472b6"
          },
          {
            "val": 3,
            "label": "3 (kapalı)",
            "color": "#34d399"
          }
        ]
      },
      "options": [
        "$4$",
        "$5$",
        "$6$",
        "$7$"
      ],
      "correctIndex": 1,
      "solution": "$-2$ dâhil değil, $3$ dâhil olduğundan tam sayılar $-1, 0, 1, 2, 3$ olmak üzere $5$ tanedir."
    },
    {
      "id": "g8-2018-q104",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.2",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlikleri sayı doğrusunda gösterir.",
      "difficulty": "orta",
      "question": "Sayı doğrusunda $-3$ noktasının içi dolu, $4$ noktasının içi boş olarak işaretlenip aralarındaki bölge tarandığında bu gösterim hangi eşitsizliğe aittir?",
      "svgVisual": {
        "type": "number_line",
        "min": -5,
        "max": 5,
        "points": [
          {
            "val": -3,
            "label": "-3",
            "color": "#34d399"
          },
          {
            "val": 4,
            "label": "4",
            "color": "#f472b6"
          }
        ]
      },
      "options": [
        "$-3 < x < 4$",
        "$-3 \\le x < 4$",
        "$-3 < x \\le 4$",
        "$-3 \\le x \\le 4$"
      ],
      "correctIndex": 1,
      "solution": "İçi dolu nokta dâhilliği ($\\le$), içi boş nokta dâhil olmamayı ($<$) gösterir: $-3 \\le x < 4$."
    },
    {
      "id": "g8-2018-q105",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.2",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlikleri sayı doğrusunda gösterir.",
      "difficulty": "zor",
      "question": "$2x - 1 \\ge 5$ eşitsizliğinin sayı doğrusundaki çözüm kümesi aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$3$ dâhil, $3$'ün sağ tarafı",
        "$3$ dâhil değil, $3$'ün sağ tarafı",
        "$3$ dâhil, $3$'ün sol tarafı",
        "$2$ dâhil, $2$'nin sağ tarafı"
      ],
      "correctIndex": 0,
      "solution": "$2x \\ge 6 \\Rightarrow x \\ge 3$ olduğundan sayı doğrusunda $3$ içi dolu olarak işaretlenir ve sağ tarafı taranır."
    },
    {
      "id": "g8-2018-q106",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.3",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlikleri çözer.",
      "difficulty": "kolay",
      "question": "$4x - 7 < 17$ eşitsizliğini sağlayan en büyük $x$ tam sayısı kaçtır?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$5$",
        "$6$",
        "$7$"
      ],
      "correctIndex": 1,
      "solution": "$4x < 24 \\Rightarrow x < 6$ olduğundan en büyük tam sayı $5$'tir."
    },
    {
      "id": "g8-2018-q107",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.3",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlikleri çözer.",
      "difficulty": "orta",
      "question": "$5 - 3x \\le 17$ eşitsizliğini sağlayan en küçük $x$ tam sayısı kaçtır?",
      "svgVisual": null,
      "options": [
        "$-5$",
        "$-4$",
        "$-3$",
        "$4$"
      ],
      "correctIndex": 1,
      "solution": "$-3x \\le 12$ eşitsizliğinin her iki tarafı $-3$'e bölünürse eşitsizlik yön değiştirir: $x \\ge -4$. En küçük tam sayı $-4$'tür."
    },
    {
      "id": "g8-2018-q108",
      "grade": 8,
      "themeId": "g8-t8",
      "themeTitle": "Eşitsizlikler",
      "outcomeCode": "M.8.2.3.3",
      "outcomeText": "Birinci dereceden bir bilinmeyenli eşitsizlikleri çözer.",
      "difficulty": "zor",
      "question": "$\\dfrac{2x - 1}{3} > \\dfrac{x + 2}{2}$ eşitsizliğini sağlayan en küçük $x$ tam sayısı kaçtır?",
      "svgVisual": null,
      "options": [
        "$7$",
        "$8$",
        "$9$",
        "$10$"
      ],
      "correctIndex": 2,
      "solution": "Her iki taraf $6$ ile çarpılırsa $2(2x - 1) > 3(x + 2) \\Rightarrow 4x - 2 > 3x + 6 \\Rightarrow x > 8$. En küçük tam sayı $9$ bulunur."
    },
    {
      "id": "g8-2018-q109",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.1",
      "outcomeText": "Üçgende kenarortay, açıortay ve yüksekliği inşa eder.",
      "difficulty": "kolay",
      "question": "Bir üçgende herhangi bir köşeden karşı kenarın orta noktasına çizilen doğru parçasına ne ad verilir?",
      "svgVisual": null,
      "options": [
        "Yükseklik",
        "Açıortay",
        "Kenarortay",
        "Hipotenüs"
      ],
      "correctIndex": 2,
      "solution": "Bir köşeyi karşı kenarın orta noktasına birleştiren doğru parçası kenarortaydır."
    },
    {
      "id": "g8-2018-q110",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.1",
      "outcomeText": "Üçgende kenarortay, açıortay ve yüksekliği inşa eder.",
      "difficulty": "orta",
      "question": "Aşağıdaki üçgen türlerinden hangisinde yüksekliklerden ikisi üçgenin DIŞ bölgesindedir?",
      "svgVisual": null,
      "options": [
        "Dar açılı üçgen",
        "Dik açılı üçgen",
        "Geniş açılı üçgen",
        "Eşkenar üçgen"
      ],
      "correctIndex": 2,
      "solution": "Geniş açılı üçgende dar açıların köşelerinden çizilen iki yükseklik üçgenin dış bölgesinde kalır."
    },
    {
      "id": "g8-2018-q111",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.1",
      "outcomeText": "Üçgende kenarortay, açıortay ve yüksekliği inşa eder.",
      "difficulty": "zor",
      "question": "Bir ikizkenar üçgende tepe açısına ait açıortay doğru parçası ile ilgili aşağıdakilerden hangisi HER ZAMAN doğrudur?",
      "svgVisual": {
        "type": "polygon",
        "shape": "triangle",
        "labels": {
          "h": "h",
          "base": "Taban",
          "a": "b",
          "b": "b"
        }
      },
      "options": [
        "Hem kenarortay hem de yüksekliktir.",
        "Sadece kenarortaydır, yükseklik değildir.",
        "Üçgenin dış bölgesinde yer alır.",
        "Tabanın uzunluğuna eşittir."
      ],
      "correctIndex": 0,
      "solution": "İkizkenar üçgende tepe açısından tabana çizilen açıortay, aynı zamanda tabana ait kenarortay ve yüksekliktir."
    },
    {
      "id": "g8-2018-q112",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.2",
      "outcomeText": "Üçgenin iki kenar uzunluğunun toplamı veya farkı ile üçüncü kenarının uzunluğunu ilişkilendirir.",
      "difficulty": "kolay",
      "question": "İki kenarının uzunluğu $6\\text{ cm}$ ve $10\\text{ cm}$ olan bir üçgenin üçüncü kenarının santimetre cinsinden alabileceği en büyük tam sayı değeri kaçtır?",
      "svgVisual": {
        "type": "polygon",
        "shape": "triangle",
        "labels": {
          "a": "6 cm",
          "b": "10 cm",
          "base": "x cm"
        }
      },
      "options": [
        "$14$",
        "$15$",
        "$16$",
        "$17$"
      ],
      "correctIndex": 1,
      "solution": "Üçgen eşitsizliğine göre $10 - 6 < x < 10 + 6 \\Rightarrow 4 < x < 16$ olduğundan $x$ en fazla $15$ olabilir."
    },
    {
      "id": "g8-2018-q113",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.2",
      "outcomeText": "Üçgenin iki kenar uzunluğunun toplamı veya farkı ile üçüncü kenarının uzunluğunu ilişkilendirir.",
      "difficulty": "orta",
      "question": "Kenar uzunlukları santimetre cinsinden tam sayı olan bir üçgenin iki kenarı $7\\text{ cm}$ ve $12\\text{ cm}$ ise üçüncü kenarı kaç farklı tam sayı değeri alabilir?",
      "svgVisual": null,
      "options": [
        "$11$",
        "$12$",
        "$13$",
        "$14$"
      ],
      "correctIndex": 2,
      "solution": "$12 - 7 < x < 12 + 7 \\Rightarrow 5 < x < 19$. Bu aralıktaki tam sayılar $6$'dan $18$'e kadar $18 - 6 + 1 = 13$ tanedir."
    },
    {
      "id": "g8-2018-q114",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.2",
      "outcomeText": "Üçgenin iki kenar uzunluğunun toplamı veya farkı ile üçüncü kenarının uzunluğunu ilişkilendirir.",
      "difficulty": "zor",
      "question": "Çevresi $24\\text{ cm}$ olan bir ikizkenar üçgenin kenar uzunlukları tam sayıdır. Bu üçgenin taban uzunluğu aşağıdakilerden hangisi OLAMAZ?",
      "svgVisual": null,
      "options": [
        "$4$",
        "$6$",
        "$10$",
        "$12$"
      ],
      "correctIndex": 3,
      "solution": "Taban $12\\text{ cm}$ olursa eşit kenarlar $\\dfrac{24 - 12}{2} = 6\\text{ cm}$ olur. Ancak $6 + 6 = 12$ olduğundan ($6 + 6 > 12$ sağlanmaz) üçgen oluşmaz."
    },
    {
      "id": "g8-2018-q115",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.3",
      "outcomeText": "Üçgenin kenar uzunlukları ile bu kenarların karşısındaki açıların ölçülerini ilişkilendirir.",
      "difficulty": "kolay",
      "question": "Bir $ABC$ üçgeninde $m(\\widehat{A}) = 50^\\circ$, $m(\\widehat{B}) = 75^\\circ$ ve $m(\\widehat{C}) = 55^\\circ$ olduğuna göre en uzun kenar hangisidir?",
      "svgVisual": null,
      "options": [
        "$[AB]$",
        "$[BC]$",
        "$[AC]$",
        "Tüm kenarlar eşittir"
      ],
      "correctIndex": 2,
      "solution": "En büyük açı $B$ açısı ($75^\\circ$) olduğundan karşısındaki $[AC]$ kenarı en uzun kenardır."
    },
    {
      "id": "g8-2018-q116",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.3",
      "outcomeText": "Üçgenin kenar uzunlukları ile bu kenarların karşısındaki açıların ölçülerini ilişkilendirir.",
      "difficulty": "orta",
      "question": "Bir $KLM$ üçgeninde $|KL| = 8\\text{ cm}$, $|LM| = 11\\text{ cm}$ ve $|KM| = 6\\text{ cm}$ olduğuna göre iç açıların küçükten büyüğe sıralanışı nasıldır?",
      "svgVisual": {
        "type": "polygon",
        "shape": "triangle",
        "labels": {
          "a": "8 cm",
          "b": "6 cm",
          "base": "11 cm"
        }
      },
      "options": [
        "$m(\\widehat{L}) < m(\\widehat{M}) < m(\\widehat{K})$",
        "$m(\\widehat{M}) < m(\\widehat{L}) < m(\\widehat{K})$",
        "$m(\\widehat{K}) < m(\\widehat{M}) < m(\\widehat{L})$",
        "$m(\\widehat{L}) < m(\\widehat{K}) < m(\\widehat{M})$"
      ],
      "correctIndex": 0,
      "solution": "Kenarlar $|KM| < |KL| < |LM|$ ($6 < 8 < 11$) olduğundan karşılarındaki açılar $m(\\widehat{L}) < m(\\widehat{M}) < m(\\widehat{K})$ şeklinde sıralanır."
    },
    {
      "id": "g8-2018-q117",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.3",
      "outcomeText": "Üçgenin kenar uzunlukları ile bu kenarların karşısındaki açıların ölçülerini ilişkilendirir.",
      "difficulty": "zor",
      "question": "Bir $ABC$ üçgeninde $m(\\widehat{A}) > 90^\\circ$, $|AB| = 5\\text{ cm}$ ve $|AC| = 12\\text{ cm}$ ise $|BC|$ kenarının santimetre cinsinden alabileceği en küçük tam sayı değeri kaçtır?",
      "svgVisual": null,
      "options": [
        "$12$",
        "$13$",
        "$14$",
        "$15$"
      ],
      "correctIndex": 2,
      "solution": "$A$ açısı $90^\\circ$ olsaydı $|BC| = \\sqrt{5^2 + 12^2} = 13\\text{ cm}$ olurdu. $m(\\widehat{A}) > 90^\\circ$ olduğundan $|BC| > 13$ ve $|BC| < 17$ olmalıdır; en küçük tam sayı $14$'tür."
    },
    {
      "id": "g8-2018-q118",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.4",
      "outcomeText": "Yeterli sayıda elemanının ölçüleri verilen bir üçgeni çizer.",
      "difficulty": "kolay",
      "question": "Aşağıdaki bilgilerden hangisi ile tek bir üçgen ÇİZİLEMEZ?",
      "svgVisual": null,
      "options": [
        "Üç kenar uzunluğu $5\\text{ cm}, 6\\text{ cm}, 7\\text{ cm}$",
        "İki kenarı $6\\text{ cm}, 8\\text{ cm}$ ve aralarındaki açı $60^\\circ$",
        "Üç iç açısı $50^\\circ, 60^\\circ, 70^\\circ$",
        "Bir kenarı $9\\text{ cm}$ ve uçlarındaki açılar $40^\\circ, 75^\\circ$"
      ],
      "correctIndex": 2,
      "solution": "Yalnızca üç iç açısı verilen üçgenlerden benzer ancak farklı boyutlarda sonsuz sayıda üçgen çizilebilir; tek bir üçgen belirlemez."
    },
    {
      "id": "g8-2018-q119",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.4",
      "outcomeText": "Yeterli sayıda elemanının ölçüleri verilen bir üçgeni çizer.",
      "difficulty": "orta",
      "question": "Aşağıdaki kenar uzunluklarından hangisi ile bir üçgen çizilebilir?",
      "svgVisual": null,
      "options": [
        "$3\\text{ cm}, 4\\text{ cm}, 8\\text{ cm}$",
        "$5\\text{ cm}, 5\\text{ cm}, 10\\text{ cm}$",
        "$6\\text{ cm}, 9\\text{ cm}, 14\\text{ cm}$",
        "$2\\text{ cm}, 7\\text{ cm}, 10\\text{ cm}$"
      ],
      "correctIndex": 2,
      "solution": "Üçgen eşitsizliği $6 + 9 > 14$ ($15 > 14$) yalnızca $6, 9, 14$ için sağlanır."
    },
    {
      "id": "g8-2018-q120",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.4",
      "outcomeText": "Yeterli sayıda elemanının ölçüleri verilen bir üçgeni çizer.",
      "difficulty": "zor",
      "question": "Bir $DEF$ üçgeninin tek türlü çizilebilmesi için $|DE| = 8\\text{ cm}$ ve $|DF| = 10\\text{ cm}$ verilmiştir. Aşağıdaki hangi bilginin eklenmesi tek bir üçgen çizmek için kesinlikle yeterlidir?",
      "svgVisual": null,
      "options": [
        "$m(\\widehat{D}) = 55^\\circ$",
        "$m(\\widehat{E}) = 40^\\circ$",
        "$m(\\widehat{F}) = 35^\\circ$",
        "Çevresinin $18\\text{ cm}$'den büyük olması"
      ],
      "correctIndex": 0,
      "solution": "İki kenar ve aralarındaki açı (KAK) verildiğinde tek bir üçgen çizilir. $[DE]$ ile $[DF]$ arasındaki açı $D$ açısıdır."
    },
    {
      "id": "g8-2018-q121",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.5",
      "outcomeText": "Pisagor bağıntısını oluşturur, ilgili problemleri çözer.",
      "difficulty": "kolay",
      "question": "Dik kenar uzunlukları $9\\text{ cm}$ ve $12\\text{ cm}$ olan bir dik üçgenin hipotenüs uzunluğu kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "triangle",
        "labels": {
          "h": "9 cm",
          "base": "12 cm",
          "b": "c"
        }
      },
      "options": [
        "$13$",
        "$14$",
        "$15$",
        "$16$"
      ],
      "correctIndex": 2,
      "solution": "Pisagor bağıntısından $c^2 = 9^2 + 12^2 = 81 + 144 = 225 \\Rightarrow c = 15\\text{ cm}$ bulunur."
    },
    {
      "id": "g8-2018-q122",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.5",
      "outcomeText": "Pisagor bağıntısını oluşturur, ilgili problemleri çözer.",
      "difficulty": "orta",
      "question": "Uzunluğu $17\\text{ m}$ olan bir merdiven, zemine dik bir duvara yaslanmıştır. Merdivenin alt ucu duvardan $8\\text{ m}$ uzakta olduğuna göre üst ucu yerden kaç metre yüksektedir?",
      "svgVisual": null,
      "options": [
        "$12$",
        "$13$",
        "$14$",
        "$15$"
      ],
      "correctIndex": 3,
      "solution": "$h^2 + 8^2 = 17^2 \\Rightarrow h^2 = 289 - 64 = 225 \\Rightarrow h = 15\\text{ m}$ (8-15-17 özel dik üçgeni)."
    },
    {
      "id": "g8-2018-q123",
      "grade": 8,
      "themeId": "g8-t9",
      "themeTitle": "Üçgenler",
      "outcomeCode": "M.8.3.1.5",
      "outcomeText": "Pisagor bağıntısını oluşturur, ilgili problemleri çözer.",
      "difficulty": "zor",
      "question": "Köşegen uzunlukları $12\\text{ cm}$ ve $16\\text{ cm}$ olan bir eşkenar dörtgenin çevresi kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rhombus",
        "labels": {
          "e": "16 cm",
          "f": "12 cm"
        }
      },
      "options": [
        "$32$",
        "$36$",
        "$40$",
        "$48$"
      ],
      "correctIndex": 2,
      "solution": "Eşkenar dörtgende köşegenler birbirini dik ortalar. Dik kenarları $6\\text{ cm}$ ve $8\\text{ cm}$ olan dik üçgenin hipotenüsü $10\\text{ cm}$ (bir kenar) olur. Çevre $4 \\cdot 10 = 40\\text{ cm}$."
    },
    {
      "id": "g8-2018-q124",
      "grade": 8,
      "themeId": "g8-t10",
      "themeTitle": "Eşlik ve Benzerlik",
      "outcomeCode": "M.8.3.3.1",
      "outcomeText": "Eşlik ve benzerliği ilişkilendirir, eş ve benzer şekillerin kenar ve açı ilişkilerini belirler.",
      "difficulty": "kolay",
      "question": "$\\triangle ABC \\cong \\triangle DEF$ (eş üçgenler) olmak üzere $|AB| = 7\\text{ cm}$, $|BC| = 9\\text{ cm}$ ve $m(\\widehat{A}) = 65^\\circ$ ise $|DE|$ ve $m(\\widehat{D})$ değerleri aşağıdakilerden hangisidir?",
      "svgVisual": null,
      "options": [
        "$7\\text{ cm}$ ve $65^\\circ$",
        "$9\\text{ cm}$ ve $65^\\circ$",
        "$7\\text{ cm}$ ve $115^\\circ$",
        "$9\\text{ cm}$ ve $55^\\circ$"
      ],
      "correctIndex": 0,
      "solution": "Eşlik sırasına göre $A \\leftrightarrow D$, $B \\leftrightarrow E$, $C \\leftrightarrow F$ olduğundan $|DE| = |AB| = 7\\text{ cm}$ ve $m(\\widehat{D}) = m(\\widehat{A}) = 65^\\circ$ bulunur."
    },
    {
      "id": "g8-2018-q125",
      "grade": 8,
      "themeId": "g8-t10",
      "themeTitle": "Eşlik ve Benzerlik",
      "outcomeCode": "M.8.3.3.1",
      "outcomeText": "Eşlik ve benzerliği ilişkilendirir, eş ve benzer şekillerin kenar ve açı ilişkilerini belirler.",
      "difficulty": "orta",
      "question": "$\\triangle ABC \\sim \\triangle KLM$ benzer üçgenlerdir. $m(\\widehat{A}) = 48^\\circ$ ve $m(\\widehat{L}) = 72^\\circ$ olduğuna göre $m(\\widehat{C})$ kaç derecedir?",
      "svgVisual": null,
      "options": [
        "$48^\\circ$",
        "$50^\\circ$",
        "$60^\\circ$",
        "$72^\\circ$"
      ],
      "correctIndex": 2,
      "solution": "Benzerlikten $m(\\widehat{B}) = m(\\widehat{L}) = 72^\\circ$ olur. $m(\\widehat{C}) = 180^\\circ - (48^\\circ + 72^\\circ) = 60^\\circ$."
    },
    {
      "id": "g8-2018-q126",
      "grade": 8,
      "themeId": "g8-t10",
      "themeTitle": "Eşlik ve Benzerlik",
      "outcomeCode": "M.8.3.3.1",
      "outcomeText": "Eşlik ve benzerliği ilişkilendirir, eş ve benzer şekillerin kenar ve açı ilişkilerini belirler.",
      "difficulty": "zor",
      "question": "Benzer iki dikdörtgenden birincisinin kenarları $6\\text{ cm}$ ve $10\\text{ cm}$'dir. İkinci dikdörtgenin kısa kenarı $9\\text{ cm}$ olduğuna göre uzun kenarı kaç santimetredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "10 cm",
          "b": "6 cm"
        }
      },
      "options": [
        "$12$",
        "$13$",
        "$14$",
        "$15$"
      ],
      "correctIndex": 3,
      "solution": "Benzerlik oranı $\\dfrac{9}{6} = \\dfrac{3}{2}$ olduğundan uzun kenar $10 \\cdot \\dfrac{3}{2} = 15\\text{ cm}$ bulunur."
    },
    {
      "id": "g8-2018-q127",
      "grade": 8,
      "themeId": "g8-t10",
      "themeTitle": "Eşlik ve Benzerlik",
      "outcomeCode": "M.8.3.3.2",
      "outcomeText": "Benzer çokgenlerin benzerlik oranını belirler, bir çokgene eş ve benzer çokgenler oluşturur.",
      "difficulty": "kolay",
      "question": "Kenar uzunlukları $4\\text{ cm}, 6\\text{ cm}, 8\\text{ cm}$ olan üçgen ile benzer olan bir üçgenin en kısa kenarı $10\\text{ cm}$'dir. İki üçgen arasındaki benzerlik oranı (küçükten büyüğe) kaçtır?",
      "svgVisual": null,
      "options": [
        "$\\dfrac{2}{5}$",
        "$\\dfrac{1}{2}$",
        "$\\dfrac{3}{5}$",
        "$\\dfrac{4}{5}$"
      ],
      "correctIndex": 0,
      "solution": "Karşılıklı en kısa kenarların oranı $\\dfrac{4}{10} = \\dfrac{2}{5}$ bulunur."
    },
    {
      "id": "g8-2018-q128",
      "grade": 8,
      "themeId": "g8-t10",
      "themeTitle": "Eşlik ve Benzerlik",
      "outcomeCode": "M.8.3.3.2",
      "outcomeText": "Benzer çokgenlerin benzerlik oranını belirler, bir çokgene eş ve benzer çokgenler oluşturur.",
      "difficulty": "orta",
      "question": "Benzerlik oranı $\\dfrac{2}{3}$ olan iki benzer üçgenden küçüğünün çevresi $28\\text{ cm}$ olduğuna göre büyüğünün çevresi kaç santimetredir?",
      "svgVisual": null,
      "options": [
        "$36$",
        "$40$",
        "$42$",
        "$45$"
      ],
      "correctIndex": 2,
      "solution": "Benzer üçgenlerin çevreleri oranı benzerlik oranına eşittir: $\\dfrac{28}{\\text{Ç}} = \\dfrac{2}{3} \\Rightarrow \\text{Ç} = 42\\text{ cm}$."
    },
    {
      "id": "g8-2018-q129",
      "grade": 8,
      "themeId": "g8-t10",
      "themeTitle": "Eşlik ve Benzerlik",
      "outcomeCode": "M.8.3.3.2",
      "outcomeText": "Benzer çokgenlerin benzerlik oranını belirler, bir çokgene eş ve benzer çokgenler oluşturur.",
      "difficulty": "zor",
      "question": "Benzerlik oranı $\\dfrac{3}{4}$ olan iki benzer karenin alanları toplamı $100\\text{ cm}^2$ olduğuna göre küçük karenin alanı kaç santimetrekaredir?",
      "svgVisual": {
        "type": "polygon",
        "shape": "square",
        "labels": {
          "a": "3k",
          "b": "3k"
        }
      },
      "options": [
        "$25$",
        "$32$",
        "$36$",
        "$64$"
      ],
      "correctIndex": 2,
      "solution": "Alanlar oranı benzerlik oranının karesidir: $\\left(\\dfrac{3}{4}\\right)^2 = \\dfrac{9}{16}$. $9A + 16A = 100 \\Rightarrow 25A = 100 \\Rightarrow A = 4$. Küçük karenin alanı $9 \\cdot 4 = 36\\text{ cm}^2$."
    },
    {
      "id": "g8-2018-q130",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.1",
      "outcomeText": "Nokta, doğru parçası ve diğer şekillerin öteleme sonucundaki görüntülerini çizer.",
      "difficulty": "kolay",
      "question": "Koordinat sisteminde $A(2, -3)$ noktası $4$ birim sağa ve $5$ birim yukarı ötelendiğinde oluşan görüntüsünün koordinatları nedir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": 2,
            "y": -3,
            "label": "A(2,-3)"
          }
        ]
      },
      "options": [
        "$(6, 2)$",
        "$(-2, 2)$",
        "$(6, -8)$",
        "$(7, 1)$"
      ],
      "correctIndex": 0,
      "solution": "Sağa öteleme apsisle toplanır ($2 + 4 = 6$), yukarı öteleme ordinatla toplanır ($-3 + 5 = 2$). Görüntü $(6, 2)$ olur."
    },
    {
      "id": "g8-2018-q131",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.1",
      "outcomeText": "Nokta, doğru parçası ve diğer şekillerin öteleme sonucundaki görüntülerini çizer.",
      "difficulty": "orta",
      "question": "$B(-1, 4)$ noktası ötelendiğinde $B'(3, -2)$ noktası elde ediliyor. Bu öteleme hareketi aşağıdakilerden hangisidir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": -1,
            "y": 4,
            "label": "B"
          },
          {
            "x": 3,
            "y": -2,
            "label": "B'"
          }
        ]
      },
      "options": [
        "$4$ birim sola, $6$ birim yukarı",
        "$4$ birim sağa, $6$ birim aşağı",
        "$2$ birim sağa, $6$ birim aşağı",
        "$4$ birim sağa, $2$ birim aşağı"
      ],
      "correctIndex": 1,
      "solution": "Apsis $-1 \\to 3$ ($+4$, yani $4$ birim sağa); ordinat $4 \\to -2$ ($-6$, yani $6$ birim aşağı) değişmiştir."
    },
    {
      "id": "g8-2018-q132",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.1",
      "outcomeText": "Nokta, doğru parçası ve diğer şekillerin öteleme sonucundaki görüntülerini çizer.",
      "difficulty": "zor",
      "question": "Koordinat düzleminde uç noktaları $K(-3, 2)$ ve $L(1, 2)$ olan $[KL]$ doğru parçası $5$ birim sağa ve $3$ birim aşağı öteleniyor. Oluşan $[K'L']$ doğru parçasının orta noktasının koordinatları nedir?",
      "svgVisual": null,
      "options": [
        "$(3, -1)$",
        "$(4, -1)$",
        "$(4, 1)$",
        "$(2, -1)$"
      ],
      "correctIndex": 1,
      "solution": "$K'(-3+5, 2-3) = (2, -1)$ ve $L'(1+5, 2-3) = (6, -1)$ olur. Orta nokta $\\left(\\dfrac{2+6}{2}, \\dfrac{-1-1}{2}\\right) = (4, -1)$."
    },
    {
      "id": "g8-2018-q133",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.2",
      "outcomeText": "Nokta, doğru parçası ve diğer şekillerin yansıma sonucu oluşan görüntüsünü oluşturur.",
      "difficulty": "kolay",
      "question": "Koordinat sisteminde $M(5, -2)$ noktasının $x$ eksenine göre yansıması aşağıdakilerden hangisidir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": 5,
            "y": -2,
            "label": "M(5,-2)"
          }
        ]
      },
      "options": [
        "$(-5, -2)$",
        "$(5, 2)$",
        "$(-5, 2)$",
        "$(-2, 5)$"
      ],
      "correctIndex": 1,
      "solution": "$x$ eksenine göre yansımada apsis sabit kalır, ordinatın işareti değişir: $(5, -2) \\to (5, 2)$."
    },
    {
      "id": "g8-2018-q134",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.2",
      "outcomeText": "Nokta, doğru parçası ve diğer şekillerin yansıma sonucu oluşan görüntüsünü oluşturur.",
      "difficulty": "orta",
      "question": "$P(-4, 3)$ noktasının $y$ eksenine göre yansıması $P'(a, b)$ olduğuna göre $a - b$ farkı kaçtır?",
      "svgVisual": null,
      "options": [
        "$-7$",
        "$-1$",
        "$1$",
        "$7$"
      ],
      "correctIndex": 2,
      "solution": "$y$ eksenine göre yansımada apsis işaret değiştirir, ordinat sabit kalır: $P'(4, 3)$. Böylece $a - b = 4 - 3 = 1$."
    },
    {
      "id": "g8-2018-q135",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.2",
      "outcomeText": "Nokta, doğru parçası ve diğer şekillerin yansıma sonucu oluşan görüntüsünü oluşturur.",
      "difficulty": "zor",
      "question": "Koordinat düzleminde $A(3, 2)$ noktasının önce $x$ eksenine göre yansıması $B$, ardından $B$ noktasının $y$ eksenine göre yansıması $C$ oluyor. $A$ ve $C$ noktaları arasındaki uzaklık kaç birimdir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": 3,
            "y": 2,
            "label": "A"
          },
          {
            "x": 3,
            "y": -2,
            "label": "B"
          },
          {
            "x": -3,
            "y": -2,
            "label": "C"
          }
        ]
      },
      "options": [
        "$2\\sqrt{13}$",
        "$\\sqrt{13}$",
        "$10$",
        "$6$"
      ],
      "correctIndex": 0,
      "solution": "$B(3, -2)$ ve $C(-3, -2)$ olur. $A(3, 2)$ ile $C(-3, -2)$ arası yatay fark $6$, dikey fark $4$ birimdir. Pisagor ile $\\sqrt{6^2 + 4^2} = \\sqrt{52} = 2\\sqrt{13}$."
    },
    {
      "id": "g8-2018-q136",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.3",
      "outcomeText": "Çokgenlerin öteleme ve yansımalar sonucunda ortaya çıkan görüntüsünü oluşturur.",
      "difficulty": "kolay",
      "question": "Köşelerinden biri $A(2, 3)$ olan bir üçgen önce $x$ eksenine göre yansıtılıyor, sonra $4$ birim sola öteleniyor. $A$ köşesinin yeni koordinatları nedir?",
      "svgVisual": null,
      "options": [
        "$(-2, -3)$",
        "$(6, -3)$",
        "$(-2, 3)$",
        "$(2, -7)$"
      ],
      "correctIndex": 0,
      "solution": "$x$ eksenine göre yansıma $(2, -3)$ verir. $4$ birim sola ötelenirse $(2 - 4, -3) = (-2, -3)$ olur."
    },
    {
      "id": "g8-2018-q137",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.3",
      "outcomeText": "Çokgenlerin öteleme ve yansımalar sonucunda ortaya çıkan görüntüsünü oluşturur.",
      "difficulty": "orta",
      "question": "Bir çokgenin $y$ eksenine göre yansıtılıp ardından $3$ birim yukarı ötelenmesi sonucunda şeklin aşağıdakilerden hangisi DEĞİŞİR?",
      "svgVisual": null,
      "options": [
        "Kenar uzunlukları",
        "İç açılarının ölçüleri",
        "Alanı",
        "Köşelerinin koordinatları"
      ],
      "correctIndex": 3,
      "solution": "Öteleme ve yansıma eşlik dönüşümleridir; kenar uzunlukları, açılar ve alan değişmez, yalnızca konum (köşe koordinatları) değişir."
    },
    {
      "id": "g8-2018-q138",
      "grade": 8,
      "themeId": "g8-t11",
      "themeTitle": "Dönüşüm Geometrisi",
      "outcomeCode": "M.8.3.2.3",
      "outcomeText": "Çokgenlerin öteleme ve yansımalar sonucunda ortaya çıkan görüntüsünü oluşturur.",
      "difficulty": "zor",
      "question": "Köşeleri $A(1, 1)$, $B(4, 1)$, $C(4, 3)$ olan dik üçgen önce $2$ birim sola öteleniyor, ardından $y$ eksenine göre yansıtılıyor. $C$ köşesinin son koordinatları aşağıdakilerden hangisidir?",
      "svgVisual": {
        "type": "coord_plane",
        "points": [
          {
            "x": 1,
            "y": 1,
            "label": "A"
          },
          {
            "x": 4,
            "y": 1,
            "label": "B"
          },
          {
            "x": 4,
            "y": 3,
            "label": "C"
          }
        ]
      },
      "options": [
        "$(-2, 3)$",
        "$(2, -3)$",
        "$(-6, 3)$",
        "$(2, 3)$"
      ],
      "correctIndex": 0,
      "solution": "$C(4, 3)$ noktası $2$ birim sola ötelenince $(2, 3)$ olur. $y$ eksenine göre yansıtılınca apsis işaret değiştirir ve $(-2, 3)$ elde edilir."
    },
    {
      "id": "g8-2018-q139",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.1",
      "outcomeText": "Dik prizmaları tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "kolay",
      "question": "Bir beşgen dik prizmanın toplam kaç yüzü, kaç ayrıtı ve kaç köşesi vardır?",
      "svgVisual": null,
      "options": [
        "$7$ yüz, $15$ ayrıt, $10$ köşe",
        "$7$ yüz, $10$ ayrıt, $15$ köşe",
        "$6$ yüz, $15$ ayrıt, $10$ köşe",
        "$7$ yüz, $12$ ayrıt, $10$ köşe"
      ],
      "correctIndex": 0,
      "solution": "$n$-gen dik prizmada yüz sayısı $n + 2 = 7$, ayrıt sayısı $3n = 15$, köşe sayısı $2n = 10$ olur."
    },
    {
      "id": "g8-2018-q140",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.1",
      "outcomeText": "Dik prizmaları tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "orta",
      "question": "Taban ayrıtı $6\\text{ cm}$ ve yüksekliği $10\\text{ cm}$ olan bir eşkenar üçgen dik prizmanın tüm ayrıtlarının uzunlukları toplamı kaç santimetredir?",
      "svgVisual": null,
      "options": [
        "$48$",
        "$54$",
        "$66$",
        "$72$"
      ],
      "correctIndex": 2,
      "solution": "İki üçgen tabanda $6$ adet $6\\text{ cm}$'lik ayrıt ($36\\text{ cm}$) ve $3$ adet $10\\text{ cm}$'lik yan ayrıt ($30\\text{ cm}$) vardır. Toplam $36 + 30 = 66\\text{ cm}$."
    },
    {
      "id": "g8-2018-q141",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.1",
      "outcomeText": "Dik prizmaları tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "zor",
      "question": "Taban kenar uzunlukları $5\\text{ cm}, 5\\text{ cm}, 6\\text{ cm}$ olan üçgen dik prizmanın açınımındaki yan yüzlerin oluşturduğu büyük dikdörtgenin alanı $192\\text{ cm}^2$ ise bu prizmanın yüksekliği kaç santimetredir?",
      "svgVisual": null,
      "options": [
        "$10$",
        "$12$",
        "$14$",
        "$16$"
      ],
      "correctIndex": 1,
      "solution": "Yanal alan $= \\text{Taban Çevresi} \\times h$. Taban çevresi $5 + 5 + 6 = 16\\text{ cm}$ olduğundan $16 \\cdot h = 192 \\Rightarrow h = 12\\text{ cm}$."
    },
    {
      "id": "g8-2018-q142",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.2",
      "outcomeText": "Dik dairesel silindirin temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "kolay",
      "question": "Bir dik dairesel silindirin açınımı aşağıdakilerden hangilerinden oluşur?",
      "svgVisual": null,
      "options": [
        "$2$ daire ve $1$ üçgen",
        "$2$ daire ve $1$ dikdörtgen",
        "$1$ daire ve $1$ daire dilimi",
        "$2$ kare ve $4$ dikdörtgen"
      ],
      "correctIndex": 1,
      "solution": "Dik dairesel silindirin açınımında alt ve üst taban için $2$ eş daire ile yan yüz için $1$ dikdörtgen bulunur."
    },
    {
      "id": "g8-2018-q143",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.2",
      "outcomeText": "Dik dairesel silindirin temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "orta",
      "question": "Taban yarıçapı $5\\text{ cm}$ ve yüksekliği $12\\text{ cm}$ olan bir dik dairesel silindirin açınımındaki yan yüz dikdörtgeninin çevresi kaç santimetredir? ($\\pi = 3$ alınız.)",
      "svgVisual": {
        "type": "polygon",
        "shape": "rect",
        "labels": {
          "a": "2πr",
          "b": "12 cm"
        }
      },
      "options": [
        "$64$",
        "$72$",
        "$84$",
        "$96$"
      ],
      "correctIndex": 2,
      "solution": "Yan yüzün bir kenarı taban çevresi $2\\pi r = 2 \\cdot 3 \\cdot 5 = 30\\text{ cm}$, diğer kenarı yükseklik $12\\text{ cm}$'dir. Çevre $2(30 + 12) = 84\\text{ cm}$."
    },
    {
      "id": "g8-2018-q144",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.2",
      "outcomeText": "Dik dairesel silindirin temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "zor",
      "question": "Kenar uzunlukları $18\\text{ cm}$ ve $24\\text{ cm}$ olan bir dikdörtgen karton, uzun kenarları çakışacak şekilde kıvrılarak bir dik dairesel silindirin yan yüzü yapılıyor. Bu silindirin taban yarıçapı kaç santimetredir? ($\\pi = 3$ alınız.)",
      "svgVisual": null,
      "options": [
        "$3$",
        "$4$",
        "$6$",
        "$8$"
      ],
      "correctIndex": 0,
      "solution": "Uzun kenarlar ($24\\text{ cm}$) çakıştırılırsa yükseklik $24\\text{ cm}$, taban çevresi ise kısa kenar olan $18\\text{ cm}$ olur: $2\\pi r = 18 \\Rightarrow 6r = 18 \\Rightarrow r = 3\\text{ cm}$."
    },
    {
      "id": "g8-2018-q145",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.3",
      "outcomeText": "Dik dairesel silindirin yüzey alanı bağıntısını oluşturur, ilgili problemleri çözer.",
      "difficulty": "kolay",
      "question": "Taban yarıçapı $4\\text{ cm}$ ve yüksekliği $10\\text{ cm}$ olan bir dik dairesel silindirin yanal alanı kaç santimetrekaredir? ($\\pi = 3$ alınız.)",
      "svgVisual": null,
      "options": [
        "$120$",
        "$180$",
        "$240$",
        "$288$"
      ],
      "correctIndex": 2,
      "solution": "Yanal alan $2\\pi r h = 2 \\cdot 3 \\cdot 4 \\cdot 10 = 240\\text{ cm}^2$ bulunur."
    },
    {
      "id": "g8-2018-q146",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.3",
      "outcomeText": "Dik dairesel silindirin yüzey alanı bağıntısını oluşturur, ilgili problemleri çözer.",
      "difficulty": "orta",
      "question": "Taban yarıçapı $3\\text{ cm}$ ve yüksekliği $8\\text{ cm}$ olan kapalı bir dik dairesel silindirin toplam yüzey alanı kaç santimetrekaredir? ($\\pi = 3$ alınız.)",
      "svgVisual": null,
      "options": [
        "$144$",
        "$171$",
        "$198$",
        "$216$"
      ],
      "correctIndex": 2,
      "solution": "İki taban alanı $2\\pi r^2 = 2 \\cdot 3 \\cdot 9 = 54\\text{ cm}^2$, yanal alan $2\\pi r h = 2 \\cdot 3 \\cdot 3 \\cdot 8 = 144\\text{ cm}^2$. Toplam $54 + 144 = 198\\text{ cm}^2$."
    },
    {
      "id": "g8-2018-q147",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.3",
      "outcomeText": "Dik dairesel silindirin yüzey alanı bağıntısını oluşturur, ilgili problemleri çözer.",
      "difficulty": "zor",
      "question": "Taban yarıçapı $5\\text{ cm}$ olan üstü açık silindir biçimindeki bir kutunun dış yüzey alanı $375\\text{ cm}^2$ olduğuna göre yüksekliği kaç santimetredir? ($\\pi = 3$ alınız.)",
      "svgVisual": null,
      "options": [
        "$8$",
        "$9$",
        "$10$",
        "$12$"
      ],
      "correctIndex": 2,
      "solution": "Üstü açık olduğundan yüzey alanı $\\pi r^2 + 2\\pi r h = 3(25) + 2(3)(5)h = 75 + 30h = 375 \\Rightarrow 30h = 300 \\Rightarrow h = 10\\text{ cm}$."
    },
    {
      "id": "g8-2018-q148",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.4",
      "outcomeText": "Dik dairesel silindirin hacim bağıntısını oluşturur; ilgili problemleri çözer.",
      "difficulty": "kolay",
      "question": "Taban yarıçapı $4\\text{ cm}$ ve yüksekliği $5\\text{ cm}$ olan bir dik dairesel silindirin hacmi kaç santimetreküptür? ($\\pi = 3$ alınız.)",
      "svgVisual": null,
      "options": [
        "$120$",
        "$180$",
        "$240$",
        "$300$"
      ],
      "correctIndex": 2,
      "solution": "Hacim $V = \\pi r^2 h = 3 \\cdot 4^2 \\cdot 5 = 3 \\cdot 16 \\cdot 5 = 240\\text{ cm}^3$ bulunur."
    },
    {
      "id": "g8-2018-q149",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.4",
      "outcomeText": "Dik dairesel silindirin hacim bağıntısını oluşturur; ilgili problemleri çözer.",
      "difficulty": "orta",
      "question": "Hacmi $540\\text{ cm}^3$ ve yüksekliği $5\\text{ cm}$ olan bir dik dairesel silindirin taban yarıçapı kaç santimetredir? ($\\pi = 3$ alınız.)",
      "svgVisual": null,
      "options": [
        "$4$",
        "$5$",
        "$6$",
        "$9$"
      ],
      "correctIndex": 2,
      "solution": "$V = \\pi r^2 h \\Rightarrow 3 \\cdot r^2 \\cdot 5 = 540 \\Rightarrow 15r^2 = 540 \\Rightarrow r^2 = 36 \\Rightarrow r = 6\\text{ cm}$."
    },
    {
      "id": "g8-2018-q150",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.4",
      "outcomeText": "Dik dairesel silindirin hacim bağıntısını oluşturur; ilgili problemleri çözer.",
      "difficulty": "zor",
      "question": "Bir dik dairesel silindirin taban yarıçapı $2$ katına çıkarılıp yüksekliği yarıya indirilirse hacmi nasıl değişir?",
      "svgVisual": null,
      "options": [
        "Değişmez.",
        "$2$ katına çıkar.",
        "$4$ katına çıkar.",
        "Yarıya iner."
      ],
      "correctIndex": 1,
      "solution": "Yeni hacim $\\pi (2r)^2 \\left(\\dfrac{h}{2}\\right) = 4\\pi r^2 \\cdot \\dfrac{h}{2} = 2\\pi r^2 h$ olduğundan hacim $2$ katına çıkar."
    },
    {
      "id": "g8-2018-q151",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.5",
      "outcomeText": "Dik piramidi tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "kolay",
      "question": "Bir kare dik piramidin toplam kaç yüzü, kaç ayrıtı ve kaç köşesi vardır?",
      "svgVisual": null,
      "options": [
        "$5$ yüz, $8$ ayrıt, $5$ köşe",
        "$5$ yüz, $8$ ayrıt, $6$ köşe",
        "$6$ yüz, $12$ ayrıt, $8$ köşe",
        "$4$ yüz, $6$ ayrıt, $4$ köşe"
      ],
      "correctIndex": 0,
      "solution": "Kare dik piramitte $1$ kare taban + $4$ üçgen yan yüz $= 5$ yüz, $4 + 4 = 8$ ayrıt ve $4 + 1 = 5$ köşe vardır."
    },
    {
      "id": "g8-2018-q152",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.5",
      "outcomeText": "Dik piramidi tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "orta",
      "question": "Taban ayrıtı $12\\text{ cm}$ ve cisim yüksekliği $8\\text{ cm}$ olan bir kare dik piramidin yan yüz yüksekliği kaç santimetredir?",
      "svgVisual": null,
      "options": [
        "$9$",
        "$10$",
        "$11$",
        "$12$"
      ],
      "correctIndex": 1,
      "solution": "Taban merkezinden kenar orta noktasına uzaklık $\\dfrac{12}{2} = 6\\text{ cm}$'dir. Pisagor bağıntısından yan yüz yüksekliği $\\sqrt{6^2 + 8^2} = 10\\text{ cm}$ bulunur."
    },
    {
      "id": "g8-2018-q153",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.5",
      "outcomeText": "Dik piramidi tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "zor",
      "question": "Taban ayrıtı $10\\text{ cm}$ ve yan yüz yüksekliği $13\\text{ cm}$ olan bir kare dik piramidin cisim yüksekliği kaç santimetredir?",
      "svgVisual": null,
      "options": [
        "$10$",
        "$11$",
        "$12$",
        "$14$"
      ],
      "correctIndex": 2,
      "solution": "Taban yarı uzunluğu $\\dfrac{10}{2} = 5\\text{ cm}$'dir. $h^2 + 5^2 = 13^2 \\Rightarrow h^2 = 169 - 25 = 144 \\Rightarrow h = 12\\text{ cm}$ (5-12-13 üçgeni)."
    },
    {
      "id": "g8-2018-q154",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.6",
      "outcomeText": "Dik koniyi tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "kolay",
      "question": "Taban yarıçapı $6\\text{ cm}$ ve yüksekliği $8\\text{ cm}$ olan bir dik dairesel koninin ana doğru (yanal ayrıt) uzunluğu kaç santimetredir?",
      "svgVisual": null,
      "options": [
        "$9$",
        "$10$",
        "$12$",
        "$14$"
      ],
      "correctIndex": 1,
      "solution": "Ana doğru $a$, yarıçap $r$ ve yükseklik $h$ dik üçgen oluşturur: $a = \\sqrt{6^2 + 8^2} = 10\\text{ cm}$."
    },
    {
      "id": "g8-2018-q155",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.6",
      "outcomeText": "Dik koniyi tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "orta",
      "question": "Taban yarıçapı $4\\text{ cm}$ ve ana doğrusu $12\\text{ cm}$ olan bir dik dairesel koninin açınımındaki yan yüz daire diliminin merkez açısı kaç derecedir?",
      "svgVisual": {
        "type": "circle",
        "rLabel": "a = 12 cm",
        "angle": 120,
        "showSector": true,
        "showArc": true
      },
      "options": [
        "$90^\\circ$",
        "$100^\\circ$",
        "$120^\\circ$",
        "$150^\\circ$"
      ],
      "correctIndex": 2,
      "solution": "$\\dfrac{r}{a} = \\dfrac{\\alpha}{360^\\circ} \\Rightarrow \\dfrac{4}{12} = \\dfrac{\\alpha}{360^\\circ} \\Rightarrow \\alpha = 120^\\circ$ bulunur."
    },
    {
      "id": "g8-2018-q156",
      "grade": 8,
      "themeId": "g8-t12",
      "themeTitle": "Geometrik Cisimler",
      "outcomeCode": "M.8.3.4.6",
      "outcomeText": "Dik koniyi tanır, temel elemanlarını belirler, inşa eder ve açınımını çizer.",
      "difficulty": "zor",
      "question": "Yukarıdaki gibi yarıçapı $15\\text{ cm}$ ve merkez açısı $216^\\circ$ olan bir daire dilimi kıvrılarak bir dik dairesel koni oluşturuluyor. Bu koninin yüksekliği kaç santimetredir?",
      "svgVisual": {
        "type": "circle",
        "rLabel": "a = 15 cm",
        "angle": 216,
        "showSector": true,
        "showArc": false
      },
      "options": [
        "$9$",
        "$10$",
        "$12$",
        "$14$"
      ],
      "correctIndex": 2,
      "solution": "$\\dfrac{r}{15} = \\dfrac{216}{360} = \\dfrac{3}{5} \\Rightarrow r = 9\\text{ cm}$ bulunur. Pisagor bağıntısından $h = \\sqrt{15^2 - 9^2} = \\sqrt{225 - 81} = \\sqrt{144} = 12\\text{ cm}$."
    }
  ]
};

export default grade8_2018;
