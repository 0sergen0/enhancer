# Kararlı sürüm bildirimleri

`0sergen0/enhancer` forkundaki **Watch Latest Stable Release** iş akışı, saatte bir
`enhancer-app/enhancer` deposunun `releases/latest` API sonucunu kontrol eder.
Taslaklar, pre-release sürümleri ve Canary/RC etiketleri bildirilmez.

Yeni bir kararlı sürüm bulunduğunda, aynı kaynak Git etiketi forkta yayımlanır ve
resmi indirme sayfasına bağlantı veren bir GitHub Release oluşturulur. Aynı sürüm
ikinci kez yayımlanmaz. Eklentiye ait kod derlenmez veya otomatik kurulmaz.

E-posta için forkta **Watch → Custom → Releases** seçili olmalı; ana depodaki
**Releases** aboneliği kapalı olmalıdır. GitHub hesabının e-posta bildirimi ayarı
da açık olmalıdır.

Kontrol elle **Actions → Watch Latest Stable Release → Run workflow** ile çalıştırılabilir.
GitHub zamanlanmış çalıştırmaları geciktirebilir. Genel depolarda 60 gün etkinlik
olmazsa GitHub zamanlamayı devre dışı bırakabilir; bu durumda Actions sayfasından
yeniden etkinleştirilmelidir.

Kontrol testleri: `node --test .github/scripts/watch-stable-release.test.cjs`.
