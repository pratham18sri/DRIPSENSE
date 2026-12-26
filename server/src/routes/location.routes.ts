import { Router, Request, Response } from 'express';
import { GeocodingAdapter } from '../integrations/geocoding.js';
import { validateBody } from '../middleware/validation.js';
import { ReverseGeocodeSchema } from '../../../shared/src/schemas/index.js';

const router = Router();

router.post('/reverse-geocode', validateBody(ReverseGeocodeSchema), async (req: Request, res: Response) => {
  try {
    const { lat, lng } = req.body;
    const result = await GeocodingAdapter.reverseGeocode(Number(lat), Number(lng));
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message, success: false });
  }
});

export default router;
