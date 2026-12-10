# İşPusulam

React/Vite site kaynakları, Firebase Authentication ve Cloud Firestore ile `ispusulam-18737` projesine bağlanır.

## Yerelde açma

1. Node.js LTS kurulu olmalı.
2. Bu klasörde `npm install` çalıştırın.
3. `npm run dev` ile yerel olarak açın.

## Firebase Hosting'e dağıtma

Firebase CLI ile aynı Google hesabında oturum açtıktan sonra `npm run deploy` çalıştırın. Hosting varsayılan proje alan adını kullanır. Firestore kuralları sadece oturum açanların ortak ilan verilerini okuyabilmesine, her hesabın kendi profil ve belge metaverisini yönetebilmesine izin verir. İlan ekleme/yazma istemciye kapalıdır.

Firebase Storage bu Firebase projesinde Blaze faturalandırması istediği için belge dosyası yükleme kapalıdır. Ücretli plana geçilmeden dosya deposu açılmaz.

## Otomatik ilan taraması

GitHub Actions iş akışı pazartesi-cumartesi Türkiye saatiyle yaklaşık 07:17'de çalışır. Şu an üç resmî kurumun herkese açık duyuru sayfasında personel alımı anahtar kelimeli bağlantıları arar; uygun ilan linklerini `public/jobs-feed.json` dosyasına kaydeder ve siteyi GitHub Pages'te yayınlar. İlk çalıştırma GitHub deposunda **Actions → İşPusulam günlük resmî duyuru taraması → Run workflow** ile başlatılabilir.

Tarayıcı yalnızca açık HTTPS `.gov.tr` / `.bel.tr` sayfalarını düşük sıklıkta kontrol eder. e-Devlet/İŞKUR girişini, CAPTCHA'yı veya erişim engellerini aşmaz. Duyuru başlığındaki uygun eşleşme kesin ilan şartı anlamına gelmez; KPSS, eğitim ve son başvuru tarihi kullanıcıyı resmî ilana yönlendirerek doğrulatılır. Kapsam kaynak listesine yeni resmî sayfalar eklenerek genişletilebilir.

Ücretsiz otomasyon için GitHub deposu herkese açık olmalıdır. Site kodu ve otomatik bulunan duyuru bağlantıları herkese görünür. Kişisel profil ve belge bilgileri bu depoya eklenmez; bunlar Firebase'de kalır. Firebase Authentication'ın GitHub Pages alan adında çalışması için Firebase Console → Authentication → Settings → Authorized domains bölümüne `<GitHub kullanıcı adı>.github.io` eklenmelidir.
