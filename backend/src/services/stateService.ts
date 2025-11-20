import { PrismaClient, ContractStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class StateService {
    /**
     * Valid state transitions for contracts
     */
    private static readonly VALID_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
        DRAFT: ['PENDING'],
        PENDING: ['ACTIVE', 'DRAFT'],
        ACTIVE: ['CLOSED'],
        CLOSED: ['SETTLED', 'ACTIVE'],
        SETTLED: [] // No transitions from SETTLED (must unlock first)
    };

    /**
     * Check if a state transition is valid
     */
    static isValidTransition(from: ContractStatus, to: ContractStatus): boolean {
        return this.VALID_TRANSITIONS[from]?.includes(to) ?? false;
    }

    /**
     * Transition contract to a new state
     * Automatically creates tasks based on transition type
     */
    static async transitionState(
        contractId: string,
        newStatus: ContractStatus,
        userId: string
    ): Promise<void> {
        const contract = await prisma.contract.findUnique({
            where: { id: contractId }
        });

        if (!contract) {
            throw new Error(`Contract not found: ${contractId}`);
        }

        // Check if transition is valid
        if (!this.isValidTransition(contract.status, newStatus)) {
            throw new Error(
                `Invalid state transition from ${contract.status} to ${newStatus}`
            );
        }

        // Prevent transition if contract is settled
        if (contract.isSettled && newStatus !== contract.status) {
            throw new Error('Cannot transition a settled contract. Please unlock first.');
        }

        // Perform the transition
        await prisma.contract.update({
            where: { id: contractId },
            data: { status: newStatus }
        });

        // Create tasks based on transition
        await this.createTransitionTasks(contractId, contract.status, newStatus, userId);
    }

    /**
     * Create tasks when transitioning between states
     */
    private static async createTransitionTasks(
        contractId: string,
        fromStatus: ContractStatus,
        toStatus: ContractStatus,
        userId: string
    ): Promise<void> {
        // ACTIVE → CLOSED: Create settlement audit task
        if (fromStatus === 'ACTIVE' && toStatus === 'CLOSED') {
            await prisma.task.create({
                data: {
                    taskType: 'SETTLEMENT_AUDIT',
                    title: 'Review and Settle Contract',
                    description: 'Review contract financials and complete settlement if accurate.',
                    status: 'PENDING',
                    contractId: contractId,
                    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
                }
            });
        }

        // DRAFT → PENDING: Create review task (optional)
        if (fromStatus === 'DRAFT' && toStatus === 'PENDING') {
            await prisma.task.create({
                data: {
                    taskType: 'CUSTOM',
                    title: 'Review Contract Before Activation',
                    description: 'Review contract details before activating.',
                    status: 'PENDING',
                    contractId: contractId,
                    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
                }
            });
        }
    }

    /**
     * Get allowed next states for a contract
     */
    static getAllowedNextStates(currentStatus: ContractStatus, isSettled: boolean): ContractStatus[] {
        if (isSettled) {
            return []; // No transitions allowed when settled
        }
        return this.VALID_TRANSITIONS[currentStatus] || [];
    }
}
