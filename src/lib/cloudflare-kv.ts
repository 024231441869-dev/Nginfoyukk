export interface CloudflareKvNamespace {
  get(key: string, type: "json"): Promise<unknown>;
  get(key: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
  get(key: string, type: "stream"): Promise<ReadableStream | null>;
  put(key: string, value: string | ArrayBuffer | ArrayBufferView): Promise<void>;
  delete(key: string): Promise<void>;
}

declare global {
  var __nginfoyukCmsKvDetected: boolean | undefined;
  var __nginfoyukCmsKvResolved: CloudflareKvNamespace | null | undefined;
}

/**
 * Resolves the Cloudflare Workers `CMS_KV` binding when running in workerd,
 * returning `null` in local Node.js / Next.js dev environments.
 */
export async function getCloudflareCmsKv(): Promise<CloudflareKvNamespace | null> {
  if (globalThis.__nginfoyukCmsKvResolved !== undefined) {
    return globalThis.__nginfoyukCmsKvResolved;
  }
  try {
    const specifier = "cloudflare:workers";
    const mod = (await import(/* @vite-ignore */ specifier)) as {
      env?: { CMS_KV?: CloudflareKvNamespace };
    };
    const kv = mod?.env?.CMS_KV ?? null;
    if (kv) {
      globalThis.__nginfoyukCmsKvDetected = true;
    }
    globalThis.__nginfoyukCmsKvResolved = kv;
    return kv;
  } catch {
    globalThis.__nginfoyukCmsKvResolved = null;
    return null;
  }
}

export function isCloudflareCmsKvDetected(): boolean {
  return Boolean(globalThis.__nginfoyukCmsKvDetected);
}
