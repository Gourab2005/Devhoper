import { db } from "../../config/firebase.js";

const COLLECTION = "users";

export const createUser = async(data)=>{
    const ref = db.collection(COLLECTION).doc();
    const newUser = {
        ...data,
        hoperCoin: 0
    };
    await ref.set(newUser);
    return { id: ref.id, ...newUser };
}

export const getUserByEmail = async(email)=>{
    const snap = await db.collection(COLLECTION).where("email", "==", email).get();
    if(snap.empty) return null;
    const doc = snap.docs[0];
    return { id: doc.id, ...doc.data() };
}

export const getUserByUsername = async(username)=>{
    const snap = await db.collection(COLLECTION).where("username", "==", username).get();
    if(snap.empty) return null;
    const doc = snap.docs[0];
    return { id: doc.id, ...doc.data() };
}

export const updateUserPassword = async (userId, hashedPassword) => {
    const ref = db.collection(COLLECTION).doc(userId);
    await ref.update({ password: hashedPassword });
};