# Kararlı sürüm bildirimleri

`0sergen0/enhancer` forkundaki **Watch Latest Stable Release** iş akışı, saatte bir
`enhancer-app/enhancer` deposunun `releases/latest` API sonucunu kontrol eder.
Taslaklar, pre-release sürümleri ve Canary/RC etiketleri bildirilmez.

Yeni bir kararlı sürüm bulunduğunda, forkta resmî indirme sayfasına bağlantı veren
bir GitHub duyurusu oluşturulur. `upstream-notice-` önekli duyuru etiketi fork’un
varsayılan dalında oluşturulur. Resmî paketler upstream sayfasındadır. Duyuru
veya eski sürüm etiketi zaten yayımlanmışsa aynı sürüm tekrar duyurulmaz.

E-posta için forkta **Watch → Custom → Releases** seçili olmalı; ana depodaki
**Releases** aboneliği kapalı olmalıdır. GitHub hesabının e-posta bildirimi ayarı
da açık olmalıdır.

Kontrol elle **Actions → Watch Latest Stable Release → Run workflow** ile çalıştırılabilir.
GitHub zamanlanmış çalıştırmaları geciktirebilir. Genel depolarda 60 gün etkinlik
olmazsa GitHub zamanlamayı devre dışı bırakabilir; bu durumda Actions sayfasından
yeniden etkinleştirilmelidir.

Kontrol testleri: `node --test .github/scripts/watch-stable-release.test.cjs`.
