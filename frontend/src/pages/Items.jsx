import React, { useEffect, useState, useCallback } from "react";
import { useData } from "../state/DataContext";
import { Link } from "react-router-dom";
import { List } from "react-window";

const ROW_HEIGHT = 64;

function Items() {
  const { items, pagination, fetchItems } = useData();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const loadItems = useCallback(
    (signal) => {
      return fetchItems(signal, { page, limit: 20, q: search });
    },
    [fetchItems, page, search],
  );

  useEffect(() => {
    const controller = new AbortController();

    loadItems(controller.signal).catch((err) => {
      if (err.name !== "AbortError") {
        console.error(err);
      }
    });

    return () => {
      controller.abort();
    };
  }, [loadItems]);

  // Reset to page 1 when search changes
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const ItemRow = ({ index, items: rowItems, style }) => {
    const item = rowItems[index];
    return (
      <div
        style={{
          ...style,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 4px",
          boxSizing: "border-box",
        }}
      >
        <img
          src={item.image}
          alt={item.name}
          width={48}
          height={48}
          style={{ borderRadius: 6, objectFit: "cover", flexShrink: 0 }}
        />
        <Link to={"/items/" + item.id}>{item.name}</Link>
      </div>
    );
  };

  const listHeight = Math.min(items?.length * ROW_HEIGHT || 0, 600);

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={handleSearchChange}
          style={{ padding: "8px 12px", fontSize: 14, width: 260 }}
        />
      </div>

      {!items || items.length === 0 ? (
        <p>No items found.</p>
      ) : (
        <List
          defaultHeight={listHeight}
          rowCount={items.length}
          rowHeight={ROW_HEIGHT}
          rowComponent={ItemRow}
          rowProps={{ items }}
        />
      )}

      <div
        style={{ marginTop: 16, display: "flex", gap: 8, alignItems: "center" }}
      >
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </button>
        <span>
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button
          disabled={page >= pagination.totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Items;
