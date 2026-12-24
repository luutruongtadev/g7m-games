import { apiHanh, apiXem, chay } from "@/server/api";
type C = { params: Promise<{ ma: string }> };
export const GET = (r: Request, { params }: C) => chay(async () => apiXem(r, (await params).ma));
export const POST = (r: Request, { params }: C) => chay(async () => apiHanh(r, (await params).ma));
