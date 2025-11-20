import { PrismaClient, SettlementType } from '@prisma/client';
import { CalculationService } from './calculationService';

const prisma = new PrismaClient();

export class SettlementService {
    /**
     * Lock settlement for a contract
     * This freezes the current profit and bonus metrics
     */
    static async lockSettlement(
        contractId: string,
        userId: string,
        settlementType: SettlementType = 'FINAL'
    ): Promise<void> {
        const contract = await prisma.contract.findUnique({
            where: { id: contractId }
        });

        if (!contract) {
            throw new Error(`Contract not found: ${contractId}`);
        }

        // Prevent double-settlement
        if (contract.isSettled) {
            throw new Error('Contract is already settled');
        }

        // Calculate current metrics
        const metrics = await CalculationService.calculateAllMetrics(contractId);

        // Create settlement record with snapshot
        await prisma.settlement.create({
            data: {
                contractId: contractId,
                settlementType: settlementType,
                snapshotRBase: metrics.rBase,
                snapshotNetProfit: metrics.contractNetProfit,
                snapshotCompanyBonus: metrics.companyBonus,
                snapshotEmployeeBonus: metrics.employeeBonus,
                settledAt: new Date(),
                settledByUserId: userId
            }
        });

        // Update contract with locked fields
        await prisma.contract.update({
            where: { id: contractId },
            data: {
                isSettled: true,
                lockedNetProfit: metrics.contractNetProfit,
                lockedCompanyBonus: metrics.companyBonus,
                lockedEmployeeBonus: metrics.employeeBonus,
                settledAt: new Date(),
                settledByUserId: userId,
                status: 'SETTLED' // Transition to SETTLED state
            }
        });

        // Create Settlement Audit Task
        await prisma.task.create({
            data: {
                taskType: 'SETTLEMENT_AUDIT',
                title: `結算審核: ${contract.contractNumber}`,
                description: `請審核合約 ${contract.name} 的結算報告。`,
                status: 'PENDING',
                contractId: contractId,
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Due in 7 days
            }
        });

        console.log(`✅ Contract ${contractId} settled by user ${userId}`);
    }

    /**
     * Unlock settlement for a contract (Admin only)
     * This allows re-calculation and editing
     */
    static async unlockSettlement(
        contractId: string,
        adminUserId: string,
        reason: string
    ): Promise<void> {
        const contract = await prisma.contract.findUnique({
            where: { id: contractId }
        });

        if (!contract) {
            throw new Error(`Contract not found: ${contractId}`);
        }

        if (!contract.isSettled) {
            throw new Error('Contract is not settled');
        }

        // Find the most recent settlement
        const settlement = await prisma.settlement.findFirst({
            where: { contractId: contractId },
            orderBy: { settledAt: 'desc' }
        });

        if (settlement) {
            // Update settlement record with unlock information
            await prisma.settlement.update({
                where: { id: settlement.id },
                data: {
                    unlockedAt: new Date(),
                    unlockedByUserId: adminUserId,
                    unlockReason: reason
                }
            });
        }

        // Clear locked fields and reset status
        await prisma.contract.update({
            where: { id: contractId },
            data: {
                isSettled: false,
                lockedNetProfit: null,
                lockedCompanyBonus: null,
                lockedEmployeeBonus: null,
                settledAt: null,
                settledByUserId: null,
                status: 'CLOSED' // Return to CLOSED state
            }
        });

        console.log(`🔓 Contract ${contractId} unlocked by admin ${adminUserId}. Reason: ${reason}`);
    }

    /**
     * Get settlement history for a contract
     */
    static async getSettlementHistory(contractId: string) {
        return await prisma.settlement.findMany({
            where: { contractId: contractId },
            include: {
                settledBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true
                    }
                },
                unlockedBy: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true
                    }
                }
            },
            orderBy: { settledAt: 'desc' }
        });
    }
}
