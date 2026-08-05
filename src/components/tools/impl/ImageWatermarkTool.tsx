import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { downloadBlob, stripExt } from "@/lib/format";

type Position = "tl" | "tr" | "center" | "bl" | "br" | "custom";

const POSITIONS: { key: Position; label: string }[] = [
  { key: "tl", label: "Top left" },
  { key: "tr", label: "Top right" },
  { key: "center", label: "Center" },
  { key: "bl", label: "Bottom left" },
  { key: "br", label: "Bottom right" },
  { key: "custom", label: "Custom" },
];

const MAX_PREVIEW = 900;

interface Opts {
  mode: "text" | "image";
  text: string;
  color: string;
  fontScale: number; // % of image width
  imgScale: number; // % of image width
  opacity: number; // 0-100
  rotation: number; // deg
  position: Position;
  padding: number; // % of image width
  customX: number; // % of width
  customY: number; // % of height
}

const DEFAULTS: Opts = {
  mode: "text",
  text: "DocBolt",
  color: "#ffffff",
  fontScale: 8,
  imgScale: 25,
  opacity: 60,
  rotation: 0,
  position: "br",
  padding: 3,
  customX: 50,
  customY: 50,
};

function drawWatermark(
  canvas: HTMLCanvasElement,
  base: ImageBitmap,
  mark: ImageBitmap | null,
  o: Opts,
) {
  canvas.width = base.width;
  canvas.height = base.height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(base, 0, 0);

  const W = base.width;
  const H = base.height;
  const pad = (o.padding / 100) * W;

  let mw = 0;
  let mh = 0;
  let fontPx = 0;
  if (o.mode === "text") {
    if (!o.text.trim()) return;
    fontPx = Math.max(8, (o.fontScale / 100) * W);
    ctx.font = `600 ${fontPx}px Inter, system-ui, sans-serif`;
    mw = ctx.measureText(o.text).width;
    mh = fontPx;
  } else {
    if (!mark) return;
    mw = (o.imgScale / 100) * W;
    mh = (mark.height / mark.width) * mw;
  }

  let cx: number;
  let cy: number;
  switch (o.position) {
    case "tl":
      cx = pad + mw / 2;
      cy = pad + mh / 2;
      break;
    case "tr":
      cx = W - pad - mw / 2;
      cy = pad + mh / 2;
      break;
    case "bl":
      cx = pad + mw / 2;
      cy = H - pad - mh / 2;
      break;
    case "br":
      cx = W - pad - mw / 2;
      cy = H - pad - mh / 2;
      break;
    case "custom":
      cx = (o.customX / 100) * W;
      cy = (o.customY / 100) * H;
      break;
    default:
      cx = W / 2;
      cy = H / 2;
  }

  ctx.save();
  ctx.globalAlpha = o.opacity / 100;
  ctx.translate(cx, cy);
  ctx.rotate((o.rotation * Math.PI) / 180);
  if (o.mode === "text") {
    ctx.font = `600 ${fontPx}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = o.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(o.text, 0, 0);
  } else if (mark) {
    ctx.drawImage(mark, -mw / 2, -mh / 2, mw, mh);
  }
  ctx.restore();
}

export function ImageWatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [base, setBase] = useState<ImageBitmap | null>(null);
  const [markFile, setMarkFile] = useState<File | null>(null);
  const [mark, setMark] = useState<ImageBitmap | null>(null);
  const [o, setO] = useState<Opts>(DEFAULTS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);

  const set = useCallback(<K extends keyof Opts>(k: K, v: Opts[K]) => {
    setO((prev) => ({ ...prev, [k]: v }));
  }, []);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    createImageBitmap(file, { imageOrientation: "from-image" })
      .then((b) => !cancelled && setBase(b))
      .catch(() => setError("Could not read that image."));
    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (!markFile) {
      setMark(null);
      return;
    }
    let cancelled = false;
    createImageBitmap(markFile, { imageOrientation: "from-image" })
      .then((b) => !cancelled && setMark(b))
      .catch(() => setError("Could not read the watermark image."));
    return () => {
      cancelled = true;
    };
  }, [markFile]);

  // Live preview: render at full resolution off-screen, then scale down via CSS.
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas || !base) return;
    let raf = requestAnimationFrame(() => drawWatermark(canvas, base, mark, o));
    return () => cancelAnimationFrame(raf);
  }, [base, mark, o]);

  const previewStyle = useMemo(() => {
    if (!base) return undefined;
    const scale = Math.min(1, MAX_PREVIEW / Math.max(base.width, base.height));
    return { maxWidth: "100%", maxHeight: 420, width: base.width * scale };
  }, [base]);

  function reset() {
    setFile(null);
    setBase(null);
    setMarkFile(null);
    setMark(null);
    setResult(null);
    setError(null);
    setO(DEFAULTS);
  }

  async function run() {
    if (!file || !base || busy) return;
    setBusy(true);
    setError(null);
    try {
      const canvas = document.createElement("canvas");
      drawWatermark(canvas, base, mark, o);
      const type =
        file.type === "image/jpeg" || file.type === "image/webp" ? file.type : "image/png";
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error("Failed to encode image."))), type, 1),
      );
      setResult(blob);
    } catch (e: any) {
      setError(e?.message || "Failed to apply the watermark.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const ext = result.type.split("/")[1] || "png";
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={`${stripExt(file.name)}-watermarked.${ext}`}
        previewBlob={result}
        onDownload={(name) => downloadBlob(result, name)}
        onBack={() => setResult(null)}
        onReset={reset}
      />
    );
  }
  if (busy) return <ProgressPanel label="Applying watermark..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop an image"
          hint="JPG, PNG or WebP — add a text or logo watermark."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-4 sm:p-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-xl border bg-muted/40 p-3 flex items-center justify-center min-h-[260px] overflow-hidden">
            <canvas
              ref={previewRef}
              style={previewStyle}
              className="h-auto max-h-[420px] w-auto object-contain rounded-lg"
              aria-label="Watermark live preview"
            />
          </div>

          <div className="space-y-5">
            <div>
              <Label className="mb-2 block">Watermark type</Label>
              <div className="flex gap-2">
                {(["text", "image"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => set("mode", m)}
                    className={
                      "px-4 h-10 rounded-full border text-sm font-medium transition-colors " +
                      (o.mode === m
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-muted")
                    }
                  >
                    {m === "text" ? "Text" : "Image / logo"}
                  </button>
                ))}
              </div>
            </div>

            {o.mode === "text" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label className="mb-2 block" htmlFor="wm-text">
                    Text
                  </Label>
                  <Input
                    id="wm-text"
                    value={o.text}
                    maxLength={80}
                    onChange={(e) => set("text", e.target.value)}
                    className="rounded-full"
                  />
                </div>
                <div>
                  <Label className="mb-2 block" htmlFor="wm-color">
                    Color
                  </Label>
                  <input
                    id="wm-color"
                    type="color"
                    value={o.color}
                    onChange={(e) => set("color", e.target.value)}
                    className="h-10 w-full cursor-pointer rounded-lg border bg-card p-1"
                  />
                </div>
                <SliderRow
                  label="Font size"
                  value={o.fontScale}
                  min={1}
                  max={40}
                  suffix="% of width"
                  onChange={(v) => set("fontScale", v)}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label className="mb-2 block" htmlFor="wm-image">
                    Watermark image
                  </Label>
                  <input
                    id="wm-image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => setMarkFile(e.target.files?.[0] ?? null)}
                    className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground"
                  />
                </div>
                <SliderRow
                  label="Size"
                  value={o.imgScale}
                  min={2}
                  max={100}
                  suffix="% of width"
                  onChange={(v) => set("imgScale", v)}
                />
              </div>
            )}

            <div>
              <Label className="mb-2 block">Position</Label>
              <div className="flex flex-wrap gap-2">
                {POSITIONS.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => set("position", p.key)}
                    className={
                      "px-3.5 h-9 rounded-full border text-sm font-medium transition-colors " +
                      (o.position === p.key
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-muted")
                    }
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {o.position === "custom" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <SliderRow
                  label="Horizontal"
                  value={o.customX}
                  min={0}
                  max={100}
                  suffix="%"
                  onChange={(v) => set("customX", v)}
                />
                <SliderRow
                  label="Vertical"
                  value={o.customY}
                  min={0}
                  max={100}
                  suffix="%"
                  onChange={(v) => set("customY", v)}
                />
              </div>
            ) : (
              <SliderRow
                label="Padding from edges"
                value={o.padding}
                min={0}
                max={20}
                suffix="% of width"
                onChange={(v) => set("padding", v)}
              />
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <SliderRow
                label="Rotation"
                value={o.rotation}
                min={-180}
                max={180}
                suffix="°"
                onChange={(v) => set("rotation", v)}
              />
              <SliderRow
                label="Opacity"
                value={o.opacity}
                min={0}
                max={100}
                suffix="%"
                onChange={(v) => set("opacity", v)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" className="rounded-full" onClick={reset}>
                Cancel
              </Button>
              <Button className="rounded-full" disabled={busy} onClick={run}>
                Apply watermark
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-xs text-muted-foreground">
          {value}
          {suffix ? ` ${suffix}` : ""}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={1}
        onValueChange={([v]) => onChange(v)}
        aria-label={label}
      />
    </div>
  );
}