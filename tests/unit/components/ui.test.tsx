import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

test("кнопка блокируется, пока действие выполняется", () => {
  const html = renderToStaticMarkup(<Button pending>Сохраняем</Button>);

  expect(html).toContain('disabled=""');
  expect(html).toContain('aria-busy="true"');
});

test("кнопка не отправляет форму, если это не указано явно", () => {
  expect(renderToStaticMarkup(<Button>Выбрать</Button>)).toContain(
    'type="button"',
  );
});

test("ошибка поля связана с полем и заменяет подсказку", () => {
  const html = renderToStaticMarkup(
    <TextField label="Email" hint="Подсказка" error="Допишите адрес" />,
  );
  const messageId = html.match(/aria-describedby="([^"]+)"/)?.[1];

  expect(html).toContain('aria-invalid="true"');
  expect(html).toContain(`id="${messageId}" role="alert"`);
  expect(html).not.toContain("Подсказка");
});
