"use client";

import { AlertCircle, Trash2, X } from "lucide-react";

type ConfirmDeleteModalProps = {
  idPrefix: string;
  title: string;
  itemName: string;
  warning: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDeleteModal({
  idPrefix,
  title,
  itemName,
  warning,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const titleId = `${idPrefix}-title`;
  const descId = `${idPrefix}-desc`;

  return (
    <div
      className="module-modal-backdrop"
      onClick={onCancel}
      onKeyDown={(event) => event.key === "Escape" && onCancel()}
    >
      <div
        className="module-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">CONFIRM DELETION</span>
            <h2 id={titleId}>{title}</h2>
            <p id={descId}>
              You are about to remove <strong>{itemName}</strong>.
            </p>
          </div>
          <button type="button" onClick={onCancel} aria-label="Close modal">
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-warning">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{warning}</span>
        </div>

        <div className="modal-actions">
          <button type="button" autoFocus className="modal-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="module-danger-button" onClick={onConfirm}>
            <Trash2 size={15} aria-hidden="true" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
