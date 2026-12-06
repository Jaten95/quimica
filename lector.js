// Cámara y lectura de QR.
// Lee los cuadros originales de la cámara (no lo que se ve en pantalla), así el video puede
// recortarse para llenar el espacio sin afectar la lectura.
// Lector: el nativo del navegador (BarcodeDetector, Android) si existe; si no, ZXing en WebAssembly
// (iPhone, iPad y escritorio), que encuentra varios QR por cuadro. Si ZXing no carga, jsQR (uno por cuadro).
// Cada lectura trae el texto y, si se puede, las 4 esquinas del QR en píxeles del video
// (arriba-izquierda, arriba-derecha, abajo-derecha, abajo-izquierda), que usa la realidad aumentada.
const URL_JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
const URL_ZXING = 'vendor/zxing/zxing-reader.js?v=22';
const URL_ZXING_WASM = 'vendor/zxing/zxing_reader.wasm';

function cargarScript(src) {
  return new Promise((listo, fallo) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = listo;
    s.onerror = () => fallo(new Error('No se pudo cargar ' + src));
    document.head.appendChild(s);
  });
}

class LectorQR {
  // alLeer(texto): por cada QR leído. alDetectar(lecturas, anchoVideo, altoVideo): todo lo leído en un cuadro.
  constructor(video, alLeer, alDetectar) {
    this.video = video;
    this.alLeer = alLeer;
    this.alDetectar = alDetectar;
    this.lienzo = document.createElement('canvas');
    this.ctx = this.lienzo.getContext('2d', { willReadFrequently: true });
    this.metodo = null; // 'nativo' | 'zxing' | 'jsqr'
    this.detector = null;
    this.flujo = null;
    this.activo = false;
    this.camara = 'environment'; // trasera; 'user' es la frontal
    this.intervalo = 100;        // ms entre lecturas (la realidad aumentada lo baja)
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

  get espejo() { return this.camara === 'user'; }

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
    if (this.metodo) return;
    if ('BarcodeDetector' in window) {
      try {
        const formatos = await BarcodeDetector.getSupportedFormats();
        if (formatos.includes('qr_code')) {
          this.detector = new BarcodeDetector({ formats: ['qr_code'] });
          this.metodo = 'nativo';
          return;
        }
      } catch (e) { /* sin lector nativo */ }
    }
    try {
      if (!window.ZXingWASM) await cargarScript(URL_ZXING);
      const wasm = new URL(URL_ZXING_WASM, document.baseURI).href;
      await ZXingWASM.prepareZXingModule({
        overrides: { locateFile: (ruta, prefijo) => (ruta.endsWith('.wasm') ? wasm : prefijo + ruta) },
        fireImmediately: true
      });
      this.metodo = 'zxing';
      return;
    } catch (e) { /* sin WebAssembly: jsQR */ }
    if (!window.jsQR) await cargarScript(URL_JSQR);
    this.metodo = 'jsqr';
  }

  async ciclo() {
    const flujo = this.flujo;
    while (this.activo && this.flujo === flujo) {
      const inicio = performance.now();
      if (!document.hidden && this.video.readyState >= 2) {
        try {
          const lecturas = await this.leerCuadro();
          if (this.alDetectar) this.alDetectar(lecturas, this.video.videoWidth, this.video.videoHeight);
          lecturas.forEach(l => this.alLeer(l.texto));
        } catch (e) { /* cuadro sin lectura */ }
      }
      await new Promise(r => setTimeout(r, Math.max(10, this.intervalo - (performance.now() - inicio))));
    }
  }

  // Imagen del cuadro actual, como mucho de 'maximo' px de lado. Devuelve [imagen, escala].
  imagenDelCuadro(maximo) {
    const vw = this.video.videoWidth, vh = this.video.videoHeight;
    const escala = Math.min(1, maximo / Math.max(vw, vh));
    const w = Math.round(vw * escala), h = Math.round(vh * escala);
    if (this.lienzo.width !== w || this.lienzo.height !== h) {
      this.lienzo.width = w;
      this.lienzo.height = h;
    }
    this.ctx.drawImage(this.video, 0, 0, w, h);
    return [this.ctx.getImageData(0, 0, w, h), escala];
  }

  async leerCuadro() {
    const vw = this.video.videoWidth, vh = this.video.videoHeight;
    if (!vw || !vh) return [];
    if (this.metodo === 'nativo') {
      const codigos = await this.detector.detect(this.video);
      return codigos.filter(c => c.rawValue).map(c => ({
        texto: c.rawValue,
        esquinas: c.cornerPoints && c.cornerPoints.length === 4 ? c.cornerPoints.map(p => ({ x: p.x, y: p.y })) : null
      }));
    }
    if (this.metodo === 'zxing') {
      const [imagen, escala] = this.imagenDelCuadro(1280);
      const res = await ZXingWASM.readBarcodes(imagen, { formats: ['QRCode'], tryHarder: true, maxNumberOfSymbols: 16 });
      return res.filter(r => r.isValid && r.text).map(r => {
        const p = r.position;
        return {
          texto: r.text,
          esquinas: [p.topLeft, p.topRight, p.bottomRight, p.bottomLeft].map(q => ({ x: q.x / escala, y: q.y / escala }))
        };
      });
    }
    if (this.metodo === 'jsqr' && window.jsQR) {
      const [imagen, escala] = this.imagenDelCuadro(960);
      const r = jsQR(imagen.data, imagen.width, imagen.height, { inversionAttempts: 'dontInvert' });
      if (!r || !r.data) return [];
      const l = r.location;
      return [{
        texto: r.data,
        esquinas: [l.topLeftCorner, l.topRightCorner, l.bottomRightCorner, l.bottomLeftCorner].map(q => ({ x: q.x / escala, y: q.y / escala }))
      }];
    }
    return [];
  }
}
