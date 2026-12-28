export function totals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = items.length && subtotal < 50000 ? 3000 : 0;
  return { subtotal, shippingFee, totalPrice: subtotal + shippingFee };
}

export function checkoutItems(items) {
  return items.map(({ productId, productName, productImageURL, price, quantity }) => ({
    productId, name: productName, productImageURL, price, quantity
  }));
}
