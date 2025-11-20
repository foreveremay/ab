import { PrismaClient, Contract, Transaction, BonusRule } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

export interface ContractMetrics {
    rBase: number;
    totalIncome: number;
    totalExpense: number;
    unallocatedGrossProfit: number;
    unallocatedNetProfit: number;
    contractGrossProfit: number;
    contractNetProfit: number;
    bonusPool: number;
    standardAllocationRatio: number;
    actualAllocationRatio: number;
    companyBonus: number;
    employeeBonus: number;
    health: 'GREEN' | 'YELLOW' | 'RED';
}

export class CalculationService {
    /**
     * Calculate R_Base: min(contract_total, sum of all positive income)
     * Refunds (negative income) reduce the total income
     */
    static calculateRBase(contract: Contract, transactions: Transaction[]): number {
        const incomeTransactions = transactions.filter(
            t => t.transactionType === 'INCOME' || t.transactionType === 'REFUND'
        );

        const totalIncome = incomeTransactions.reduce(
            (sum, t) => sum + Number(t.amount),
            0
        );

        return Math.min(Number(contract.contractTotal), Math.max(0, totalIncome));
    }

    /**
     * Calculate total income (including refunds as negative)
     */
    static calculateTotalIncome(transactions: Transaction[]): number {
        const incomeTransactions = transactions.filter(
            t => t.transactionType === 'INCOME' || t.transactionType === 'REFUND'
        );

        return incomeTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
    }

    /**
     * Calculate total expenses
     */
    static calculateTotalExpense(transactions: Transaction[]): number {
        const expenseTransactions = transactions.filter(
            t => t.transactionType === 'EXPENSE'
        );

        return expenseTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
    }

    /**
     * Unallocated Gross Profit = R_Base - Direct Costs
     * For simplicity, we'll treat all expenses as costs
     * In a real system, you might categorize expenses as "direct" vs "allocated"
     */
    static calculateUnallocatedGrossProfit(rBase: number, totalExpense: number): number {
        return rBase - totalExpense;
    }

    /**
     * Unallocated Net Profit = Unallocated Gross Profit - Allocated Costs
     * For now, same as gross profit (no separate allocation logic yet)
     */
    static calculateUnallocatedNetProfit(unallocatedGrossProfit: number): number {
        return unallocatedGrossProfit;
    }

    /**
     * Contract Gross Profit = R_Base - All Direct Costs
     * Same as unallocated gross profit for now
     */
    static calculateContractGrossProfit(rBase: number, totalExpense: number): number {
        return rBase - totalExpense;
    }

    /**
     * Contract Net Profit = Contract Gross Profit - Allocated Overhead
     * For now, same as gross profit
     */
    static calculateContractNetProfit(contractGrossProfit: number): number {
        return contractGrossProfit;
    }

    /**
     * Calculate Bonus Pool from Net Profit
     * Simple version: bonus pool = net profit if positive, 0 otherwise
     */
    static calculateBonusPool(netProfit: number): number {
        return Math.max(0, netProfit);
    }

    /**
     * Get Standard Allocation Ratio based on bonus rules and profit threshold
     */
    static async getStandardAllocationRatio(netProfit: number): Promise<number> {
        const bonusRules = await prisma.bonusRule.findMany({
            where: { isActive: true },
            orderBy: { profitThresholdMin: 'asc' }
        });

        // Find the matching rule based on profit thresholds
        for (const rule of bonusRules) {
            const min = rule.profitThresholdMin ? Number(rule.profitThresholdMin) : -Infinity;
            const max = rule.profitThresholdMax ? Number(rule.profitThresholdMax) : Infinity;

            if (netProfit >= min && netProfit < max) {
                return Number(rule.standardRatio);
            }
        }

        // Default ratio if no rule matches
        return 0.30; // 30% default
    }

    /**
     * Calculate Actual Allocation Ratio
     * This represents the actual % of bonus pool allocated to employees
     * For implementation, we'll use the standard ratio initially
     * In real system, this could be manually adjusted
     */
    static calculateActualAllocationRatio(standardRatio: number): number {
        return standardRatio;
    }

    /**
     * Calculate Company Bonus
     * Company gets (1 - actual_allocation_ratio) * bonus_pool
     */
    static calculateCompanyBonus(bonusPool: number, actualAllocationRatio: number): number {
        return bonusPool * (1 - actualAllocationRatio);
    }

