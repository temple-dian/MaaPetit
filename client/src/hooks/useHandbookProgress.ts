import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { readKnownProgress } from '@/utils/handbook';
import { toast } from 'sonner';
import { useSaveWorkbenchProgress } from './useSaveWorkbenchProgress';

export function useHandbookProgress(key: string, ids: ReadonlySet<string>, open: boolean) {
  const { t } = useTranslation();
  const [owned, setOwned] = useState(() => readKnownProgress(key, ids));
  const loadOwned = useCallback(() => readKnownProgress(key, ids), [key, ids]);
  const saveFailed = useSaveWorkbenchProgress(key, owned, open, undefined, {
    load: loadOwned,
    apply: setOwned,
  });

  function toggle(id: string, label?: string) {
    const wasOwned = owned.has(id);
    setOwned((previous) => {
      const next = new Set(previous);
      if (wasOwned) next.delete(id);
      else next.add(id);
      return next;
    });
    toast(label
      ? t('common.workbenchProgressChangedItem', { name: label, defaultValue: `已更新「${label}」的收集状态` })
      : t('common.workbenchProgressChanged', '已更新收集状态'), {
        id: `workbench-progress-${key}`,
        duration: 5000,
        action: {
          label: t('common.undo', '撤销'),
          onClick: () => setOwned((previous) => {
            const next = new Set(previous);
            if (wasOwned) next.add(id);
            else next.delete(id);
            return next;
          }),
        },
      });
  }

  function mark(ids: readonly string[], checked: boolean) {
    setOwned((previous) => {
      const next = new Set(previous);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }
  return { owned, saveFailed, toggle, mark };
}
