import { isStopped, path, type SellerOrderStatus } from "../statuses";

type StatusTrackProps = { status: SellerOrderStatus; label: string };

/** Пять шагов заказа: пройденные закрашены, текущий назван словом. */
export function StatusTrack({ status, label }: StatusTrackProps) {
  const stopped = isStopped(status);
  const step = path.indexOf(status) + 1;

  return (
    <span className="block">
      <span
        className={`block font-semibold ${stopped ? "text-danger" : "text-primary"}`}
      >
        {label}
      </span>
      {!stopped && (
        <span aria-hidden="true" className="mt-2 flex gap-1.5">
          {path.map((name, index) => (
            <span
              key={name}
              className={`h-1.5 flex-1 rounded-full ${index < step ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </span>
      )}
    </span>
  );
}
