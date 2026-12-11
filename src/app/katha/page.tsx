import { redirect } from "next/navigation";

export default function KathaPage() {
  redirect("/contact?intent=katha");
}
