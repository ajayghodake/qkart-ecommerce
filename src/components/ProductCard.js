import { AddShoppingCartOutlined } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Rating,
  Typography,
} from "@mui/material";
import React from "react";
import "./ProductCard.css";
import StarIcon from "@mui/icons-material/Star";
import StarOutlineIcon from "@mui/icons-material/StarOutline";

const ProductCard = ({ product, handleAddToCart }) => {
  return (
      <Card className="card">
      <CardMedia
        component="img"
        className="card-img"
        image={product.image}
        title="green iguana"
      />
      <CardContent>
        <Typography gutterBottom component="div">
        {product.name}
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }} component="legend">
          ${product.cost}
        </Typography>
        {/* <Rating name="disabled" value={product.rating} disabled /> */}
        <Rating
          name="text-feedback"
          value={product.rating}
          readOnly
          precision={0.5}
          icon={<StarIcon fontSize="inherit" />}
          emptyIcon={
            <StarOutlineIcon style={{ opacity: 0.55 }} fontSize="inherit" />
          }
        />
      </CardContent>
      
      <CardActions className="card-actions">
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <Button fullWidth className="card-button" variant="contained" startIcon={<AddShoppingCartOutlined />} onClick={handleAddToCart}>ADD TO CART</Button>
        </Box>
      </CardActions>
    </Card>


  );
};

export default ProductCard;


