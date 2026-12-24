import { apiHanhLiXi, apiXemLiXi, chay } from "@/server/api";
type C = { params: Promise<{ ma: string }> };
export const GET = (r: Request, { params }: C) => chay(async () => apiXemLiXi(r, (await params).ma));
export const POST = (r: Request, { params }: C) => chay(async () => apiHanhLiXi(r, (await params).ma));
