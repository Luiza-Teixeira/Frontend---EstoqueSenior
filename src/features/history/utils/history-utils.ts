import type {
  HistoryDayGroup,
  HistoryFilterValues,
  HistoryMovement,
  HistorySortOrder,
  HistoryTotals,
} from '../types/history';

export const EMPTY_HISTORY_FILTERS: HistoryFilterValues = {
  type: 'ALL',
  search: '',
  from: '',
  to: '',
};

export function parseDateTime(
  value: string,
) {
  return new Date(
    value.replace(
      /(\.\d{3})\d+/,
      '$1',
    ),
  );
}

const pad = (value: number) =>
  String(value).padStart(2, '0');

export function toDayKey(
  date: Date,
) {
  return `${date.getFullYear()}-${pad(
    date.getMonth() + 1,
  )}-${pad(date.getDate())}`;
}

export function normalizeText(
  text: string,
) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function getMovementTotal(
  movement: HistoryMovement,
) {
  return (
    Math.round(
      movement.quantidade *
        movement.valorUnitario *
        100,
    ) / 100
  );
}

export function filterMovements(
  movements: HistoryMovement[],
  filters: HistoryFilterValues,
) {
  const search =
    normalizeText(filters.search);

  return movements.filter(
    (movement) => {
      if (
        filters.type !== 'ALL' &&
        movement.tipo !==
          filters.type
      ) {
        return false;
      }

      if (
        search &&
        !normalizeText(
          movement.nomeProduto,
        ).includes(search)
      ) {
        return false;
      }

      if (
        filters.from ||
        filters.to
      ) {
        const day = toDayKey(
          parseDateTime(
            movement.dataHora,
          ),
        );

        if (
          filters.from &&
          day < filters.from
        ) {
          return false;
        }

        if (
          filters.to &&
          day > filters.to
        ) {
          return false;
        }
      }

      return true;
    },
  );
}

export function sortMovements(
  movements: HistoryMovement[],
  order: HistorySortOrder,
) {
  const direction =
    order === 'newest'
      ? -1
      : 1;

  return [...movements].sort(
    (a, b) =>
      direction *
      (parseDateTime(
        a.dataHora,
      ).getTime() -
        parseDateTime(
          b.dataHora,
        ).getTime()),
  );
}

export function summarizeMovements(
  movements: HistoryMovement[],
) {
  const totals: HistoryTotals = {
    entries: {
      records: 0,
      units: 0,
      cost: 0,
    },

    exits: {
      records: 0,
      sales: 0,
      units: 0,
      sold: 0,
    },
  };

  const saleIds =
    new Set<number>();

  for (const movement of movements) {
    if (
      movement.tipo ===
      'ENTRADA'
    ) {
      totals.entries.records += 1;

      totals.entries.units +=
        movement.quantidade;

      totals.entries.cost +=
        getMovementTotal(
          movement,
        );

      continue;
    }

    totals.exits.records += 1;

    totals.exits.units +=
      movement.quantidade;

    totals.exits.sold +=
      getMovementTotal(
        movement,
      );

    if (
      movement.origem ===
      'VENDA'
    ) {
      saleIds.add(
        movement.origemId,
      );
    }
  }

  totals.exits.sales =
    saleIds.size;

  totals.entries.cost =
    Math.round(
      totals.entries.cost * 100,
    ) / 100;

  totals.exits.sold =
    Math.round(
      totals.exits.sold * 100,
    ) / 100;

  return totals;
}

const currencyFormatter =
  new Intl.NumberFormat(
    'pt-BR',
    {
      style: 'currency',
      currency: 'BRL',
    },
  );

export const formatCurrency = (
  value: number,
) =>
  currencyFormatter.format(
    value,
  );

export function formatDateTime(
  value: string,
) {
  const date =
    parseDateTime(value);

  return `${pad(
    date.getDate(),
  )}/${pad(
    date.getMonth() + 1,
  )}/${date.getFullYear()} ${pad(
    date.getHours(),
  )}:${pad(
    date.getMinutes(),
  )}`;
}

export function formatTime(
  value: string,
) {
  const date =
    parseDateTime(value);

  return `${pad(
    date.getHours(),
  )}:${pad(
    date.getMinutes(),
  )}`;
}

export const formatUnits = (
  count: number,
) =>
  `${count} ${
    count === 1
      ? 'unidade'
      : 'unidades'
  }`;

const longDayFormatter =
  new Intl.DateTimeFormat(
    'pt-BR',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    },
  );

export function getDayLabel(
  dayKey: string,
  today: Date = new Date(),
) {
  if (
    dayKey === toDayKey(today)
  ) {
    return 'Hoje';
  }

  const yesterday =
    new Date(today);

  yesterday.setDate(
    yesterday.getDate() - 1,
  );

  if (
    dayKey ===
    toDayKey(yesterday)
  ) {
    return 'Ontem';
  }

  const [year, month, day] =
    dayKey
      .split('-')
      .map(Number);

  const text =
    longDayFormatter.format(
      new Date(
        year,
        month - 1,
        day,
      ),
    );

  return (
    text.charAt(0).toUpperCase() +
    text.slice(1)
  );
}

export function groupMovementsByDay(
  movements: HistoryMovement[],
  today: Date = new Date(),
) {
  const groups:
    HistoryDayGroup[] = [];

  for (const movement of movements) {
    const key = toDayKey(
      parseDateTime(
        movement.dataHora,
      ),
    );

    const last =
      groups[
        groups.length - 1
      ];

    if (
      last &&
      last.key === key
    ) {
      last.items.push(
        movement,
      );
    } else {
      groups.push({
        key,
        label: getDayLabel(
          key,
          today,
        ),
        items: [movement],
      });
    }
  }

  return groups;
}