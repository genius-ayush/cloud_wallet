import { Connection, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import axios from "axios";
const connection = new Connection("https://solana-devnet.g.alchemy.com/v2/yAoxH1AxwTPvlfXMrI7GaYQLPi0MEaTm")
function SendSol() {

  const sendSol = async()=>{
    //@ts-ignore
    const toaddress = document.getElementById("toAddress")?.value   ;
    //@ts-ignore
    const amount = document.getElementById("amount")?.value * 1_000_000 ; 
    const ix = SystemProgram.transfer({
      fromPubkey: new PublicKey("Nzc1M1viPZRdm4V2MWex48nQ1mQ5T73qrkfP8SVSjuQ"),
      toPubkey: new PublicKey(toaddress) , 
      lamports: amount
    })
    const tx = new Transaction().add(ix);
    //@ts-ignore
    const {blockhash} = await connection.getLatestBlockhash() ;
    tx.recentBlockhash = blockhash ; 
    tx.feePayer = new PublicKey("Nzc1M1viPZRdm4V2MWex48nQ1mQ5T73qrkfP8SVSjuQ") ; 
    const serializedTx = tx.serialize({
      requireAllSignatures : false ,
      verifySignatures : false 
    })

    const res = await axios.post('http://localhost:5000/txn/sign' , {
      message : serializedTx , 
      retry : false 
    })

    console.log(res) ; 
  }
  return (
    <div>
      <input id="toAddress" placeholder="toAddress"/><br/>
      <input id="amount" placeholder="amount"/><br/>

      <button onClick={sendSol} >Send</button>
    </div>
  )
}

export default SendSol