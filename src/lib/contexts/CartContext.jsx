'use client';

import { createContext, useContext, useReducer, useEffect } from 'react';
import { useSession } from 'next-auth/react';

const CartContext = createContext();

// Cart actions
const CART_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_CART: 'SET_CART',
  ADD_ITEM: 'ADD_ITEM',
  UPDATE_ITEM: 'UPDATE_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  CLEAR_CART: 'CLEAR_CART',
  SET_ERROR: 'SET_ERROR',
  SET_GUEST_MODE: 'SET_GUEST_MODE',
};

// Initial state
const initialState = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  loading: false,
  error: null,
  lastUpdated: null,
  isGuestMode: false,
};

// Local storage key for guest cart
const GUEST_CART_KEY = 'mvcommerce_guest_cart';

// Helper functions for localStorage
const getGuestCart = () => {
  if (typeof window === 'undefined') return { items: [], lastUpdated: null };
  
  try {
    const stored = localStorage.getItem(GUEST_CART_KEY);
    return stored ? JSON.parse(stored) : { items: [], lastUpdated: null };
  } catch (error) {
    console.error('Error reading guest cart:', error);
    return { items: [], lastUpdated: null };
  }
};

const setGuestCart = (cart) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify({
      items: cart.items || [],
      lastUpdated: new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error saving guest cart:', error);
  }
};

const clearGuestCart = () => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(GUEST_CART_KEY);
  } catch (error) {
    console.error('Error clearing guest cart:', error);
  }
};

// Helper function to calculate cart totals
const calculateCartTotals = (items) => {
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
  
  return { itemCount, subtotal };
};

// Reducer function
function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
        error: null,
      };

    case CART_ACTIONS.SET_CART:
      return {
        ...state,
        items: action.payload.items || [],
        itemCount: action.payload.itemCount || 0,
        subtotal: action.payload.subtotal || 0,
        loading: false,
        error: null,
        lastUpdated: action.payload.lastUpdated,
        isGuestMode: action.payload.isGuestMode || false,
      };

    case CART_ACTIONS.SET_GUEST_MODE:
      return {
        ...state,
        isGuestMode: action.payload,
      };

    case CART_ACTIONS.SET_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
}

