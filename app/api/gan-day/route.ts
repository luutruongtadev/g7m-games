import { apiGanDay, chay } from "@/server/api";
export const dynamic = "force-dynamic";
export const GET = (r: Request) => chay(() => apiGanDay(r));
