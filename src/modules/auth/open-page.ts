/**
 * Открывает страницу полной загрузкой. После входа и выхода это обязательно:
 * в памяти браузера не должны остаться страницы прежнего пользователя.
 */
export function openPage(path: string) {
  window.location.assign(path);
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Гость нажал «Войти и заказать» — возвращаем его к тому же товару. */
export function pathAfterLogin(): string {
  const product = new URLSearchParams(window.location.search).get("product");
  return product && UUID.test(product) ? `/product/${product}` : "/account";
}
