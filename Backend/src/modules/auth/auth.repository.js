import { db } from "../../config/firebase.js";

const COLLECTION = "users";

export const createUser = async(data)=>{
    const ref = db.collection(COLLECTION).doc();
    await ref.set(data);
    return { id: ref.id, ...data };
}

export const getUserByEmail = async(email)=>{
    const snap = await db.collection(COLLECTION).where("email", "==", email).get();
    if(snap.empty) return null;
    const doc = snap.docs[0];
    return { id: doc.id, ...doc.data() };
    
}