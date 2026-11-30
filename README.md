# Anıtkabir • Yaşayan Gezi

Anıtkabir'i 3B olarak gezdiren eğitim uygulaması (Aslanlı Yol, Tören Meydanı, Mozole, Şeref Holü, müze, törenler).

## Doğal Türkçe sesler

Karakterler yapay zekâ ile üretilen doğal Türkçe seslerle konuşur. Modeller **ziyaretçinin tarayıcısında** çalışır, metin hiçbir sunucuya gitmez.

| Karakterler | Ses modeli | Lisans |
|---|---|---|
| 👩 Kadınlar (Zeynep Öğretmen, Fatma Nine, rehberler…) | [Ahenk Cep](https://huggingface.co/ozgurguler/ahenk-cep-tr), Özgür Güler | ağırlıklar CC BY 4.0, kod Apache-2.0 |
| 👨 Erkekler (Er Hasan, Gazi Ahmet Dede, Murat Öğretmen…) | [Antalia-2 Mini](https://huggingface.co/cloud0day3/antalia-mini), PatientDesk AI | Apache-2.0 |

Bu sesler yapaydır, gerçek bir kişinin sesi değildir.

- İlk kullanımda modeller indirilir (Antalia ≈ 23 MB bu depodan, Ahenk Cep ≈ 20 MB Hugging Face'ten). Sonra tarayıcıda saklanır.
- Model hazır değilse, yüklenemezse ya da yabancı dilli rehberler konuşuyorsa tarayıcının kendi sesi kullanılır.
- Ayarlar › Konuşmacı sesleri bölümünden doğal sesler açılıp kapatılabilir.

## GitHub Pages'te yayınlama

1. Bu klasördeki **her şeyi** (`index.html`, `.nojekyll`, `ses/` klasörü) deponun ana dizinine yükle.
2. Depoda **Settings › Pages** bölümüne gir; *Source*: `Deploy from a branch`, *Branch*: `main`, klasör `/ (root)` seç, kaydet.
3. Birkaç dakika sonra uygulama `https://KULLANICI-ADIN.github.io/DEPO-ADI/` adresinde açılır.

Not: `index.html` dosyasını bilgisayarda çift tıklayarak açarsan uygulama çalışır, ama doğal sesler devreye girmez (tarayıcılar `file://` adresinde bu modelleri çalıştırmaz). Bilgisayarda denemek için klasörde `python -m http.server` çalıştırıp `http://localhost:8000` adresini aç.

## Atıflar

- Ahenk Cep: https://github.com/ozguradmin/ahenk-turkish-tts (tarayıcı motoru `ses/ahenk/`, Apache-2.0; bkz. `ses/ahenk/LICENSE`, `NOTICE`)
- Antalia-2 Mini: https://huggingface.co/cloud0day3/antalia-mini (motor ve modeller `ses/antalia/`, Apache-2.0; bkz. `ses/antalia/LICENSE`, `NOTICE`). Tarayıcı çalışanı İstima'dan (Ubeyd Gencer, Apache-2.0) uyarlanmıştır.
- onnxruntime-web (Microsoft, MIT), three.js (MIT) — CDN üzerinden yüklenir.
- İstiklal Marşı kaydı: US Navy Band, Wikimedia Commons.
