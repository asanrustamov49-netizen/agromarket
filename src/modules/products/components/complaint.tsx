import Link from "next/link";
import { getCurrentUser } from "@/modules/auth/server/current-user";
import { getComplaintState } from "../server/complaints";
import { ComplaintForm } from "./complaint-form";
import { ComplaintSent } from "./complaint-sent";
import { complaintLinkStyles } from "./complaint-styles";

export async function Complaint({ productId }: { productId: string }) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link
        href={`/login?product=${productId}`}
        className={complaintLinkStyles}
      >
        Войти и пожаловаться
      </Link>
    );
  }
  const state = await getComplaintState(user.id, productId);
  if (state === "own") return null;
  if (state === "sent") return <ComplaintSent />;
  return <ComplaintForm productId={productId} />;
}
