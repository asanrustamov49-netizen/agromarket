import type { IconName } from "@/components/ui/icon";

export type TourStep = {
  /** Значение `data-tour` у места на странице. Чего нет на экране, тур пропускает. */
  target: string;
  title: string;
  text: string;
};

export type Tour = {
  id: string;
  title: string;
  text: string;
  icon: IconName;
  /** Страница тура. У товара адрес заранее неизвестен: берётся первый популярный. */
  page: "/" | "/catalog" | "/product" | "/account" | "/seller";
  needsLogin?: boolean;
  steps: readonly TourStep[];
};

export const tours: readonly Tour[] = [
  {
    id: "overview",
    title: "Знакомство с сайтом",
    text: "Поиск, категории, цены и меню",
    icon: "home",
    page: "/",
    steps: [
      {
        target: "search",
        title: "Поиск",
        text: "Начните вводить название, и появятся продукты и категории. На компьютере поиск открывает Ctrl K.",
      },
      {
        target: "categories",
        title: "Категории",
        text: "В каждой видна самая низкая цена. Нажмите, чтобы увидеть все её продукты.",
      },
      {
        target: "prices",
        title: "Цены сейчас",
        text: "Недавно добавленные продукты и их цены. Строка ведёт на страницу товара.",
      },
      {
        target: "menu",
        title: "Меню",
        text: "Каталог, корзина, ваш магазин и профиль всегда под рукой.",
      },
      {
        target: "bell",
        title: "Уведомления",
        text: "Здесь появятся ответы продавцов, а если у вас магазин, то и новые заказы.",
      },
      {
        target: "guide",
        title: "Путеводитель",
        text: "Туры и ответы на вопросы остаются здесь. Вернуться к ним можно в любой момент.",
      },
    ],
  },
  {
    id: "catalog",
    title: "Как найти продукт",
    text: "Категории, область и цена",
    icon: "catalog",
    page: "/catalog",
    steps: [
      {
        target: "catalog-categories",
        title: "Выберите категорию",
        text: "Повторное нажатие на выбранную категорию снова покажет все продукты.",
      },
      {
        target: "filters",
        title: "Уточните выбор",
        text: "Начните со своей области: доставки нет, забирать придётся самим. Списки применяются сразу.",
      },
      {
        target: "card",
        title: "Карточка продукта",
        text: "Цена, название и область видны сразу. Нажмите на карточку, чтобы узнать подробности и заказать.",
      },
    ],
  },
  {
    id: "product",
    title: "Как сделать заказ",
    text: "Цена, самовывоз и оплата",
    icon: "cart",
    page: "/product",
    steps: [
      {
        target: "price",
        title: "Цена",
        text: "Указана за килограмм или за штуку. Её назначает сам продавец.",
      },
      {
        target: "order",
        title: "Заказ",
        text: "Для заказа нужно войти. Выберите количество, положите товар в корзину и оформите заказ там.",
      },
      {
        target: "facts",
        title: "Продавец и остаток",
        text: "Откуда товар и сколько его осталось. Точное место выдачи видно в корзине, платите при получении.",
      },
      {
        target: "complaint",
        title: "Если что-то не так",
        text: "Товар не похож на описание? Пожалуйтесь. После трёх жалоб от разных людей он скрывается.",
      },
    ],
  },
  {
    id: "account",
    title: "Ваш профиль",
    text: "Личные данные, заказы и избранное",
    icon: "account",
    page: "/account",
    needsLogin: true,
    steps: [
      {
        target: "profile",
        title: "Личные данные",
        text: "Имя и телефон нужны продавцу, чтобы договориться о выдаче.",
      },
      {
        target: "my-orders",
        title: "Последние заказы",
        text: "Здесь видно, что ответил продавец и когда можно забирать.",
      },
      {
        target: "favorites",
        title: "Избранное",
        text: "Продукты, которые вы отметили сердечком.",
      },
    ],
  },
  {
    id: "seller",
    title: "Как продавать",
    text: "Магазин, товары и заказы",
    icon: "shop",
    page: "/seller",
    needsLogin: true,
    steps: [
      {
        target: "shop-form",
        title: "Откройте магазин",
        text: "Нужны название, область и место выдачи. Магазин заработает сразу.",
      },
      {
        target: "shop-links",
        title: "Ваш магазин",
        text: "Измените название или место выдачи и посмотрите на магазин глазами покупателя.",
      },
      {
        target: "shop-actions",
        title: "Заказы и товары",
        text: "Отвечайте на новые заказы в течение 48 часов, иначе они отменятся сами.",
      },
      {
        target: "shop-products",
        title: "Товары",
        text: "Нажмите на товар, чтобы изменить цену и остаток или снять его с продажи.",
      },
    ],
  },
];

export const isOnPage = ({ page }: Tour, pathname: string): boolean =>
  page === "/product" ? pathname.startsWith("/product/") : pathname === page;