// Cart Provider Component
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { data: session, status } = useSession();

  // Load cart based on authentication status
  useEffect(() => {
    if (status === 'loading') return;

    if (status === 'authenticated' && session?.user) {
      // User is logged in - fetch cart from server and merge with guest cart
      handleUserLogin();
    } else {
      // User is not logged in - load guest cart from localStorage
      loadGuestCart();
    }
  }, [status, session]);

  const loadGuestCart = () => {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: CART_ACTIONS.SET_GUEST_MODE, payload: true });
    
    const guestCart = getGuestCart();
    const { itemCount, subtotal } = calculateCartTotals(guestCart.items);
    
    dispatch({
      type: CART_ACTIONS.SET_CART,
      payload: {
        items: guestCart.items,
        itemCount,
        subtotal,
        lastUpdated: guestCart.lastUpdated,
        isGuestMode: true,
      },
    });
  };

  const handleUserLogin = async () => {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    
    try {
      // Get guest cart before clearing
      const guestCart = getGuestCart();
      
      // Fetch user's server cart
      const response = await fetch('/api/cart');
      
      if (response.ok) {
        const data = await response.json();
        let mergedCart = data.cart;
        
        // If there are guest cart items, merge them
        if (guestCart.items.length > 0) {
          // Transform guest cart items to match expected API format
          const transformedGuestItems = guestCart.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity
          }));
          
          const mergeResponse = await fetch('/api/cart/merge', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ guestCartItems: transformedGuestItems }),
          });
          
          if (mergeResponse.ok) {
            const mergeData = await mergeResponse.json();
            mergedCart = mergeData.cart;
          }
        }
        
        // Clear guest cart after successful merge
        clearGuestCart();
        
        dispatch({
          type: CART_ACTIONS.SET_CART,
          payload: {
            ...mergedCart,
            isGuestMode: false,
          },
        });
      } else {
        // If server cart fetch fails, keep guest cart
        const { itemCount, subtotal } = calculateCartTotals(guestCart.items);
        dispatch({
          type: CART_ACTIONS.SET_CART,
          payload: {
            items: guestCart.items,
            itemCount,
            subtotal,
            lastUpdated: guestCart.lastUpdated,
            isGuestMode: true,
          },
        });
      }
    } catch (error) {
      console.error('Error loading user cart:', error);
      // Fallback to guest cart
      loadGuestCart();
    }
  };

  // Guest cart operations
  const addToGuestCart = async (productId, quantity = 1) => {
    try {
      // Fetch product details for guest cart
      const response = await fetch(`/api/products/${productId}`);
      if (!response.ok) {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: 'Product not found' });
        return false;
      }
      
      const product = await response.json();
      
      if (product.inventory?.stock < quantity) {
        dispatch({ 
          type: CART_ACTIONS.SET_ERROR, 
          payload: `Only ${product.inventory.stock} items available` 
        });
        return false;
      }

      const guestCart = getGuestCart();
      let items = [...guestCart.items];
      
      // Check if item already exists
      const existingIndex = items.findIndex(item => item.productId === productId);
      
      if (existingIndex > -1) {
        const newQuantity = items[existingIndex].quantity + quantity;
        if (newQuantity > product.inventory.stock) {
          dispatch({ 
            type: CART_ACTIONS.SET_ERROR, 
            payload: `Cannot add more items. Only ${product.inventory.stock} available` 
          });
          return false;
        }
        items[existingIndex].quantity = newQuantity;
      } else {
        items.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          category: product.category,
          inventory: product.inventory,
        });
      }
      
      const updatedCart = { items };
      const { itemCount, subtotal } = calculateCartTotals(items);
      
      setGuestCart(updatedCart);
      
      dispatch({
        type: CART_ACTIONS.SET_CART,
        payload: {
          items,
          itemCount,
          subtotal,
          lastUpdated: new Date().toISOString(),
          isGuestMode: true,
        },
      });
      
      return true;
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: 'Failed to add item to cart' });
      return false;
    }
  };

  const updateGuestCartItem = (productId, quantity) => {
    const guestCart = getGuestCart();
    let items = [...guestCart.items];
    
    if (quantity === 0) {
      items = items.filter(item => item.productId !== productId);
    } else {
      const itemIndex = items.findIndex(item => item.productId === productId);
      if (itemIndex > -1) {
        items[itemIndex].quantity = quantity;
      }
    }
    
    const updatedCart = { items };
    const { itemCount, subtotal } = calculateCartTotals(items);
    
    setGuestCart(updatedCart);
    
    dispatch({
      type: CART_ACTIONS.SET_CART,
      payload: {
        items,
        itemCount,
        subtotal,
        lastUpdated: new Date().toISOString(),
        isGuestMode: true,
      },
    });
    
    return true;
  };

  const removeFromGuestCart = (productId) => {
    return updateGuestCartItem(productId, 0);
  };

  const clearGuestCartState = () => {
    clearGuestCart();
    dispatch({
      type: CART_ACTIONS.SET_CART,
      payload: {
        items: [],
        itemCount: 0,
        subtotal: 0,
        lastUpdated: new Date().toISOString(),
        isGuestMode: true,
      },
    });
  };

  // Unified API functions that handle both guest and authenticated users
  const addToCart = async (productId, quantity = 1) => {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    
    let result;
    if (session?.user) {
      // Authenticated user - use server API
      result = await addToServerCart(productId, quantity);
    } else {
      // Guest user - use localStorage
      result = await addToGuestCart(productId, quantity);
    }
    
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: false });
    return result;
  };

  const addToServerCart = async (productId, quantity = 1) => {
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId, quantity }),
      });

      const data = await response.json();

      if (response.ok) {
        dispatch({ 
          type: CART_ACTIONS.SET_CART, 
          payload: { ...data.cart, isGuestMode: false } 
        });
        return true;
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: data.error });
        return false;
      }
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: 'Failed to add item to cart' });
      return false;
    }
  };

  const updateCartItem = async (productId, quantity) => {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    
    let result;
    if (session?.user) {
      result = await updateServerCartItem(productId, quantity);
    } else {
      result = updateGuestCartItem(productId, quantity);
    }
    
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: false });
    return result;
  };

  const updateServerCartItem = async (productId, quantity) => {
    try {
      const response = await fetch('/api/cart', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId, quantity }),
      });

      const data = await response.json();

      if (response.ok) {
        dispatch({ 
          type: CART_ACTIONS.SET_CART, 
          payload: { ...data.cart, isGuestMode: false } 
        });
        return true;
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: data.error });
        return false;
      }
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: 'Failed to update cart item' });
      return false;
    }
  };

  const removeFromCart = async (productId) => {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    
    let result;
    if (session?.user) {
      result = await removeFromServerCart(productId);
    } else {
      result = removeFromGuestCart(productId);
    }
    
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: false });
    return result;
  };

  const removeFromServerCart = async (productId) => {
    try {
      const response = await fetch(`/api/cart/${productId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        dispatch({ 
          type: CART_ACTIONS.SET_CART, 
          payload: { ...data.cart, isGuestMode: false } 
        });
        return true;
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: data.error });
        return false;
      }
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: 'Failed to remove item from cart' });
      return false;
    }
  };

  const clearCart = async () => {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    
    let result;
    if (session?.user) {
      result = await clearServerCart();
    } else {
      clearGuestCartState();
      result = true;
    }
    
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: false });
    return result;
  };

  const clearServerCart = async () => {
    try {
      const response = await fetch('/api/cart', {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        dispatch({ 
          type: CART_ACTIONS.SET_CART, 
          payload: { ...data.cart, isGuestMode: false } 
        });
        return true;
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: data.error });
        return false;
      }
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: 'Failed to clear cart' });
      return false;
    }
  };

  const clearError = () => {
    dispatch({ type: CART_ACTIONS.SET_ERROR, payload: null });
  };

  const refreshCart = async () => {
    if (status === 'loading') return;

    if (status === 'authenticated' && session?.user) {
      await handleUserLogin();
    } else {
      loadGuestCart();
    }
  };

  const value = {
    // State
    ...state,
    
    // Actions
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    clearError,
    refreshCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to use cart context
export function useCart() {
  const context = useContext(CartContext);
  
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  
  return context;
}