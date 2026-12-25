const formatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Bishkek",
});

/** «24 декабря в 18:30» по времени Бишкека. */
export const formatDateTime = (date: Date): string => formatter.format(date);
