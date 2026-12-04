import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './.env' })
const connection = async () => {
    try {
        const conn = await mongoose.connect(`${process.env.DB_CONNECTION_STRING}${process.env.DB_NAME}`);
        console.log('Connected to MongoDB ', conn.connection.host);
    }
    catch (error) {
        console.error('Error connecting to MongoDB:', error);
        process.exit(1); // Exit the process with an error code
    }
}

export  default connection;