// Cámara y lectura de QR.
// Lee los cuadros originales de la cámara (no lo que se ve en pantalla), así el video puede
// recortarse para llenar el espacio sin afectar la lectura.
// Usa el lector nativo del navegador (BarcodeDetector) si existe; si no, carga jsQR.
const URL_JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';

class LectorQR {
  constructor(video, alLeer) {
    this.video = video;
    this.alLeer = alLeer; // se llama con el texto de cada QR leído
    this.lienzo = document.createElement('canvas');
    this.ctx = this.lienzo.getContext('2d', { willReadFrequently: true });
    this.detector = null;
    this.flujo = null;
    this.activo = false;
    this.camara = 'environment'; // trasera; 'user' es la frontal
  }

  async iniciar(camara = this.camara) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Este navegador no deja usar la cámara en esta página');
    }
    this.detener();
    this.camara = camara;
    this.flujo = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: camara }, width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    this.video.muted = true;
    this.video.setAttribute('playsinline', '');
    this.video.srcObject = this.flujo;
    // La cámara frontal se muestra como espejo, que es lo natural para quien está frente a la pantalla
    this.video.classList.toggle('espejo', camara === 'user');
    await this.video.play();
    await this.prepararDecodificador();
    this.activo = true;
    this.ciclo();
  }

  detener() {
    this.activo = false;
    if (this.flujo) this.flujo.getTracks().forEach(t => t.stop());
    this.flujo = null;
  }

  async cambiarCamara() {
    await this.iniciar(this.camara === 'environment' ? 'user' : 'environment');
    return this.camara;
  }

  async prepararDecodificador() {
    if (this.detector || window.jsQR) return;
    if ('BarcodeDetector' in window) {
      try {
        const formatos = await BarcodeDetector.getSupportedFormats();
        if (formatos.includes('qr_code')) {
          this.detector = new BarcodeDetector({ formats: ['qr_code'] });
          return;
        }
      } catch (e) { /* sin lector nativo */ }
    }
    await new Promise((listo, fallo) => {
      const s = document.createElement('script');
      s.src = URL_JSQR;
      s.onload = listo;
      s.onerror = () => fallo(new Error('No se pudo cargar el lector de QR'));
      document.head.appendChild(s);
    });
  }

  // Unas 10 lecturas por segundo
  async ciclo() {
    const flujo = this.flujo;
    while (this.activo && this.flujo === flujo) {
      const inicio = performance.now();
      if (!document.hidden && this.video.readyState >= 2) {
        try {
          (await this.leerCuadro()).forEach(texto => this.alLeer(texto));
        } catch (e) { /* cuadro sin lectura */ }
      }
      await new Promise(r => setTimeout(r, Math.max(10, 100 - (performance.now() - inicio))));
    }
  }

  async leerCuadro() {
    if (this.detector) {
      const codigos = await this.detector.detect(this.video);
      return codigos.map(c => c.rawValue).filter(Boolean);
    }
    const vw = this.video.videoWidth, vh = this.video.videoHeight;
    if (!vw || !vh || !window.jsQR) return [];
    const escala = Math.min(1, 960 / Math.max(vw, vh));
    const w = Math.round(vw * escala), h = Math.round(vh * escala);
    if (this.lienzo.width !== w || this.lienzo.height !== h) {
      this.lienzo.width = w;
      this.lienzo.height = h;
    }
    this.ctx.drawImage(this.video, 0, 0, w, h);
    const imagen = this.ctx.getImageData(0, 0, w, h);
    const r = jsQR(imagen.data, w, h, { inversionAttempts: 'dontInvert' });
    return r && r.data ? [r.data] : [];
  }
}
