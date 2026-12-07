import { redirect } from "next/navigation";

export default function AdminLoginPage() {
  const backendAdminUrl = new URL("/admin", process.env.LARAVEL_ORIGIN || "http://localhost:8000");
  redirect(backendAdminUrl.href);
}
