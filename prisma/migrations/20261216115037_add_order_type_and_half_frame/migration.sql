-- CreateEnum
CREATE TYPE "OrderType" AS ENUM ('FilmRoll', 'Slides', 'negatives');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "filmType" "OrderType" NOT NULL DEFAULT 'FilmRoll',
ADD COLUMN     "isHalfFrame" BOOLEAN NOT NULL DEFAULT false;
