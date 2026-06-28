import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

const cached = global.mongoose || { conn: null, promise: null };
global.mongoose = cached;

function withDatabaseName(uri) {
    const [base, query] = uri.split("?");
    const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
    const path = normalizedBase.replace(/^mongodb(\+srv)?:\/\/[^/]+/, "");
    const connectionString = path ? normalizedBase : `${normalizedBase}/url-shortener`;

    return query ? `${connectionString}?${query}` : connectionString;
}

const dbConnect = async () => {
    if (cached.conn) return cached.conn;

    if (!MONGODB_URI) {
        throw new Error("MONGODB_URI is not configured");
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(withDatabaseName(MONGODB_URI), {
            bufferCommands: false,
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (error) {
        cached.promise = null;
        throw error;
    }

    return cached.conn;
}

export default dbConnect;
