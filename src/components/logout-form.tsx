import { LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { T } from "@/components/i18n/t";

export function LogoutForm() {
  return (
    <form action={logout}>
      <Button type="submit" variant="outline"><LogOut data-icon="inline-start" /><T>로그아웃</T></Button>
    </form>
  );
}
