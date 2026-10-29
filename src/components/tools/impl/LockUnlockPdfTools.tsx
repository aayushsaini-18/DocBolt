import { useState } from "react";
import { Eye, EyeOff, Lock, Unlock } from "lucide-react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lockPdf, unlockPdf } from "@/lib/tools/lib/pdf-crypto";
import { downloadBlob, suggestFilename } from "@/lib/format";

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete = "new-password",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:text-foreground"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function PdfPasswordTool({
  mode,
  busyLabel,
  suffix,
  run,
}: {
  mode: "lock" | "unlock";
  busyLabel: string;
  suffix: string;
  run: (file: File, password: string) => Promise<Uint8Array>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  function reset() {
    setFile(null);
    setPassword("");
    setConfirm("");
    setResult(null);
    setError(null);
  }

  async function go() {
    if (!file) return;
    if (!password) {
      setError(
        mode === "lock" ? "Enter a password to protect the PDF." : "Enter the PDF password.",
      );
      return;
    }
    if (mode === "lock") {
      if (password.length < 4) {
        setError("Use a password with at least 4 characters.");
        return;
      }
      if (password !== confirm) {
        setError("The two passwords don't match.");
        return;
      }
    }
    setBusy(true);
    setError(null);
    try {
      const bytes = await run(file, password);
      setResult(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file)
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={suggestFilename(file.name, suffix, "pdf")}
        previewBlob={mode === "unlock" ? result : null}
        onBack={() => setResult(null)}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      >
        {mode === "lock" && (
          <div className="flex items-start gap-3 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>
              Your PDF is now encrypted. Opening it will require the password you set — keep it
              somewhere safe, it can&apos;t be recovered.
            </p>
          </div>
        )}
      </ResultPanel>
    );
  if (busy) return <ProgressPanel label={busyLabel} />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="application/pdf"
          multiple={false}
          onFiles={(f) => {
            setFile(f[0]);
            setError(null);
          }}
          label="Drop a PDF here or click to upload"
          hint="Processed entirely in your browser"
        />
      ) : (
        <div className="space-y-4 rounded-2xl border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm font-medium">{file.name}</p>
            <Button variant="ghost" size="sm" onClick={reset}>
              Change file
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordField
              id={`${mode}-password`}
              label={mode === "lock" ? "Password" : "PDF password"}
              value={password}
              onChange={setPassword}
              autoComplete={mode === "lock" ? "new-password" : "current-password"}
            />
            {mode === "lock" && (
              <PasswordField
                id="lock-confirm"
                label="Confirm password"
                value={confirm}
                onChange={setConfirm}
              />
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {mode === "lock"
              ? "Encryption happens on your device — the password never leaves your browser."
              : "The password is only used locally to decrypt the file in your browser."}
          </p>
          <Button className="w-full rounded-full" onClick={go}>
            {mode === "lock" ? (
              <>
                <Lock className="mr-2 h-4 w-4" /> Protect PDF
              </>
            ) : (
              <>
                <Unlock className="mr-2 h-4 w-4" /> Unlock PDF
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

export function LockPdfTool() {
  return (
    <PdfPasswordTool
      mode="lock"
      busyLabel="Encrypting your PDF..."
      suffix="Protected"
      run={lockPdf}
    />
  );
}

export function UnlockPdfTool() {
  return (
    <PdfPasswordTool
      mode="unlock"
      busyLabel="Removing password protection..."
      suffix="Unlocked"
      run={unlockPdf}
    />
  );
}
