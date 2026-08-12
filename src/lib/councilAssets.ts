import { collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { CouncilAsset, AssetAssignment } from '../types';

const ASSETS_COLLECTION = 'council_assets';
const ASSIGNMENTS_COLLECTION = 'asset_assignments';

// Council Asset Management Functions
export const getCouncilAssets = async (filters?: {
  type?: string;
  status?: 'available' | 'assigned' | 'maintenance' | 'retired';
  category?: string;
}): Promise<CouncilAsset[]> => {
  try {
    const constraints = [];
    
    if (filters?.type) {
      constraints.push(where('type', '==', filters.type));
    }
    
    if (filters?.status) {
      constraints.push(where('status', '==', filters.status));
    }
    
    if (filters?.category) {
      constraints.push(where('category', '==', filters.category));
    }
    
    const q = constraints.length > 0 
      ? query(collection(db, ASSETS_COLLECTION), ...constraints)
      : collection(db, ASSETS_COLLECTION);
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        purchaseDate: data.purchaseDate?.toDate(),
      } as CouncilAsset;
    });
  } catch (error) {
    console.error('Error fetching council assets:', error);
    throw error;
  }
};

export const getCouncilAsset = async (assetId: string): Promise<CouncilAsset | null> => {
  try {
    const docRef = doc(db, ASSETS_COLLECTION, assetId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    const data = docSnap.data();
    return {
      ...data,
      id: docSnap.id,
      purchaseDate: data.purchaseDate?.toDate(),
    } as CouncilAsset;
  } catch (error) {
    console.error('Error fetching council asset:', error);
    throw error;
  }
};

export const createCouncilAsset = async (asset: Omit<CouncilAsset, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, ASSETS_COLLECTION), {
      ...asset,
      purchaseDate: Timestamp.fromDate(asset.purchaseDate),
      status: asset.status || 'available',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating council asset:', error);
    throw error;
  }
};

export const updateCouncilAsset = async (assetId: string, updates: Partial<CouncilAsset>): Promise<void> => {
  try {
    const docRef = doc(db, ASSETS_COLLECTION, assetId);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now(),
    };
    
    if (updates.purchaseDate) {
      updateData.purchaseDate = Timestamp.fromDate(updates.purchaseDate);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating council asset:', error);
    throw error;
  }
};

export const deleteCouncilAsset = async (assetId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, ASSETS_COLLECTION, assetId));
  } catch (error) {
    console.error('Error deleting council asset:', error);
    throw error;
  }
};

// Asset Assignment Management Functions
export const getAssetAssignments = async (filters?: {
  assetId?: string;
  employeeId?: string;
  status?: 'active' | 'returned' | 'overdue';
}): Promise<AssetAssignment[]> => {
  try {
    const constraints = [];
    
    if (filters?.assetId) {
      constraints.push(where('assetId', '==', filters.assetId));
    }
    
    if (filters?.employeeId) {
      constraints.push(where('employeeId', '==', filters.employeeId));
    }
    
    if (filters?.status) {
      constraints.push(where('status', '==', filters.status));
    }
    
    const q = constraints.length > 0 
      ? query(collection(db, ASSIGNMENTS_COLLECTION), ...constraints)
      : collection(db, ASSIGNMENTS_COLLECTION);
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        assignedDate: data.assignedDate?.toDate(),
        expectedReturnDate: data.expectedReturnDate?.toDate(),
        returnDate: data.returnDate?.toDate(),
      } as AssetAssignment;
    }).sort((a, b) => b.assignedDate.getTime() - a.assignedDate.getTime());
  } catch (error) {
    console.error('Error fetching asset assignments:', error);
    throw error;
  }
};

