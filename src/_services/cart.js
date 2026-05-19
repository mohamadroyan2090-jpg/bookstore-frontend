const CART_KEY = 'book_cart';

// Get cart
export const getCart = () => {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
};

// Save cart
export const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event('cartUpdated'));
};

// Add to cart
export const addToCart = (book, quantity = 1) => {
  const cart = getCart();
  const existingItem = cart.find(item => item.book_id === book.id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      book_id: book.id,
      title: book.title,
      price: book.price,
      cover_photo: book.cover_photo,
      quantity: quantity,
      stock: book.stock
    });
  }
  
  saveCart(cart);
  return cart;
};

// Remove from cart
export const removeFromCart = (bookId) => {
  const cart = getCart();
  const newCart = cart.filter(item => item.book_id !== bookId);
  saveCart(newCart);
  return newCart;
};

// Update quantity
export const updateCartQuantity = (bookId, quantity) => {
  const cart = getCart();
  const item = cart.find(item => item.book_id === bookId);
  if (item) {
    item.quantity = quantity;
    saveCart(cart);
  }
  return cart;
};

// Clear cart
export const clearCart = () => {
  localStorage.removeItem(CART_KEY);
  window.dispatchEvent(new Event('cartUpdated'));
};

// Get cart count
export const getCartCount = () => {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
};

// Get cart total
export const getCartTotal = () => {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
};