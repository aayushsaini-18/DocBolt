import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { takePendingFiles } from "@/lib/pending-files";

interface Props {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label?: string;
  hint?: string;
  className?: string;
}

export function FileDropzone({
  accept,
  multiple = true,
  onFiles,
  label = "Drop files here or click to upload",
  hint,
  className,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handle = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const arr = Array.from(files);
      onFiles(multiple ? arr : arr.slice(0, 1));
    },
    [multiple, onFiles],
  );

  // Consume any file(s) handed off from the homepage upload flow
  // so the user doesn't have to pick the same file twice.
  useEffect(() => {
    const files = takePendingFiles();
    if (!files || files.length === 0) return;
    onFiles(multiple ? files : files.slice(0, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handle(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-card/50 px-6 py-14 text-center cursor-pointer transition-all",
        "hover:border-primary/60 hover:bg-primary/[0.03]",
        dragging && "border-primary bg-primary/[0.06] scale-[1.01]",
        className,
      )}
    >
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
        <UploadCloud className="h-7 w-7" />
      </div>
      <div>
        <p className="text-base font-semibold">{label}</p>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handle(e.target.files)}
      />
    </div>
  );
}
