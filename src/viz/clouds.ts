import type { Area, Cloud, Link, Packet, Part, System } from "./types.ts";

const table = {
  lb: ["Load Balancer", "App Gateway", "Load Balancer"],
  vm: ["EC2", "VM", "Compute VM"],
  sql: ["RDS", "Azure SQL", "Cloud SQL"],
  bucket: ["S3", "Blob Storage", "Cloud Storage"],
  fn: ["Lambda", "Functions", "Cloud Run"],
  queue: ["SQS", "Service Bus", "Pub/Sub"],
  topic: ["SNS", "Event Grid", "Pub/Sub"],
  stream: ["Kinesis", "Event Hubs", "Pub/Sub"],
  cache: ["ElastiCache", "Managed Redis", "Memorystore"],
  cdn: ["CloudFront", "Front Door", "Cloud CDN"],
  nosql: ["DynamoDB", "Cosmos DB", "Firestore"],
  containers: ["ECS", "Container App", "Cloud Run"],
  kms: ["KMS", "Key Vault", "Cloud KMS"],
  nat: ["NAT Gateway", "NAT Gateway", "Cloud NAT"],
  warehouse: ["Redshift", "Fabric", "BigQuery"],
  model: ["Bedrock", "Foundry", "Gemini"],
  search: ["OpenSearch", "AI Search", "Vector Search"],
  logs: ["OpenSearch", "Log Analytics", "Cloud Logging"],
  transcode: ["MediaConvert", "FFmpeg job", "Transcoder"],
  region: ["Mumbai, ap-south-1", "Central India", "Mumbai, asia-south1"],
  region2: ["Hyderabad, ap-south-2", "South India", "Delhi, asia-south2"],
  zoneA: ["ap-south-1a", "Zone 1", "asia-south1-a"],
  zoneB: ["ap-south-1b", "Zone 2", "asia-south1-b"],
  zoneC: ["ap-south-1c", "Zone 3", "asia-south1-c"],
  network: ["VPC", "Virtual network", "VPC network"],
} satisfies Record<string, [string, string, string]>;

/** The name of each service on the chosen platform. */
export const names = (c: Cloud) =>
  Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[["aws", "azure", "gcp"].indexOf(c)]])) as Record<keyof typeof table, string>;

export const part = (id: string, x: number, y: number, text: string, icon: Part["icon"], more: Partial<Part> = {}): Part => ({ id, x, y, text, icon, ...more });
export const link = (a: string, b: string, more: Partial<Link> = {}): Link => ({ a, b, ...more });
export const sent = (id: string | number, at: string, tone?: Packet["tone"], text?: string | number): Packet => ({ id, at, tone, text });
export const area = (x: number, y: number, w: number, h: number, text: string, tone?: Area["tone"]): Area => ({ x, y, w, h, text, tone });
export const system = (h: number, parts: Part[], links: Link[] = [], packets: Packet[] = [], areas: Area[] = []): System => ({ type: "system", h, parts, links, packets, areas });
