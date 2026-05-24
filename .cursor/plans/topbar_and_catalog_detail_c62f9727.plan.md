---
name: Topbar and Catalog Detail
overview: Убрать переключатель пользователя в Topbar (фиксированный owner) и добавить detail-страницу каталога с условиями позиции и редактированием всех полей кроме типа, с навигацией по клику на строку таблицы.
todos:
  - id: fix-topbar-owner
    content: Убрать user select из Topbar и зафиксировать OWNER_USER_ID в demo-store (init + rehydrate)
    status: completed
  - id: catalog-row-nav
    content: Добавить rowHrefs на catalog/page.tsx
    status: completed
  - id: update-catalog-store
    content: Добавить updateCatalogItem в lib/demo-store.ts
    status: completed
  - id: catalog-detail-page
    content: "Создать app/(crm)/catalog/[id]/page.tsx: условия + форма редактирования"
    status: completed
isProject: false
---

# Topbar owner + карточка каталога

## 1. Фиксированный owner в Topbar

Сейчас [`components/layout/topbar.tsx`](components/layout/topbar.tsx) рендерит второй `<select>` с `session.selectedUserId` и `setUser`. Пользователь справа уже показывает имя из `useSessionUser()`.

**Изменения:**

- Удалить `<select>` выбора пользователя и связанные `users` / `setUser` из Topbar.
- Зафиксировать owner в store, чтобы persisted-сессия из localStorage не возвращала другую роль:
  - В [`lib/demo-store.ts`](lib/demo-store.ts) ввести константу `OWNER_USER_ID = "u-owner"`.
  - Использовать её в `session.selectedUserId` (init + `resetDemo`).
  - В `persist`-конфиге добавить `onRehydrateStorage`, который после загрузки из localStorage принудительно выставляет `session.selectedUserId = OWNER_USER_ID` (branch остаётся как был).
- `setUser` можно оставить в store (на будущее), но из UI больше не вызывать.

```mermaid
flowchart LR
  topbar[Topbar] --> branchSelect[select филиала]
  topbar --> userBadge[бейдж Айбек owner]
  store[demo-store session] -->|"always u-owner"| branchScoped[useBranchScoped]
```

## 2. Навигация по строкам каталога

В [`app/(crm)/catalog/page.tsx`](app/(crm)/catalog/page.tsx) подключить уже существующий `rowHrefs` из [`DataTable`](components/ui/primitives.tsx) (как на clients/equipment):

```tsx
rowHrefs={items.map((item) => `/catalog/${item.id}`)}
```

Имя позиции оставить обычным текстом (`font-semibold`), без отдельного `<Link>`.

## 3. Store: обновление позиции каталога

В [`lib/demo-store.ts`](lib/demo-store.ts) добавить action `updateCatalogItem`:

```ts
type UpdateCatalogItemInput = {
  id: string;
  name: string;
  price: number;
  durationDays?: number;
  visitsLimit?: number;
  branchIds: string[];
  isRecurringAvailable: boolean;
  status: "active" | "inactive";
};
```

Логика: найти item по `id`, заменить поля (тип `type` не меняется). Валидация минимальная: `name.trim()`, `price >= 0`, хотя бы один `branchId`.

## 4. Detail-страница `/catalog/[id]`

Создать [`app/(crm)/catalog/[id]/page.tsx`](app/(crm)/catalog/[id]/page.tsx) по паттерну [`app/(crm)/equipment/[id]/page.tsx`](app/(crm)/equipment/[id]/page.tsx) (`use(params)`, поиск в `data.catalogItems`).

**Layout (2 колонки на xl):**

| Левая колонка — «Условия» (read-only) | Правая колонка — «Редактирование» |
|---|---|
| Тип (`formatClientType`, badge) | Форма с локальным state, инициализируется из item |
| Цена (`formatMoney`) | Название, цена |
| Срок (`durationDays` или «—») | Срок (дни), лимит посещений (если membership) |
| Лимит посещений | Мультивыбор филиалов (checkboxes из `data.branches`) |
| Филиалы (список имён) | Чекбокс «Рекуррент доступен» |
| Рекуррент / Статус (Badge) | Select статуса active/inactive |
| | Кнопка «Сохранить изменения» → `updateCatalogItem` + toast/alert |

- Поля `durationDays` / `visitsLimit` показывать в форме только когда релевантны типу (`membership`, `locker` для срока; `membership` для лимита) — как в seed [`data/seed.ts`](data/seed.ts).
- Если item не найден — «Позиция не найдена» (как equipment detail).
- Ссылка «← К каталогу» над заголовком (простой `Link` на `/catalog`).

**Стили формы:** те же классы input/select/button, что в [`app/(crm)/warehouse/page.tsx`](app/(crm)/warehouse/page.tsx) и modal клиентов.

## Файлы

| Файл | Действие |
|---|---|
| [`components/layout/topbar.tsx`](components/layout/topbar.tsx) | Убрать user select |
| [`lib/demo-store.ts`](lib/demo-store.ts) | `OWNER_USER_ID`, rehydrate fix, `updateCatalogItem` |
| [`app/(crm)/catalog/page.tsx`](app/(crm)/catalog/page.tsx) | `rowHrefs` |
| [`app/(crm)/catalog/[id]/page.tsx`](app/(crm)/catalog/[id]/page.tsx) | Новая detail + edit страница |

Изменения в [`types/crm.ts`](types/crm.ts) и seed не требуются — `CatalogItem` уже содержит все нужные поля.

## Проверка

- В Topbar нет dropdown пользователя; в правом бейдже всегда «Айбек Токтоматов» / owner; видны все филиалы.
- Клик по строке каталога → `/catalog/cat-m1` с hover-подсветкой.
- Detail показывает условия позиции; сохранение обновляет таблицу каталога и данные в client sale flow (тот же item id).
- Тип позиции на detail только для чтения.
