import {MongoClient} from 'mongodb';
import {readFile} from 'node:fs/promises';
if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is required');
const client=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000});
try{await client.connect();const profile=JSON.parse(await readFile(new URL('./profile.json',import.meta.url),'utf8'));await client.db(process.env.MONGODB_DATABASE||'portfolio').collection('profiles').replaceOne({_id:'public'},{_id:'public',...profile},{upsert:true});console.log('Public profile seeded.');}finally{await client.close();}
