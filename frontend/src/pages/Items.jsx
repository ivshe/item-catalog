import React, { useEffect, useState, useCallback } from "react";
import { useData } from "../state/DataContext";
import { Link } from "react-router-dom";
import { List } from "react-window";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import SearchIcon from "@mui/icons-material/Search";
import InputAdornment from "@mui/material/InputAdornment";

const ROW_HEIGHT = 72;
const SKELETON_COUNT = 5;

function SkeletonRows() {
  return (
    <Stack spacing={1} role="status" aria-label="Loading items">
      {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: 1,
            height: ROW_HEIGHT,
          }}
        >
          <Skeleton variant="rounded" width={48} height={48} />
          <Skeleton variant="text" width="60%" height={28} />
        </Box>
      ))}
    </Stack>
  );
}

function Items() {
  const { items, loading, pagination, fetchItems } = useData();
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

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const ItemRow = ({ index, items: rowItems, style }) => {
    const item = rowItems[index];
    return (
      <Box
        style={style}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
          "&:hover": { bgcolor: "action.hover" },
          transition: "background-color 0.15s",
        }}
      >
        <Avatar
          src={item.image}
          alt={item.name}
          variant="rounded"
          sx={{ width: 48, height: 48 }}
        />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            component={Link}
            to={"/items/" + item.id}
            sx={{
              textDecoration: "none",
              color: "primary.main",
              fontWeight: 500,
              "&:hover": { textDecoration: "underline" },
            }}
          >
            {item.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {item.category} &middot; ${item.price}
          </Typography>
        </Box>
      </Box>
    );
  };

  const listHeight = Math.min((items?.length || 0) * ROW_HEIGHT, 600);

  return (
    <Box sx={{ p: 3, maxWidth: 720, mx: "auto" }}>
      <Typography variant="h5" component="h1" sx={{ mb: 2, fontWeight: 600 }}>
        Items
      </Typography>

      <TextField
        fullWidth
        size="small"
        placeholder="Search items..."
        value={search}
        onChange={handleSearchChange}
        aria-label="Search items"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />

      {loading ? (
        <SkeletonRows />
      ) : !items || items.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
          No items found.
        </Typography>
      ) : (
        <Box
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 1,
            overflow: "hidden",
          }}
        >
          <List
            defaultHeight={listHeight}
            rowCount={items.length}
            rowHeight={ROW_HEIGHT}
            rowComponent={ItemRow}
            rowProps={{ items }}
          />
        </Box>
      )}

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        spacing={1}
        sx={{ mt: 2 }}
      >
        <IconButton
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          aria-label="Previous page"
          size="small"
        >
          <NavigateBeforeIcon />
        </IconButton>
        <Typography variant="body2" color="text.secondary">
          Page {pagination.page} of {pagination.totalPages}
        </Typography>
        <IconButton
          disabled={page >= pagination.totalPages}
          onClick={() => setPage((p) => p + 1)}
          aria-label="Next page"
          size="small"
        >
          <NavigateNextIcon />
        </IconButton>
      </Stack>
    </Box>
  );
}

export default Items;
