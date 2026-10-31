import { HttpParams } from '@angular/common/http';
import {
  HoldingListFilter,
  HoldingListOptions,
  HoldingListSort,
} from '../models/asset.model';

/** 'profit' / 'loss' only match priced holdings; unpriced ones (null P&L) are excluded by the API. */
export type HoldingPnlFilter = 'all' | 'profit' | 'loss';

export interface HoldingListUiQuery {
  assetNameContains?: string;
  unrealisedPnl?: HoldingPnlFilter;
  sorts?: HoldingListSort[];
}

export function buildHoldingListOptions(
  page: number,
  size: number,
  ui: HoldingListUiQuery,
): HoldingListOptions {
  const filters: HoldingListFilter[] = [];
  const name = ui.assetNameContains?.trim();
  if (name) {
    filters.push({ field: 'assetName', operator: 'contains', value: name });
  }
  if (ui.unrealisedPnl === 'profit') {
    filters.push({ field: 'unrealisedPnl', operator: 'gt', value: '0' });
  } else if (ui.unrealisedPnl === 'loss') {
    filters.push({ field: 'unrealisedPnl', operator: 'lt', value: '0' });
  }
  return {
    page,
    size,
    filters: filters.length ? filters : undefined,
    sorts: ui.sorts?.length ? ui.sorts : undefined,
  };
}

export function holdingListHttpParams(options: HoldingListOptions): HttpParams {
  const page = options.page ?? 0;
  const size = options.size ?? 20;
  let params = new HttpParams().set('page', page).set('size', size);

  for (const filter of options.filters ?? []) {
    params = params.set(`filter[${filter.field}][${filter.operator}]`, filter.value);
  }

  for (const sort of options.sorts ?? []) {
    const token = sort.direction === 'desc' ? `-${sort.field}` : `${sort.field},asc`;
    params = params.append('sort', token);
  }

  return params;
}
