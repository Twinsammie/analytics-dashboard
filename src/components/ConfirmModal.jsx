import React from "react";

/*
  ConfirmModal
  - title: string
  - description: string (optional)
  - confirmLabel / cancelLabel
  - onConfirm(), onCancel()
*/

const ConfirmModal = ({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black opacity-30"
        onClick={onCancel}
      ></div>
      <div className="bg-white rounded-lg shadow-lg z-10 max-w-md w-full p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          {description && (
            <p className="text-sm text-gray-500 mt-2">{description}</p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-4 py-2 rounded-md border">
            {" "}
            {cancelLabel}{" "}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-md bg-red-600 text-white"
          >
            {" "}
            {confirmLabel}{" "}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
