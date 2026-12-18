"use client";

import { useState, useRef, useTransition } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateActivity, type ActivityItem } from "@/lib/actions/activities";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Edit02Icon,
  Cancel01Icon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";

interface EditCaangActivityDialogProps {
  activity: ActivityItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const fieldLabelClass = "text-sm font-medium text-foreground";

const fieldControlClass =
  "h-9 rounded-md border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20";

const datetimeControlClass =
  "h-9 rounded-md border-border bg-background text-sm font-mono text-foreground focus-visible:border-primary focus-visible:ring-primary/20";

function toLocalDatetimeInput(dateStr?: string | null) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  } catch {
    return "";
  }
}

export function EditCaangActivityDialog({
  activity,
  isOpen,
  onClose,
  onSuccess,
}: EditCaangActivityDialogProps) {
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [generation, setGeneration] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sinkronisasi form saat dialog dibuka: reset lewat key prop dialog
  // (komponen diremount per kegiatan) alih-alih setState dalam effect.
  const [syncedActivityId, setSyncedActivityId] = useState<string | null>(null);
  if (isOpen && activity && activity.id !== syncedActivityId) {
    setSyncedActivityId(activity.id);
    setTitle(activity.title || "");
    setDescription(activity.description || "");
    setStartDate(toLocalDatetimeInput(activity.start_date));
    setEndDate(toLocalDatetimeInput(activity.end_date));
    setLocation(activity.location || "");
    setGeneration(activity.generation ? String(activity.generation) : "");
    setBannerFile(null);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!activity?.id) return;

    if (!title.trim()) {
      toast.error("Judul kegiatan wajib diisi.");
      return;
    }
    if (!startDate || !endDate) {
      toast.error("Waktu mulai dan selesai wajib diisi.");
      return;
    }

    const fd = new FormData();
    fd.set("title", title.trim());
    fd.set("description", description.trim());
    fd.set("start_date", new Date(startDate).toISOString());
    fd.set("end_date", new Date(endDate).toISOString());
    fd.set("location", location.trim());
    fd.set("target_audience", "caang");
    if (generation) fd.set("generation", generation);
    if (bannerFile) fd.set("banner", bannerFile);
    if (activity.banner_url && !bannerFile) {
      fd.set("existing_banner_url", activity.banner_url);
    }

    startTransition(async () => {
      try {
        const res = await updateActivity(activity.id, fd);
        if (res.success) {
          toast.success("Kegiatan OR berhasil diperbarui.");
          onSuccess();
          onClose();
        } else {
          toast.error(res.message || "Gagal memperbarui kegiatan.");
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        toast.error(msg);
      }
    });
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="flex flex-col overflow-hidden border-t border-border bg-card font-sans shadow-soft data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-1rem)] sm:mx-auto sm:max-w-lg sm:rounded-lg sm:border">
        <DrawerHeader className="flex shrink-0 flex-row items-start justify-between gap-3 border-b border-border px-5 py-4 text-left group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left sm:px-6 sm:pt-5 sm:pb-4">
          <div className="flex flex-col items-start text-left gap-1.5 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-micro font-semibold uppercase tracking-wide text-primary">
              <HugeiconsIcon icon={Edit02Icon} />
              <span>Edit Kegiatan OR</span>
            </div>
            <DrawerTitle className="font-display text-lg font-semibold tracking-tight text-foreground text-left">
              Ubah Detail Kegiatan Caang
            </DrawerTitle>
            <DrawerDescription className="text-sm text-muted-foreground text-left">
              Target audiens kegiatan ini adalah Calon Anggota (Caang).
            </DrawerDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            disabled={isPending}
            className="shrink-0 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Tutup"
          >
            <HugeiconsIcon icon={Cancel01Icon} />
          </Button>
        </DrawerHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-or-title" className={fieldLabelClass}>
                  Judul Kegiatan <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit-or-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Judul kegiatan..."
                  className={fieldControlClass}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="edit-or-description"
                  className={fieldLabelClass}
                >
                  Deskripsi Kegiatan (Opsional)
                </Label>
                <Textarea
                  id="edit-or-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Rincian mengenai agenda..."
                  className="min-h-17.5 rounded-md border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-or-generation" className={fieldLabelClass}>
                  Generation (Angkatan Caang)
                </Label>
                <Input
                  id="edit-or-generation"
                  type="number"
                  min={1}
                  value={generation}
                  onChange={(e) => setGeneration(e.target.value)}
                  placeholder="Kosongkan jika untuk semua angkatan"
                  className={fieldControlClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="edit-or-start" className={fieldLabelClass}>
                    Tanggal &amp; Waktu Mulai{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="edit-or-start"
                    type="datetime-local"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={datetimeControlClass}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="edit-or-end" className={fieldLabelClass}>
                    Tanggal &amp; Waktu Selesai{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="edit-or-end"
                    type="datetime-local"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={datetimeControlClass}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-or-location" className={fieldLabelClass}>
                  Lokasi Pelaksanaan
                </Label>
                <Input
                  id="edit-or-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Lokasi kegiatan..."
                  className={fieldControlClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className={fieldLabelClass}>Banner Kegiatan</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 w-full rounded-md border-dashed"
                >
                  <HugeiconsIcon icon={Edit02Icon} size={14} />
                  {bannerFile ? bannerFile.name : "Ganti Banner (Opsional)"}
                </Button>
              </div>
            </div>
          </div>

          <DrawerFooter className="shrink-0 gap-2 border-t border-border bg-surface px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="h-9 rounded-md border-primary px-4 text-sm font-medium text-primary hover:bg-primary-soft"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              {isPending ? (
                <>
                  <HugeiconsIcon
                    icon={Loading03Icon}
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                  Memproses...
                </>
              ) : (
                "Simpan Perubahan"
              )}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
