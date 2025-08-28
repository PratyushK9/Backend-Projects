import dotenv from 'dotenv'
import app from './app.js'
import connectDB from './DB/index.js'


dotenv.config({ path: './env' })
const PORT = process.env.PORT || 3000;

connectDB()
.then(()=>{
    try {
        const server = app.listen(PORT,()=>{
            console.log(`The app is listening at ${process.env.PORT}`);
            
        })  
        server.on("error",(error)=>{
            console.log('There is an error while starting the server...', error)
        })

    } catch (error) {
        console.log('There is an error while connecting the Database...', error);
    
    }


})