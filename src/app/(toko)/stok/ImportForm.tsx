"use client";

import { useActionState } from "react";
import { useT } from "@/components/I18nProvider";
import { importStockAction, type ImportState } from "../actions";

export default function ImportForm({ locations }: { locations: { id: number; name: string }[] }) {
  const { t } = useT();
  const [state, action, pending] = useActionState<ImportState, FormData>(importStockAction, null);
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
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">{t("File Excel (.xlsx)")}</label>
          <input
            type="file"
            name="file"
            required
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="input"
          />
        </div>
        <div>
          <label className="label">{t("Lokasi")}</label>
          <select name="locationId" className="input">
            {locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t("Catatan")}</label>
          <input name="note" className="input" placeholder={t("mis. stok awal")} />
        </div>
      </div>
      <fieldset className="space-y-2 text-sm">
        <legend className="label">{t("Cara import")}</legend>
        <label className="flex items-start gap-2">
          <input type="radio" name="mode" value="ADD" defaultChecked className="mt-1" />
          <span>
            <b>{t("Tambah ke stok (barang masuk)")}</b>
            <span className="block text-neutral-500">{t("Jumlah di file ditambahkan ke stok yang sudah ada. Cocok untuk restock atau stok awal.")}</span>
          </span>
        </label>
        <label className="flex items-start gap-2">
          <input type="radio" name="mode" value="SET" className="mt-1" />
          <span>
            <b>{t("Ganti stok (stock opname)")}</b>
            <span className="block text-neutral-500">{t("Stok di lokasi ini diganti dengan Jumlah di file. Selisihnya dicatat sebagai koreksi.")}</span>
          </span>
        </label>
      </fieldset>
      <button className="btn" disabled={pending}>{pending ? t("Memproses…") : t("Upload dan import")}</button>
    </form>
  );
}
