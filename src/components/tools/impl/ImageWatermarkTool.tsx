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
type Layout = "single" | "pattern";
type Preset = "grid" | "diagonal" | "brick" | "cross" | "custom";
type Density = "low" | "medium" | "high";

const POSITIONS: { key: Position; label: string }[] = [
  { key: "tl", label: "Top left" },
  { key: "tr", label: "Top right" },
  { key: "center", label: "Center" },
  { key: "bl", label: "Bottom left" },
  { key: "br", label: "Bottom right" },
  { key: "custom", label: "Custom" },
];

const PRESETS: { key: Preset; label: string }[] = [
  { key: "grid", label: "Grid" },
  { key: "diagonal", label: "Diagonal" },
  { key: "brick", label: "Brick" },
  { key: "cross", label: "Cross" },
  { key: "custom", label: "Custom" },
];

const DENSITIES: { key: Density; label: string; factor: number }[] = [
  { key: "low", label: "Low", factor: 1.7 },
  { key: "medium", label: "Medium", factor: 1.15 },
  { key: "high", label: "High", factor: 0.8 },
];

const MAX_PREVIEW = 900;

interface Opts {
  layout: Layout;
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
  // pattern
  preset: Preset;
  spacingX: number; // % of image width added between tiles
  spacingY: number; // % of image width added between tiles
  density: Density;
  stagger: number; // % of a step, offsets alternate rows
}

const DEFAULTS: Opts = {
  layout: "single",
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
  preset: "diagonal",
  spacingX: 6,
  spacingY: 6,
  density: "medium",
  stagger: 50,
};

const PRESET_VALUES: Record<Exclude<Preset, "custom">, Partial<Opts>> = {
  grid: { rotation: 0, stagger: 0, spacingX: 6, spacingY: 6 },
  diagonal: { rotation: -30, stagger: 50, spacingX: 6, spacingY: 8 },
  brick: { rotation: 0, stagger: 50, spacingX: 5, spacingY: 5 },
  cross: { rotation: 30, stagger: 0, spacingX: 8, spacingY: 8 },
};

function measure(ctx: CanvasRenderingContext2D, o: Opts, mark: ImageBitmap | null, W: number) {
  if (o.mode === "text") {
    const fontPx = Math.max(8, (o.fontScale / 100) * W);
    ctx.font = `600 ${fontPx}px Inter, system-ui, sans-serif`;
    return { mw: ctx.measureText(o.text).width, mh: fontPx, fontPx };
  }
  if (!mark) return null;
  const mw = (o.imgScale / 100) * W;
  return { mw, mh: (mark.height / mark.width) * mw, fontPx: 0 };
}

