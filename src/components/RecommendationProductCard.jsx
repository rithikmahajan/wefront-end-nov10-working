import PropTypes from 'prop-types';
import ProductCard from './ProductCard';

/**
 * RecommendationProductCard - Wrapper for ProductCard to work with recommendation data
 * Transforms recommendation product data to match ProductCard's expected props
 */
const RecommendationProductCard = ({ product }) => {
  if (!product) return null;

  // Extract first image
  const imgUrl = product.images?.[0]?.url || product.imageUrl || '';
  
  // Extract product name
  const name = product.productName || product.name || '';
  
  // Extract price from first size
  const firstSize = product.sizes?.[0];
  const price = firstSize?.salePrice || firstSize?.regularPrice || 0;
  
  // Product ID
  const id = product._id || product.id;

  return (
    <div className="flex-shrink-0">
      <ProductCard
        imgUrl={imgUrl}
        name={name}
        price={price}
        id={id}
        product={product}
      />
    </div>
  );
};

RecommendationProductCard.propTypes = {
  product: PropTypes.shape({
    _id: PropTypes.string,
    id: PropTypes.string,
    productName: PropTypes.string,
    name: PropTypes.string,
    images: PropTypes.arrayOf(PropTypes.shape({
      url: PropTypes.string,
    })),
    imageUrl: PropTypes.string,
    sizes: PropTypes.arrayOf(PropTypes.shape({
      size: PropTypes.string,
      regularPrice: PropTypes.number,
      salePrice: PropTypes.number,
      stock: PropTypes.number,
      sku: PropTypes.string,
    })),
  }).isRequired,
};

export default RecommendationProductCard;
