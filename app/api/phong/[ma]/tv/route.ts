import { apiXemTV, chay } from "@/server/api";
export const GET = (r: Request, { params }: { params: Promise<{ ma: string }> }) => chay(async () => apiXemTV(r, (await params).ma));
