import Link from "next/link";
import { Suspense } from "react";
import { DataTable } from "@/components/ui/data-table";
import { StatusTag } from "@/components/ui/status-tag";
import { AdminPage, ListSkeleton } from "@/modules/admin/components/admin-page";
import { DecisionButton } from "@/modules/admin/components/decision-button";
import {
  EmptyList,
  ListTools,
  Pager,
} from "@/modules/admin/components/list-tools";
import { readParams } from "@/modules/admin/params";
import { listPeople, type Person } from "@/modules/admin/server/people";
import { requireAdmin } from "@/modules/auth/server/current-user";

const path = "/admin/people";

export default function PeoplePage(props: PageProps<"/admin/people">) {
  return (
    <AdminPage
      title="Люди"
      description="Покупатели и продавцы. Блокировка закрывает вход и убирает магазин с сайта."
    >
      <Suspense fallback={<ListSkeleton />}>
        <People {...props} />
      </Suspense>
    </AdminPage>
  );
}

async function People({ searchParams }: PageProps<"/admin/people">) {
  await requireAdmin();
  const params = readParams(await searchParams);
  const { rows, hasNext } = await listPeople(params);

  return (
    <>
      <ListTools
        path={path}
        params={params}
        search="Имя, email или магазин"
        tabs={[
          { show: "", label: "Все" },
          { show: "shops", label: "Продавцы" },
          { show: "stopped", label: "Остановлены" },
        ]}
      />
      {rows.length === 0 ? (
        <EmptyList params={params} text="Здесь пока никого нет." />
      ) : (
        <DataTable
          caption="Люди"
          columns={[
            { label: "Человек" },
            { label: "Магазин" },
            { label: "Заказов", align: "end", labelOnPhone: true },
            { label: "Состояние" },
            { label: "Действия", align: "end" },
          ]}
          rows={rows.map((person) => ({
            key: person.id,
            cells: [
              <PersonName key="name" person={person} />,
              <ShopName key="shop" person={person} />,
              <span key="orders" className="tabular-nums">
                {person.orders}
              </span>,
              <PersonStatus key="status" person={person} />,
              <PersonActions key="actions" person={person} />,
            ],
          }))}
        />
      )}
      <Pager path={path} params={params} hasNext={hasNext} />
    </>
  );
}

function PersonName({ person }: { person: Person }) {
  return (
    <>
      <span className="block font-medium wrap-anywhere">{person.name}</span>
      <span className="block text-base text-muted wrap-anywhere">
        {person.email}
      </span>
    </>
  );
}

function ShopName({
  person: { shopId, shop, products, isDemo },
}: {
  person: Person;
}) {
  if (!shopId) return <span className="text-muted">Нет магазина</span>;
  return (
    <>
      <Link
        href={`/sellers/${shopId}`}
        className="font-medium text-primary underline-offset-4 wrap-anywhere hover:underline"
      >
        {shop}
      </Link>
      <span className="block text-base text-muted">
        Товаров: {products}
        {isDemo && ", пример"}
      </span>
    </>
  );
}

function PersonStatus({ person }: { person: Person }) {
  if (person.isBlocked) return <StatusTag tone="bad">Заблокирован</StatusTag>;
  if (person.isSuspended) {
    return <StatusTag tone="bad">Остановлен</StatusTag>;
  }
  return (
    <StatusTag tone="good">
      {person.isAdmin ? "Администратор" : "Активен"}
    </StatusTag>
  );
}

function PersonActions({ person }: { person: Person }) {
  const { id, name, shopId, shop, isBlocked, isSuspended, isAdmin } = person;
  if (isBlocked) {
    return (
      <DecisionButton
        decision="user.unblocked"
        subjectId={id}
        subject={name}
        label="Разблокировать"
        variant="soft"
      />
    );
  }

  return (
    <div
      className={`flex flex-wrap gap-x-1 md:justify-end ${isSuspended ? "" : "max-md:-ml-4 md:-mr-4"}`}
    >
      {shopId && shop && (
        <DecisionButton
          key={isSuspended ? "restore" : "suspend"}
          decision={isSuspended ? "shop.restored" : "shop.suspended"}
          subjectId={shopId}
          subject={shop}
          label={isSuspended ? "Вернуть магазин" : "Остановить магазин"}
          variant={isSuspended ? "soft" : "quiet"}
          confirm={
            isSuspended
              ? undefined
              : "Товары пропадут с сайта. Полученные заказы продавец завершит."
          }
        />
      )}
      {!isAdmin && (
        <DecisionButton
          decision="user.blocked"
          subjectId={id}
          subject={name}
          label="Заблокировать"
          variant="quiet"
          confirm={
            shopId
              ? "Человек не сможет войти, а его магазин пропадёт с сайта."
              : "Человек не сможет войти."
          }
        />
      )}
    </div>
  );
}
