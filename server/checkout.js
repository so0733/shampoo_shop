const transitions = {
  주문접수: ['결제완료', '취소요청'],
  결제완료: ['배송준비중', '취소요청'],
  배송준비중: ['배송중', '취소요청'],
  배송중: ['배송완료'],
  배송완료: [],
  취소요청: ['취소완료'],
  취소완료: []
};

function present(order) {
  // Older documents stored only the merchandise subtotal in totalPrice.
  const subtotal = order.subtotal ?? order.totalPrice;
  return {
    ...order, subtotal, totalPrice: subtotal + order.shippingFee,
    nextStatuses: transitions[order.status] || []
  };
}

function quote(lines, products) {
  const catalog = new Map(products.map(p => [p.productId, p]));
  const quantities = new Map();
  let subtotal = 0;
  const items = [];
  for (const { productId, quantity, price } of lines) {
    const product = catalog.get(productId);
    if (!product || price !== product.salesPrice || !Number.isSafeInteger(price) || price < 0) {
      return { error: '상품 정보가 변경되었습니다. 상품을 다시 확인해주세요.' };
    }
    const count = (quantities.get(productId) || 0) + quantity;
    if (!Number.isSafeInteger(quantity) || quantity < 1 || count > 10) {
      return { error: '상품별 수량은 1~10개로 선택해주세요.' };
    }
    if (!(product.inventoryQuantity >= count)) return { error: '재고가 부족합니다.' };
    quantities.set(productId, count);
    subtotal += product.salesPrice * quantity;
    items.push({ productId, quantity, price: product.salesPrice, name: product.productName });
  }
  const shippingFee = subtotal >= 50000 ? 0 : 3000;
  if (!items.length || !Number.isSafeInteger(subtotal + shippingFee)) return { error: '주문 금액을 확인해주세요.' };
  return { items, subtotal, shippingFee, totalPrice: subtotal + shippingFee };
}

module.exports = { quote, present, transitions };
