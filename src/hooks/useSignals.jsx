import { useState, useCallback } from "react";
import { db } from "../services/firebaseConfig";
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy 
} from "firebase/firestore";

export function useSignals() {
  const [signals, setSignals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const signalsRef = collection(db, "signals");

  const fetchSignals = useCallback(async () => {
    setIsLoading(true);
    try {
      const q = query(signalsRef, orderBy("date_logged", "desc"));
      const querySnapshot = await getDocs(q);
      
      const signalsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      
      setSignals(signalsData);
      setError(null);
    } catch (err) {
      setError("Failed to fetch market signals.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addSignal = async (newSignal) => {
    try {
      const docRef = await addDoc(signalsRef, {
        ...newSignal,
        date_logged: new Date().toISOString(),
      });
      
      setSignals((prev) => [{ id: docRef.id, ...newSignal, date_logged: new Date().toISOString() }, ...prev]);
      return true;
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Failed to add signal.");
      return false;
    }
  };

  const updateSignal = async (id, updatedData) => {
    try {
      const signalDoc = doc(db, "signals", id);
      await updateDoc(signalDoc, updatedData);
      setSignals((prev) => prev.map((sig) => (sig.id === id ? { ...sig, ...updatedData } : sig)));
      return true;
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Failed to update signal.");
      return false;
    }
  };

  const deleteSignal = async (id) => {
    try {
      const signalDoc = doc(db, "signals", id);
      await deleteDoc(signalDoc);
      setSignals((prev) => prev.filter((sig) => sig.id !== id));
      return true;
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Failed to delete signal.");
      return false;
    }
  };

  return {
    signals,
    isLoading,
    error,
    fetchSignals,
    addSignal,
    updateSignal,
    deleteSignal,
  };
}