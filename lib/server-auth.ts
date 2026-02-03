import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";

export async function checkAdmin() {
  try {
    const { role } = await requireRole(["admin"]);
    return { role };
  } catch (error) {
    redirect("/");
  }
}
