import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  const admin = createAdminClient();
  const { data: companies } = await admin
    .from("companies")
    .select("id, name")
    .order("name", { ascending: true });

  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <LoginForm
        companies={(companies ?? []).map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
