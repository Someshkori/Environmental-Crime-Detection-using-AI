import { createContext, useContext, useMemo, useState } from "react";
import PropTypes from "prop-types";
import Toast from "./Toast";

const ToastContext = createContext({ notify: () => {} });

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const notify = (message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4000);
  };

  const value = useMemo(() => ({ notify }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast message={toast?.message} type={toast?.type} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
