"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Download, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { asset } from "@/lib/paths";
import { track } from "@/lib/analytics";

/**
 * Provador com câmera (BETA). Todo o processamento acontece no navegador:
 * nenhuma imagem é enviada ou guardada. O modelo de rastreamento facial do
 * MediaPipe é baixado do Google na primeira vez.
 */

const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// Índices da malha facial do MediaPipe
const RIGHT_EYE_OUTER = 33;
const LEFT_EYE_OUTER = 263;
const RIGHT_IRIS = 468;
const LEFT_IRIS = 473;
/** Relação aproximada entre a largura da armação e a distância entre os cantos externos dos olhos. */
const WIDTH_FACTOR = 1.62;

type Status = "idle" | "starting" | "running" | "error";

export function CameraTryOn({ overlaySrc, productName, onStop }: { overlaySrc: string; productName: string; onStop?: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLImageElement | null>(null);
  const landmarker = useRef<FaceLandmarker | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef<number>(0);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [faceFound, setFaceFound] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = asset(overlaySrc);
    overlay.current = img;
  }, [overlaySrc]);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    landmarker.current?.close();
    landmarker.current = null;
    if (video.current) video.current.srcObject = null;
    setStatus("idle");
    setFaceFound(false);
  }, []);

  useEffect(() => stop, [stop]);

  const start = async () => {
    function loop() {
      const v = video.current;
      const c = canvas.current;
      const lm = landmarker.current;
      if (!v || !c || !lm || v.readyState < 2) {
        raf.current = requestAnimationFrame(loop);
        return;
      }
      if (c.width !== v.videoWidth) {
        c.width = v.videoWidth;
        c.height = v.videoHeight;
      }
      const ctx = c.getContext("2d")!;
      ctx.clearRect(0, 0, c.width, c.height);
      const res = lm.detectForVideo(v, performance.now());
      const face = res.faceLandmarks?.[0];
      setFaceFound((prev) => (prev === !!face ? prev : !!face));
      const img = overlay.current;
      if (face && img?.complete) {
        const p = (i: number) => ({ x: face[i]!.x * c.width, y: face[i]!.y * c.height });
        const r = p(RIGHT_EYE_OUTER);
        const l = p(LEFT_EYE_OUTER);
        const ri = face[RIGHT_IRIS] ? p(RIGHT_IRIS) : r;
        const li = face[LEFT_IRIS] ? p(LEFT_IRIS) : l;
        const cx = (ri.x + li.x) / 2;
        const cy = (ri.y + li.y) / 2;
        const angle = Math.atan2(l.y - r.y, l.x - r.x);
        const w = Math.hypot(l.x - r.x, l.y - r.y) * WIDTH_FACTOR;
        const h = (w * img.naturalHeight) / img.naturalWidth;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.drawImage(img, -w / 2, -h * 0.47, w, h);
        ctx.restore();
      }
      raf.current = requestAnimationFrame(loop);
    }

    setError("");
    setStatus("starting");
    track("tryon_start", { mode: "camera" });
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("sem-suporte");
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } }, audio: false });
      const v = video.current!;
      v.srcObject = stream.current;
      await v.play();
      const vision = await import("@mediapipe/tasks-vision");
      const files = await vision.FilesetResolver.forVisionTasks(asset("/mediapipe"));
      landmarker.current = await vision.FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numFaces: 1,
      });
      setStatus("running");
      raf.current = requestAnimationFrame(loop);
    } catch (e) {
      stop();
      const name = e instanceof DOMException ? e.name : e instanceof Error ? e.message : "";
      setError(
        name === "NotAllowedError"
          ? "A câmera não foi liberada. Você pode permitir nas configurações do navegador ou continuar com o rosto ilustrado."
          : name === "NotFoundError" || name === "sem-suporte"
            ? "Não encontramos uma câmera disponível neste aparelho. Use o rosto ilustrado."
            : "Não foi possível iniciar o rastreamento facial agora. Verifique a conexão e tente de novo, ou use o rosto ilustrado.",
      );
      setStatus("error");
    }
  };

  const capture = () => {
    const v = video.current;
    const c = canvas.current;
    if (!v || !c) return;
    const out = document.createElement("canvas");
    out.width = c.width;
    out.height = c.height;
    const ctx = out.getContext("2d")!;
    // Espelha como na tela
    ctx.translate(out.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0, out.width, out.height);
    ctx.drawImage(c, 0, 0);
    out.toBlob((blob) => {
      if (!blob) return;
      if (photo) URL.revokeObjectURL(photo);
      setPhoto(URL.createObjectURL(blob));
      track("tryon_capture");
    }, "image/jpeg", 0.9);
  };

  const discard = () => {
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(null);
  };

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-noite">
        <video ref={video} playsInline muted className="absolute inset-0 size-full -scale-x-100 object-cover" aria-label="Imagem da sua câmera" />
        <canvas ref={canvas} className="absolute inset-0 size-full -scale-x-100 object-cover" aria-hidden />
        {status !== "running" ? (
          <div className="on-dark absolute inset-0 flex flex-col items-center justify-center gap-5 p-8 text-center text-branco">
            {status === "starting" ? (
              <>
                <Loader2 aria-hidden className="size-8 animate-spin" />
                <p role="status">Preparando a câmera e o rastreamento facial…</p>
              </>
            ) : (
              <>
                <ShieldCheck aria-hidden className="size-9 text-champanhe" />
                <p className="max-w-md text-[0.95rem] leading-relaxed text-branco/85">
                  A imagem da câmera é processada só no seu aparelho. Nada é enviado nem guardado. Você pode desligar a câmera a qualquer momento.
                </p>
                {error ? (
                  <p role="alert" className="max-w-md rounded-xl bg-erro/20 p-3 text-sm text-branco">
                    {error}
                  </p>
                ) : null}
                <button type="button" className="btn btn-light" onClick={start}>
                  <Camera aria-hidden className="size-4" />
                  Permitir câmera e começar
                </button>
              </>
            )}
          </div>
        ) : !faceFound ? (
          <p role="status" className="absolute inset-x-0 top-4 mx-auto w-fit rounded-full bg-noite/80 px-4 py-2 text-sm text-branco">
            Centralize o rosto na tela, com boa iluminação
          </p>
        ) : null}
      </div>

      {status === "running" ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={capture}>
            <Camera aria-hidden className="size-4" />
            Capturar imagem
          </button>
          <button
            type="button"
            className="btn btn-outline text-noite"
            onClick={() => {
              stop();
              onStop?.();
            }}
          >
            <CameraOff aria-hidden className="size-4" />
            Desligar câmera
          </button>
        </div>
      ) : null}

      {photo ? (
        <figure className="mt-6 rounded-3xl bg-branco p-4 shadow-[var(--shadow-soft)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt={`Sua foto com a armação ${productName}`} className="w-full rounded-2xl" />
          <figcaption className="mt-3 text-sm text-cinza">Esta imagem existe só no seu aparelho. Baixe se quiser guardar.</figcaption>
          <div className="mt-3 flex gap-3">
            <a href={photo} download={`provador-otica-julia-${productName.toLowerCase().replace(/\s+/g, "-")}.jpg`} className="btn btn-primary">
              <Download aria-hidden className="size-4" />
              Baixar imagem
            </a>
            <button type="button" className="btn btn-ghost text-noite" onClick={discard}>
              <Trash2 aria-hidden className="size-4" />
              Descartar
            </button>
          </div>
        </figure>
      ) : null}
    </div>
  );
}
