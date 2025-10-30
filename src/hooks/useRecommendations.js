import { useState, useEffect } from 'react';
import { recommendationAPI } from '../services/apiEndpoints';

/**
 * Custom hook for fetching recommendations
 * @param {string} type - Type of recommendations (new-arrivals, trending, for-you, frequently-bought)
 * @param {Object} params - Query parameters
 */
export const useRecommendations = (type, params = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let response;
        
        switch (type) {
          case 'new-arrivals':
            response = await recommendationAPI.getNewArrivals(params);
            break;
          case 'trending':
            response = await recommendationAPI.getTrending(params);
            break;
          case 'for-you':
            response = await recommendationAPI.getForYou(params);
            break;
          case 'frequently-bought':
            response = await recommendationAPI.getFrequentlyBought(params);
            break;
          default:
            throw new Error(`Unknown recommendation type: ${type}`);
        }
        
        // Handle API response structure
        console.log(`API Response for ${type}:`, response.data);
        
        let products = null;
        
        // Try different response structures
        if (response.data?.success && response.data?.data?.products) {
          products = response.data.data.products;
        } else if (response.data?.data?.products) {
          products = response.data.data.products;
        } else if (response.data?.products) {
          products = response.data.products;
        } else if (response.data?.success && Array.isArray(response.data?.data)) {
          products = response.data.data;
        } else if (Array.isArray(response.data?.data)) {
          products = response.data.data;
        } else if (Array.isArray(response.data)) {
          products = response.data;
        }
        
        console.log(`Extracted products for ${type}:`, products);
        
        // If no products found, set empty array instead of null
        if (!products) {
          console.warn(`No products found in response for ${type}`);
          setData([]);
        } else {
          setData(products);
        }
      } catch (err) {
        console.error(`Error in useRecommendations (${type}):`, err);
        console.error('Error details:', {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status
        });
        
        // Provide more detailed error message
        const errorMessage = err.response?.data?.message || 
                            err.response?.data?.error || 
                            err.message || 
                            'Failed to fetch recommendations';
        setError(errorMessage);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, params.limit, params.page, params.category, params.gender]); // Re-fetch when type or specific params change

  return { data, loading, error };
};

/**
 * Hook for fetching all recommendations at once
 */
export const useAllRecommendations = (limit = 10) => {
  const [data, setData] = useState({
    newArrivals: [],
    trending: [],
    forYou: [],
    frequentlyBought: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [newArrivalsRes, trendingRes, forYouRes, frequentlyBoughtRes] = await Promise.all([
          recommendationAPI.getNewArrivals({ limit }).catch(err => {
            console.error('Error fetching new arrivals:', err);
            return null;
          }),
          recommendationAPI.getTrending({ limit }).catch(err => {
            console.error('Error fetching trending:', err);
            return null;
          }),
          recommendationAPI.getForYou({ limit }).catch(err => {
            console.error('Error fetching for you:', err);
            return null;
          }),
          recommendationAPI.getFrequentlyBought({ limit }).catch(err => {
            console.error('Error fetching frequently bought:', err);
            return null;
          })
        ]);
        
        setData({
          newArrivals: newArrivalsRes?.data?.data?.products || newArrivalsRes?.data?.products || [],
          trending: trendingRes?.data?.data?.products || trendingRes?.data?.products || [],
          forYou: forYouRes?.data?.data?.products || forYouRes?.data?.products || [],
          frequentlyBought: frequentlyBoughtRes?.data?.data?.products || frequentlyBoughtRes?.data?.products || []
        });
      } catch (err) {
        console.error('Error fetching all recommendations:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [limit]);

  return { data, loading, error };
};
