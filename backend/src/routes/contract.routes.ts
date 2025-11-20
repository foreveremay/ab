import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';
import { CalculationService } from '../services/calculationService';
import { StateService } from '../services/stateService';
import { SettlementService } from '../services/settlementService';

const router = Router();
const prisma = new PrismaClient();

// All contract routes require authentication
router.use(authenticate);

/**
 * GET /api/contracts
 * List all contracts with filters and pagination
 */
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            status,
            health,
            search,
            page = '1',
            limit = '50'
        } = req.query;

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        // Build where clause
        const where: any = {};

        if (status) {
            where.status = status;
        }

        if (health) {
            where.health = health;
        }

        if (search) {
            where.OR = [
                { contractNumber: { contains: search as string, mode: 'insensitive' } },
                { name: { contains: search as string, mode: 'insensitive' } },
                { clientName: { contains: search as string, mode: 'insensitive' } }
            ];
        }

        // Fetch contracts
        const [contracts, total] = await Promise.all([
            prisma.contract.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    contractNumber: true,
                    name: true,
                    clientName: true,
                    contractTotal: true,
                    status: true,
                    health: true,
                    contractNetProfit: true,
                    isSettled: true,
                    lockedNetProfit: true,
                    createdAt: true
                }
            }),
            prisma.contract.count({ where })
        ]);

        res.json({
            contracts,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum)
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/contracts/:id
 * Get contract details with calculated metrics
 */
router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const contract = await prisma.contract.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: { id: true, email: true, fullName: true }
                },
                settledBy: {
                    select: { id: true, email: true, fullName: true }
                }
            }
        });

        if (!contract) {
            throw new AppError('Contract not found', 404);
        }

        // Calculate live metrics
        const metrics = await CalculationService.calculateAllMetrics(id);

        // Get settlement history
        const settlements = await SettlementService.getSettlementHistory(id);

        res.json({
            contract,
            metrics,
            settlements
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/contracts
 * Create a new contract
 */
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            contractNumber,
            name,
            clientName,
            description,
            contractTotal,
            requiresPeriodicSettlement
        } = req.body;

        if (!contractNumber || !name || !clientName || !contractTotal) {
            throw new AppError('Missing required fields', 400);
        }

        const contract = await prisma.contract.create({
            data: {
                contractNumber,
                name,
                clientName,
                description,
                contractTotal: parseFloat(contractTotal),
                requiresPeriodicSettlement: requiresPeriodicSettlement || false,
                createdByUserId: req.user!.id,
                status: 'DRAFT'
            }
        });

        res.status(201).json(contract);
    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/contracts/:id
 * Update contract
 */
router.put('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const {
            name,
            clientName,
            description,
            contractTotal,
            requiresPeriodicSettlement
        } = req.body;

        const contract = await prisma.contract.findUnique({ where: { id } });

        if (!contract) {
            throw new AppError('Contract not found', 404);
        }

        if (contract.isSettled) {
            throw new AppError('Cannot update a settled contract', 400);
        }

        const updated = await prisma.contract.update({
            where: { id },
            data: {
                name,
                clientName,
                description,
                contractTotal: contractTotal ? parseFloat(contractTotal) : undefined,
                requiresPeriodicSettlement
            }
        });

        // Recalculate metrics
        await CalculationService.updateContractMetrics(id);

        res.json(updated);
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/contracts/:id
 * Delete contract (only if not settled)
 */
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const contract = await prisma.contract.findUnique({ where: { id } });

        if (!contract) {
            throw new AppError('Contract not found', 404);
        }

        if (contract.isSettled) {
            throw new AppError('Cannot delete a settled contract', 400);
        }

        await prisma.contract.delete({ where: { id } });

        res.json({ message: 'Contract deleted successfully' });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/contracts/:id/transition
 * Transition contract state
 */
router.post('/:id/transition', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { newStatus } = req.body;

        if (!newStatus) {
            throw new AppError('newStatus is required', 400);
        }

        await StateService.transitionState(id, newStatus, req.user!.id);

        const updatedContract = await prisma.contract.findUnique({
            where: { id }
        });

        res.json(updatedContract);
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/contracts/:id/settle
 * Lock settlement for contract
 */
router.post('/:id/settle', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { settlementType = 'FINAL' } = req.body;

        await SettlementService.lockSettlement(id, req.user!.id, settlementType);

        const contract = await prisma.contract.findUnique({
            where: { id }
        });

        res.json({
            message: 'Contract settled successfully',
            contract
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/contracts/:id/unlock
 * Unlock settlement (Admin only)
 */
router.post(
    '/:id/unlock',
    authorize('ADMIN'),
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { reason } = req.body;

            if (!reason) {
                throw new AppError('Unlock reason is required', 400);
            }

            await SettlementService.unlockSettlement(id, req.user!.id, reason);

            const contract = await prisma.contract.findUnique({
                where: { id }
            });

            res.json({
                message: 'Contract unlocked successfully',
                contract
            });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
