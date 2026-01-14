const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const btn = document.getElementById("capture");
const resultado = document.getElementById("resultado");
const ctx = canvas.getContext("2d");

let cvReady = false;

cv["onRuntimeInitialized"] = () => {
  cvReady = true;
  console.log("OpenCV pronto");
};

// ATIVA CÂMERA TRASEIRA
navigator.mediaDevices.getUserMedia({
  video: { facingMode: { ideal: "environment" } }
})
.then(stream => video.srcObject = stream)
.catch(() => alert("Erro ao acessar câmera"));

// CAPTURA
btn.addEventListener("click", () => {
  if (!cvReady) {
    resultado.innerText = "⏳ Carregando OpenCV...";
    return;
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);

  const qtd = contarParafusos();
  resultado.innerText = `🔩 Parafusos detectados: ${qtd}`;
});

function contarParafusos() {
  let src = cv.imread(canvas);
  let gray = new cv.Mat();
  let blur = new cv.Mat();
  let thresh = new cv.Mat();
  let contours = new cv.MatVector();
  let hierarchy = new cv.Mat();

  // CINZA
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

  // REMOVE RUÍDO
  cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0);

  // PRETO E BRANCO
  cv.adaptiveThreshold(
    blur,
    thresh,
    255,
    cv.ADAPTIVE_THRESH_GAUSSIAN_C,
    cv.THRESH_BINARY_INV,
    11,
    2
  );

  // CONTORNOS
  cv.findContours(
    thresh,
    contours,
    hierarchy,
    cv.RETR_EXTERNAL,
    cv.CHAIN_APPROX_SIMPLE
  );

  let count = 0;

  for (let i = 0; i < contours.size(); i++) {
    const cnt = contours.get(i);
    const area = cv.contourArea(cnt);

    // FILTRO DE TAMANHO (AJUSTÁVEL)
    if (area > 500) {
      count++;

      // DESENHA CONTORNO (opcional)
      cv.drawContours(
        src,
        contours,
        i,
        new cv.Scalar(0, 255, 0, 255),
        2
      );
    }
  }

  cv.imshow(canvas, src);

  // LIMPEZA
  src.delete();
  gray.delete();
  blur.delete();
  thresh.delete();
  contours.delete();
  hierarchy.delete();

  return count;
}
