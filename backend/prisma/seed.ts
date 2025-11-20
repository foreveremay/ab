import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create default admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@solobusiness.com' },
        update: {},
        create: {
            email: 'admin@solobusiness.com',
            passwordHash: hashedPassword,
            fullName: 'Admin User',
            role: 'ADMIN'
        }
    });

    console.log('✅ Created admin user:', admin.email);

    // Create a regular user
    const userPassword = await bcrypt.hash('user123', 10);

    const user = await prisma.user.upsert({
        where: { email: 'user@solobusiness.com' },
        update: {},
        create: {
            email: 'user@solobusiness.com',
            passwordHash: userPassword,
            fullName: 'Regular User',
            role: 'USER'
        }
    });

    console.log('✅ Created regular user:', user.email);

    // Create default bonus rules
    const defaultRule = await prisma.bonusRule.upsert({
        where: { id: 'default-bonus-rule' },
        update: {},
        create: {
            id: 'default-bonus-rule',
            ruleName: 'Standard Bonus Rule',
            description: 'Default 30% employee allocation for all profit levels',
            profitThresholdMin: 0,
            profitThresholdMax: null, // Infinity
            standardRatio: 0.30,
            isActive: true
        }
    });

    console.log('✅ Created default bonus rule:', defaultRule.ruleName);

    // Create sample contract (optional)
    const sampleContract = await prisma.contract.create({
        data: {
            contractNumber: 'C-2025-001',
            name: 'Sample Web Development Project',
            clientName: 'ABC Corporation',
            description: 'Full-stack web application development',
            contractTotal: 100000,
            status: 'ACTIVE',
            createdByUserId: admin.id
        }
    });

    console.log('✅ Created sample contract:', sampleContract.contractNumber);

    // Create sample transactions
    const incomeTransaction = await prisma.transaction.create({
        data: {
            contractId: sampleContract.id,
            transactionDate: new Date('2025-01-15'),
            description: 'Initial payment - 50% upfront',
            transactionType: 'INCOME',
            amount: 50000,
            category: 'Payment',
            createdByUserId: admin.id
        }
    });

    const expenseTransaction = await prisma.transaction.create({
        data: {
            contractId: sampleContract.id,
            transactionDate: new Date('2025-01-20'),
            description: 'Server hosting costs',
            transactionType: 'EXPENSE',
            amount: 5000,
            category: 'Infrastructure',
            createdByUserId: admin.id
        }
    });

    console.log('✅ Created sample transactions:', incomeTransaction.id, expenseTransaction.id);


    console.log('\n✨ Seeding completed!');
    console.log('\n📧 Login credentials:');
    console.log('   Admin: admin@solobusiness.com / admin123');
    console.log('   User:  user@solobusiness.com / user123');
}

main()
    .catch((e) => {
        console.error('❌ Seeding error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
