import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { userApi } from '../api/userApi';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

const wishlistReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_WISHLIST':
      return {
        ...state,
        items: action.payload.products || [],
        loading: false,
      };
    case 'ADD_TO_WISHLIST':
      return {
        ...state,
        items: action.payload.products || [],
      };
    case 'REMOVE_FROM_WISHLIST':
      return {
        ...state,
        items: action.payload.products || [],
      };
    case 'CLEAR_WISHLIST':
      return {
        ...state,
        items: [],
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    default:
      return state;
  }
};

const initialState = {
  items: [],
  loading: false,
  error: null,
};

export const WishlistProvider = ({ children }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchWishlist();
    } else {
      dispatch({ type: 'CLEAR_WISHLIST' });
    }
  }, [isAuthenticated, token]);

  const fetchWishlist = async () => {
    if (!isAuthenticated) return;
    
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await userApi.getWishlist(token);
      dispatch({ type: 'SET_WISHLIST', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to fetch wishlist' });
    }
  };

  const addToWishlist = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      return;
    }

    try {
      const response = await userApi.addToWishlist({ productId }, token);
      dispatch({ type: 'ADD_TO_WISHLIST', payload: response.data });
      toast.success('Item added to wishlist!');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to add item to wishlist';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const response = await userApi.removeFromWishlist(productId, token);
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: response.data });
      toast.success('Item removed from wishlist');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to remove item';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    }
  };

  const isInWishlist = (productId) => {
    return state.items.some(item => item._id === productId);
  };

  const getWishlistItemsCount = () => {
    return state.items.length;
  };

  const value = {
    ...state,
    addToWishlist,
    removeFromWishlist,
    fetchWishlist,
    isInWishlist,
    getWishlistItemsCount,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
