import { fetchDelegatedStatistics } from "./fetch-text";
import { parseDelegatedStatistics } from "../parsers/delegated-stats";

export const AFRINIC_STATS_URL = "https://ftp.ripe.net/pub/stats/afrinic/delegated-afrinic-extended-latest";
export const AFRINIC_MIRRORS = [
  AFRINIC_STATS_URL,
  "https://ftp.iana.org/pub/mirror/rirstats/afrinic/delegated-afrinic-extended-latest",
  "https://ftp.apnic.net/stats/afrinic/delegated-afrinic-extended-latest",
] as const;

export async function fetchAfrinicSnapshot(fetchText = fetchDelegatedStatistics) {
  const failures: string[] = [];
  for (const sourceUrl of AFRINIC_MIRRORS) {
    console.info(`Fetching AFRINIC statistics from ${sourceUrl}`);
    try {
      const text = await fetchText(sourceUrl, "afrinic");
      const snapshot = parseDelegatedStatistics(text, "afrinic");
      console.info(`Validated AFRINIC statistics from ${sourceUrl}`);
      return { ...snapshot, sourceUrl };
    } catch (error) {
      const failure = `${sourceUrl}: ${error instanceof Error ? error.message : String(error)}`;
      console.warn(`AFRINIC mirror failed: ${failure}`);
      failures.push(failure);
    }
  }
  throw new Error(`All AFRINIC mirrors failed: ${failures.join("; ")}`);
}
