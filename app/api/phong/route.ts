import { apiTao, chay } from "@/server/api";
export const POST = (r: Request) => chay(() => apiTao(r));
