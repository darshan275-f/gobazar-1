# Search Feature - Quick Testing Guide

## 🚀 Quick Start

### Step 1: Verify Products Exist
1. Go to homepage
2. Scroll through product feed
3. Find a product you want to search for (e.g., "Lays")
4. Note the exact product name

### Step 2: Test Basic Search
1. Go to `/search`
2. Type "Lays" in search box
3. Press Enter or click Search
4. ✅ **Expected**: "Lays Classic Salted Chips" and other Lays products appear

### Step 3: Test URL Parameters
1. Navigate to: `/search?q=milk`
2. ✅ **Expected**: Search box shows "milk" and milk products appear

## Test Cases

### ✅ Case Sensitivity Tests
```
Search: "LAYS"      → Should match "Lays Classic Salted Chips"
Search: "lays"      → Should match "Lays Classic Salted Chips"
Search: "Lays"      → Should match "Lays Classic Salted Chips"
```

### ✅ Partial Matching Tests
```
Search: "Lay"       → Should match "Lays Classic Salted Chips"
Search: "lay"       → Should match "Lays Classic Salted Chips"
Search: "salted"    → Should match "Lays Classic Salted Chips"
Search: "chips"     → Should match multiple chip products
```

### ✅ Brand Search Tests
```
Search: "amul"      → Should match all Amul products
Search: "nestle"    → Should match all Nestle products
```

### ✅ Filter Tests
```
1. Search for "chips"
2. Apply price filter: ₹10 - ₹50
3. Click "Price: Low to High"
✅ Expected: Only chip products between ₹10-₹50, sorted by price
```

### ✅ Empty Results
```
Search: "xyzabc123"     → Should show "No products found"
```

### ✅ No Search Query
```
Navigate to: /search (no ?q parameter)
✅ Expected: Shows all products
```

## Debug Console Logs

Open browser DevTools (F12) and check Console tab:

```
📦 Fetched 50 products              ← Initial fetch
🔍 After search filter for "lays": 3 products    ← Search results
💰 After price filter ($10-$50): 2 products     ← After price filter

// If you see 0 products in any step, search is failing at that point
```

## Common Issues & Fixes

### Issue: "No products found" but product exists
**Debug Steps:**
1. Check console for "Fetched X products" log
2. If it shows 0 products, API might not be returning data
3. Check network tab in DevTools → `/api/products` request
4. Verify response contains products

**Fix:**
- Ensure `/api/products` endpoint is working
- Check product name spelling and capitalization
- Try searching for partial word

### Issue: Search works but results are wrong
**Debug Steps:**
1. Check the exact product name in database
2. Try searching with exact name first
3. Then try partial matches

**Example:**
```
Database has: "Lays Classic Salted Chips 55g"
Search: "lays"       ✅ Matches (includes "lays")
Search: "classic"    ✅ Matches (includes "classic")
Search: "55g"        ✅ Matches (includes unit)
Search: "lay"        ✅ Matches (partial, includes "lay")
Search: "abc"        ❌ No match (not found)
```

### Issue: Performance is slow
**Debug Steps:**
1. Check console: How many products were fetched?
2. If > 5000 products, search will be slower
3. Check network tab: How long does `/api/products` take?

**Fix:**
- Reduce products if testing
- Or implement backend search for production

## Manual Testing Workflow

### Test 1: Basic Search (5 min)
- [ ] Navigate to `/search`
- [ ] Type "milk"
- [ ] Verify milk products appear
- [ ] Count results

### Test 2: Case Insensitivity (3 min)
- [ ] Search "MILK"
- [ ] Search "Milk"
- [ ] Search "milk"
- [ ] Verify all show same results

### Test 3: Partial Matching (3 min)
- [ ] Search "mil" (1/4 of "milk")
- [ ] Search "ilk" (3/4 of "milk")
- [ ] Verify both work

### Test 4: Multiple Products (3 min)
- [ ] Search "chips"
- [ ] Count products
- [ ] Verify all have "chips" in name/brand

### Test 5: Filtering (5 min)
- [ ] Search "chips"
- [ ] Set price: ₹10 - ₹20
- [ ] Verify only chips ₹10-₹20 show
- [ ] Change sort to "Price: High to Low"
- [ ] Verify products re-ordered

### Test 6: No Results (2 min)
- [ ] Search "uniquestring123"
- [ ] Verify "No products found" message
- [ ] Verify "Browse All Products" button works

### Test 7: URL Parameters (3 min)
- [ ] Open `/search?q=rice`
- [ ] Verify search box shows "rice"
- [ ] Verify rice products appear
- [ ] Go back, verify history works

### Test 8: Clear Filters (2 min)
- [ ] Search "chips" with price filter
- [ ] Click "Clear Filters"
- [ ] Verify all products shown
- [ ] Verify search box is empty

**Total Time**: ~26 minutes for complete test suite

## Visual Checklist

- [ ] Search input visible and functional
- [ ] Submit button works
- [ ] Sort dropdown shows 5 options
- [ ] Price range inputs visible
- [ ] Results grid displays properly
- [ ] Product cards render correctly
- [ ] "No products found" looks good
- [ ] Loading spinner shows on first load
- [ ] Clear filters button works
- [ ] Product count shows correctly

## Performance Baseline

**Expected Performance:**
- Initial load: < 2 seconds (fetching products)
- Search filtering: < 100ms (instant)
- Sort change: < 50ms (instant)
- Price filter: < 50ms (instant)

**If slower:**
- Check network/API response time
- Profile with DevTools Performance tab

## Browser Testing

Test in these browsers:
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari (if on Mac)
- [ ] Edge
- [ ] Mobile Chrome (if available)

## Automated Test Suite (Optional)

If you want to write tests:

```typescript
// Test: Basic search
test('should filter products by name', () => {
  const products = [
    { id: '1', name: 'Lays Chips' }
  ]
  const result = filterProductsBySearch(products, 'lays')
  expect(result).toHaveLength(1)
})

// Test: Case insensitivity
test('should be case insensitive', () => {
  const products = [
    { id: '1', name: 'Lays Chips' }
  ]
  expect(filterProductsBySearch(products, 'LAYS')).toHaveLength(1)
  expect(filterProductsBySearch(products, 'lays')).toHaveLength(1)
})

// Test: No results
test('should return empty array for no matches', () => {
  const products = [{ id: '1', name: 'Lays Chips' }]
  const result = filterProductsBySearch(products, 'xyz')
  expect(result).toHaveLength(0)
})
```

## Sign-Off

Once all tests pass:
- ✅ Document test date
- ✅ Note any issues found
- ✅ Commit changes to git
- ✅ Deploy to production

---

**Need Help?**
1. Check console logs first
2. Verify `/api/products` response
3. Check product name in database
4. Review SEARCH_FEATURE.md documentation