function paintMark(
  ctx: CanvasRenderingContext2D,
  o: Opts,
  mark: ImageBitmap | null,
  m: { mw: number; mh: number; fontPx: number },
  cx: number,
  cy: number,
  rotationDeg: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  if (o.mode === "text") {
    ctx.font = `600 ${m.fontPx}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = o.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(o.text, 0, 0);
  } else if (mark) {
    ctx.drawImage(mark, -m.mw / 2, -m.mh / 2, m.mw, m.mh);
  }
  ctx.restore();
}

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

  if (o.mode === "text" && !o.text.trim()) return;
  if (o.mode === "image" && !mark) return;

  const m = measure(ctx, o, mark, W);
  if (!m || m.mw <= 0 || m.mh <= 0) return;

  ctx.save();
  ctx.globalAlpha = o.opacity / 100;

  if (o.layout === "single") {
    let cx: number;
    let cy: number;
    switch (o.position) {
      case "tl":
        cx = pad + m.mw / 2;
        cy = pad + m.mh / 2;
        break;
      case "tr":
        cx = W - pad - m.mw / 2;
        cy = pad + m.mh / 2;
        break;
      case "bl":
        cx = pad + m.mw / 2;
        cy = H - pad - m.mh / 2;
        break;
      case "br":
        cx = W - pad - m.mw / 2;
        cy = H - pad - m.mh / 2;
        break;
      case "custom":
        cx = (o.customX / 100) * W;
        cy = (o.customY / 100) * H;
        break;
      default:
        cx = W / 2;
        cy = H / 2;
    }
    paintMark(ctx, o, mark, m, cx, cy, o.rotation);
    ctx.restore();
    return;
  }

  // Pattern: clip to the padded region so nothing ever spills outside the image.
  const rx = Math.max(0, Math.min(pad, W / 2 - 1));
  const ry = Math.max(0, Math.min(pad, H / 2 - 1));
  const rw = Math.max(1, W - rx * 2);
  const rh = Math.max(1, H - ry * 2);
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();

  const factor = DENSITIES.find((d) => d.key === o.density)!.factor;
  const stepX = Math.max(8, (m.mw + (o.spacingX / 100) * W) * factor);
  const stepY = Math.max(8, (m.mh + (o.spacingY / 100) * W) * factor);

  const angles = o.preset === "cross" ? [o.rotation, -o.rotation] : [o.rotation];

  for (const angle of angles) {
    let row = 0;
    for (let y = ry + stepY / 2; y < ry + rh + stepY; y += stepY) {
      const offset = row % 2 === 1 ? (stepX * o.stagger) / 100 : 0;
      for (let x = rx + stepX / 2 - stepX + offset; x < rx + rw + stepX; x += stepX) {
        paintMark(ctx, o, mark, m, x, y, angle);
      }
      row += 1;
    }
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

  const applyPreset = useCallback((p: Preset) => {
    setO((prev) => ({
      ...prev,
      preset: p,
      ...(p === "custom" ? {} : PRESET_VALUES[p]),
    }));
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
    const raf = requestAnimationFrame(() => drawWatermark(canvas, base, mark, o));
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
          hint="JPG, PNG or WebP — add a single watermark or a repeating pattern."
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
              <Label className="mb-2 block">Watermark layout</Label>
              <div role="group" aria-label="Watermark layout" className="flex gap-2">
                {(["single", "pattern"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={o.layout === l}
                    onClick={() => set("layout", l)}
                    className={
                      "px-4 h-10 rounded-full border text-sm font-medium transition-colors " +
                      (o.layout === l
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-muted")
                    }
                  >
                    {l === "single" ? "Single watermark" : "Multiple (pattern)"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-2 block">Watermark type</Label>
              <div role="group" aria-label="Watermark type" className="flex gap-2">
                {(["text", "image"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={o.mode === m}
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
                    aria-label="Upload watermark image"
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

            {o.layout === "single" ? (
              <>
                <div>
                  <Label className="mb-2 block">Position</Label>
                  <div
                    role="group"
                    aria-label="Watermark position"
                    className="flex flex-wrap gap-2"
                  >
                    {POSITIONS.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        aria-pressed={o.position === p.key}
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
              </>
            ) : (
              <>
                <div>
                  <Label className="mb-2 block">Pattern layout</Label>
                  <div role="group" aria-label="Pattern layout" className="flex flex-wrap gap-2">
                    {PRESETS.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        aria-pressed={o.preset === p.key}
                        onClick={() => applyPreset(p.key)}
                        className={
                          "px-3.5 h-9 rounded-full border text-sm font-medium transition-colors " +
                          (o.preset === p.key
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card hover:bg-muted")
                        }
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Density</Label>
                  <div role="group" aria-label="Pattern density" className="flex flex-wrap gap-2">
                    {DENSITIES.map((d) => (
                      <button
                        key={d.key}
                        type="button"
                        aria-pressed={o.density === d.key}
                        onClick={() => set("density", d.key)}
                        className={
                          "px-3.5 h-9 rounded-full border text-sm font-medium transition-colors " +
                          (o.density === d.key
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card hover:bg-muted")
                        }
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <SliderRow
                    label="Horizontal spacing"
                    value={o.spacingX}
                    min={0}
                    max={40}
                    suffix="% of width"
                    onChange={(v) => {
                      set("spacingX", v);
                      set("preset", "custom");
                    }}
                  />
                  <SliderRow
                    label="Vertical spacing"
                    value={o.spacingY}
                    min={0}
                    max={40}
                    suffix="% of width"
                    onChange={(v) => {
                      set("spacingY", v);
                      set("preset", "custom");
                    }}
                  />
                  <SliderRow
                    label="Row offset (stagger)"
                    value={o.stagger}
                    min={0}
                    max={100}
                    suffix="% of step"
                    onChange={(v) => set("stagger", v)}
                  />
                  <SliderRow
                    label="Padding from edges"
                    value={o.padding}
                    min={0}
                    max={20}
                    suffix="% of width"
                    onChange={(v) => set("padding", v)}
                  />
                </div>
              </>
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
