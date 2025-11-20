import request from 'supertest';
import express from 'express';
import transactionRoutes from './transaction.routes';
import { PrismaClient } from '@prisma/client';

// Mock Prisma
const mockPrisma = {
    transaction: {
        findMany: jest.fn(),
        count: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    contract: {
        findUnique: jest.fn(),
        update: jest.fn(),
    },
    bonusRule: {
        findMany: jest.fn(),
    }
};

// Mock CalculationService
jest.mock('../services/calculationService', () => ({
    CalculationService: {
        updateContractMetrics: jest.fn(),
    },
}));

// Mock Auth Middleware
jest.mock('../middleware/auth', () => ({
    authenticate: (req: any, res: any, next: any) => {
        req.user = { id: 'user-1', role: 'ADMIN' };
        next();
    },
}));

// Setup Express App
const app = express();
app.use(express.json());
app.use('/api/transactions', transactionRoutes);

// Mock Prisma Client
jest.mock('@prisma/client', () => ({
    PrismaClient: jest.fn(() => mockPrisma),
}));

describe('Transaction Routes', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/transactions', () => {
        it('should return a list of transactions', async () => {
            const mockTransactions = [
                { id: '1', amount: 100, description: 'Test' },
                { id: '2', amount: 200, description: 'Test 2' },
            ];
            (mockPrisma.transaction.findMany as jest.Mock).mockResolvedValue(mockTransactions);
            (mockPrisma.transaction.count as jest.Mock).mockResolvedValue(2);

            const res = await request(app).get('/api/transactions');

            expect(res.status).toBe(200);
            expect(res.body.transactions).toHaveLength(2);
            expect(res.body.pagination.total).toBe(2);
        });

        it('should filter by contractId', async () => {
            (mockPrisma.transaction.findMany as jest.Mock).mockResolvedValue([]);
            (mockPrisma.transaction.count as jest.Mock).mockResolvedValue(0);

            await request(app).get('/api/transactions?contractId=123');

            expect(mockPrisma.transaction.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({ contractId: '123' })
                })
            );
        });
    });

    describe('POST /api/transactions', () => {
        it('should create a new transaction', async () => {
            const newTransaction = {
                contractId: 'contract-1',
                transactionDate: '2023-01-01',
                description: 'New Income',
                transactionType: 'INCOME',
                amount: 1000,
                category: 'Sales'
            };

            (mockPrisma.contract.findUnique as jest.Mock).mockResolvedValue({ id: 'contract-1' });
            (mockPrisma.transaction.create as jest.Mock).mockResolvedValue({ ...newTransaction, id: 'trans-1' });

            const res = await request(app)
                .post('/api/transactions')
                .send(newTransaction);

            expect(res.status).toBe(201);
            expect(res.body.id).toBe('trans-1');
            expect(mockPrisma.transaction.create).toHaveBeenCalled();
        });

        it('should return 400 if required fields are missing', async () => {
            const res = await request(app)
                .post('/api/transactions')
                .send({ description: 'Missing fields' });

            expect(res.status).toBe(400); // Assuming error handler returns 500 or 400 depending on implementation, but route throws 400
        });
    });
});
