import { MongoClient } from 'mongodb';

const DB_NAME = 'wedding_rsvp';
const COLLECTION_NAME = 'acceptances';
const STATS_COLLECTION = 'stats';
const BLESSING_DOC_ID = 'barat_blessings';
const INITIAL_BLESSING_COUNT = 100;

interface GlobalWithMongo {
  _mongoClientPromise?: Promise<MongoClient>;
}

function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in environment variables');
  }

  const globalRef = globalThis as unknown as GlobalWithMongo;
  if (!globalRef._mongoClientPromise) {
    const client = new MongoClient(uri);
    globalRef._mongoClientPromise = client.connect();
  }
  return globalRef._mongoClientPromise;
}

export interface RsvpDocument {
  id: string;
  name: string;
  dua: string;
  createdAt: string;
}

export interface AcceptanceListResult {
  items: RsvpDocument[];
  totalCount: number;
}

export async function listAcceptances(): Promise<AcceptanceListResult> {
  const client = await getMongoClient();
  const col = client.db(DB_NAME).collection(COLLECTION_NAME);
  const [docs, totalCount] = await Promise.all([
    col.find({}).sort({ createdAt: -1 }).limit(3).toArray(),
    col.countDocuments(),
  ]);

  return {
    items: docs.map((d) => ({
      id: String(d._id),
      name: String(d.name ?? ''),
      dua: String(d.dua ?? ''),
      createdAt: String(d.createdAt ?? new Date().toISOString()),
    })),
    totalCount,
  };
}

export async function createAcceptance(name: string, dua: string): Promise<RsvpDocument> {
  const client = await getMongoClient();
  const createdAt = new Date().toISOString();
  const res = await client.db(DB_NAME).collection(COLLECTION_NAME).insertOne({
    name,
    dua,
    createdAt,
  });

  return {
    id: String(res.insertedId),
    name,
    dua,
    createdAt,
  };
}

interface BlessingStatsDoc {
  _id: string;
  count: number;
}

export async function getBlessingCount(): Promise<number> {
  const client = await getMongoClient();
  const col = client.db(DB_NAME).collection<BlessingStatsDoc>(STATS_COLLECTION);
  const existing = await col.findOne({ _id: BLESSING_DOC_ID });
  if (existing && typeof existing.count === 'number') {
    return existing.count;
  }

  await col.updateOne(
    { _id: BLESSING_DOC_ID },
    { $setOnInsert: { count: INITIAL_BLESSING_COUNT } },
    { upsert: true },
  );
  const created = await col.findOne({ _id: BLESSING_DOC_ID });
  return created?.count ?? INITIAL_BLESSING_COUNT;
}

export async function incrementBlessingCount(): Promise<number> {
  const client = await getMongoClient();
  const col = client.db(DB_NAME).collection<BlessingStatsDoc>(STATS_COLLECTION);

  // Ensure seeded at 100 before incrementing
  await col.updateOne(
    { _id: BLESSING_DOC_ID },
    { $setOnInsert: { count: INITIAL_BLESSING_COUNT } },
    { upsert: true },
  );

  const updated = await col.findOneAndUpdate(
    { _id: BLESSING_DOC_ID },
    { $inc: { count: 1 } },
    { returnDocument: 'after' },
  );
  return updated?.count ?? INITIAL_BLESSING_COUNT + 1;
}
