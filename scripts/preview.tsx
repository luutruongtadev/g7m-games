import { createRoot } from "react-dom/client";
import "@/ui/chu.css";
import "@/ui/ui.css";
import "@/ui/duyet.css";
import { Duyet } from "@/ui/duyet";
createRoot(document.getElementById("goc")!).render(<Duyet />);
