import type { CapacitorConfig } from "@capacitor/cli";

const adminLiveUrl =
  process.env.CAPACITOR_ADMIN_URL ||
  "https://www.pujyashreeraghudada.com/admin";

const config: CapacitorConfig = {
  appId: "com.raghudada.sevadesk",
  appName: "Raghu Dada Seva Desk",
  webDir: "capacitor-shell",
  server: {
    url: adminLiveUrl,
    cleartext: adminLiveUrl.startsWith("http://"),
    allowNavigation: [
      "pujyashreeraghudada.com",
      "*.pujyashreeraghudada.com",
      "accounts.google.com",
    ],
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#FAF6F0",
    },
    LocalNotifications: {
      iconColor: "#7A1C1C",
    },
  },
};

export default config;
