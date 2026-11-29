import Order from '../models/Order.js';
import Product from '../models/Product.js';

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * POST /api/orders
 * Recomputes prices from database records and validates/decrements product stock.
 */
export async function createOrder(req, res, next) {
  try {
    const { orderItems, shippingAddress, paymentMethod = 'Card' } = req.body;

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    if (
      !shippingAddress?.fullName?.trim() ||
      !shippingAddress?.address?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.postalCode?.trim() ||
      !shippingAddress?.country?.trim()
    ) {
      res.status(400);
      throw new Error('Complete shipping address is required');
    }

    const productIds = orderItems.map((item) => item.productId || item.product);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    const verifiedItems = [];
    let itemsPrice = 0;

    for (const item of orderItems) {
      const id = String(item.productId || item.product || '');
      const qty = Math.max(1, parseInt(item.quantity, 10) || 0);
      const product = productMap.get(id);

      if (!product) {
        res.status(404);
        throw new Error(`Product ${id} was not found`);
      }

      if (product.stock < qty) {
        res.status(400);
        throw new Error(`Insufficient stock for "${product.name}" (available: ${product.stock})`);
      }

      verifiedItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: qty,
      });

      itemsPrice += product.price * qty;
    }

    itemsPrice = roundCurrency(itemsPrice);
    const shippingPrice = itemsPrice >= 100 ? 0 : 9.99;
    const taxPrice = roundCurrency(itemsPrice * 0.08);
    const totalPrice = roundCurrency(itemsPrice + shippingPrice + taxPrice);

    // Decrement stock only after all items pass validation
    await Promise.all(
      verifiedItems.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
      )
    );

    const order = await Order.create({
      user: req.user._id,
      orderItems: verifiedItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      isPaid: paymentMethod !== 'Cash on Delivery',
      paidAt: paymentMethod !== 'Cash on Delivery' ? new Date() : undefined,
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/orders/mine
 */
export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/orders/:id
 */
export async function getOrderById(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/orders (Admin)
 */
export async function getAllOrders(_req, res, next) {
  try {
    const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/orders/:id/status (Admin)
 */
export async function updateOrderStatus(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.status = req.body.status || order.status;
    if (order.status === 'Delivered') {
      order.isPaid = true;
      order.paidAt = order.paidAt || new Date();
    }

    const updated = await order.save();
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
}
