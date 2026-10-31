import { buildHoldingListOptions, holdingListHttpParams } from './holding-list-query.util';

describe('holding-list-query.util', () => {
  it('adds no P&L filter for "all"', () => {
    const options = buildHoldingListOptions(0, 20, { unrealisedPnl: 'all' });
    expect(options.filters).toBeUndefined();
  });

  it('maps "profit" to unrealisedPnl > 0 and "loss" to unrealisedPnl < 0', () => {
    expect(buildHoldingListOptions(0, 20, { unrealisedPnl: 'profit' }).filters).toEqual([
      { field: 'unrealisedPnl', operator: 'gt', value: '0' },
    ]);
    expect(buildHoldingListOptions(0, 20, { unrealisedPnl: 'loss' }).filters).toEqual([
      { field: 'unrealisedPnl', operator: 'lt', value: '0' },
    ]);
  });

  it('combines the name filter with the P&L filter and keeps sorts', () => {
    const options = buildHoldingListOptions(1, 10, {
      assetNameContains: ' infy ',
      unrealisedPnl: 'loss',
      sorts: [{ field: 'unrealisedPnl', direction: 'desc' }],
    });

    const params = holdingListHttpParams(options);
    expect(params.get('page')).toBe('1');
    expect(params.get('filter[assetName][contains]')).toBe('infy');
    expect(params.get('filter[unrealisedPnl][lt]')).toBe('0');
    expect(params.getAll('sort')).toEqual(['-unrealisedPnl']);
  });
});
