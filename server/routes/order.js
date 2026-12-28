const { randomInt } = require('node:crypto');
const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/product');
const { authenticated, admin } = require('../access');
const { quote, present, transitions } = require('../checkout');

router.use(authenticated);

router.post('/orders', async (req, res, next) => {
  try {
    const info = req.body?.orderInfo;
    if (!Array.isArray(info?.items) || !info.items.length ||
        info.items.some(line => typeof line?.productId !== 'string') ||
        info.paymentMethod !== '무통장 입금') {
      return res.status(400).json({ message: '상품과 결제수단을 확인해주세요.' });
    }
    const products = await Product.find({ productId: { $in: info.items.map(i => i.productId) } });
    const pricing = quote(info.items, products);
    if (pricing.error) return res.status(409).json({ message: pricing.error });

    const { customername, phone, email, deliveryAddress, deliveryMemo, paymentMethod } = info;
    const order = new Order({
      ...pricing, username: req.account.username,
      customername, phone, email, deliveryAddress, deliveryMemo, paymentMethod
    });
    order.orderNumber = 'SHAMPOOSHOP' + randomInt(100000000000, 1000000000000);
    await order.save();
    res.status(201).json(present(order.toObject()));
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: '주문 정보를 확인해주세요.' });
    next(error);
  }
});

function list(filter) {
  return async (req, res, next) => {
    try {
      const orders = await Order.find(filter(req)).sort({ createdAt: -1 }).lean();
      res.json(orders.map(present));
    } catch (error) {
      next(error);
    }
  };
}

router.get('/orders', admin, list(() => ({})));
router.get('/orders/user/:username', (req, res, next) => {
  if (req.params.username !== req.account.username) return res.sendStatus(403);
  next();
}, list(req => ({ username: req.account.username })));

function changeStatus(cancel) {
  return async (req, res, next) => {
    try {
      const status = cancel ? '취소요청' : req.body?.status;
      const allowed = Object.keys(transitions).filter(from => transitions[from].includes(status));
      if (!allowed.length) return res.sendStatus(400);

      // Check the current state and ownership in the same write.
      const filter = { orderNumber: req.params.orderNumber, status: { $in: allowed } };
      if (cancel) filter.username = req.account.username;
      const order = await Order.findOneAndUpdate(filter, { $set: { status } },
        { new: true, runValidators: true }).lean();
      if (!order) return res.status(409).json({ message: '변경할 수 없는 주문입니다.' });
      res.json(present(order));
    } catch (error) {
      next(error);
    }
  };
}

router.put('/orders/:orderNumber/cancel', changeStatus(true));
router.put('/orders/:orderNumber/status', admin, changeStatus(false));

module.exports = router;
