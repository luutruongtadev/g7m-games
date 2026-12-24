import { apiVao, chay } from "@/server/api";
export const POST = (r: Request, { params }: { params: Promise<{ ma: string }> }) => chay(async () => apiVao(r, (await params).ma));
