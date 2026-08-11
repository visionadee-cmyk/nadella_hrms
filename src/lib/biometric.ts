import { collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { BiometricDevice, BiometricLog } from '../types';

const DEVICES_COLLECTION = 'biometric_devices';
const LOGS_COLLECTION = 'biometric_logs';

// Biometric Device Management Functions
export const getBiometricDevices = async (): Promise<BiometricDevice[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, DEVICES_COLLECTION));
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        lastSync: data.lastSync?.toDate(),
      } as BiometricDevice;
    });
  } catch (error) {
    console.error('Error fetching biometric devices:', error);
    throw error;
  }
};

export const getBiometricDevice = async (deviceId: string): Promise<BiometricDevice | null> => {
  try {
    const docRef = doc(db, DEVICES_COLLECTION, deviceId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    const data = docSnap.data();
    return {
      ...data,
      lastSync: data.lastSync?.toDate(),
    } as BiometricDevice;
  } catch (error) {
    console.error('Error fetching biometric device:', error);
    throw error;
  }
};

export const createBiometricDevice = async (device: Omit<BiometricDevice, 'id' | 'lastSync'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, DEVICES_COLLECTION), {
      ...device,
      status: device.status || 'offline',
      lastSync: null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating biometric device:', error);
    throw error;
  }
};

export const updateBiometricDevice = async (deviceId: string, updates: Partial<BiometricDevice>): Promise<void> => {
  try {
    const docRef = doc(db, DEVICES_COLLECTION, deviceId);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now(),
    };
    
    if (updates.lastSync) {
      updateData.lastSync = Timestamp.fromDate(updates.lastSync);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating biometric device:', error);
    throw error;
  }
};

export const deleteBiometricDevice = async (deviceId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, DEVICES_COLLECTION, deviceId));
  } catch (error) {
    console.error('Error deleting biometric device:', error);
    throw error;
  }
};

// Biometric Log Management Functions
export const getBiometricLogs = async (filters?: {
  deviceId?: string;
  employeeId?: string;
  startDate?: Date;
  endDate?: Date;
}): Promise<BiometricLog[]> => {
  try {
    const constraints = [];
    
    if (filters?.deviceId) {
      constraints.push(where('deviceId', '==', filters.deviceId));
    }
    
    if (filters?.employeeId) {
      constraints.push(where('employeeId', '==', filters.employeeId));
    }
    
    if (filters?.startDate) {
      constraints.push(where('timestamp', '>=', Timestamp.fromDate(filters.startDate)));
    }
    
    if (filters?.endDate) {
      constraints.push(where('timestamp', '<=', Timestamp.fromDate(filters.endDate)));
    }
    
    const q = constraints.length > 0 
      ? query(collection(db, LOGS_COLLECTION), ...constraints)
      : collection(db, LOGS_COLLECTION);
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        timestamp: data.timestamp?.toDate(),
      } as BiometricLog;
    }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  } catch (error) {
    console.error('Error fetching biometric logs:', error);
    throw error;
  }
};

export const createBiometricLog = async (log: Omit<BiometricLog, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, LOGS_COLLECTION), {
      ...log,
      timestamp: Timestamp.fromDate(log.timestamp),
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating biometric log:', error);
    throw error;
  }
};

export const syncBiometricDevice = async (deviceId: string, logs: Omit<BiometricLog, 'id'>[]): Promise<void> => {
  try {
    // Batch insert logs
    const promises = logs.map(log => createBiometricLog(log));
    await Promise.all(promises);
    
    // Update device last sync time
    await updateBiometricDevice(deviceId, {
      status: 'online',
      lastSync: new Date(),
    });
  } catch (error) {
    console.error('Error syncing biometric device:', error);
    throw error;
  }
};

// Device-specific connector interfaces (to be implemented based on actual device protocols)
export interface BiometricConnector {
  connect(): Promise<boolean>;
  disconnect(): Promise<void>;
  syncLogs(): Promise<BiometricLog[]>;
  getDeviceInfo(): Promise<any>;
  getStatus(): Promise<'online' | 'offline' | 'maintenance'>;
}

// ZKTeco Connector (placeholder - actual implementation depends on ZKTeco SDK/API)
export class ZKTecoConnector implements BiometricConnector {
  private device: BiometricDevice;
  private connected: boolean = false;

  constructor(device: BiometricDevice) {
    this.device = device;
  }

  async connect(): Promise<boolean> {
    try {
      // TODO: Implement ZKTeco connection logic
      // This would typically involve TCP/IP connection to the device
      console.log(`Connecting to ZKTeco device at ${this.device.ipAddress}:${this.device.port}`);
      this.connected = true;
      return true;
    } catch (error) {
      console.error('ZKTeco connection error:', error);
      this.connected = false;
      return false;
    }
  }

  async disconnect(): Promise<void> {
    try {
      // TODO: Implement ZKTeco disconnect logic
      this.connected = false;
    } catch (error) {
      console.error('ZKTeco disconnect error:', error);
    }
  }

  async syncLogs(): Promise<BiometricLog[]> {
    if (!this.connected) {
      throw new Error('Device not connected');
    }

    try {
      // TODO: Implement ZKTeco log retrieval
      // This would use ZKTeco protocol to fetch attendance logs
      const logs: BiometricLog[] = [];
      return logs;
    } catch (error) {
      console.error('ZKTeco sync error:', error);
      throw error;
    }
  }

