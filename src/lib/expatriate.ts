import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { ExpatriateDetails, DocumentReminder } from '../types';

const EXPATRIATE_COLLECTION = 'expatriate_details';
const REMINDERS_COLLECTION = 'document_reminders';

// Expatriate Management Functions
export const getExpatriateDetails = async (employeeId: string): Promise<ExpatriateDetails | null> => {
  try {
    const q = query(collection(db, EXPATRIATE_COLLECTION), where('employeeId', '==', employeeId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    const data = doc.data();
    
    return {
      ...data,
      passportIssueDate: data.passportIssueDate?.toDate(),
      passportExpiryDate: data.passportExpiryDate?.toDate(),
      workPermitIssueDate: data.workPermitIssueDate?.toDate(),
      workPermitExpiryDate: data.workPermitExpiryDate?.toDate(),
      visaIssueDate: data.visaIssueDate?.toDate(),
      visaExpiryDate: data.visaExpiryDate?.toDate(),
      medicalFitnessExpiry: data.medicalFitnessExpiry?.toDate(),
      insuranceExpiry: data.insuranceExpiry?.toDate(),
    } as ExpatriateDetails;
  } catch (error) {
    console.error('Error fetching expatriate details:', error);
    throw error;
  }
};

export const getAllExpatriates = async (): Promise<Array<{ employeeId: string; details: ExpatriateDetails }>> => {
  try {
    const querySnapshot = await getDocs(collection(db, EXPATRIATE_COLLECTION));
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        employeeId: data.employeeId,
        details: {
          ...data,
          passportIssueDate: data.passportIssueDate?.toDate(),
          passportExpiryDate: data.passportExpiryDate?.toDate(),
          workPermitIssueDate: data.workPermitIssueDate?.toDate(),
          workPermitExpiryDate: data.workPermitExpiryDate?.toDate(),
          visaIssueDate: data.visaIssueDate?.toDate(),
          visaExpiryDate: data.visaExpiryDate?.toDate(),
          medicalFitnessExpiry: data.medicalFitnessExpiry?.toDate(),
          insuranceExpiry: data.insuranceExpiry?.toDate(),
        } as ExpatriateDetails,
      };
    });
  } catch (error) {
    console.error('Error fetching all expatriates:', error);
    throw error;
  }
};

