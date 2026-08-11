import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import type { Employee } from '../types';

const EMPLOYEES_COLLECTION = 'employees';

// Convert Employee to Firestore format
const employeeToFirestore = (employee: Partial<Employee>): any => {
  const data: any = { ...employee };
  // Convert Date objects to Timestamps
  if (data.joinDate && data.joinDate instanceof Date) data.joinDate = Timestamp.fromDate(data.joinDate);
  if (data.contractEndDate && data.contractEndDate instanceof Date) data.contractEndDate = Timestamp.fromDate(data.contractEndDate);
  if (data.createdAt && data.createdAt instanceof Date) data.createdAt = Timestamp.fromDate(data.createdAt);
  if (data.updatedAt && data.updatedAt instanceof Date) data.updatedAt = Timestamp.fromDate(data.updatedAt);
  
  // Convert nested Date objects
  if (data.employmentHistory && Array.isArray(data.employmentHistory)) {
    data.employmentHistory = data.employmentHistory.map((record: any) => ({
      ...record,
      effectiveDate: record.effectiveDate instanceof Date ? Timestamp.fromDate(record.effectiveDate) : record.effectiveDate
    }));
  }
  
  if (data.education && Array.isArray(data.education)) {
    data.education = data.education.map((edu: any) => ({
      ...edu,
      startDate: edu.startDate instanceof Date ? Timestamp.fromDate(edu.startDate) : edu.startDate,
      endDate: edu.endDate instanceof Date ? Timestamp.fromDate(edu.endDate) : edu.endDate
    }));
  }
  
  if (data.documents && Array.isArray(data.documents)) {
    data.documents = data.documents.map((doc: any) => ({
      ...doc,
      uploadedAt: doc.uploadedAt instanceof Date ? Timestamp.fromDate(doc.uploadedAt) : doc.uploadedAt,
      expiryDate: doc.expiryDate instanceof Date ? Timestamp.fromDate(doc.expiryDate) : doc.expiryDate
    }));
  }
  
  if (data.assets && Array.isArray(data.assets)) {
    data.assets = data.assets.map((asset: any) => ({
      ...asset,
      assignedDate: asset.assignedDate instanceof Date ? Timestamp.fromDate(asset.assignedDate) : asset.assignedDate,
      returnDate: asset.returnDate instanceof Date ? Timestamp.fromDate(asset.returnDate) : asset.returnDate
    }));
  }
  
  return data;
};

// Convert Firestore to Employee format
const employeeFromFirestore = (data: any): Employee => {
  const employee = { ...data };
  
  // Convert Timestamps to Date objects
  if (employee.joinDate) employee.joinDate = employee.joinDate.toDate();
  if (employee.contractEndDate) employee.contractEndDate = employee.contractEndDate.toDate();
  if (employee.createdAt) employee.createdAt = employee.createdAt.toDate();
  if (employee.updatedAt) employee.updatedAt = employee.updatedAt.toDate();
  
  // Convert nested Timestamps
  if (employee.employmentHistory) {
    employee.employmentHistory = employee.employmentHistory.map((record: any) => ({
      ...record,
      effectiveDate: record.effectiveDate.toDate()
    }));
  }
  
  if (employee.education) {
    employee.education = employee.education.map((edu: any) => ({
      ...edu,
      startDate: edu.startDate.toDate(),
      endDate: edu.endDate.toDate()
    }));
  }
  
  if (employee.documents) {
    employee.documents = employee.documents.map((doc: any) => ({
      ...doc,
      uploadedAt: doc.uploadedAt.toDate(),
      expiryDate: doc.expiryDate ? doc.expiryDate.toDate() : undefined
    }));
  }
  
  if (employee.assets) {
    employee.assets = employee.assets.map((asset: any) => ({
      ...asset,
      assignedDate: asset.assignedDate.toDate(),
      returnDate: asset.returnDate ? asset.returnDate.toDate() : undefined
    }));
  }
  
  return employee as Employee;
};

// Get all employees
export const getEmployees = async () => {
  try {
    const q = query(
      collection(db, EMPLOYEES_COLLECTION),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      ...employeeFromFirestore(doc.data()),
      id: doc.id,
    }));
  } catch (error) {
    console.error('Error fetching employees:', error);
    throw error;
  }
};

// Get employee by ID
export const getEmployeeById = async (id: string) => {
  try {
    const docRef = doc(db, EMPLOYEES_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        ...(employeeFromFirestore(docSnap.data()) as Omit<Employee, 'id'>),
        id: docSnap.id,
      } as Employee;
    }
    return null;
  } catch (error) {
    console.error('Error fetching employee:', error);
    throw error;
  }
};

// Create employee
export const createEmployee = async (employee: Partial<Employee>) => {
  try {
    const newEmployee = {
      ...employee,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const docRef = await addDoc(
      collection(db, EMPLOYEES_COLLECTION),
      employeeToFirestore(newEmployee)
    );
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating employee:', error);
    throw error;
  }
};

// Update employee
export const updateEmployee = async (id: string, employee: Partial<Employee>) => {
  try {
    const updatedEmployee = {
      ...employee,
      updatedAt: new Date()
    };
    
    await updateDoc(
      doc(db, EMPLOYEES_COLLECTION, id),
      employeeToFirestore(updatedEmployee)
    );
  } catch (error) {
    console.error('Error updating employee:', error);
    throw error;
  }
};

// Delete employee
export const deleteEmployee = async (id: string) => {
  try {
    await deleteDoc(doc(db, EMPLOYEES_COLLECTION, id));
  } catch (error) {
    console.error('Error deleting employee:', error);
    throw error;
  }
};

// Search employees
export const searchEmployees = async (searchTerm: string) => {
  try {
    const employees = await getEmployees();
    const term = searchTerm.toLowerCase();
    
    return employees.filter(employee =>
      employee.fullName.toLowerCase().includes(term) ||
      employee.employeeId.toLowerCase().includes(term) ||
      employee.email.toLowerCase().includes(term) ||
      employee.department.toLowerCase().includes(term) ||
      employee.designation.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error('Error searching employees:', error);
    throw error;
  }
};

// Get employees by department
export const getEmployeesByDepartment = async (department: string) => {
  try {
    const q = query(
      collection(db, EMPLOYEES_COLLECTION),
      where('department', '==', department),
      orderBy('fullName')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      ...employeeFromFirestore(doc.data()),
      id: doc.id,
    }));
  } catch (error) {
    console.error('Error fetching employees by department:', error);
    throw error;
  }
};

// Get employees by status
export const getEmployeesByStatus = async (status: string) => {
  try {
    const q = query(
      collection(db, EMPLOYEES_COLLECTION),
      where('status', '==', status),
      orderBy('fullName')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      ...employeeFromFirestore(doc.data()),
      id: doc.id,
    }));
  } catch (error) {
    console.error('Error fetching employees by status:', error);
    throw error;
  }
};
