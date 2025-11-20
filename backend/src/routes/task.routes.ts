import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest, authenticate } from '../middleware/auth';
import { SettlementService } from '../services/settlementService';

const router = Router();
const prisma = new PrismaClient();

// All task routes require authentication
router.use(authenticate);

/**
 * GET /api/tasks
 * List all tasks with filters
 */
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            status,
            taskType,
            contractId,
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

        if (taskType) {
            where.taskType = taskType;
        }

        if (contractId) {
            where.contractId = contractId;
        }

        const [tasks, total] = await Promise.all([
            prisma.task.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: [
                    { status: 'asc' }, // Pending first
                    { dueDate: 'asc' }
                ],
                include: {
                    contract: {
                        select: {
                            id: true,
                            contractNumber: true,
                            name: true,
                            clientName: true
                        }
                    },
                    completedBy: {
                        select: {
                            id: true,
                            email: true,
                            fullName: true
                        }
                    }
                }
            }),
            prisma.task.count({ where })
        ]);

        res.json({
            tasks,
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
 * GET /api/tasks/:id
 * Get task details
 */
router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                contract: true,
                completedBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true
                    }
                }
            }
        });

        if (!task) {
            throw new AppError('Task not found', 404);
        }

        res.json(task);
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/tasks
 * Create a new task
 */
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            taskType,
            title,
            description,
            contractId,
            dueDate
        } = req.body;

        if (!taskType || !title) {
            throw new AppError('Task type and title are required', 400);
        }

        const task = await prisma.task.create({
            data: {
                taskType,
                title,
                description,
                contractId,
                dueDate: dueDate ? new Date(dueDate) : null
            }
        });

        res.status(201).json(task);
    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/tasks/:id/complete
 * Mark task as completed
 */
router.put('/:id/complete', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const task = await prisma.task.findUnique({
            where: { id }
        });

        if (!task) {
            throw new AppError('Task not found', 404);
        }

        if (task.status === 'COMPLETED') {
            throw new AppError('Task is already completed', 400);
        }

        // Complete the task
        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                completedAt: new Date(),
                completedByUserId: req.user!.id
            }
        });

        // Special handling: If this is a SETTLEMENT_AUDIT task, trigger settlement
        if (task.taskType === 'SETTLEMENT_AUDIT' && task.contractId) {
            await SettlementService.lockSettlement(
                task.contractId,
                req.user!.id,
                'FINAL'
            );
        }

        res.json(updatedTask);
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const task = await prisma.task.findUnique({ where: { id } });

        if (!task) {
            throw new AppError('Task not found', 404);
        }

        await prisma.task.delete({ where: { id } });

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        next(error);
    }
});

export default router;
