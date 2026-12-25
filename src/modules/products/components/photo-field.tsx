"use client";

import Image from "next/image";
import { useEffect, useId, useState, type ChangeEvent } from "react";
import { shrinkPhoto } from "./shrink-photo";

type PhotoFieldProps = {
  /** Уже сохранённое фото: его можно не менять. */
  currentUrl?: string;
  error?: string;
  onBusyChange: (busy: boolean) => void;
};

export function PhotoField({
  currentUrl,
  error,
  onBusyChange,
}: PhotoFieldProps) {
  const id = useId();
  const [preview, setPreview] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const shown = preview ?? currentUrl;
  const message = problem ?? (preview ? undefined : error);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function choose({
    currentTarget: input,
  }: ChangeEvent<HTMLInputElement>) {
    const source = input.files?.[0];
    if (!source) return;

    onBusyChange(true);
    setProblem(undefined);
    // Исходный снимок не должен уйти на сервер, если форму отправят раньше.
    input.value = "";
    try {
      const photo = await shrinkPhoto(source);
      const files = new DataTransfer();
      files.items.add(photo);
      input.files = files.files;
      setPreview(URL.createObjectURL(photo));
    } catch {
      setPreview(undefined);
      setProblem("Не получилось открыть фото. Выберите другое.");
    } finally {
      onBusyChange(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        className={`relative flex aspect-4/3 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-photo bg-tint text-center transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary md:aspect-square ${shown ? "rounded-br-none" : ""} ${message ? "outline-2 -outline-offset-2 outline-danger outline-dashed" : ""}`}
      >
        <input
          type="file"
          name="photo"
          accept="image/*"
          onChange={choose}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? id : undefined}
          className="sr-only"
        />
        {shown ? (
          <>
            <Image
              src={shown}
              alt="Ваше фото товара"
              fill
              sizes="(min-width: 1240px) 560px, (min-width: 768px) 50vw, 100vw"
              unoptimized={Boolean(preview)}
              className="object-cover"
            />
            <span className="absolute right-0 bottom-0 rounded-tl-photo bg-background px-5 py-3 font-medium text-primary">
              Другое фото
            </span>
          </>
        ) : (
          <>
            <CameraIcon />
            <span className="mt-2 text-lg font-medium text-primary-deep">
              Добавить фото
            </span>
            <span className="text-base text-muted">
              Снимите товар при дневном свете
            </span>
          </>
        )}
      </label>
      {message && (
        <p id={id} role="alert" className="text-base text-danger">
          {message}
        </p>
      )}
    </div>
  );
}

function CameraIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-11 fill-none stroke-primary stroke-[1.4]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7.5h3.5L9 5h6l1.500 2.500H20A1.500 1.500 0 0 1 21.500 9v9a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V9A1.500 1.500 0 0 1 4 7.500zM8.200 13a3.800 3.800 0 1 0 7.600 0 3.800 3.800 0 1 0-7.600 0" />
    </svg>
  );
}
