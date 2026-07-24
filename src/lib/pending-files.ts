// Tiny cross-route handoff for files the user picked on the homepage
// before choosing a tool. The next FileDropzone that mounts will
// consume them so the user does not have to upload twice.

let pending: File[] | null = null;

export function setPendingFiles(files: File[]): void {
  pending = files.length > 0 ? files : null;
}

export function takePendingFiles(): File[] | null {
  const p = pending;
  pending = null;
  return p;
}