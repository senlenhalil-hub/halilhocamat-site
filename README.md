# Halil Şenlen | Matematik & Geometri Özel Ders — Canlı Web Sitesi

Bu proje; **React + Vite + Tailwind CSS + Supabase** ile hazırlanmış, doğrudan **GitHub + Vercel** üzerinde ücretsiz yayınlanabilen canlı özel ders ve veli takip web sitesidir.

## İçerdiği Özellikler
- **Ana Web Sitesi (`/`):** Hakkımda, Ders Hakkında, 4 Adımlı Süreç, Instagram Reels Kesitleri, 4 Adımlı Program Analiz Sihirbazı, Canlı Haftalık Müsait Saatler, Motivasyon Köşesi, Veli Yorumları, Ders & Telafi İlkeleri, SSS ve Sabit WhatsApp butonu.
- **Instagram Bio Sayfası (`/link`):** Instagram biyografinize `https://siteadresiniz.vercel.app/link` şeklinde koyabileceğiniz mobil karşılama ekranı.
- **Veli Öğrenci Takip Ekranı (`/veli`):** Velilerin öğrenciye özel kodla (`KEREM-8A`, `ELIF-7B` vb.) işlenen konuları, ödevleri, sınav/deneme grafiğini ve haftalık notları görebildiği ekran.
- **Şifreli Öğretmen Paneli (`/yonetim` veya alt bilgi kilit ikonu):** Varsayılan PIN `0101` (Ayarlar sekmesinden değiştirilebilir).

---

## 10 Dakikada Canlıya Alma Rehberi (Ücretsiz)

### 1. Canlı Veritabanını Kurun (Supabase)
1. [supabase.com](https://supabase.com) adresinde ücretsiz hesap açın ve **New Project** oluşturun.
2. Sol menüden **SQL Editor -> New Query** açın.
3. Bu klasördeki `supabase-kurulum.sql` dosyasının içeriğini kopyalayıp yapıştırın ve **Run** butonuna basın.
4. Sol menüden **Project Settings -> API** ekranına girip şu iki değeri not alın:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)

### 2. GitHub'a Yükleyin
Klasör içinde terminal açıp şu komutları çalıştırın (veya GitHub web arayüzünden dosyaları doğrudan yükleyin):
```bash
git init
git add .
git commit -m "Halil Hoca Matematik canlı web sitesi ilk sürüm"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/halilhocamat-site.git
git push -u origin main
```

### 3. Vercel'de Yayınlayın
1. [vercel.com](https://vercel.com) adresine GitHub hesabınızla giriş yapın.
2. **Add New -> Project** seçeneğinden GitHub deponuzu seçin.
3. **Environment Variables** kısmına Supabase'ten aldığınız 2 anahtarı ekleyin:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. **Deploy** butonuna basın. ~1 dakika içinde canlı linkiniz hazır olur!

### 4. İlk Yapmanız Gereken Ayarlar
Canlı sitenizi açtıktan sonra en alttaki **Öğretmen Girişi** butonuna tıklayın (`0101`):
- **Ayarlar** sekmesinden gerçek WhatsApp numaranızı (`905XXXXXXXXX`), isterseniz profil fotoğrafı linkinizi ve yeni PIN şifrenizi kaydedin.
- **Takvim** sekmesinden güncel müsait saatlerinizi ayarlayın.
