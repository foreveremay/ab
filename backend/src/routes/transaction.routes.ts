import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest, authenticate } from '../middleware/auth';
import { CalculationService } from '../services/calculationService';

const router = Router();
const prisma = new PrismaClient();

// All transaction routes require authentication
router.use(authenticate);

/**
 * GET /api/transactions
 * List all transactions with filters
 */
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            contractId,
            transactionType,
            startDate,
            endDate,
            page = '1',
            limit = '100'
        } = req.query;

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        // Build where clause
        const where: any = {};

        if (contractId) {
            where.contractId = contractId;
        }

        if (transactionType) {
            where.transactionType = transactionType;
        }

        if (startDate || endDate) {
            where.transactionDate = {};
            if (startDate) {
                where.transactionDate.gte = new Date(startDate as string);
            }
            if (endDate) {
                where.transactionDate.lte = new Date(endDate as string);
            }
        }

        const [transactions, total] = await Promise.all([
            prisma.transaction.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: { transactionDate: 'desc' },
                include: {
                    contract: {
                        select: {
                            id: true,
                            contractNumber: true,
                            name: true
                        }
                    },
                    relatedContract: {
                        select: {
                            id: true,
                            contractNumber: true,
                            name: true
                        }
                    }
                }
            }),
            prisma.transaction.count({ where })
        ]);

        res.json({
            transactions,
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
 * GET /api/transactions/contract/:contractId
 * Get all transactions for a specific contract
 */
router.get('/contract/:contractId', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { contractId } = req.params;

        const transactions = await prisma.transaction.findMany({
            where: { contractId },
            orderBy: { transactionDate: 'desc' },
            include: {
                relatedContract: {
                    select: {
                        id: true,
                        contractNumber: true,
                        name: true
                    }
                }
            }
        });

        res.json(transactions);
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/transactions
 * Create a new transaction
 */
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            contractId,
            transactionDate,
            description,
            transactionType,
            amount,
            category,
            relatedContractId
        } = req.body;

        if (!contractId || !transactionDate || !transactionType || amount === undefined) {
            throw new AppError('Missing required fields', 400);
        }

        // Check if contract exists and is not settled
        const contract = await prisma.contract.findUnique({
            where: { id: contractId }
        });

        if (!contract) {
            throw new AppError('Contract not found', 404);
        }

        // Create transaction
        const transaction = await prisma.transaction.create({
            data: {
                contractId,
                transactionDate: new Date(transactionDate),
                description,
                transactionType,
                amount: parseFloat(amount),
                category,
                relatedContractId,
                createdByUserId: req.user!.id
            }
        });

        // Recalculate contract metrics
        await CalculationService.updateContractMetrics(contractId);

        // If this is a cross-contract transfer, update the related contract too
        if (relatedContractId) {
            await CalculationService.updateContractMetrics(relatedContractId);
        }

        res.status(201).json(transaction);
    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/transactions/:id
 * Update a transaction
 */
router.put('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const {
            transactionDate,
            description,
            transactionType,
            amount,
            category,
            relatedContractId
        } = req.body;

        const existingTransaction = await prisma.transaction.findUnique({
            where: { id },
            include: { contract: true }
        });

        if (!existingTransaction) {
            throw new AppError('Transaction not found', 404);
        }

        if (existingTransaction.contract.isSettled) {
            throw new AppError('Cannot modify transactions for a settled contract', 400);
        }

        const updated = await prisma.transaction.update({
            where: { id },
            data: {
                transactionDate: transactionDate ? new Date(transactionDate) : undefined,
                description,
                transactionType,
                amount: amount ? parseFloat(amount) : undefined,
                category,
                relatedContractId
            }
        });

        // Recalculate contract metrics
        await CalculationService.updateContractMetrics(existingTransaction.contractId);

        if (relatedContractId || existingTransaction.relatedContractId) {
            const contractToUpdate = relatedContractId || existingTransaction.relatedContractId;
            if (contractToUpdate) {
                await CalculationService.updateContractMetrics(contractToUpdate);
            }
        }

        res.json(updated);
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/transactions/:id
 * Delete a transaction
 */
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const transaction = await prisma.transaction.findUnique({
            where: { id },
            include: { contract: true }
        });

        if (!transaction) {
            throw new AppError('Transaction not found', 404);
        }

        if (transaction.contract.isSettled) {
            throw new AppError('Cannot delete transactions for a settled contract', 400);
        }

        const contractId = transaction.contractId;
        const relatedContractId = transaction.relatedContractId;

        await prisma.transaction.delete({ where: { id } });

        // Recalculate contract metrics
        await CalculationService.updateContractMetrics(contractId);

        if (relatedContractId) {
            await CalculationService.updateContractMetrics(relatedContractId);
        }

        res.json({ message: 'Transaction deleted successfully' });
    } catch (error) {
        next(error);
    }
});

export default router;
