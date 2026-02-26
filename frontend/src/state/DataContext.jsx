import React, { createContext, useCallback, useContext, useState } from "react";

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchItems = useCallback(
    async (signal, { page = 1, limit = 20, q = "" } = {}) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit });
        if (q) params.set("q", q);

        const res = await fetch(`http://localhost:4001/api/items?${params}`, {
          signal,
        });
        const json = await res.json();
        setItems(json.data || []);
        setPagination({
          page: json.page,
          limit: json.limit,
          total: json.total,
          totalPages: json.totalPages,
        });
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return (
    <DataContext.Provider value={{ items, loading, pagination, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
