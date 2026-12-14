import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { generateId } from '@/lib/utils';
import { isForbiddenHeader } from '@/lib/http';

// editable key-value table shared by both Query Params and Headers tabs
function KeyValueTable(props) {
  const rows = props.rows || [];

  // append a new empty row with a unique id (avoid index keys so deleting rows doesnt mix up inputs)
  const handleAddRow = () => {
    const newRow = {
      id: generateId(),
      key: '',
      value: '',
      enabled: true,
    };
    props.onChange([...rows, newRow]);
  };

  // update a single cell (key / value / enabled) without mutating existing state array
  const handleUpdateRow = (rowId, field, newValue) => {
    const updatedRows = rows.map((row) => {
      if (row.id === rowId) {
        return { ...row, [field]: newValue };
      }
      return row;
    });
    props.onChange(updatedRows);
  };

  // drop row matching rowId
  const handleDeleteRow = (rowId) => {
    const remainingRows = rows.filter((row) => row.id !== rowId);
    props.onChange(remainingRows);
  };

  return (
    <div className="space-y-2">
      {/* show empty state card if there are no rows yet */}
      {rows.length === 0 ? (
        <div className="py-6 px-4 text-center rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
          <p className="mb-2">{props.emptyMessage || 'No rows added yet.'}</p>
          <Button variant="outline" size="xs" onClick={handleAddRow}>
            <Plus className="w-3.5 h-3.5" />
            <span>{props.addLabel || 'Add Row'}</span>
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[28px_1fr_1fr_32px] gap-2 px-1 text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            <span className="text-center">On</span>
            <span>{props.keyLabel || 'Key'}</span>
            <span>{props.valueLabel || 'Value'}</span>
            <span />
          </div>

          <div className="space-y-1.5">
            {rows.map((row) => {
              // flag browser-restricted headers when rendering the Headers tab
              const forbidden = props.checkForbidden && isForbiddenHeader(row.key);
              const rowOpacityClass = row.enabled ? 'opacity-100' : 'opacity-50';

              return (
                <div key={row.id} className="space-y-1">
                  <div className={`grid grid-cols-[28px_1fr_1fr_32px] gap-2 items-center ${rowOpacityClass}`}>
                    <div className="flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={row.enabled}
                        onChange={() => handleUpdateRow(row.id, 'enabled', !row.enabled)}
                        aria-label="Enable row"
                        className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-indigo-600 cursor-pointer"
                      />
                    </div>

                    <Input
                      size="sm"
                      value={row.key}
                      onChange={(e) => handleUpdateRow(row.id, 'key', e.target.value)}
                      placeholder={props.keyPlaceholder || 'Key'}
                      error={forbidden}
                    />

                    <Input
                      size="sm"
                      value={row.value}
                      onChange={(e) => handleUpdateRow(row.id, 'value', e.target.value)}
                      placeholder={props.valuePlaceholder || 'Value'}
                    />

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteRow(row.id)}
                      title="Delete row"
                      aria-label="Delete row"
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  {/* honest warning so user knows why Host/Cookie/etc wont go through */}
                  {forbidden && (
                    <div className="flex items-center gap-1.5 pl-9 text-[11px] text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span>
                        Browser security blocks JavaScript from setting the "{row.key.trim()}" header; it will be skipped.
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-1">
            <Button variant="outline" size="xs" onClick={handleAddRow}>
              <Plus className="w-3.5 h-3.5" />
              <span>{props.addLabel || 'Add Row'}</span>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default KeyValueTable;
