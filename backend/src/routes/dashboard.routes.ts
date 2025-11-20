import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// All dashboard routes require authentication
router.use(authenticate);

/**
 * GET /api/dashboard/summary
 * Get overall KPIs
 */
router.get('/summary', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { startDate, endDate } = req.query;

        // Build date filter if provided
        const dateFilter: any = {};
        if (startDate || endDate) {
            if (startDate) {
                dateFilter.gte = new Date(startDate as string);
            }
            if (endDate) {
                dateFilter.lte = new Date(endDate as string);
            }
        }

        // Get all contracts (optionally filtered by date)
        const whereClause: any = {};
        if (Object.keys(dateFilter).length > 0) {
            whereClause.createdAt = dateFilter;
        }

        const contracts = await prisma.contract.findMany({
            where: whereClause,
            select: {
                totalIncome: true,
                totalExpense: true,
                contractNetProfit: true,
                lockedNetProfit: true,
                isSettled: true
            }
        });

        // Calculate totals
        const totalRevenue = contracts.reduce((sum, c) => sum + Number(c.totalIncome), 0);
        const totalCosts = contracts.reduce((sum, c) => sum + Number(c.totalExpense), 0);

        // Use locked profit if settled, otherwise use live profit
        const totalNetProfit = contracts.reduce((sum, c) => {
            const profit = c.isSettled && c.lockedNetProfit
                ? Number(c.lockedNetProfit)
                : Number(c.contractNetProfit);
            return sum + profit;
        }, 0);

        // Get contract counts by status
        const statusDistribution = await prisma.contract.groupBy({
            by: ['status'],
            _count: { status: true }
        });

        // Get contract counts by health
        const healthDistribution = await prisma.contract.groupBy({
            by: ['health'],
            _count: { health: true }
        });

        // Get pending tasks count
        const pendingTasksCount = await prisma.task.count({
            where: { status: 'PENDING' }
        });

        res.json({
            totalRevenue,
            totalCosts,
            totalNetProfit,
            statusDistribution,
            healthDistribution,
            pendingTasksCount
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/dashboard/top-contracts
 * Get top N contracts by net profit
 */
router.get('/top-contracts', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { limit = '10' } = req.query;
        const limitNum = parseInt(limit as string);

        const topContracts = await prisma.contract.findMany({
            orderBy: { contractNetProfit: 'desc' },
            take: limitNum,
            select: {
                id: true,
                contractNumber: true,
                name: true,
                clientName: true,
                contractNetProfit: true,
                lockedNetProfit: true,
                isSettled: true,
                status: true,
                health: true
            }
        });

        res.json(topContracts);
    } catch (error) {
        next(error);
    }
});

export default router;
