import "dotenv/config";

import { faker } from "@faker-js/faker";
import { PrismaClient, DealStage, LeadSource, LeadStatus, Priority, QuoteStatus, Role, TaskType } from "@prisma/client";
import { hash } from "bcryptjs";
import { nanoid } from "nanoid";
import { addDays, addHours, subDays } from "date-fns";

const prisma = new PrismaClient();

const companySamples = [
  "Nusa Karya Digital",
  "Sinar Maju Logistik",
  "Garuda Tek Solusi",
  "Bumi Pangan Nusantara",
  "Arunika Konstruksi",
  "Mitra Energi Hijau",
  "Pilar Retail Indonesia",
  "Sagara Hospitality Group",
  "Bintang Otomasi",
  "Kreasi Jaya Properti",
  "Berkat Agro Sejahtera",
  "Katalis Data Nusantara"
];

const industries = [
  "Manufaktur",
  "Distribusi",
  "Perdagangan",
  "Konstruksi",
  "Logistik",
  "Teknologi",
  "Properti",
  "Kesehatan"
];

const leadNames = [
  "Rizky Pratama",
  "Nadia Putri",
  "Bagas Mahendra",
  "Aulia Sari",
  "Dimas Aditya",
  "Intan Permata",
  "Rafi Saputra",
  "Laila Rahman",
  "Andika Surya",
  "Maya Khairani",
  "Fajar Maulana",
  "Citra Handayani",
  "Ananda Wibowo",
  "Salsa Nuraini",
  "Yoga Prakoso",
  "Nabila Azzahra"
];

