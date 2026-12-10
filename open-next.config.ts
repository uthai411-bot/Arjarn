import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: every page is built at deploy time or rendered on request.
export default defineCloudflareConfig({});
