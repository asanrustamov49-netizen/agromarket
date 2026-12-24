"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "../client";
import { openPage } from "../open-page";

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    if (!error) return openPage("/");
    setPending(false);
    setFailed(true);
  }

  return (
    <div>
      <Button variant="soft" pending={pending} onClick={signOut}>
        {pending ? "Выходим…" : "Выйти"}
      </Button>
      {failed && (
        <p role="alert" className="mt-2 text-danger">
          Выйти не получилось. Попробуйте ещё раз.
        </p>
      )}
    </div>
  );
}
