import { Container, getContainer } from "@cloudflare/containers";

// Registrar API keys etc. live as Worker secrets (`wrangler secret put NAME`) and are
// handed to the container as plain env vars.
const PASSTHROUGH = [
  "CORS_ORIGIN", "DISABLED_PROVIDERS",
  "HOSTINGER_API_TOKEN", "HOSTINGER_BASE_URL",
  "NAMECOM_BASE", "NAMECOM_USERNAME", "NAMECOM_TOKEN",
  "NAMESILO_API_KEY",
  "SPACESHIP_API_KEY", "SPACESHIP_API_SECRET", "SPACESHIP_BASE_URL",
  "GODADDY_ENV", "GODADDY_API_KEY", "GODADDY_API_SECRET",
  "NAMECHEAP_API_KEY", "NAMECHEAP_API_USER", "NAMECHEAP_CLIENT_IP",
  "PORKBUN_API_KEY", "PORKBUN_SECRET_KEY", "DYNADOT_API_KEY",
  "SQSP_RESELLER_CLIENT_ID", "SQSP_RESELLER_CLIENT_SECRET", "SQSP_RESELLER_BASE_URL", "SQSP_RESELLER_SCOPE",
];

export class NameHuntBackend extends Container<Env> {
  defaultPort = 8080;
  sleepAfter = "10m";

  constructor(ctx: DurableObjectState<{}>, env: Env) {
    super(ctx, env);
    const vars: Record<string, string> = {};
    for (const k of PASSTHROUGH) {
      const v = (env as unknown as Record<string, unknown>)[k];
      if (typeof v === "string" && v) vars[k] = v;
    }
    this.envVars = vars;
  }
}

export default {
  // One instance is enough for this traffic; it wakes on the first request.
  fetch(req: Request, env: Env) {
    // Same gate the droplet's nginx had: only the Vercel frontend (which sends this header) may search.
    const secret = (env as unknown as { INTERNAL_EDGE_SECRET?: string }).INTERNAL_EDGE_SECRET;
    if (new URL(req.url).pathname !== "/health" && (!secret || req.headers.get("X-Internal-Secret") !== secret)) {
      return new Response("Forbidden", { status: 403 });
    }
    return getContainer(env.NAMEHUNT).fetch(req);
  },
};
