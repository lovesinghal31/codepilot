-- DropForeignKey
ALTER TABLE "repositories" DROP CONSTRAINT "repositories_githubInstallationId_fkey";

-- AddForeignKey
ALTER TABLE "repositories" ADD CONSTRAINT "repositories_githubInstallationId_fkey" FOREIGN KEY ("githubInstallationId") REFERENCES "github_installations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
