import mongoose from "mongoose"

const connectDB= async ()=>{
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URL}${process.env.DB_NAME}`)

        console.log(`MongoDB is successfully connected to ${connectionInstance.connection.host}`);
        
        
    } catch (error) {
        console.log('There is an error while connecting to the database', error);
        process.exit(1);
        
    }

    mongoose.connection.on("disconnected",reconnectDB)
    mongoose.connection.on("connected",()=> console.log("MongoDB is connected succesfully"))
    mongoose.connection.on("error",(err)=> console.log("There is an error in MongoDB connection", err))

    const reconnectDB=()=>{
        setTimeout(async() => {
            await mongoose.connect(`${process.env.MONGODB_URL}${process.env.DB_NAME}`)    
            .then(()=> console.log("MongoDB reconnected successfully to the server"))
            .catch((err)=> console.log("There is an error while reconnecting to MongoDB server", err))
        }, 5000);
    

}
}

export default connectDB