  async getDeviceInfo(): Promise<any> {
    if (!this.connected) {
      throw new Error('Device not connected');
    }

    try {
      // TODO: Implement ZKTeco device info retrieval
      return {
        serialNumber: '',
        firmwareVersion: '',
        deviceName: this.device.name,
      };
    } catch (error) {
      console.error('ZKTeco device info error:', error);
      throw error;
    }
  }

  async getStatus(): Promise<'online' | 'offline' | 'maintenance'> {
    try {
      // TODO: Implement ZKTeco status check
      return this.connected ? 'online' : 'offline';
    } catch (error) {
      console.error('ZKTeco status check error:', error);
      return 'offline';
    }
  }
}

// Suprema Connector (placeholder - actual implementation depends on Suprema SDK/API)
export class SupremaConnector implements BiometricConnector {
  private device: BiometricDevice;
  private connected: boolean = false;

  constructor(device: BiometricDevice) {
    this.device = device;
  }

  async connect(): Promise<boolean> {
    try {
      // TODO: Implement Suprema connection logic
      console.log(`Connecting to Suprema device at ${this.device.ipAddress}:${this.device.port}`);
      this.connected = true;
      return true;
    } catch (error) {
      console.error('Suprema connection error:', error);
      this.connected = false;
      return false;
    }
  }

  async disconnect(): Promise<void> {
    try {
      // TODO: Implement Suprema disconnect logic
      this.connected = false;
    } catch (error) {
      console.error('Suprema disconnect error:', error);
    }
  }

  async syncLogs(): Promise<BiometricLog[]> {
    if (!this.connected) {
      throw new Error('Device not connected');
    }

    try {
      // TODO: Implement Suprema log retrieval
      const logs: BiometricLog[] = [];
      return logs;
    } catch (error) {
      console.error('Suprema sync error:', error);
      throw error;
    }
  }

  async getDeviceInfo(): Promise<any> {
    if (!this.connected) {
      throw new Error('Device not connected');
    }

    try {
      // TODO: Implement Suprema device info retrieval
      return {
        serialNumber: '',
        firmwareVersion: '',
        deviceName: this.device.name,
      };
    } catch (error) {
      console.error('Suprema device info error:', error);
      throw error;
    }
  }

  async getStatus(): Promise<'online' | 'offline' | 'maintenance'> {
    try {
      // TODO: Implement Suprema status check
      return this.connected ? 'online' : 'offline';
    } catch (error) {
      console.error('Suprema status check error:', error);
      return 'offline';
    }
  }
}

// Hikvision Connector (placeholder - actual implementation depends on Hikvision SDK/API)
export class HikvisionConnector implements BiometricConnector {
  private device: BiometricDevice;
  private connected: boolean = false;

  constructor(device: BiometricDevice) {
    this.device = device;
  }

  async connect(): Promise<boolean> {
    try {
      // TODO: Implement Hikvision connection logic
      console.log(`Connecting to Hikvision device at ${this.device.ipAddress}:${this.device.port}`);
      this.connected = true;
      return true;
    } catch (error) {
      console.error('Hikvision connection error:', error);
      this.connected = false;
      return false;
    }
  }

  async disconnect(): Promise<void> {
    try {
      // TODO: Implement Hikvision disconnect logic
      this.connected = false;
    } catch (error) {
      console.error('Hikvision disconnect error:', error);
    }
  }

  async syncLogs(): Promise<BiometricLog[]> {
    if (!this.connected) {
      throw new Error('Device not connected');
    }

    try {
      // TODO: Implement Hikvision log retrieval
      const logs: BiometricLog[] = [];
      return logs;
    } catch (error) {
      console.error('Hikvision sync error:', error);
      throw error;
    }
  }

  async getDeviceInfo(): Promise<any> {
    if (!this.connected) {
      throw new Error('Device not connected');
    }

    try {
      // TODO: Implement Hikvision device info retrieval
      return {
        serialNumber: '',
        firmwareVersion: '',
        deviceName: this.device.name,
      };
    } catch (error) {
      console.error('Hikvision device info error:', error);
      throw error;
    }
  }

  async getStatus(): Promise<'online' | 'offline' | 'maintenance'> {
    try {
      // TODO: Implement Hikvision status check
      return this.connected ? 'online' : 'offline';
    } catch (error) {
      console.error('Hikvision status check error:', error);
      return 'offline';
    }
  }
}

// Factory function to get the appropriate connector
export const getBiometricConnector = (device: BiometricDevice): BiometricConnector => {
  switch (device.deviceType) {
    case 'zkteco':
      return new ZKTecoConnector(device);
    case 'suprema':
      return new SupremaConnector(device);
    case 'hikvision':
      return new HikvisionConnector(device);
    default:
      throw new Error(`Unsupported device type: ${device.deviceType}`);
  }
};

// Sync all devices
export const syncAllDevices = async (): Promise<{ deviceId: string; success: boolean; logsCount: number; error?: string }[]> => {
  try {
    const devices = await getBiometricDevices();
    const results = [];

    for (const device of devices) {
      try {
        const connector = getBiometricConnector(device);
        const connected = await connector.connect();
        
        if (connected) {
          const logs = await connector.syncLogs();
          await syncBiometricDevice(device.id, logs);
          await connector.disconnect();
          
          results.push({
            deviceId: device.id,
            success: true,
            logsCount: logs.length,
          });
        } else {
          results.push({
            deviceId: device.id,
            success: false,
            logsCount: 0,
            error: 'Failed to connect',
          });
        }
      } catch (error) {
        results.push({
          deviceId: device.id,
          success: false,
          logsCount: 0,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return results;
  } catch (error) {
    console.error('Error syncing all devices:', error);
    throw error;
  }
};
