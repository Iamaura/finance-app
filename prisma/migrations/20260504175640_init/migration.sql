-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,
    "isRecurring" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "Stock" (
    "ticker" TEXT NOT NULL PRIMARY KEY,
    "shares" REAL NOT NULL,
    "lastPrice" REAL,
    "lastUpdated" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Setting" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "value" TEXT NOT NULL
);
