"use client";

import { Input } from "@/components/ui/input";
import { photoLibrary } from "@/lib/photos";

export function PhotoPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="grid grid-cols-4 gap-2">
        {photoLibrary.map((src) => (
          <button
            key={src}
            type="button"
            onClick={() => onChange(src)}
            className={`h-20 overflow-hidden border ${value === src ? "border-primary" : "border-border"}`}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Ou cole o endereço da foto" />
      <Input
        type="file"
        accept="image/*"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => onChange(String(reader.result ?? ""));
          reader.readAsDataURL(file);
        }}
      />
    </div>
  );
}
