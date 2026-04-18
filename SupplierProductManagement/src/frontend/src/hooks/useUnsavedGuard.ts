import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store';
import { setHasChanges, setPendingNavigation, clearChanges } from '@/store/slices/unsavedChangesSlice';

export function useUnsavedGuard() {
  const dispatch = useDispatch();
  const { hasChanges, pendingNavigation } = useSelector(
    (state: RootState) => state.unsavedChanges,
  );

  const markDirty = useCallback(() => dispatch(setHasChanges(true)), [dispatch]);
  const markClean = useCallback(() => dispatch(clearChanges()), [dispatch]);

  const tryNavigate = useCallback(
    (to: string, navigate: (path: string) => void) => {
      if (!hasChanges) {
        navigate(to);
      } else {
        dispatch(setPendingNavigation(to));
      }
    },
    [hasChanges, dispatch],
  );

  const confirmLeave = useCallback(
    (navigate: (path: string) => void) => {
      if (pendingNavigation) {
        navigate(pendingNavigation);
        dispatch(clearChanges());
      }
    },
    [pendingNavigation, dispatch],
  );

  const cancelLeave = useCallback(() => {
    dispatch(setPendingNavigation(null));
  }, [dispatch]);

  return { hasChanges, pendingNavigation, markDirty, markClean, tryNavigate, confirmLeave, cancelLeave };
}
