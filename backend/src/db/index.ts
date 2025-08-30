import mongoose from "mongoose";

export const userSchema = new mongoose.Schema({
    username : String , 
    password : String , 
    privateKey  : String , 
    publicKey : String ,
} , {timestamps : true})

export const User = mongoose.model('User' , userSchema) ;