export const createExpatriateDetails = async (employeeId: string, details: ExpatriateDetails): Promise<void> => {
  try {
    await addDoc(collection(db, EXPATRIATE_COLLECTION), {
      employeeId,
      ...details,
      passportIssueDate: details.passportIssueDate ? Timestamp.fromDate(details.passportIssueDate) : null,
      passportExpiryDate: details.passportExpiryDate ? Timestamp.fromDate(details.passportExpiryDate) : null,
      workPermitIssueDate: details.workPermitIssueDate ? Timestamp.fromDate(details.workPermitIssueDate) : null,
      workPermitExpiryDate: details.workPermitExpiryDate ? Timestamp.fromDate(details.workPermitExpiryDate) : null,
      visaIssueDate: details.visaIssueDate ? Timestamp.fromDate(details.visaIssueDate) : null,
      visaExpiryDate: details.visaExpiryDate ? Timestamp.fromDate(details.visaExpiryDate) : null,
      medicalFitnessExpiry: details.medicalFitnessExpiry ? Timestamp.fromDate(details.medicalFitnessExpiry) : null,
      insuranceExpiry: details.insuranceExpiry ? Timestamp.fromDate(details.insuranceExpiry) : null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error creating expatriate details:', error);
    throw error;
  }
};

export const updateExpatriateDetails = async (employeeId: string, details: Partial<ExpatriateDetails>): Promise<void> => {
  try {
    const q = query(collection(db, EXPATRIATE_COLLECTION), where('employeeId', '==', employeeId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      throw new Error('Expatriate details not found');
    }
    
    const docRef = querySnapshot.docs[0].ref;
    const updateData: any = {
      ...details,
      updatedAt: Timestamp.now(),
    };
    
    // Convert Date fields to Timestamp
    if (details.passportIssueDate) updateData.passportIssueDate = Timestamp.fromDate(details.passportIssueDate);
    if (details.passportExpiryDate) updateData.passportExpiryDate = Timestamp.fromDate(details.passportExpiryDate);
    if (details.workPermitIssueDate) updateData.workPermitIssueDate = Timestamp.fromDate(details.workPermitIssueDate);
    if (details.workPermitExpiryDate) updateData.workPermitExpiryDate = Timestamp.fromDate(details.workPermitExpiryDate);
    if (details.visaIssueDate) updateData.visaIssueDate = Timestamp.fromDate(details.visaIssueDate);
    if (details.visaExpiryDate) updateData.visaExpiryDate = Timestamp.fromDate(details.visaExpiryDate);
    if (details.medicalFitnessExpiry) updateData.medicalFitnessExpiry = Timestamp.fromDate(details.medicalFitnessExpiry);
    if (details.insuranceExpiry) updateData.insuranceExpiry = Timestamp.fromDate(details.insuranceExpiry);
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating expatriate details:', error);
    throw error;
  }
};

export const deleteExpatriateDetails = async (employeeId: string): Promise<void> => {
  try {
    const q = query(collection(db, EXPATRIATE_COLLECTION), where('employeeId', '==', employeeId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      throw new Error('Expatriate details not found');
    }
    
    await deleteDoc(querySnapshot.docs[0].ref);
  } catch (error) {
    console.error('Error deleting expatriate details:', error);
    throw error;
  }
};

// Document Reminder Functions
export const getExpiringDocuments = async (daysThreshold: number = 30): Promise<DocumentReminder[]> => {
  try {
    const now = new Date();
    const thresholdDate = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);
    
    const querySnapshot = await getDocs(collection(db, REMINDERS_COLLECTION));
    const reminders: DocumentReminder[] = [];
    
    querySnapshot.forEach(doc => {
      const data = doc.data();
      const expiryDate = data.expiryDate?.toDate();
      
      if (expiryDate && expiryDate <= thresholdDate && expiryDate >= now) {
        const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        let reminderType: 'urgent' | 'warning' | 'expiring_soon' = 'expiring_soon';
        if (daysUntilExpiry <= 7) reminderType = 'urgent';
        else if (daysUntilExpiry <= 14) reminderType = 'warning';
        
        reminders.push({
          id: doc.id,
          employeeId: data.employeeId,
          employeeName: data.employeeName,
          documentType: data.documentType,
          documentName: data.documentName,
          expiryDate,
          reminderType,
          daysUntilExpiry,
          sent: data.sent || false,
          sentAt: data.sentAt?.toDate(),
          acknowledged: data.acknowledged || false,
          acknowledgedAt: data.acknowledgedAt?.toDate(),
        });
      }
    });
    
    return reminders.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  } catch (error) {
    console.error('Error fetching expiring documents:', error);
    throw error;
  }
};

export const createDocumentReminder = async (reminder: Omit<DocumentReminder, 'id' | 'reminderType' | 'daysUntilExpiry'>): Promise<void> => {
  try {
    const now = new Date();
    const expiryDate = reminder.expiryDate;
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    let reminderType: 'urgent' | 'warning' | 'expiring_soon' = 'expiring_soon';
    if (daysUntilExpiry <= 7) reminderType = 'urgent';
    else if (daysUntilExpiry <= 14) reminderType = 'warning';
    
    await addDoc(collection(db, REMINDERS_COLLECTION), {
      ...reminder,
      expiryDate: Timestamp.fromDate(expiryDate),
      reminderType,
      daysUntilExpiry,
      sent: false,
      acknowledged: false,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error creating document reminder:', error);
    throw error;
  }
};

export const acknowledgeReminder = async (reminderId: string): Promise<void> => {
  try {
    const docRef = doc(db, REMINDERS_COLLECTION, reminderId);
    await updateDoc(docRef, {
      acknowledged: true,
      acknowledgedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error acknowledging reminder:', error);
    throw error;
  }
};

export const markReminderSent = async (reminderId: string): Promise<void> => {
  try {
    const docRef = doc(db, REMINDERS_COLLECTION, reminderId);
    await updateDoc(docRef, {
      sent: true,
      sentAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error marking reminder as sent:', error);
    throw error;
  }
};

// Get expatriate summary for dashboard
export const getExpatriateSummary = async () => {
  try {
    const expatriates = await getAllExpatriates();
    const now = new Date();
    
    let expiringVisas = 0;
    let expiringWorkPermits = 0;
    let expiringMedical = 0;
    let expiredDocuments = 0;
    
    expatriates.forEach(({ details }) => {
      if (details.visaExpiryDate) {
        const daysUntil = Math.ceil((details.visaExpiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysUntil <= 30 && daysUntil > 0) expiringVisas++;
        if (daysUntil <= 0) expiredDocuments++;
      }
      
      if (details.workPermitExpiryDate) {
        const daysUntil = Math.ceil((details.workPermitExpiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysUntil <= 30 && daysUntil > 0) expiringWorkPermits++;
      }
      
      if (details.medicalFitnessExpiry) {
        const daysUntil = Math.ceil((details.medicalFitnessExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysUntil <= 30 && daysUntil > 0) expiringMedical++;
      }
    });
    
    return {
      totalExpatriates: expatriates.length,
      expiringVisas,
      expiringWorkPermits,
      expiringMedical,
      expiredDocuments,
    };
  } catch (error) {
    console.error('Error fetching expatriate summary:', error);
    throw error;
  }
};
