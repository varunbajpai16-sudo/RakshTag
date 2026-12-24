import mongoose from "mongoose"

export const connectToDatabase = async ()=>{
    try{
        if(!process.env.DB_URL){
            throw new Error("DB_URL is not defined in environment variables");
        }
      const connection = await mongoose.connect(process.env.DB_URL, {
        serverSelectionTimeoutMS: 5000,
      }) 
       console.log("✅ MongooDB connected successfully",connection.connection.name);
    } catch (error) {
        console.log("❌ MongooDB is not connected:", error.message);
        throw error;
    }
}