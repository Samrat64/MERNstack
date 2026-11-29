import mongoose from 'mongoose';
import Product from '../models/Product.js';

const SORT_MAP = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1, numReviews: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/products
 */
export async function getProducts(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      minPrice,
      maxPrice,
      featured,
      inStock,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { brand: regex },
        { category: regex },
        { tags: regex },
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== '' && maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) {
        delete filter.price;
      }
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;
    const sortQuery = SORT_MAP[sort] || SORT_MAP.newest;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortQuery).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      total,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/products/categories
 */
export async function getCategories(_req, res, next) {
  try {
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { name: 1 } },
    ]);
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/products/:idOrSlug
 */
export async function getProductById(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.isValidObjectId(idOrSlug)
      ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
      : { slug: idOrSlug };

    const product = await Product.findOne(query);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ product });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/products (Admin)
 */
export async function createProduct(req, res, next) {
  try {
    const { name } = req.body;
    const slug =
      req.body.slug ||
      `${(name || 'product')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}-${Date.now()}`;

    const product = await Product.create({ ...req.body, slug });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/products/:id (Admin)
 */
export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/products/:id (Admin)
 */
export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json({ message: 'Product removed' });
  } catch (err) {
    next(err);
  }
}
