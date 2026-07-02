import type { Prisma } from "@repo/db"

export const repositoryQuery = {
  include: {
    ingestion: {
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    },
  },
} as const satisfies Prisma.RepositoryDefaultArgs
