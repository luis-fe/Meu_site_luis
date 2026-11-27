import type { CapacitorConfig } from "@capacitor/cli";

// O app Android abre o site publicado no Railway: toda atualização do site já aparece no app,
// sem precisar gerar um APK novo.
const config: CapacitorConfig = {
  appId: "br.luis.estudos",
  appName: "Luis Estudos",
  webDir: "dist",
  server: {
    url: "https://meusiteluis-production.up.railway.app",
    cleartext: false,
  },
  android: { backgroundColor: "#0B0F19" },
};

export default config;
