import { Prisma } from "@repo/db"

const repositoryQuery = {
  include: {
    ingestion: {
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    },
  },
} satisfies Prisma.RepositoryDefaultArgs

export type DbRepositoryWithIngestion = Prisma.RepositoryGetPayload<
  typeof repositoryQuery
>
