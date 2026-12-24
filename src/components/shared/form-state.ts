/** Ответ серверного действия формы: сохранено или ошибки по именам полей. */
export type FormState = {
  saved?: boolean;
  errors?: Record<string, string[] | undefined>;
};
