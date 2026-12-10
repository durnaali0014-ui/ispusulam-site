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

GitHub Actions pazartesi-cumartesi Türkiye saatiyle yaklaşık 07:17'de çalışır. Kaynak kataloğu 10 merkezi resmî sayfa ile 81 il belediyesi ana sayfasını içerir. Tarayıcı ana sayfaların yanında aynı sitede bulunan RSS/Atom akışlarını ve duyuru, ilan, personel, kariyer ya da istihdam bağlantılı en fazla birkaç alt sayfayı kontrol eder. Bulduğu resmî bağlantıları `public/jobs-feed.json` içine ekler ve siteyi GitHub Pages'te yayınlar. İlk/yeniden çalıştırma GitHub deposunda **Actions → İşPusulam günlük resmî duyuru taraması → Run workflow** ile yapılabilir.

Bu kapsam bütün ilan siteleri veya bütün ilçe belediyeleri için eksiksiz tarama garantisi vermez. İŞKUR arama formu, Kariyer Kapısı sayfasının istemci tarafında yüklediği sonuçlar, PDF ekleri ve kaynakların bot/oturum kısıtları nedeniyle bazı kayıtlar tarayıcı tarafından bulunamayabilir. Oturum, CAPTCHA veya erişim engelleri aşılmaz; **Kaynaklar & 81 İl** sekmesinde her kaynağın erişim durumu ve bulunan bağlantı sayısı gösterilir. Eşleşen başlıklar başvuru şartlarının doğrulandığı anlamına gelmez. KPSS, eğitim, il ve son başvuru tarihi için resmî ilana gidilmelidir.

Bulunan resmî ilanların HTML metinleri de düşük sıklıkla okunur; her taramada en fazla 100 ilan şartı analiz kuyruğuna alınır. Eğitim alanı, KPSS, ehliyet sınıfı, belge/sertifika ve metinde görülen yaş/deneyim gibi koşullar çıkarılır, kısa kaynak cümleleriyle akışa kaydedilir ve aday profiliyle karşılaştırılır. Ulaşılamayan, PDF olarak yayımlanan veya metni istemci tarafında üretilen sayfalarda şart uydurulmaz; analiz durumu ve çıkarılamayan bilgi açıkça gösterilir. Bu eşleştirme bilgilendirme amaçlıdır, resmî başvuru incelemesinin yerini almaz.

Özel kariyer siteleri (Kariyer.net, LinkedIn vb.), tüm ilçe belediyeleri ve yalnızca kullanıcı hesabıyla görüntülenebilen ilan listeleri bu tarayıcıya dahil değildir. Yeni açık ve resmî bir kaynak `data/public-sources.json` listesine eklenebilir; her yeni kaynak için erişim ve sayfa yapısı ayrıca doğrulanmalıdır.

Ücretsiz otomasyon için GitHub deposu herkese açık olmalıdır. Site kodu ve otomatik bulunan duyuru bağlantıları herkese görünür. Kişisel profil ve belge bilgileri bu depoya eklenmez; bunlar Firebase'de kalır. Google ile giriş için Firebase Console → Authentication → Sign-in method bölümünde Google sağlayıcısını etkinleştirin. İlk ziyaretçilerin anonim profil oluşturabilmesi için Anonymous sağlayıcısını da açık tutun. Authentication → Settings → Authorized domains listesine `durnaali0014-ui.github.io` ekleyin. Uygulama, anonim profili Google hesabına bağlayarak aynı profilin kalıcı olmasını sağlar.
