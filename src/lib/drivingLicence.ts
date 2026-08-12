import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { DrivingLicence, DriverHistoryEntry } from '../types';

const LICENCES_COLLECTION = 'driving_licences';
const HISTORY_COLLECTION = 'driver_history';

// Driving Licence Management Functions
export const getDrivingLicence = async (employeeId: string): Promise<DrivingLicence | null> => {
  try {
    const q = query(collection(db, LICENCES_COLLECTION), where('employeeId', '==', employeeId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    const data = doc.data();
    
    return {
      id: doc.id,
      licenceNumber: data.licenceNumber,
      vehicleCategory: data.vehicleCategory,
      issueDate: data.issueDate?.toDate(),
      expiryDate: data.expiryDate?.toDate(),
      assignedVehicle: data.assignedVehicle,
      licenceType: data.licenceType,
      status: data.status,
      driverHistory: data.driverHistory || [],
    } as DrivingLicence;
  } catch (error) {
    console.error('Error fetching driving licence:', error);
    throw error;
  }
};

export const getAllDrivingLicences = async (): Promise<Array<{ employeeId: string; licence: DrivingLicence }>> => {
  try {
    const querySnapshot = await getDocs(collection(db, LICENCES_COLLECTION));
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        employeeId: data.employeeId,
        licence: {
          id: doc.id,
          licenceNumber: data.licenceNumber,
          vehicleCategory: data.vehicleCategory,
          issueDate: data.issueDate?.toDate(),
          expiryDate: data.expiryDate?.toDate(),
          assignedVehicle: data.assignedVehicle,
          licenceType: data.licenceType,
          status: data.status,
          driverHistory: data.driverHistory || [],
        } as DrivingLicence,
      };
    });
  } catch (error) {
    console.error('Error fetching all driving licences:', error);
    throw error;
  }
};

export const createDrivingLicence = async (employeeId: string, licence: Omit<DrivingLicence, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, LICENCES_COLLECTION), {
      ...licence,
      employeeId,
      issueDate: Timestamp.fromDate(licence.issueDate),
      expiryDate: Timestamp.fromDate(licence.expiryDate),
      status: licence.status || 'active',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating driving licence:', error);
    throw error;
  }
};

export const updateDrivingLicence = async (licenceId: string, updates: Partial<DrivingLicence>): Promise<void> => {
  try {
    const docRef = doc(db, LICENCES_COLLECTION, licenceId);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now(),
    };
    
    if (updates.issueDate) {
      updateData.issueDate = Timestamp.fromDate(updates.issueDate);
    }
    
    if (updates.expiryDate) {
      updateData.expiryDate = Timestamp.fromDate(updates.expiryDate);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating driving licence:', error);
    throw error;
  }
};

export const deleteDrivingLicence = async (licenceId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, LICENCES_COLLECTION, licenceId));
  } catch (error) {
    console.error('Error deleting driving licence:', error);
    throw error;
  }
};

// Driver History Functions
export const getDriverHistory = async (employeeId: string): Promise<DriverHistoryEntry[]> => {
  try {
    const q = query(collection(db, HISTORY_COLLECTION), where('employeeId', '==', employeeId));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        date: data.date?.toDate(),
      } as DriverHistoryEntry;
    }).sort((a, b) => b.date.getTime() - a.date.getTime());
  } catch (error) {
    console.error('Error fetching driver history:', error);
    throw error;
  }
};

export const addDriverHistoryEntry = async (employeeId: string, entry: Omit<DriverHistoryEntry, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, HISTORY_COLLECTION), {
      ...entry,
      employeeId,
      date: Timestamp.fromDate(entry.date),
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding driver history entry:', error);
    throw error;
  }
};

export const updateDriverHistoryEntry = async (historyId: string, updates: Partial<DriverHistoryEntry>): Promise<void> => {
  try {
    const docRef = doc(db, HISTORY_COLLECTION, historyId);
    const updateData: any = {
      ...updates,
    };
    
    if (updates.date) {
      updateData.date = Timestamp.fromDate(updates.date);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating driver history entry:', error);
    throw error;
  }
};

export const deleteDriverHistoryEntry = async (historyId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, HISTORY_COLLECTION, historyId));
  } catch (error) {
    console.error('Error deleting driver history entry:', error);
    throw error;
  }
};

// Get expiring driving licences
export const getExpiringLicences = async (daysThreshold: number = 30): Promise<Array<{ employeeId: string; licence: DrivingLicence; daysUntilExpiry: number }>> => {
  try {
    const now = new Date();
    
    const allLicences = await getAllDrivingLicences();
    const expiringLicences: any[] = [];
    
    allLicences.forEach(({ employeeId, licence }) => {
      if (licence.expiryDate) {
        const daysUntilExpiry = Math.ceil((licence.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilExpiry <= daysThreshold && daysUntilExpiry > 0) {
          expiringLicences.push({
            employeeId,
            licence,
            daysUntilExpiry,
          });
        }
      }
    });
    
    return expiringLicences.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  } catch (error) {
    console.error('Error fetching expiring licences:', error);
    throw error;
  }
};

// Get driving licence summary for dashboard
export const getDrivingLicenceSummary = async () => {
  try {
    const allLicences = await getAllDrivingLicences();
    const now = new Date();
    
    let totalLicences = allLicences.length;
    let activeLicences = 0;
    let expiredLicences = 0;
    let expiringSoon = 0;
    let suspendedLicences = 0;
    
    allLicences.forEach(({ licence }) => {
      switch (licence.status) {
        case 'active':
          activeLicences++;
          const daysUntil = Math.ceil((licence.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          if (daysUntil <= 30 && daysUntil > 0) {
            expiringSoon++;
          } else if (daysUntil <= 0) {
            expiredLicences++;
          }
          break;
        case 'expired':
          expiredLicences++;
          break;
        case 'suspended':
          suspendedLicences++;
          break;
        case 'revoked':
          expiredLicences++;
          break;
      }
    });
    
    return {
      totalLicences,
      activeLicences,
      expiredLicences,
      expiringSoon,
      suspendedLicences,
    };
  } catch (error) {
    console.error('Error fetching driving licence summary:', error);
    throw error;
  }
};
