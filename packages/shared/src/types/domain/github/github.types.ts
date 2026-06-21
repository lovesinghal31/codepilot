export interface VerifyInstallationResponse {
  verified: boolean

  installationId: number

  accountLogin?: string
  accountType?: string
}
