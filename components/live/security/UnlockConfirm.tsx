"use client";

import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { usePopup } from "./usePopup";

// Kilidi açmak ikinci bir onay ister; kapı asla kendiliğinden açılmaz.
export function UnlockConfirm({ t, onClose }: { t: HouseTexts; onClose: () => void }) {
  const { change } = useHouse();
  const cancelButton = usePopup(onClose);

  function unlock() {
    change({ locked: false });
    onClose();
  }

  return (
    <div role="group" aria-label={t.security.ask} className="rounded-card bg-surface p-3 text-text ring-2 ring-primary">
      <p className="font-semibold">{t.security.ask}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          ref={cancelButton}
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-button bg-bg font-semibold hover:bg-secondary focus-visible:outline-primary!"
        >
          {t.security.cancel}
        </button>
        <button
          type="button"
          onClick={unlock}
          className="min-h-11 rounded-button bg-primary font-semibold text-on-primary hover:bg-primary-hover focus-visible:outline-primary!"
        >
          {t.security.confirm}
        </button>
      </div>
    </div>
  );
}
