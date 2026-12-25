import type { ReactNode } from "react";
import { CloseButton } from "./close-button";
import { Modal } from "./modal";

type SheetProps = { title: string; onClose: () => void; children: ReactNode };

/** На телефоне выезжает снизу, под большой палец; на широком экране — по центру. */
export function Sheet({ title, onClose, children }: SheetProps) {
  return (
    <Modal
      label={title}
      onClose={onClose}
      className="sheet mt-auto w-full rounded-t-photo bg-background md:m-auto md:w-[min(100%-2rem,26rem)] md:rounded-photo"
    >
      <div className="flex max-h-[85dvh] flex-col overflow-y-auto px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="min-w-0 text-xl wrap-anywhere">{title}</h2>
          <CloseButton />
        </div>
        {children}
      </div>
    </Modal>
  );
}