async function main() {
  console.log("Seeding database...");

  await prisma.publicToken.deleteMany();
  await prisma.quoteItem.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.task.deleteMany();
  await prisma.dealActivity.deleteMany();
  await prisma.dealTag.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.leadActivity.deleteMany();
  await prisma.leadNote.deleteMany();
  await prisma.leadTag.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.person.deleteMany();
  await prisma.company.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await hash("Demo12345!", 10);

  const [admin, manager, sales, viewer] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Admin Solvix",
        email: "admin@solvix.dev",
        role: Role.ADMIN,
        passwordHash
      }
    }),
    prisma.user.create({
      data: {
        name: "Manager Solvix",
        email: "manager@solvix.dev",
        role: Role.MANAGER,
        passwordHash
      }
    }),
    prisma.user.create({
      data: {
        name: "Sales Solvix",
        email: "sales@solvix.dev",
        role: Role.SALES,
        passwordHash
      }
    }),
    prisma.user.create({
      data: {
        name: "Viewer Solvix",
        email: "viewer@solvix.dev",
        role: Role.VIEWER,
        passwordHash
      }
    })
  ]);

  const owners = [admin, manager, sales, viewer];

  const tags = await Promise.all(
    ["Hot", "Enterprise", "Referral", "Need Follow-up", "Inbound", "Urgent", "Discount", "Upsell"].map((name) =>
      prisma.tag.create({ data: { name } })
    )
  );

  const companies = await Promise.all(
    Array.from({ length: 12 }).map((_, index) =>
      prisma.company.create({
        data: {
          name: companySamples[index] ?? `${faker.company.name()} Indonesia`,
          industry: faker.helpers.arrayElement(industries),
          address: faker.location.streetAddress(),
          website: `https://${faker.internet.domainName()}`,
          size: faker.helpers.arrayElement(["1-10", "11-50", "51-200", "201-500"])
        }
      })
    )
  );

  const people = await Promise.all(
    Array.from({ length: 20 }).map((_, index) => {
      const company = faker.helpers.arrayElement(companies);
      return prisma.person.create({
        data: {
          companyId: company.id,
          name: `${faker.helpers.arrayElement(leadNames)} ${faker.person.lastName()}`,
          role: faker.helpers.arrayElement(["Owner", "Director", "Procurement", "Marketing Lead", "Operation Manager"]),
          phone: `08${faker.string.numeric(10)}`,
          email: `contact${index + 1}@${company.name.toLowerCase().replace(/\s+/g, "")}.co.id`
        }
      });
    })
  );

  const leadSources = Object.values(LeadSource);
  const leadStatuses = Object.values(LeadStatus);
  const dealStages = [DealStage.NEW, DealStage.QUALIFIED, DealStage.PROPOSAL, DealStage.NEGOTIATION, DealStage.WON, DealStage.LOST];

  const leads = [];
  for (let i = 0; i < 50; i += 1) {
    const owner = faker.helpers.arrayElement([manager, sales]);
    const status = faker.helpers.arrayElement(leadStatuses);
    const lead = await prisma.lead.create({
      data: {
        name: `${faker.helpers.arrayElement(leadNames)} ${faker.person.lastName()}`,
        phone: `08${faker.string.numeric(10)}`,
        email: faker.datatype.boolean(0.8) ? faker.internet.email().toLowerCase() : null,
        source: faker.helpers.arrayElement(leadSources),
        status,
        ownerId: owner.id,
        notes: faker.helpers.arrayElement([
          "Tertarik paket implementasi Q2.",
          "Meminta proposal dengan skema tahunan.",
          "Perlu approval direksi minggu depan.",
          "Follow-up via WhatsApp lebih responsif."
        ]),
        nextFollowUpAt: addDays(new Date(), faker.number.int({ min: -4, max: 14 }))
      }
    });

    const leadTagCount = faker.number.int({ min: 1, max: 3 });
    const leadTags = faker.helpers.arrayElements(tags, leadTagCount);
    await Promise.all(
      leadTags.map((tag) =>
        prisma.leadTag.create({
          data: {
            leadId: lead.id,
            tagId: tag.id
          }
        })
      )
    );

    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        actorId: owner.id,
        type: "created",
        message: "Lead dibuat dari channel marketing."
      }
    });

    await prisma.leadNote.create({
      data: {
        leadId: lead.id,
        authorId: owner.id,
        content: faker.helpers.arrayElement([
          "Calon klien meminta meeting onsite di Jakarta.",
          "Harga kompetitor sekitar 8-10% lebih rendah.",
          "Sangat concern dengan SLA support."
        ])
      }
    });

    leads.push(lead);
  }

  const dealCandidates = faker.helpers.arrayElements(leads, 25);
  const deals = [];
  for (let i = 0; i < dealCandidates.length; i += 1) {
    const lead = dealCandidates[i];
    const owner = faker.helpers.arrayElement([manager, sales]);
    const company = faker.helpers.arrayElement(companies);
    const companyPeople = people.filter((item) => item.companyId === company.id);
    const person = companyPeople.length ? faker.helpers.arrayElement(companyPeople) : faker.helpers.arrayElement(people);
    const stage = faker.helpers.arrayElement(dealStages);
    const value = faker.number.int({ min: 25_000_000, max: 400_000_000 });
    const probabilityMap: Record<DealStage, number> = {
      NEW: 20,
      QUALIFIED: 40,
      PROPOSAL: 60,
      NEGOTIATION: 80,
      WON: 100,
      LOST: 0
    };

    const deal = await prisma.deal.create({
      data: {
        title: `Implementasi CRM ${company.name}`,
        value,
        probability: probabilityMap[stage],
        expectedCloseDate: addDays(new Date(), faker.number.int({ min: 7, max: 90 })),
        stage,
        ownerId: owner.id,
        companyId: company.id,
        personId: person?.id ?? null,
        source: lead.source
      }
    });

    await prisma.lead.update({
      where: { id: lead.id },
      data: { status: LeadStatus.CONVERTED, dealId: deal.id }
    });

    await prisma.dealActivity.createMany({
      data: [
        {
          dealId: deal.id,
          actorId: owner.id,
          type: "created",
          message: "Deal dibuat dari proses konversi lead."
        },
        {
          dealId: deal.id,
          actorId: owner.id,
          type: "stage_changed",
          message: `Stage dipindah ke ${stage}.`
        }
      ]
    });

    const dealTagCount = faker.number.int({ min: 1, max: 3 });
    const dealTags = faker.helpers.arrayElements(tags, dealTagCount);
    await Promise.all(
      dealTags.map((tag) =>
        prisma.dealTag.create({
          data: {
            dealId: deal.id,
            tagId: tag.id
          }
        })
      )
    );

    deals.push(deal);
  }

  for (let i = 0; i < 30; i += 1) {
    const deal = faker.helpers.arrayElement(deals);
    const lead = faker.helpers.arrayElement(leads);
    const person = faker.helpers.arrayElement(people);
    const owner = faker.helpers.arrayElement([manager, sales]);
    const dueOffset = faker.number.int({ min: -3, max: 12 });

    await prisma.task.create({
      data: {
        title: faker.helpers.arrayElement([
          "Follow-up pricing package",
          "Kirim recap meeting",
          "Konfirmasi timeline implementasi",
          "Call untuk approval discount",
          "Kirim draft proposal"
        ]),
        dueAt: addHours(addDays(new Date(), dueOffset), faker.number.int({ min: 8, max: 17 })),
        priority: faker.helpers.arrayElement(Object.values(Priority)),
        type: faker.helpers.arrayElement(Object.values(TaskType)),
        ownerId: owner.id,
        assigneeId: faker.helpers.arrayElement([owner.id, manager.id, sales.id]),
        leadId: faker.datatype.boolean(0.5) ? lead.id : null,
        dealId: faker.datatype.boolean(0.7) ? deal.id : null,
        personId: faker.datatype.boolean(0.4) ? person.id : null,
        completedAt: faker.datatype.boolean(0.25) ? subDays(new Date(), faker.number.int({ min: 0, max: 2 })) : null
      }
    });
  }

  for (let i = 0; i < 8; i += 1) {
    const deal = faker.helpers.arrayElement(deals);
    const itemCount = faker.number.int({ min: 2, max: 4 });
    const items = Array.from({ length: itemCount }).map(() => {
      const quantity = faker.number.int({ min: 1, max: 6 });
      const unitPrice = faker.number.int({ min: 4_000_000, max: 25_000_000 });
      return {
        description: faker.helpers.arrayElement([
          "Setup & onboarding",
          "CRM customization",
          "Sales automation workflow",
          "Training team",
          "Integration support"
        ]),
        quantity,
        unitPrice,
        total: quantity * unitPrice
      };
    });
    const subtotal = items.reduce((acc, item) => acc + item.total, 0);
    const discount = faker.number.int({ min: 0, max: Math.round(subtotal * 0.1) });
    const tax = Math.round((subtotal - discount) * 0.11);
    const total = subtotal - discount + tax;

    const quote = await prisma.quote.create({
      data: {
        dealId: deal.id,
        quoteNumber: `Q-${new Date().getFullYear()}-${(i + 1).toString().padStart(3, "0")}`,
        status: faker.helpers.arrayElement(Object.values(QuoteStatus)),
        subtotal,
        discount,
        tax,
        total,
        notes: "Harga valid 14 hari sejak tanggal penerbitan.",
        createdById: faker.helpers.arrayElement([admin.id, manager.id, sales.id]),
        items: {
          create: items
        }
      }
    });

    if (faker.datatype.boolean(0.65)) {
      await prisma.publicToken.create({
        data: {
          token: nanoid(18),
          quoteId: quote.id,
          expiresAt: addDays(new Date(), faker.number.int({ min: 7, max: 30 }))
        }
      });
    }
  }

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: admin.id,
        action: "seed.completed",
        entityType: "system",
        entityId: "seed",
        metadataJson: { timestamp: new Date().toISOString() }
      },
      {
        actorId: manager.id,
        action: "deal.bulk_update",
        entityType: "deal",
        entityId: "batch-1",
        metadataJson: { count: 7 }
      }
    ]
  });

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
