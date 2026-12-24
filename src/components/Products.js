import { Search, SentimentDissatisfied } from "@mui/icons-material";
import {
  CircularProgress,
  Grid,
  InputAdornment,
  TextField,
} from "@mui/material";
import { Box } from "@mui/system";
import Typography from "@mui/material/Typography";
import axios from "axios";
import { useSnackbar } from "notistack";
import React, { useEffect, useState } from "react";
import { config } from "../App";
import Footer from "./Footer";
import Header from "./Header";
import ProductCard from "./ProductCard";
import "./Products.css";
import Cart from './Cart.js';
import { generateCartItemsFrom } from './Cart.js'
import { WarningAmber } from "@mui/icons-material";

// Definition of Data Structures used
/**
 * @typedef {Object} Product - Data on product available to buy
 *
 * @property {string} name - The name or title of the product
 * @property {string} category - The category that the product belongs to
 * @property {number} cost - The price to buy the product
 * @property {number} rating - The aggregate rating of the product (integer out of five)
 * @property {string} image - Contains URL for the product image
 * @property {string} _id - Unique ID for the product
 */

const Products = () => {
  const [productItem, setProductItem] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [debounceTimeout, setDebounceTimeout] = useState(null);
  const [items, setItems] = useState([]);
  const { enqueueSnackbar } = useSnackbar();
  const token = localStorage.getItem("token");


  // TODO: CRIO_TASK_MODULE_PRODUCTS - Fetch products data and store it
  /**
   * Make API call to get the products list and store it to display the products
   *
   * @returns { Array.<Product> }
   *      Array of objects with complete data on all available products
   *
   * API endpoint - "GET /products"
   *
   * Example for successful response from backend:
   * HTTP 200
   * [
   *      {
   *          "name": "iPhone XR",
   *          "category": "Phones",
   *          "cost": 100,
   *          "rating": 4,
   *          "image": "https://i.imgur.com/lulqWzW.jpg",
   *          "_id": "v4sLtEcMpzabRyfx"
   *      },
   *      {
   *          "name": "Basketball",
   *          "category": "Sports",
   *          "cost": 100,
   *          "rating": 5,
   *          "image": "https://i.imgur.com/lulqWzW.jpg",
   *          "_id": "upLK9JbQ4rMhTwt4"
   *      }
   * ]
   *
   * Example for failed response from backend:
   * HTTP 500
   * {
   *      "success": false,
   *      "message": "Something went wrong. Check the backend console for more details"
   * }
   */
  const performAPICall = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${config.endpoint}/products`);
      console.log(response.data);
      setProductItem(response.data);
      return response.data;
    } catch (error) {
      console.log("***ERROR***", error);
      if (error.response && error.response.status === 500) {
        enqueueSnackbar(error.response.data.message || "Registration Failed", {
          variant: "error",
        });
      } else {
        enqueueSnackbar(
          "Could not fetch Product. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  // TODO: CRIO_TASK_MODULE_PRODUCTS - Implement search logic
  /**
   * Definition for search handler
   * This is the function that is called on adding new search keys
   *
   * @param {string} text
   *    Text user types in the search bar. To filter the displayed products based on this text.
   *
   * @returns { Array.<Product> }
   *      Array of objects with complete data on filtered set of products
   *
   * API endpoint - "GET /products/search?value=<search-query>"
   *
   */
  const performSearch = async (text) => {
    console.log("PerformSearch(text)");
    setLoading(true);
    setNotFound(false);
    try {
      const response = await axios.get(
        `${config.endpoint}/products/search?value=${text}`
      );
      // console.log(response.data);
      setProductItem(response.data);
    } catch (error) {
      console.log("***ERROR***", error);

      if (error.response) {
        if (error.response.status === 404) {
          setNotFound(true);
          enqueueSnackbar(
            error.response.data.message || "No such product found",
            { variant: "error" }
          );
        }
        if (error.response.status === 500) {
          setSearchText(productItem);
          setNotFound(false);
          enqueueSnackbar(error.response.data.message, { variant: "error" });
        }
      } else {
        setNotFound(true);
        enqueueSnackbar(
          "Something went wrong. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
    } finally {
      setLoading(false);
    }
  };


  const updateCartItems  = (cartData, productData) => {
    // console.log("CART DATA", cartData);
    const cartItems = generateCartItemsFrom(cartData, productData);
    setItems(cartItems);
  }

  // TODO: CRIO_TASK_MODULE_PRODUCTS - Optimise API calls with debounce search implementation
  /**
   * Definition for debounce handler
   * With debounce, this is the function to be called whenever the user types text in the searchbar field
   *
   * @param {{ target: { value: string } }} event
   *    JS event object emitted from the search input field
   *
   * @param {NodeJS.Timeout} debounceTimeout
   *    Timer id set for the previous debounce call
   *
   */
  const debounceSearch = (event, debounceTimeout) => {
    const value = event.target.value;
    setSearchText(value);

    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }

    const newDebounceTimeout = setTimeout(() => {
      performSearch(value);
    }, 500);

    setDebounceTimeout(newDebounceTimeout);
  };



  const fetchCart = async (token) => {
    console.log("fetchCart called");
    if(!token){
      return;
    }
    try{
      const res = await axios.get(`${config.endpoint}/cart`, {
        headers :{
          Authorization : `Bearer ${token}`
        }
      })
      console.log(res.data);
      return res.data;
    } catch (error){
      console.log("***Cart Error***", error);
      if (error.response && error.response.status === 500) {
        enqueueSnackbar(error.response.data.message || "Registration Failed", {
          variant: "error",
        });
      } else {
        enqueueSnackbar(
          "Could not fetch the Cart Details. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
      return null;
    }
  }
  const isItemsInCart = (items, productId) => {
    if(items && items.length){
    return items.findIndex((item) => item.productId === productId) !== -1;
    }
  };

  const addToCart = async (token, items, productItem, productId, qty, options={preventDuplicate:false}) => {
    console.log("addToCart called");

    if(!token){
      enqueueSnackbar("Login to add an item to cart", {variant:"warning"});
      return;
    }
    if(options.preventDuplicate && isItemsInCart(items, productId)) {
      enqueueSnackbar("Item already in cart. Use the cart sidebar to update quantity or remove item.", {variant:"warning",  icon: <WarningAmber />});
      return;
    }

    try{
      const res = await axios.post(`${config.endpoint}/cart`,
        {productId, qty},
        {
          headers :{
            Authorization : `Bearer ${token}`
          }
        },
      );
    
        updateCartItems(res.data, productItem);
      
      
      // setItems(res.data);
      // console.log(res.data);
    } catch(err){
      console.log("***Cart Error***", err);
      if (err.response && err.response.status === 500) {
        enqueueSnackbar(err.response.data.message || "Registration Failed", {
          variant: "error",
        });
      } else {
        enqueueSnackbar(
          "Could not fetch the Cart. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
    }
  }



  // useEffect(() => {
  //   performAPICall();
  //  }, []);
   
   useEffect(() => {
     const onLoadHandler = async () => {
       const productData = await performAPICall();
       const cartData = await fetchCart(token);
       const cartDetails = await generateCartItemsFrom(cartData, productData);
       setItems(cartDetails);
     }
     onLoadHandler();
   // eslint-disable-next-line react-hooks/exhaustive-deps
   }, []);


  return (
    <div>
      <Header>
        {/* TODO: CRIO_TASK_MODULE_PRODUCTS - Display search bar in the header for Products page */}
        <TextField
          className="search-desktop"
          size="small"
          value={searchText}
          onChange={(e) => debounceSearch(e, debounceTimeout)}
          fullWidth
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Search
                  color="primary"
                  onClick={() => performSearch(searchText)}
                />
              </InputAdornment>
            ),
          }}
          placeholder="Search for items/categories"
          name="search"
        />
      </Header>

      {/* Search view for mobiles */}

      <TextField
        className="search-mobile"
        size="small"
        value={searchText}
        onChange={(e) => debounceSearch(e, debounceTimeout)}
        fullWidth
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Search
                color="primary"
                onClick={() => performSearch(searchText)}
              />
            </InputAdornment>
          ),
        }}
        placeholder="Search for items/categories"
        name="search"
      />

      <Grid container>
        <Grid
          item
          xs={12}
          md={token && productItem.length? 9 : 12}
          className="product-grid"
        >
          <Box className="hero">
            <p className="hero-heading">
              India’s <span className="hero-highlight">FASTEST DELIVERY</span>{" "}
              to your door step
            </p>
          </Box>

          {loading ? (
            <div className="loading">
              <CircularProgress />
              <Typography variant="h5">Loading Products...</Typography>
            </div>
          ) : notFound ? (
            <div className="no-products">
              <SentimentDissatisfied color='action'/>
              <Typography variant="h5" sx={{ color: '#636363' }}>No products found</Typography>
            </div>
          ) : (
            <>
              <Grid
                container
                spacing={2}
                justifyContent="start"
                sx={{ paddingLeft: 2, paddingRight: 2, marginTop: 0 }}
              >
                {productItem.map((product) => (
                  <Grid item xs={6} sm={6} md={3} key={product._id}>
                    <ProductCard product={product} handleAddToCart={async () => {
                      await addToCart(token, items, productItem, product._id, 1, {preventDuplicate:true})
                    }} />
                  </Grid>
                ))}
              </Grid>
            </>
          )}
        </Grid>


        {token ? (
          <Grid item xs={12} md={3} lg={3} sx={{ backgroundColor: '#E9F5E1'}}>
            <Cart 
            hasCheckoutButton
            items={items}
            products={productItem} 
            handleQuantity={addToCart}/> 
          </Grid>
        ) : null}


      </Grid>


      <Footer />
    </div>
  );
};

export default Products;
