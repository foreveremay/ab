import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// All bonus rule routes require authentication
router.use(authenticate);

/**
 * GET /api/bonus-rules
 * List all bonus rules
 */
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const bonusRules = await prisma.bonusRule.findMany({
            orderBy: { profitThresholdMin: 'asc' }
        });

        res.json(bonusRules);
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/bonus-rules
 * Create a new bonus rule (Admin only)
 */
router.post('/', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            ruleName,
            description,
            profitThresholdMin,
            profitThresholdMax,
            standardRatio
        } = req.body;

        if (!ruleName || standardRatio === undefined) {
            throw new AppError('Rule name and standard ratio are required', 400);
        }

        const bonusRule = await prisma.bonusRule.create({
            data: {
                ruleName,
                description,
                profitThresholdMin: profitThresholdMin ? parseFloat(profitThresholdMin) : null,
                profitThresholdMax: profitThresholdMax ? parseFloat(profitThresholdMax) : null,
                standardRatio: parseFloat(standardRatio)
            }
        });

        res.status(201).json(bonusRule);
    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/bonus-rules/:id
 * Update a bonus rule (Admin only)
 */
router.put('/:id', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const {
            ruleName,
            description,
            profitThresholdMin,
            profitThresholdMax,
            standardRatio,
            isActive
        } = req.body;

        const bonusRule = await prisma.bonusRule.update({
            where: { id },
            data: {
                ruleName,
                description,
                profitThresholdMin: profitThresholdMin ? parseFloat(profitThresholdMin) : undefined,
                profitThresholdMax: profitThresholdMax ? parseFloat(profitThresholdMax) : undefined,
                standardRatio: standardRatio ? parseFloat(standardRatio) : undefined,
                isActive
            }
        });

        res.json(bonusRule);
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/bonus-rules/:id
 * Delete a bonus rule (Admin only)
 */
router.delete('/:id', authorize('ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        await prisma.bonusRule.delete({ where: { id } });

        res.json({ message: 'Bonus rule deleted successfully' });
    } catch (error) {
        next(error);
    }
});

export default router;
