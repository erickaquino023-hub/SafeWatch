SAFEWATCH STARTER

Included:
- Responsive web app interface
- Android/iPhone home-screen PWA setup
- Local ESP32 connection form
- Live X/Y/Z display (expects an ESP32 JSON endpoint)
- Session alert history
- Contact details saved locally in the browser

IMPORTANT:
The app expects this endpoint on the ESP32:
GET http://192.168.4.1/api/status

Expected JSON:
{"x":0.12,"y":-0.04,"z":9.81,"alert":false,"alertMessage":""}

This starter is the phone-side interface. Your ESP32 firmware must create the Wi-Fi access point and serve that endpoint. The app will not show live sensor data until that firmware endpoint exists.

SETUP:
1. Unzip the folder.
2. Put the files on a static HTTPS host (for example GitHub Pages or another static host) to install as a PWA.
3. Connect the phone to the ESP32 Wi-Fi network.
4. Open the hosted SafeWatch page and enter the ESP32 address (usually http://192.168.4.1).
5. Tap Connect.

For local development, open index.html in a browser for the interface preview. Browser security may block local network requests from an HTTPS-hosted page to an HTTP ESP32 endpoint; the ESP32/server setup may need HTTPS or a compatible secure proxy. iOS/Android PWA support and local-network permissions vary by browser and OS version.

This is an experimental prototype, not a medically validated fall or seizure detector. Do not rely on it for emergency monitoring. Reliable background push alerts require a separate internet-connected push service and user permission.
