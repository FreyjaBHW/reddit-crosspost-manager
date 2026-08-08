"use client";

import { Button } from "@/components/ui/button";

interface CollectionFormDialogProps {
  title: string;
  submitLabel: string;
  initialValues?: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  };
  error?: string | null;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  }) => void;
}

export function CollectionFormDialog({
  title,
  submitLabel,
  initialValues,
  error,
  onClose,
  onSubmit,
}: CollectionFormDialogProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    onSubmit({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? "") || undefined,
      color: String(formData.get("color") ?? "") || undefined,
      icon: String(formData.get("icon") ?? "") || undefined,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-form-title"
        className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="collection-form-title" className="text-lg font-semibold text-white">
              {title}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Collections store subreddit names only and do not delete subreddit records.
            </p>
          </div>
          <Button variant="ghost" onClick={onClose} aria-label="Close dialog">
            Close
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Name" htmlFor="collection-name" required>
            <input
              id="collection-name"
              name="name"
              defaultValue={initialValues?.name ?? ""}
              required
              className={inputClassName}
              placeholder="Gaming"
            />
          </Field>

          <Field label="Description" htmlFor="collection-description">
            <textarea
              id="collection-description"
              name="description"
              defaultValue={initialValues?.description ?? ""}
              rows={3}
              className={inputClassName}
              placeholder="Optional notes about this collection"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Color" htmlFor="collection-color">
              <input
                id="collection-color"
                name="color"
                defaultValue={initialValues?.color ?? ""}
                className={inputClassName}
                placeholder="#f97316"
              />
            </Field>

            <Field label="Icon" htmlFor="collection-icon">
              <input
                id="collection-icon"
                name="icon"
                defaultValue={initialValues?.icon ?? ""}
                className={inputClassName}
                placeholder="gamepad"
              />
            </Field>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block space-y-2 text-sm">
      <span className="font-medium text-zinc-200">
        {label}
        {required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}

const inputClassName =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-orange-500 placeholder:text-zinc-500 focus:ring-2";
