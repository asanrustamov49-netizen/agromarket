import Link from "next/link";
import { Suspense } from "react";
import { DataTable } from "@/components/ui/data-table";
import { MoreMenu } from "@/components/ui/more-menu";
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
            { label: "Заказов", align: "end", hideOnPhone: true },
            { label: "Состояние" },
            { label: "Действия", align: "end", phoneCorner: true },
          ]}
          rows={rows.map((person) => ({
            key: person.id,
            cells: [
              <PersonName key="name" person={person} />,
              <ShopName key="shop" person={person} />,
              <span key="orders" className="tabular-nums">
                {person.orders}
              </span>,
              <span
                key="status"
                className="flex flex-wrap items-baseline gap-x-4"
              >
                <PersonStatus person={person} />
                {person.orders > 0 && (
                  <span className="text-muted tabular-nums md:hidden">
                    Заказов: {person.orders}
                  </span>
                )}
              </span>,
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
  if (!shopId) {
    return <span className="text-muted max-md:hidden">Нет магазина</span>;
  }
  return (
    <>
      <Link
        href={`/sellers/${shopId}`}
        className="font-medium text-primary underline-offset-4 wrap-anywhere hover:underline"
      >
        {shop}
      </Link>
      <span className="text-base text-muted max-md:ml-3 md:block">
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
  const canStop = shopId && shop && !isSuspended;
  if (isAdmin && !shopId) return null;

  const actions = (variant: "outline" | "quiet") =>
    isBlocked ? (
      <DecisionButton
        decision="user.unblocked"
        subjectId={id}
        subject={name}
        label="Разблокировать"
        variant="soft"
      />
    ) : (
      <>
        {shopId && shop && isSuspended && (
          <DecisionButton
            key="restore"
            decision="shop.restored"
            subjectId={shopId}
            subject={shop}
            label="Вернуть магазин"
            variant="soft"
          />
        )}
        {canStop && (
          <DecisionButton
            key="suspend"
            decision="shop.suspended"
            subjectId={shopId}
            subject={shop}
            label="Остановить магазин"
            variant={variant}
            confirm="Товары пропадут с сайта. Полученные заказы продавец завершит."
          />
        )}
        {!isAdmin && (
          <DecisionButton
            decision="user.blocked"
            subjectId={id}
            subject={name}
            label="Заблокировать"
            variant={variant}
            confirm={
              shopId
                ? "Человек не сможет войти, а его магазин пропадёт с сайта."
                : "Человек не сможет войти."
            }
          />
        )}
      </>
    );

  return (
    <>
      <div className="-mt-2 -mr-2 md:hidden">
        <MoreMenu title={shop ? `${name}, «${shop}»` : name}>
          {actions("outline")}
        </MoreMenu>
      </div>
      <div
        className={`flex flex-wrap justify-end gap-x-1 max-md:hidden ${isSuspended || isBlocked ? "" : "-mr-4"}`}
      >
        {actions("quiet")}
      </div>
    </>
  );
}
