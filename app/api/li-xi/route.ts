import { apiTaoLiXi, chay } from "@/server/api";
export const POST = (r: Request) => chay(() => apiTaoLiXi(r));
