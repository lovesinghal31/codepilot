import { UAParser } from "ua-parser-js"

type ParsedUserAgent = {
  browser: string
  os: string
  device: string
  summary: string
}

export function parseUserAgent(userAgent?: string): ParsedUserAgent {
  if (!userAgent) {
    return {
      browser: "Unknown Browser",
      os: "Unknown OS",
      device: "Unknown Device",
      summary: "Unknown Device",
    }
  }

  const parser = new UAParser(userAgent)
  const result = parser.getResult()

  const browser =
    result.browser.name && result.browser.version
      ? `${result.browser.name} ${result.browser.version}`
      : result.browser.name || "Unknown Browser"

  const os =
    result.os.name && result.os.version
      ? `${result.os.name} ${result.os.version}`
      : result.os.name || "Unknown OS"

  const device =
    result.device.vendor && result.device.model
      ? `${result.device.vendor} ${result.device.model}`
      : result.device.type === "mobile"
        ? "Mobile Device"
        : result.device.type === "tablet"
          ? "Tablet"
          : "Desktop"

  return {
    browser,
    os,
    device,
    summary: `${browser} on ${os}`,
  }
}
