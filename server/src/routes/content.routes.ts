import { Router, Request, Response } from 'express';
import { ContentService } from '../services/ContentService.js';
import { validateBody } from '../middleware/validation.js';
import {
  SupportInquirySchema,
  NewsletterSubscribeSchema,
} from '../../../shared/src/schemas/index.js';

const router = Router();

router.get('/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await ContentService.getStoreSettings();
    res.json({ settings });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/sections', async (_req: Request, res: Response) => {
  try {
    const sections = await ContentService.getHomepageSections();
    res.json({ sections });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/reels', async (_req: Request, res: Response) => {
  try {
    const reels = await ContentService.getPublicReels();
    res.json({ reels });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/newsletter', validateBody(NewsletterSubscribeSchema), async (req: Request, res: Response) => {
  try {
    await ContentService.subscribeNewsletter(req.body.email);
    res.json({ message: 'Thank you for joining the Drip sense circle.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/support', validateBody(SupportInquirySchema), async (req: Request, res: Response) => {
  try {
    const inquiry = await ContentService.createSupportInquiry(req.body);
    res.status(201).json({ message: 'Your message has been received by our concierge.', inquiry });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
