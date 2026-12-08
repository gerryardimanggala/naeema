-- Kurs pasar harian (referensi ECB lewat Frankfurter), dipakai bersama oleh semua toko.
-- Migrasi ini hanya menambah tabel baru, tidak mengubah data lama.
CREATE TABLE "MarketRate" (
    "id" SERIAL NOT NULL,
    "currency" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "rateDate" TEXT NOT NULL,
    "idrPerUnit" DOUBLE PRECISION NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'ECB',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketRate_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MarketRate_currency_day_key" ON "MarketRate"("currency", "day");
