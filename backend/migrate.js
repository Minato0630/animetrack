const { MongoClient } = require('mongodb');

const localUri = "mongodb://127.0.0.1:27017/anitrack";
const atlasUri = "mongodb+srv://pandiyagokul_db_user:anitrack%40123@cluster0.egvlwdy.mongodb.net/anitrack";

async function migrateData() {
  const localClient = new MongoClient(localUri);
  const atlasClient = new MongoClient(atlasUri);

  try {
    console.log("Connecting to local MongoDB...");
    await localClient.connect();
    console.log("Connected to local MongoDB.");

    console.log("Connecting to Atlas MongoDB...");
    await atlasClient.connect();
    console.log("Connected to Atlas MongoDB.");

    const localDb = localClient.db("anitrack");
    const atlasDb = atlasClient.db("anitrack");

    // Get all collections in the local database
    const collections = await localDb.listCollections().toArray();
    console.log(`Found ${collections.length} collections to migrate.`);

    for (const colInfo of collections) {
      const collectionName = colInfo.name;
      
      // Skip system collections
      if (collectionName.startsWith("system.")) continue;

      console.log(`\nMigrating collection: ${collectionName}...`);
      
      const localCollection = localDb.collection(collectionName);
      const atlasCollection = atlasDb.collection(collectionName);

      // Fetch all documents from local
      const documents = await localCollection.find({}).toArray();
      console.log(`Found ${documents.length} documents in ${collectionName}.`);

      if (documents.length > 0) {
        // Clear existing data in the destination collection (optional, but good for a fresh migration)
        await atlasCollection.deleteMany({});
        
        // Insert documents into Atlas
        await atlasCollection.insertMany(documents);
        console.log(`Successfully migrated ${documents.length} documents for ${collectionName}.`);
      } else {
        console.log(`No documents to migrate for ${collectionName}.`);
      }
    }

    console.log("\nMigration completed successfully!");
  } catch (err) {
    console.error("Error during migration:", err);
  } finally {
    console.log("Closing connections...");
    await localClient.close();
    await atlasClient.close();
  }
}

migrateData();
