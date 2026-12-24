import type { Address } from "../types";
import { AddressActions } from "./address-actions";

export function AddressList({ addresses }: { addresses: Address[] }) {
  if (addresses.length === 0) {
    return (
      <p className="text-muted">
        Адресов пока нет. Добавьте первый, чтобы не вводить его при заказе.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {addresses.map((address) => (
        <li key={address.id} className="py-4 first:pt-0">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium">
            <span className="wrap-anywhere">{address.street}</span>
            {address.isDefault && (
              <span className="rounded-full bg-tint px-3 py-0.5 text-base text-primary-deep">
                Основной
              </span>
            )}
          </p>
          <p className="text-muted wrap-anywhere">
            {[address.locality, address.regionName]
              .filter(Boolean)
              .join(", ")}
          </p>
          {address.instructions && (
            <p className="mt-1 wrap-anywhere">{address.instructions}</p>
          )}
          <AddressActions id={address.id} isDefault={address.isDefault} />
        </li>
      ))}
    </ul>
  );
}
