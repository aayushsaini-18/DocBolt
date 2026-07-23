import { useEffect, useRef, useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { cropImage } from "@/lib/tools/lib/image-ops";
import { downloadBlob, stripExt } from "@/lib/format";

interface Rect { x: number; y: number; w: number; h: number; }

export function CropImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const dragRef = useRef<{ startX: number; startY: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file); setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  function reset() { setFile(null); setUrl(null); setRect(null); setResult(null); setError(null); setNatural(null); }

  function onImgLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    setNatural({ w: img.naturalWidth, h: img.naturalHeight });
    setRect({ x: img.clientWidth * 0.1, y: img.clientHeight * 0.1, w: img.clientWidth * 0.8, h: img.clientHeight * 0.8 });
  }

  function onMouseDown(e: React.MouseEvent) {
    const bounds = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    dragRef.current = { startX: e.clientX - bounds.left, startY: e.clientY - bounds.top };
    setRect({ x: dragRef.current.startX, y: dragRef.current.startY, w: 0, h: 0 });
  }
  function onMouseMove(e: React.MouseEvent) {
    if (!dragRef.current) return;
    const bounds = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const cx = e.clientX - bounds.left, cy = e.clientY - bounds.top;
    const x = Math.min(cx, dragRef.current.startX);
    const y = Math.min(cy, dragRef.current.startY);
    const w = Math.abs(cx - dragRef.current.startX);
    const h = Math.abs(cy - dragRef.current.startY);
    setRect({ x, y, w, h });
  }
  function onMouseUp() { dragRef.current = null; }

  async function run() {
    if (!file || !rect || !natural || !imgRef.current) return;
    const scaleX = natural.w / imgRef.current.clientWidth;
    const scaleY = natural.h / imgRef.current.clientHeight;
    setBusy(true); setError(null);
    try {
      const blob = await cropImage(file, {
        x: rect.x * scaleX, y: rect.y * scaleY,
        width: Math.max(1, rect.w * scaleX), height: Math.max(1, rect.h * scaleY),
      });
      setResult(blob);
    } catch (e: any) { setError(e?.message || "Failed to crop image."); }
    finally { setBusy(false); }
  }

  if (result && file) {
    const name = `${stripExt(file.name)}-cropped.${file.type.split("/")[1] || "png"}`;
    return <ResultPanel originalSize={file.size} outputSize={result.size} filename={name}
      onDownload={(name) => downloadBlob(result, name)} onReset={reset} />;
  }
  if (busy) return <ProgressPanel label="Cropping..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone accept="image/*" multiple={false} onFiles={(f) => setFile(f[0])}
          label="Drop an image" hint="Drag to select the crop region." />
      ) : (
        <div className="rounded-2xl border bg-card p-6 space-y-4">
          <div className="relative select-none inline-block rounded-xl overflow-hidden border bg-muted/40 max-w-full"
            onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>
            {url && <img ref={imgRef} src={url} onLoad={onImgLoad} alt="" className="block max-h-[520px] w-auto pointer-events-none" />}
            {rect && rect.w > 0 && rect.h > 0 && (
              <div className="absolute border-2 border-primary bg-primary/10 pointer-events-none"
                style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }} />
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" className="rounded-full" onClick={reset}>Cancel</Button>
            <Button className="rounded-full" onClick={run} disabled={!rect || rect.w < 4 || rect.h < 4}>Crop</Button>
          </div>
        </div>
      )}
    </div>
  );
}