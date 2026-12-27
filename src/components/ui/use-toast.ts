"use client";

import * as React from "react";

type ToastVariant = "default" | "destructive" | "success";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
}

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 4000;

type ToastState = {
  toasts: Toast[];
};

type ToastAction =
  | { type: "ADD_TOAST"; toast: Toast }
  | { type: "UPDATE_TOAST"; toast: Partial<Toast> & { id: string } }
  | { type: "DISMISS_TOAST"; toastId: string }
  | { type: "REMOVE_TOAST"; toastId: string };

function reducer(state: ToastState, action: ToastAction): ToastState {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      };
    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t,
        ),
      };
    case "DISMISS_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toastId ? { ...t, open: false } : t,
        ),
      };
    case "REMOVE_TOAST":
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      };
  }
}

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

let count = 0;

function useToast() {
  const [state, dispatch] = React.useReducer(reducer, {
    toasts: [],
  } as ToastState);

  const toast = React.useCallback(
    (props: Omit<Toast, "id">) => {
      const id = generateId();
      count++;
      dispatch({ type: "ADD_TOAST", toast: { ...props, id } });
      return {
        id,
        dismiss: () => dispatch({ type: "DISMISS_TOAST", toastId: id }),
        update: (props: Partial<Toast>) =>
          dispatch({ type: "UPDATE_TOAST", toast: { ...props, id } }),
      };
    },
    [],
  );

  return {
    toast,
    toasts: state.toasts,
  };
}

export { useToast, type ToastAction, type ToastState };
