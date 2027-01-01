# furkankutlar.github.io

Furkan Kutlar’ın kişisel portfolyo ve özgeçmiş sitesi — **[furkankutlar.github.io](https://furkankutlar.github.io/)**

## Özellikler

- **Gerçek Zamanlı WebGL Hero Sahnesi:** Fare ve tema değişimine tepki veren akışkan ışık/titanyum GLSL shader’ı (`hero-scene.js`)
- **Otomatik Koyu / Açık Tema:** Sistem temasını otomatik algılayan, dairesel View Transition geçişli obsidyen–titanyum ve porselen tema sistemi
- **Çift Dil (TR: `/`, EN: `/en/`):** Tüm içerik, proje galerileri ve indirilebilir A4 PDF özgeçmiş (`Furkan-Kutlar-CV.pdf` / `Furkan-Kutlar-CV-EN.pdf`) anlık senkronize
- **Canlı Proje Önizlemeleri:** Projelerin gerçek ekran kayıtları (`demos.js`). Videolar sayfa yüklendikten sonra, yalnızca ekrandaki kart için indirilir ve aynı anda tek video oynar. Hareket azaltma ve veri tasarrufu tercihlerinde kendiliğinden başlamaz
- **Sıfır Bağımlılık:** Saf HTML, CSS, JavaScript ve yerel değişken font (`Plus Jakarta Sans Variable`)

## Projeler

- **[ECHO](https://apps.apple.com/tr/app/echo-zaman-d%C3%B6ng%C3%BCs%C3%BC/id6843800962)** — Zaman döngüsü mekaniğine dayalı 2B bilim-kurgu mobil bulmaca oyunu (`Dart`, `Flutter`) · [Destek](https://furkankutlar.github.io/echo/)
- **[Mini Hesap](https://minihesap.vercel.app/)** — Esnaf için çevrimdışı alış/satış, dara hesabı, PDF fiş ve CSV rapor uygulaması (`TypeScript`, `React Native`, `Expo`) · [Destek](https://furkankutlar.github.io/minihesap/)
- **[Sınav Kapısı](https://sinavkapisi.com/)** — Açıklamalı soru bankası, süreli deneme ve PDF test platformu (`JavaScript`, `HTML`, `CSS`)
- **Zobble (beta)** — Uzun köpeklerin düğümünü çözüp otobüslere bindirdiğin 3B mobil bulmaca oyunu (`JavaScript`, `Three.js`, `Capacitor`)

## İngilizce Sayfa

`en/index.html` elle düzenlenmez. `index.html` veya `site.js` içindeki metinler değişince yeniden üretin:

```bash
node tools/build-en.mjs
```

## Yerel Önizleme

```bash
python -m http.server 8000
```
