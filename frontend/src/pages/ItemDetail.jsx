import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardMedia from "@mui/material/CardMedia";
import CardContent from "@mui/material/CardContent";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

function ItemDetailSkeleton() {
  return (
    <Box
      sx={{ p: 3, maxWidth: 480, mx: "auto" }}
      role="status"
      aria-label="Loading item"
    >
      <Skeleton variant="text" width={80} height={36} sx={{ mb: 2 }} />
      <Card elevation={2}>
        <Skeleton variant="rectangular" height={280} />
        <CardContent>
          <Skeleton variant="text" width="70%" height={36} />
          <Skeleton variant="text" width="40%" height={24} sx={{ mt: 1 }} />
          <Skeleton variant="text" width="30%" height={24} sx={{ mt: 1 }} />
        </CardContent>
      </Card>
    </Box>
  );
}

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/items/" + id)
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then(setItem)
      .catch(() => navigate("/"));
  }, [id, navigate]);

  if (!item) return <ItemDetailSkeleton />;

  return (
    <Box sx={{ p: 3, maxWidth: 480, mx: "auto" }}>
      <Button
        component={Link}
        to="/"
        startIcon={<ArrowBackIcon />}
        size="small"
        sx={{ mb: 2 }}
      >
        Back to Items
      </Button>

      <Card elevation={2}>
        {item.image && (
          <CardMedia
            component="img"
            image={item.image}
            alt={item.name}
            height={280}
            sx={{ objectFit: "cover" }}
          />
        )}
        <CardContent>
          <Typography variant="h5" component="h1" gutterBottom fontWeight={600}>
            {item.name}
          </Typography>
          <Chip label={item.category} size="small" sx={{ mb: 1.5 }} />
          <Typography variant="h6" color="primary.main" fontWeight={600}>
            ${item.price}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default ItemDetail;
