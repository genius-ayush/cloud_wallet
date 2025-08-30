import { NextFunction, Request, Response } from "express";
import jwt from 'jsonwebtoken' ; 
import { secret } from "../config";


export const authenticateJwt = (req:Request , res: Response , next: NextFunction)=>{

    const authHeader = req.headers.authorization ; 

    if(authHeader){

        const token = authHeader.split(" ")[1] ; 
        jwt.verify(token , secret , (err , payload)=>{
            if(err){
                return res.sendStatus(403).json("Error verifying token") ;
            }

            if(!payload){
                return res.sendStatus(403).json("No payload found!")
            }

            if(typeof(payload) == 'string'){
                return res.sendStatus(403).json("payload is not of desired type")
            }

            req.headers["id"] = payload.id ; 
            next() ; 
        })
        
    }else{
        res.sendStatus(401).json({message:"unauthorized"}) ; 
    }
}