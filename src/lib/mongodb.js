import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URI;
if (!uri) throw new Error("MONGO_URI is not set");

const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 45000,
  retryWrites: true,
};

// Vercel-এ একই কানেকশন বারবার বানানো যাবে না, তাই global-এ রাখা হয়
if (!global._mongoClientPromise) {
  const client = new MongoClient(uri, options);
  global._mongoClientPromise = client.connect().catch((err) => {
    // কানেকশন ফেইল করলে মরা কানেকশন ক্যাশে রাখা যাবে না,
    // যাতে পরের রিকোয়েস্টে নতুন কানেকশন বানায়
    global._mongoClientPromise = undefined;
    throw err;
  });
}

const clientPromise = global._mongoClientPromise;

export const client = await clientPromise;
export const db = client.db("arthub");