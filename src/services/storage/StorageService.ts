import type { StorageService as IStorageService, StorageInfo } from '@/types';

/**
 * LocalStorage-based implementation of StorageService
 * Provides async interface for localStorage operations with error handling
 */
export class StorageService implements IStorageService {
  private readonly storageKey = 'todo-app-storage';

  /**
   * Save data to localStorage
   * @param key - Storage key
   * @param data - Data to save
   */
  async save<T>(key: string, data: T): Promise<void> {
    try {
      const serializedData = JSON.stringify(data);
      localStorage.setItem(key, serializedData);
    } catch (error) {
      if (error instanceof Error) {
        // Re-throw original error to preserve error type/name
        throw error;
      }
      throw new Error('Failed to save data to storage');
    }
  }

  /**
   * Load data from localStorage
   * @param key - Storage key
   * @returns Parsed data or null if not found
   */
  async load<T>(key: string): Promise<T | null> {
    try {
      const item = localStorage.getItem(key);
      
      if (item === null) {
        return null;
      }

      // Parse JSON and handle Date objects
      const parsed = JSON.parse(item, (key, value) => {
        // Try to parse ISO date strings back to Date objects
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(value)) {
          return new Date(value);
        }
        return value;
      });

      return parsed as T;
    } catch (error) {
      // Handle corrupted JSON data gracefully
      console.warn(`Failed to parse data for key "${key}":`, error);
      return null;
    }
  }

  /**
   * Remove data from localStorage
   * @param key - Storage key
   */
  async remove(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      // Silently handle errors for remove operations
      console.warn(`Failed to remove key "${key}":`, error);
    }
  }

  /**
   * Clear all data from localStorage
   */
  async clear(): Promise<void> {
    try {
      localStorage.clear();
    } catch (error) {
      console.warn('Failed to clear localStorage:', error);
    }
  }

  /**
   * Check if localStorage is available
   * @returns true if localStorage is available
   */
  isAvailable(): boolean {
    try {
      // Check if localStorage exists
      if (typeof localStorage === 'undefined' || localStorage === null) {
        return false;
      }

      // Test if we can actually use localStorage
      const testKey = '__test_storage__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get storage usage information
   * @returns Storage information with used, available, and total space
   */
  async getStorageInfo(): Promise<StorageInfo> {
    if (!this.isAvailable()) {
      return {
        used: 0,
        available: 0,
        total: 0,
      };
    }

    try {
      // Calculate used space by iterating through all localStorage items
      let used = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const value = localStorage.getItem(key);
          if (value) {
            // Calculate bytes (key + value + some overhead)
            used += key.length + value.length;
          }
        }
      }

      // Estimate localStorage quota (typically 5-10MB)
      // We'll use a conservative estimate of 5MB
      const totalEstimate = 5 * 1024 * 1024; // 5MB in bytes
      const available = Math.max(0, totalEstimate - used);

      return {
        used,
        available,
        total: totalEstimate,
      };
    } catch (error) {
      console.warn('Failed to calculate storage info:', error);
      return {
        used: 0,
        available: 0,
        total: 0,
      };
    }
  }
}