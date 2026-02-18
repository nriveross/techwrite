import { hash } from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const company = await prisma.company.create({ data: { name: 'Demo Foods' } });
  const site = await prisma.site.create({ data: { companyId: company.id, name: 'Sede Centro', location: 'CDMX' } });

  const admin = await prisma.user.create({
    data: {
      companyId: company.id,
      name: 'Ana Calidad',
      email: 'ana@demofoods.com',
      passwordHash: await hash('demo1234', 10),
      role: 'quality_manager'
    }
  });

  const operator = await prisma.user.create({
    data: {
      companyId: company.id,
      name: 'Luis Operador',
      email: 'luis@demofoods.com',
      passwordHash: await hash('demo1234', 10),
      role: 'operator'
    }
  });

  await prisma.userSite.createMany({ data: [{ userId: admin.id, siteId: site.id }, { userId: operator.id, siteId: site.id }] });

  const categories = ['temperaturas', 'limpieza', 'proveedores', 'capacitación', 'mantenimiento'];
  await prisma.evidence.createMany({
    data: categories.map((category, idx) => ({
      companyId: company.id,
      siteId: site.id,
      uploaderId: admin.id,
      filename: `evidencia-${idx + 1}.pdf`,
      mimeType: 'application/pdf',
      storageKey: `demo/${idx + 1}.pdf`,
      documentDate: new Date(Date.now() - idx * 86400000),
      category,
      area: 'cocina fría',
      responsible: 'Ana Calidad',
      extractedText: `Registro interno de ${category} para auditoría.`
    }))
  });

  console.log('Seed completed', { companyId: company.id, siteId: site.id });
}

main().finally(async () => prisma.$disconnect());