    /**
     * Calculate Employee Bonus
     * Employee gets actual_allocation_ratio * bonus_pool
     */
    static calculateEmployeeBonus(bonusPool: number, actualAllocationRatio: number): number {
        return bonusPool * actualAllocationRatio;
    }

    /**
     * Calculate Health Indicator based on net profit
     * GREEN: Net profit > 0 and good margin
     * YELLOW: Net profit > 0 but low margin OR approaching break-even
     * RED: Net profit <= 0 (loss)
     */
    static calculateHealthIndicator(
        netProfit: number,
        rBase: number
    ): 'GREEN' | 'YELLOW' | 'RED' {
        if (netProfit <= 0) {
            return 'RED';
        }

        // Calculate profit margin
        const profitMargin = rBase > 0 ? netProfit / rBase : 0;

        if (profitMargin >= 0.2) {
            // 20%+ margin
            return 'GREEN';
        } else if (profitMargin >= 0.05) {
            // 5-20% margin
            return 'YELLOW';
        } else {
            // < 5% margin
            return 'RED';
        }
    }

    /**
     * Main orchestration method: Calculate all metrics for a contract
     */
    static async calculateAllMetrics(contractId: string): Promise<ContractMetrics> {
        // Fetch contract and transactions
        const contract = await prisma.contract.findUnique({
            where: { id: contractId },
            include: {
                transactions: true
            }
        });

        if (!contract) {
            throw new Error(`Contract not found: ${contractId}`);
        }

        const transactions = contract.transactions;

        // Calculate base metrics
        const rBase = this.calculateRBase(contract, transactions);
        const totalIncome = this.calculateTotalIncome(transactions);
        const totalExpense = this.calculateTotalExpense(transactions);

        // Calculate profit metrics
        const unallocatedGrossProfit = this.calculateUnallocatedGrossProfit(rBase, totalExpense);
        const unallocatedNetProfit = this.calculateUnallocatedNetProfit(unallocatedGrossProfit);
        const contractGrossProfit = this.calculateContractGrossProfit(rBase, totalExpense);
        const contractNetProfit = this.calculateContractNetProfit(contractGrossProfit);

        // Calculate bonus metrics
        const bonusPool = this.calculateBonusPool(contractNetProfit);
        const standardAllocationRatio = await this.getStandardAllocationRatio(contractNetProfit);
        const actualAllocationRatio = this.calculateActualAllocationRatio(standardAllocationRatio);
        const companyBonus = this.calculateCompanyBonus(bonusPool, actualAllocationRatio);
        const employeeBonus = this.calculateEmployeeBonus(bonusPool, actualAllocationRatio);

        // Calculate health
        const health = this.calculateHealthIndicator(contractNetProfit, rBase);

        return {
            rBase,
            totalIncome,
            totalExpense,
            unallocatedGrossProfit,
            unallocatedNetProfit,
            contractGrossProfit,
            contractNetProfit,
            bonusPool,
            standardAllocationRatio,
            actualAllocationRatio,
            companyBonus,
            employeeBonus,
            health
        };
    }

    /**
     * Update contract with calculated metrics
     * NOTE: This does NOT update locked fields if contract is settled
     */
    static async updateContractMetrics(contractId: string): Promise<void> {
        const contract = await prisma.contract.findUnique({
            where: { id: contractId }
        });

        if (!contract) {
            throw new Error(`Contract not found: ${contractId}`);
        }

        const metrics = await this.calculateAllMetrics(contractId);

        // Prepare update data
        const updateData: any = {
            rBase: metrics.rBase,
            totalIncome: metrics.totalIncome,
            totalExpense: metrics.totalExpense,
            unallocatedGrossProfit: metrics.unallocatedGrossProfit,
            unallocatedNetProfit: metrics.unallocatedNetProfit,
            contractGrossProfit: metrics.contractGrossProfit,
            contractNetProfit: metrics.contractNetProfit,
            bonusPool: metrics.bonusPool,
            standardAllocationRatio: metrics.standardAllocationRatio,
            actualAllocationRatio: metrics.actualAllocationRatio,
            companyBonus: metrics.companyBonus,
            employeeBonus: metrics.employeeBonus,
            health: metrics.health
        };

        // IMPORTANT: Do NOT update locked fields if contract is settled
        // Locked fields remain frozen even if new transactions are added
        // Only unlock by admin can clear locked fields

        await prisma.contract.update({
            where: { id: contractId },
            data: updateData
        });
    }
}