export const getAssetAssignment = async (assignmentId: string): Promise<AssetAssignment | null> => {
  try {
    const docRef = doc(db, ASSIGNMENTS_COLLECTION, assignmentId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    const data = docSnap.data();
    return {
      ...data,
      id: docSnap.id,
      assignedDate: data.assignedDate?.toDate(),
      expectedReturnDate: data.expectedReturnDate?.toDate(),
      returnDate: data.returnDate?.toDate(),
    } as AssetAssignment;
  } catch (error) {
    console.error('Error fetching asset assignment:', error);
    throw error;
  }
};

export const assignAsset = async (assignment: Omit<AssetAssignment, 'id' | 'status'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, ASSIGNMENTS_COLLECTION), {
      ...assignment,
      status: 'active',
      assignedDate: Timestamp.fromDate(assignment.assignedDate),
      expectedReturnDate: assignment.expectedReturnDate ? Timestamp.fromDate(assignment.expectedReturnDate) : null,
      returnDate: assignment.returnDate ? Timestamp.fromDate(assignment.returnDate) : null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    
    // Update asset status to assigned
    await updateCouncilAsset(assignment.assetId, {
      status: 'assigned',
      currentAssignee: assignment.employeeId,
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error assigning asset:', error);
    throw error;
  }
};

export const returnAsset = async (assignmentId: string, returnCondition: string, notes?: string): Promise<void> => {
  try {
    const assignment = await getAssetAssignment(assignmentId);
    if (!assignment) {
      throw new Error('Assignment not found');
    }
    
    const docRef = doc(db, ASSIGNMENTS_COLLECTION, assignmentId);
    await updateDoc(docRef, {
      status: 'returned',
      returnDate: Timestamp.now(),
      returnCondition,
      notes,
      updatedAt: Timestamp.now(),
    });
    
    // Update asset status back to available
    await updateCouncilAsset(assignment.assetId, {
      status: 'available',
      currentAssignee: undefined,
    });
  } catch (error) {
    console.error('Error returning asset:', error);
    throw error;
  }
};

export const updateAssetAssignment = async (assignmentId: string, updates: Partial<AssetAssignment>): Promise<void> => {
  try {
    const docRef = doc(db, ASSIGNMENTS_COLLECTION, assignmentId);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now(),
    };
    
    if (updates.assignedDate) {
      updateData.assignedDate = Timestamp.fromDate(updates.assignedDate);
    }
    
    if (updates.expectedReturnDate) {
      updateData.expectedReturnDate = Timestamp.fromDate(updates.expectedReturnDate);
    }
    
    if (updates.returnDate) {
      updateData.returnDate = Timestamp.fromDate(updates.returnDate);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating asset assignment:', error);
    throw error;
  }
};

export const deleteAssetAssignment = async (assignmentId: string): Promise<void> => {
  try {
    const assignment = await getAssetAssignment(assignmentId);
    if (!assignment) {
      throw new Error('Assignment not found');
    }
    
    await deleteDoc(doc(db, ASSIGNMENTS_COLLECTION, assignmentId));
    
    // Update asset status back to available if assignment was active
    if (assignment.status === 'active') {
      await updateCouncilAsset(assignment.assetId, {
        status: 'available',
        currentAssignee: undefined,
      });
    }
  } catch (error) {
    console.error('Error deleting asset assignment:', error);
    throw error;
  }
};

// Get overdue assignments
export const getOverdueAssignments = async (): Promise<AssetAssignment[]> => {
  try {
    const now = new Date();
    const assignments = await getAssetAssignments({ status: 'active' });
    
    return assignments.filter(assignment => {
      if (assignment.expectedReturnDate) {
        return assignment.expectedReturnDate < now;
      }
      return false;
    });
  } catch (error) {
    console.error('Error fetching overdue assignments:', error);
    throw error;
  }
};

// Get employee's assigned assets
export const getEmployeeAssets = async (employeeId: string): Promise<Array<{ assignment: AssetAssignment; asset: CouncilAsset }>> => {
  try {
    const assignments = await getAssetAssignments({ employeeId, status: 'active' });
    const result = [];
    
    for (const assignment of assignments) {
      const asset = await getCouncilAsset(assignment.assetId);
      if (asset) {
        result.push({ assignment, asset });
      }
    }
    
    return result;
  } catch (error) {
    console.error('Error fetching employee assets:', error);
    throw error;
  }
};

// Get council assets summary for dashboard
export const getCouncilAssetsSummary = async () => {
  try {
    const assets = await getCouncilAssets();
    const assignments = await getAssetAssignments();
    const overdue = await getOverdueAssignments();
    
    let totalAssets = assets.length;
    let availableAssets = 0;
    let assignedAssets = 0;
    let maintenanceAssets = 0;
    let retiredAssets = 0;
    
    assets.forEach(asset => {
      switch (asset.status) {
        case 'available':
          availableAssets++;
          break;
        case 'assigned':
          assignedAssets++;
          break;
        case 'maintenance':
          maintenanceAssets++;
          break;
        case 'retired':
          retiredAssets++;
          break;
      }
    });
    
    // Count by type
    const assetsByType: Record<string, number> = {};
    assets.forEach(asset => {
      assetsByType[asset.type] = (assetsByType[asset.type] || 0) + 1;
    });
    
    return {
      totalAssets,
      availableAssets,
      assignedAssets,
      maintenanceAssets,
      retiredAssets,
      totalAssignments: assignments.length,
      overdueAssignments: overdue.length,
      assetsByType,
    };
  } catch (error) {
    console.error('Error fetching council assets summary:', error);
    throw error;
  }
};
