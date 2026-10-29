import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { downloadBlob } from "@/lib/format";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";

type Mode = "url" | "text" | "email" | "phone" | "sms" | "wifi" | "vcard";

function escapeWifi(s: string) {
  return s.replace(/([\\;,":])/g, "\\$1");
}

function buildPayload(mode: Mode, f: Record<string, string>): string {
  switch (mode) {
    case "url":
      return f.url || "";
    case "text":
      return f.text || "";
    case "email": {
      const subj = f.subject ? `?subject=${encodeURIComponent(f.subject)}` : "";
      const body = f.body ? `${subj ? "&" : "?"}body=${encodeURIComponent(f.body)}` : "";
      return `mailto:${f.email || ""}${subj}${body}`;
    }
    case "phone":
      return `tel:${(f.phone || "").replace(/\s+/g, "")}`;
    case "sms":
      return `SMSTO:${(f.phone || "").replace(/\s+/g, "")}:${f.message || ""}`;
    case "wifi": {
      const enc = f.encryption || "WPA";
      const ssid = escapeWifi(f.ssid || "");
      const pass = escapeWifi(f.password || "");
      const hidden = f.hidden === "true" ? "H:true;" : "";
      return `WIFI:T:${enc};S:${ssid};P:${pass};${hidden};`;
    }
    case "vcard":
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${f.fullName || ""}`,
        f.org ? `ORG:${f.org}` : "",
        f.title ? `TITLE:${f.title}` : "",
        f.phone ? `TEL;TYPE=CELL:${f.phone}` : "",
        f.email ? `EMAIL:${f.email}` : "",
        f.website ? `URL:${f.website}` : "",
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
  }
}

export function QrGeneratorTool() {
  const [mode, setMode] = useState<Mode>("url");
  const [fields, setFields] = useState<Record<string, string>>({ url: "https://docbolt.app" });
  const [size, setSize] = useState(512);
  const clampedSize = Math.max(
    128,
    Math.min(4096, Number.isFinite(size) && size > 0 ? Math.round(size) : 512),
  );
  const [ecc, setEcc] = useState<"L" | "M" | "Q" | "H">("M");
  const [dark, setDark] = useState("#0B0B0F");
  const [light, setLight] = useState("#FFFFFF");
  const [pngUrl, setPngUrl] = useState<string>("");
  const [svgStr, setSvgStr] = useState<string>("");
  const [err, setErr] = useState<string | null>(null);

  const payload = useMemo(() => buildPayload(mode, fields), [mode, fields]);
  const isEmpty = payload.trim().length === 0 || payload === "mailto:" || payload === "tel:";

  useEffect(() => {
    let cancel = false;
    (async () => {
      if (isEmpty) {
        setPngUrl("");
        setSvgStr("");
        setErr(null);
        return;
      }
      try {
        // Render the QR at its natural module size, then scale it up with
        // nearest-neighbour to the EXACT requested pixel dimensions.
        const src = document.createElement("canvas");
        await QRCode.toCanvas(src, payload, {
          errorCorrectionLevel: ecc,
          margin: 2,
          scale: 8,
          color: { dark, light },
        });
        const out = document.createElement("canvas");
        const px = clampedSize;
        out.width = px;
        out.height = px;
        const ctx = out.getContext("2d")!;
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, px, px);
        ctx.drawImage(src, 0, 0, px, px);
        const dataUrl = out.toDataURL("image/png");
        const svg = await QRCode.toString(payload, {
          type: "svg",
          errorCorrectionLevel: ecc,
          margin: 2,
          color: { dark, light },
        });
        if (cancel) return;
        setPngUrl(dataUrl);
        setSvgStr(svg);
        setErr(null);
      } catch (e: any) {
        if (!cancel) setErr(e?.message || "Couldn't build QR code.");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [payload, clampedSize, ecc, dark, light, isEmpty]);

  function set(k: string, v: string) {
    setFields((f) => ({ ...f, [k]: v }));
  }

  function downloadPng() {
    if (!pngUrl) return;
    fetch(pngUrl)
      .then((r) => r.blob())
      .then(
        (b) => (
          trackEvent("qr_generated", { format: "png", size: clampedSize }),
          downloadBlob(b, `docbolt-qr-${clampedSize}px.png`)
        ),
      );
  }
  function downloadSvg() {
    if (!svgStr) return;
    trackEvent("qr_generated", { format: "svg", size: clampedSize });
    downloadBlob(new Blob([svgStr], { type: "image/svg+xml" }), `docbolt-qr.svg`);
  }
  function copyPayload() {
    navigator.clipboard.writeText(payload);
    toast.success("Copied payload to clipboard");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="rounded-2xl border bg-card p-5 sm:p-6">
        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <TabsList className="flex flex-wrap h-auto p-1 justify-start">
            <TabsTrigger value="url">URL</TabsTrigger>
            <TabsTrigger value="text">Text</TabsTrigger>
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="phone">Phone</TabsTrigger>
            <TabsTrigger value="sms">SMS</TabsTrigger>
            <TabsTrigger value="wifi">Wi-Fi</TabsTrigger>
            <TabsTrigger value="vcard">Contact</TabsTrigger>
          </TabsList>

          <TabsContent value="url" className="mt-5 space-y-3">
            <Field label="Website URL">
              <Input
                type="url"
                inputMode="url"
                placeholder="https://example.com"
                value={fields.url || ""}
                onChange={(e) => set("url", e.target.value)}
              />
            </Field>
          </TabsContent>
          <TabsContent value="text" className="mt-5 space-y-3">
            <Field label="Plain text">
              <Textarea
                rows={4}
                placeholder="Anything you want to encode"
                value={fields.text || ""}
                onChange={(e) => set("text", e.target.value)}
              />
            </Field>
          </TabsContent>
          <TabsContent value="email" className="mt-5 space-y-3">
            <Field label="Recipient email">
              <Input
                type="email"
                placeholder="hello@example.com"
                value={fields.email || ""}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Subject (optional)">
                <Input
                  value={fields.subject || ""}
                  onChange={(e) => set("subject", e.target.value)}
                />
              </Field>
              <Field label="Body (optional)">
                <Input value={fields.body || ""} onChange={(e) => set("body", e.target.value)} />
              </Field>
            </div>
          </TabsContent>
          <TabsContent value="phone" className="mt-5 space-y-3">
            <Field label="Phone number">
              <Input
                type="tel"
                placeholder="+1 555 123 4567"
                value={fields.phone || ""}
                onChange={(e) => set("phone", e.target.value)}
              />
            </Field>
          </TabsContent>
          <TabsContent value="sms" className="mt-5 space-y-3">
            <Field label="Phone number">
              <Input
                type="tel"
                placeholder="+1 555 123 4567"
                value={fields.phone || ""}
                onChange={(e) => set("phone", e.target.value)}
              />
            </Field>
            <Field label="Message (optional)">
              <Textarea
                rows={3}
                value={fields.message || ""}
                onChange={(e) => set("message", e.target.value)}
              />
            </Field>
          </TabsContent>
          <TabsContent value="wifi" className="mt-5 space-y-3">
            <Field label="Network name (SSID)">
              <Input value={fields.ssid || ""} onChange={(e) => set("ssid", e.target.value)} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Password">
                <Input
                  value={fields.password || ""}
                  onChange={(e) => set("password", e.target.value)}
                />
              </Field>
              <Field label="Encryption">
                <select
                  value={fields.encryption || "WPA"}
                  onChange={(e) => set("encryption", e.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                >
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None</option>
                </select>
              </Field>
            </div>
          </TabsContent>
          <TabsContent value="vcard" className="mt-5 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name">
                <Input
                  value={fields.fullName || ""}
                  onChange={(e) => set("fullName", e.target.value)}
                />
              </Field>
              <Field label="Organization">
                <Input value={fields.org || ""} onChange={(e) => set("org", e.target.value)} />
              </Field>
              <Field label="Title">
                <Input value={fields.title || ""} onChange={(e) => set("title", e.target.value)} />
              </Field>
              <Field label="Phone">
                <Input value={fields.phone || ""} onChange={(e) => set("phone", e.target.value)} />
              </Field>
              <Field label="Email">
                <Input value={fields.email || ""} onChange={(e) => set("email", e.target.value)} />
              </Field>
              <Field label="Website">
                <Input
                  value={fields.website || ""}
                  onChange={(e) => set("website", e.target.value)}
                />
              </Field>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <Field label="Size (px)">
            <Input
              id="qr-size"
              type="number"
              min={128}
              max={4096}
              step={64}
              value={size}
              aria-label="QR code size in pixels"
              onChange={(e) => {
                const n = Number(e.target.value);
                setSize(Number.isFinite(n) && n > 0 ? Math.round(n) : 512);
              }}
              onBlur={(e) => {
                const n = Number(e.target.value);
                setSize(
                  Number.isFinite(n) && n > 0 ? Math.max(128, Math.min(4096, Math.round(n))) : 512,
                );
              }}
            />
          </Field>
          <Field label="Error correction">
            <select
              value={ecc}
              onChange={(e) => setEcc(e.target.value as any)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="L">Low</option>
              <option value="M">Medium</option>
              <option value="Q">Quartile</option>
              <option value="H">High</option>
            </select>
          </Field>
          <Field label="Foreground">
            <Input
              type="color"
              value={dark}
              onChange={(e) => setDark(e.target.value)}
              className="h-10 p-1"
            />
          </Field>
          <Field label="Background">
            <Input
              type="color"
              value={light}
              onChange={(e) => setLight(e.target.value)}
              className="h-10 p-1"
            />
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-5 sm:p-6">
        <p className="text-sm font-semibold">Live preview</p>
        <div
          className="mt-3 grid place-items-center rounded-xl border bg-[--bg,white] p-4 min-h-64"
          style={{ ["--bg" as any]: light }}
        >
          {isEmpty ? (
            <p className="text-sm text-muted-foreground text-center px-4">
              Fill in the fields on the left to generate your QR code.
            </p>
          ) : pngUrl ? (
            <img src={pngUrl} alt="Generated QR code" className="max-h-64 w-auto" />
          ) : (
            <p className="text-sm text-muted-foreground">Building…</p>
          )}
        </div>
        {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button className="rounded-full" onClick={downloadPng} disabled={!pngUrl}>
            <Download className="h-4 w-4 mr-1.5" /> PNG
          </Button>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={downloadSvg}
            disabled={!svgStr}
          >
            <Download className="h-4 w-4 mr-1.5" /> SVG
          </Button>
          <Button variant="ghost" className="rounded-full" onClick={copyPayload} disabled={isEmpty}>
            <Copy className="h-4 w-4 mr-1.5" /> Copy data
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
