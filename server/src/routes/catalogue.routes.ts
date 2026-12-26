import { Router, Request, Response } from 'express';
import { CatalogueService } from '../services/CatalogueService.js';

const router = Router();

router.get('/products', async (req: Request, res: Response) => {
  try {
    const {
      category,
      collection,
      minPrice,
      maxPrice,
      size,
      saleOnly,
      newOnly,
      search,
      sort,
      page,
      limit,
    } = req.query;

    const result = await CatalogueService.listProducts({
      category: category as string,
      collectionSlug: collection as string,
      minPrice: minPrice ? Number(minPrice) * 100 : undefined,
      maxPrice: maxPrice ? Number(maxPrice) * 100 : undefined,
      size: size as string,
      saleOnly: saleOnly === 'true',
      newOnly: newOnly === 'true',
      search: search as string,
      sort: sort as string,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 16,
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products/:slug', async (req: Request, res: Response) => {
  try {
    const product = await CatalogueService.getProductBySlug(req.params.slug as string);
    res.json({ product });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

router.get('/categories', async (_req: Request, res: Response) => {
  try {
    const categories = await CatalogueService.listCategories();
    res.json({ categories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/collections', async (_req: Request, res: Response) => {
  try {
    const collections = await CatalogueService.listCollections();
    res.json({ collections });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/search', async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string) || '';
    if (!q.trim()) {
      return res.json({ products: [], total: 0 });
    }
    const result = await CatalogueService.listProducts({
      search: q,
      limit: 10,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
