import express from 'express' ; 
import dotenv from 'dotenv' ;
import jwt from 'jsonwebtoken'
import cors from 'cors' ;
import mongoose from 'mongoose' ;     
import bs58 from 'bs58';
import { User } from './db';
import { Keypair, Transaction } from "@solana/web3.js";
import { secret } from './config';
import { authenticateJwt } from './middleware';
import { Connection  } from '@solana/web3.js';


const connection = new Connection('https://solana-devnet.g.alchemy.com/v2/yAoxH1AxwTPvlfXMrI7GaYQLPi0MEaTm')

const app = express() ; 
const port = 5000; 
dotenv.config() ; 
const mongo_secret = process.env.MONGO_SECRET

app.use(cors());

app.use(express.json()) ;


app.get('/' , (req , res)=>{
    res.send('hello world!');
})

app.post('/signup' , async(req , res)=>{

    const {username , password} = req.body; 
    const user= await User.findOne({username}) ;
    
    if(user){
        res.status(400).json('user already exist') ; 
    }else{
        const keypair = Keypair.generate();
        
        const publicKey = keypair.publicKey ; 
        const privateKeyUint8Array =  keypair.secretKey ;
        const privateKey = bs58.encode(privateKeyUint8Array) ; 
        const newUser = new User({username , password , privateKey , publicKey})
        const token = jwt.sign({id: newUser.id} , secret , {expiresIn: '1h'})
        await newUser.save() ; 
        return res.status(200).json({publicKey : publicKey , jwt : token})
    }

})

app.post('/signin' , async(req , res)=>{

    const {username , password} = req.body ; 

    const user = await User.findOne({username , password})

    if(user){
        const token = jwt.sign({id: user.id} , secret , {expiresIn: '1h'})
        return res.status(200).json({jwt: token}) ; 
    }else{
        return res.status(403).json({message:'Incorrect credentials'})
    }
})

app.post('/txn/sign'  , async(req , res)=>{

    const{message , retry} = req.body ; 
    const privateKey = process.env.PRIVATE_KEY
    
    const tx = Transaction.from(Buffer.from(message)) ; 
    const secretKey = bs58.decode(privateKey!); // converts to Uint8Array
    const keyPair = Keypair.fromSecretKey(secretKey) ; 
    const resp = await connection.getLatestBlockhash() ;
    console.log(resp.blockhash); 
    tx.recentBlockhash = resp.blockhash ; 
    // console.log(blockhash) ;  
    tx.feePayer = keyPair.publicKey ; 
    tx.sign(keyPair)
    const signature =   await connection.sendTransaction(tx , [keyPair]) ; 

    if(signature){
        return res.status(200).json(signature) ; 
    }else{
        return res.status(404).json("cannot get the signature") ; 
    }
    console.log(signature) ; 

})

app.get('/txn/sign/:id' , authenticateJwt , (req , res)=>{
    
})



app.listen(port , ()=>{
    console.log(`Example app is listening at ${port}`) ; 
})

mongoose.connect(mongo_secret! , {
    dbName : 'cloudwallet'
}).then(()=>{
    console.log('Connected to Db')
}).catch(err=>{
    console.error('Error connecting Db' , err) ;
})