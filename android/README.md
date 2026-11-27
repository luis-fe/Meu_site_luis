# App Android (Capacitor)

Ao mudar algo nativo, aumente `versionCode`/`versionName` em `app/build.gradle`.

O app abre o site publicado (`server.url` em `capacitor.config.ts`). Mudanças no site aparecem no app
automaticamente; só gere um APK novo se mudar ícone, nome, permissões ou a URL.

## Gerar o APK

Requer JDK 21 e Android SDK (platform 35).

```bash
npm run build
npx cap sync android
rm -rf android/app/src/main/assets/public/downloads   # não embutir o APK antigo dentro do novo
cd android && ./gradlew assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk ../public/downloads/meu-site-luis.apk
```

O APK atual é assinado com chave de *debug*: serve para instalar no seu celular, não para a Play Store.
Para publicar na loja, gere uma keystore própria e use `assembleRelease`.
