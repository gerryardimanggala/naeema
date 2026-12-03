"use client";

import { useActionState } from "react";
import { useT } from "@/components/I18nProvider";
import { importProductsAction, type ImportState } from "../actions";

export default function ProductImportForm() {
  const { t } = useT();
  const [state, action, pending] = useActionState<ImportState, FormData>(importProductsAction, null);
  return (
    <form action={action} className="space-y-3">
      {state?.ok && <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">{state.ok}</div>}
      {state?.errors && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          <p className="font-medium">{t("Tidak ada yang disimpan. Perbaiki file lalu upload lagi:")}</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {state.errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <label className="label">{t("File Excel (.xlsx)")}</label>
          <input
            type="file"
            name="file"
            required
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="input"
          />
        </div>
        <button className="btn" disabled={pending}>{pending ? t("Memproses…") : t("Upload dan import")}</button>
      </div>
    </form>
  );
}
