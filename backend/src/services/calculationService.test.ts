import { CalculationService } from './calculationService';
import { Contract, Transaction } from '@prisma/client';

describe('CalculationService', () => {
    const mockContract = {
        id: 'contract-1',
        contractTotal: new Decimal(10000),
    } as unknown as Contract;

    const mockTransactions = [
        { transactionType: 'INCOME', amount: new Decimal(5000) },
        { transactionType: 'INCOME', amount: new Decimal(2000) },
        { transactionType: 'EXPENSE', amount: new Decimal(1000) },
        { transactionType: 'REFUND', amount: new Decimal(-500) },
    ] as unknown as Transaction[];

    // Mock Decimal for tests since Prisma returns Decimal objects
    // But in our service we cast to Number() immediately, so passing numbers/strings works for input if we mock the type
    // However, to be safe and match Prisma types, we should use a mock or just simple objects if the service handles it.
    // The service uses Number(t.amount), so we can pass objects with toString or just numbers if we cast.
    // Let's use simple objects that look like Decimals for the purpose of these tests.
    const Decimal = (value: number) => ({
        toNumber: () => value,
        toString: () => value.toString(),
        valueOf: () => value
    });

    describe('calculateTotalIncome', () => {
        it('should sum all INCOME and REFUND transactions', () => {
            const transactions = [
                { transactionType: 'INCOME', amount: 5000 },
                { transactionType: 'INCOME', amount: 2000 },
                { transactionType: 'EXPENSE', amount: 1000 }, // Should be ignored
                { transactionType: 'REFUND', amount: -500 },
            ] as any[];

            const result = CalculationService.calculateTotalIncome(transactions);
            expect(result).toBe(6500); // 5000 + 2000 - 500
        });

        it('should return 0 if no income transactions', () => {
            const transactions = [
                { transactionType: 'EXPENSE', amount: 1000 },
            ] as any[];

            const result = CalculationService.calculateTotalIncome(transactions);
            expect(result).toBe(0);
        });
    });

    describe('calculateTotalExpense', () => {
        it('should sum all EXPENSE transactions', () => {
            const transactions = [
                { transactionType: 'INCOME', amount: 5000 },
                { transactionType: 'EXPENSE', amount: 1000 },
                { transactionType: 'EXPENSE', amount: 500 },
            ] as any[];

            const result = CalculationService.calculateTotalExpense(transactions);
            expect(result).toBe(1500);
        });
    });

    describe('calculateRBase', () => {
        it('should be equal to total income if less than contract total', () => {
            const contract = { contractTotal: 10000 } as any;
            const transactions = [
                { transactionType: 'INCOME', amount: 5000 },
            ] as any[];

            const result = CalculationService.calculateRBase(contract, transactions);
            expect(result).toBe(5000);
        });

        it('should be capped at contract total', () => {
            const contract = { contractTotal: 5000 } as any;
            const transactions = [
                { transactionType: 'INCOME', amount: 6000 },
            ] as any[];

            const result = CalculationService.calculateRBase(contract, transactions);
            expect(result).toBe(5000);
        });

        it('should handle refunds correctly', () => {
            const contract = { contractTotal: 10000 } as any;
            const transactions = [
                { transactionType: 'INCOME', amount: 5000 },
                { transactionType: 'REFUND', amount: -1000 },
            ] as any[];

            const result = CalculationService.calculateRBase(contract, transactions);
            expect(result).toBe(4000);
        });
    });

    describe('calculateUnallocatedGrossProfit', () => {
        it('should subtract expenses from R_Base', () => {
            const rBase = 5000;
            const totalExpense = 1000;
            const result = CalculationService.calculateUnallocatedGrossProfit(rBase, totalExpense);
            expect(result).toBe(4000);
        });
    });

    describe('calculateBonusPool', () => {
        it('should be equal to net profit if positive', () => {
            const result = CalculationService.calculateBonusPool(5000);
            expect(result).toBe(5000);
        });

        it('should be 0 if net profit is negative', () => {
            const result = CalculationService.calculateBonusPool(-1000);
            expect(result).toBe(0);
        });
    });

    describe('calculateHealthIndicator', () => {
        it('should be RED if net profit is negative', () => {
            const result = CalculationService.calculateHealthIndicator(-100, 1000);
            expect(result).toBe('RED');
        });

        it('should be RED if margin is less than 5%', () => {
            // 40 / 1000 = 4%
            const result = CalculationService.calculateHealthIndicator(40, 1000);
            expect(result).toBe('RED');
        });

        it('should be YELLOW if margin is between 5% and 20%', () => {
            // 100 / 1000 = 10%
            const result = CalculationService.calculateHealthIndicator(100, 1000);
            expect(result).toBe('YELLOW');
        });

        it('should be GREEN if margin is 20% or more', () => {
            // 200 / 1000 = 20%
            const result = CalculationService.calculateHealthIndicator(200, 1000);
            expect(result).toBe('GREEN');
        });
    });
});
