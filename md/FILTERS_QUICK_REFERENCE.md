# 🚀 Filters API - Quick Reference Guide

## 📋 Quick Start

### 1. Use Filters in Your Component
```javascript
import { useFilters } from '../hooks/useFilters';

function MyComponent() {
  const { filters, priceSettings, sortOptions, loading, error } = useFilters();
  
  // filters: Array of filter objects from backend
  // priceSettings: { minPrice, maxPrice, currency, currencySymbol }
  // sortOptions: Array of sort options
  // loading: Boolean
  // error: String or null
}
```

### 2. Use Product Filtering
```javascript
import { useProductFilter } from '../hooks/useProductFilter';

function ProductPage() {
  const {
    products,           // Array of filtered products
    pagination,         // Pagination info
    loading,           // Boolean
    error,             // String or null
    updateFilter,      // (key, values) => void
    updatePriceRange,  // (min, max) => void
    updateSort,        // (sortKey) => void
    goToPage,          // (page) => void
    nextPage,          // () => void
    prevPage           // () => void
  } = useProductFilter({ subcategory: 'abc123' });
}
```

---

## 🎯 Available Filter Methods

### updateFilter(key, values)
Update a specific filter with selected values.

```javascript
// Filter by color
updateFilter('color', ['Red', 'Blue']);

// Filter by size
updateFilter('size', ['M', 'L', 'XL']);

// Filter by brand
updateFilter('brand', ['Nike', 'Adidas']);

// Clear a filter
updateFilter('color', []);
```

### updatePriceRange(min, max)
Set price range filter.

```javascript
// Filter between ₹500 and ₹5000
updatePriceRange(500, 5000);

// Clear price filter
updatePriceRange(null, null);
```

### updateSort(sortKey)
Change product sort order.

```javascript
// Available sort keys:
updateSort('price_asc');      // Price: Low to High
updateSort('price_desc');     // Price: High to Low
updateSort('newest');         // Newest First
updateSort('popularity');     // Most Popular
updateSort('alphabetical');   // A to Z
```

---

## 📊 Filter Data Structure

### Filter Object
```javascript
{
  _id: "filter_id",
  key: "color",              // Filter identifier
  priority: 1,               // Display order (1 = first)
  values: [
    {
      name: "Red",           // Display name
      code: "#FF0000",       // Optional: hex code for colors
      priority: 1            // Display order within filter
    }
  ]
}
```

### Price Settings Object
```javascript
{
  minPrice: 450,
  maxPrice: 50000,
  currency: "INR",
  currencySymbol: "₹"
}
```

### Sort Option Object
```javascript
{
  key: "price_asc",
  label: "ASCENDING PRICE"
}
```

### Pagination Object
```javascript
{
  currentPage: 1,
  totalPages: 10,
  totalItems: 198,
  hasNext: true,
  hasPrev: false,
  limit: 20
}
```

---

## 🔗 Direct API Calls

If you need to call the API directly:

```javascript
import filterService from '../services/filterService';

// Get all filters
const data = await filterService.getActiveFilters();
// Returns: { filters, priceSettings, sortOptions }

// Get price settings only
const priceSettings = await filterService.getPriceSettings();

// Get specific filter
const colorFilter = await filterService.getFilterByKey('color');

// Filter products
const results = await filterService.filterProducts({
  filters: {
    color: ['Red'],
    size: ['M', 'L']
  },
  priceMin: 500,
  priceMax: 5000,
  sort: 'price_asc',
  page: 1,
  limit: 20,
  subcategory: 'abc123'
});
```

---

## 🎨 Example: Complete Filter Component

```javascript
import { useFilters } from '../hooks/useFilters';
import { useProductFilter } from '../hooks/useProductFilter';

function ProductsWithFilters() {
  const { filters, priceSettings, loading: filtersLoading } = useFilters();
  const {
    products,
    loading: productsLoading,
    updateFilter,
    updatePriceRange
  } = useProductFilter();

  const handleColorChange = (color, checked) => {
    const currentColors = appliedFilters.filters?.color || [];
    const newColors = checked
      ? [...currentColors, color]
      : currentColors.filter(c => c !== color);
    updateFilter('color', newColors);
  };

  if (filtersLoading) return <div>Loading filters...</div>;

  return (
    <div>
      {/* Filters Sidebar */}
      <div className="filters">
        {filters.map(filter => (
          <div key={filter.key}>
            <h4>{filter.key}</h4>
            {filter.values.map(value => (
              <label key={value.name}>
                <input
                  type="checkbox"
                  onChange={(e) => handleColorChange(value.name, e.target.checked)}
                />
                {value.name}
              </label>
            ))}
          </div>
        ))}
      </div>

      {/* Products Grid */}
      <div className="products">
        {productsLoading ? (
          <div>Loading products...</div>
        ) : (
          products.map(product => (
            <ProductCard key={product._id} product={product} />
          ))
        )}
      </div>
    </div>
  );
}
```

---

## ⚡ Performance Tips

1. **Load filters once**: The `useFilters` hook automatically loads filters on mount.

2. **Debounce price input**: Don't call `updatePriceRange` on every keystroke.

```javascript
import { useDebounce } from '../hooks/useDebounce';

const [priceMin, setPriceMin] = useState(0);
const debouncedMin = useDebounce(priceMin, 500);

useEffect(() => {
  updatePriceRange(debouncedMin, priceMax);
}, [debouncedMin]);
```

3. **Show loading states**: Always show loading indicators during API calls.

```javascript
{loading && <Spinner />}
{error && <ErrorMessage message={error} />}
{!loading && !error && products.length === 0 && <EmptyState />}
```

---

## 🐛 Common Issues

### Issue: Filters not loading
**Solution**: Check backend is running and CORS is enabled.

```bash
# Test backend
curl http://localhost:8001/api/filters/public/active
```

### Issue: Products not filtering
**Solution**: Ensure filter values match exactly (case-sensitive).

```javascript
// ❌ Wrong
updateFilter('color', ['red']);  // lowercase

// ✅ Correct
updateFilter('color', ['Red']);  // matches backend
```

### Issue: Price filter not working
**Solution**: Use numbers, not strings.

```javascript
// ❌ Wrong
updatePriceRange('500', '5000');

// ✅ Correct
updatePriceRange(500, 5000);
```

---

## 📞 Backend Endpoints

All endpoints relative to: `http://localhost:8001/api`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/filters/public/active` | GET | Get all filters + price + sort ⭐ |
| `/filters/public/price-settings` | GET | Get price settings only |
| `/filters` | GET | Get all filters |
| `/filters/key/:key` | GET | Get specific filter |
| `/filters/sizes` | GET | Get available sizes |
| `/filters/colors` | GET | Get available colors |
| `/filters/brands` | GET | Get available brands |
| `/items/filtered` | GET | Filter products |

---

## ✅ Checklist for Implementation

- [ ] Import `useFilters` hook
- [ ] Import `useProductFilter` hook
- [ ] Handle loading state
- [ ] Handle error state
- [ ] Render filters dynamically
- [ ] Add filter change handlers
- [ ] Add price range filter
- [ ] Add sort dropdown
- [ ] Add pagination controls
- [ ] Test filter combinations
- [ ] Test pagination
- [ ] Test error handling

---

## 🎉 You're Ready!

The filter system is fully implemented and ready to use. All data comes from the backend with no fallback or static data.

**Next Steps**:
1. Test filters in your browser
2. Verify backend API is working
3. Check network tab for API calls
4. Customize the UI as needed

**Need Help?** Check `FILTERS_IMPLEMENTATION_COMPLETE.md` for detailed documentation.
