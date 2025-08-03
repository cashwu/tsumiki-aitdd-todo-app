import { StorageService } from '../StorageService';
import type { StorageInfo } from '@/types';

// Create a clean localStorage mock for each test
const createCleanLocalStorageMock = () => ({
  getItem: jest.fn().mockReturnValue(null),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
});

describe('StorageService', () => {
  let storageService: StorageService;
  let localStorageMock: ReturnType<typeof createCleanLocalStorageMock>;

  beforeEach(() => {
    // Create a fresh mock for each test
    localStorageMock = createCleanLocalStorageMock();
    
    // Replace localStorage with our mock
    Object.defineProperty(global, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });

    storageService = new StorageService();
  });

  describe('save', () => {
    it('should save data to localStorage', async () => {
      const testData = { id: '1', name: 'Test Task' };
      const key = 'test-key';

      await storageService.save(key, testData);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        key,
        JSON.stringify(testData)
      );
    });

    it('should handle complex data structures', async () => {
      const complexData = {
        tasks: [
          { id: '1', title: 'Task 1', createdAt: new Date() },
          { id: '2', title: 'Task 2', createdAt: new Date() }
        ],
        settings: { darkMode: true }
      };

      await storageService.save('complex-data', complexData);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'complex-data',
        JSON.stringify(complexData)
      );
    });

    it('should throw error when setItem throws', async () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      await expect(
        storageService.save('test', { data: 'test' })
      ).rejects.toThrow('QuotaExceededError');
    });
  });

  describe('load', () => {
    it('should load data from localStorage', async () => {
      const testData = { id: '1', name: 'Test Task' };
      const key = 'test-key';
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(testData));

      const result = await storageService.load<typeof testData>(key);

      expect(localStorageMock.getItem).toHaveBeenCalledWith(key);
      expect(result).toEqual(testData);
    });

    it('should return null for non-existent keys', async () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = await storageService.load('non-existent-key');

      expect(result).toBeNull();
    });

    it('should handle corrupted JSON data gracefully', async () => {
      localStorageMock.getItem.mockReturnValue('invalid-json{');

      const result = await storageService.load('corrupted-key');

      expect(result).toBeNull();
    });

    it('should parse dates correctly', async () => {
      const dataWithDate = {
        id: '1',
        createdAt: new Date('2023-01-01T10:00:00.000Z')
      };
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(dataWithDate));

      const result = await storageService.load<typeof dataWithDate>('date-test');

      expect(result).toEqual(dataWithDate);
    });
  });

  describe('remove', () => {
    it('should remove data from localStorage', async () => {
      const key = 'test-key';

      await storageService.remove(key);

      expect(localStorageMock.removeItem).toHaveBeenCalledWith(key);
    });

    it('should not throw error for non-existent keys', async () => {
      await expect(
        storageService.remove('non-existent-key')
      ).resolves.not.toThrow();
    });
  });

  describe('clear', () => {
    it('should clear all data from localStorage', async () => {
      await storageService.clear();

      expect(localStorageMock.clear).toHaveBeenCalled();
    });
  });

  describe('isAvailable', () => {
    it('should return true when localStorage is available', () => {
      expect(storageService.isAvailable()).toBe(true);
    });

    it('should return false when localStorage is not available', () => {
      // Replace localStorage with undefined
      Object.defineProperty(global, 'localStorage', {
        value: undefined,
        writable: true,
      });

      const newStorageService = new StorageService();
      expect(newStorageService.isAvailable()).toBe(false);
    });

    it('should return false when localStorage throws errors', () => {
      const faultyLocalStorage = {
        ...localStorageMock,
        setItem: jest.fn().mockImplementation(() => {
          throw new Error('Not allowed');
        }),
      };

      Object.defineProperty(global, 'localStorage', {
        value: faultyLocalStorage,
        writable: true,
      });

      const newStorageService = new StorageService();
      expect(newStorageService.isAvailable()).toBe(false);
    });
  });

  describe('getStorageInfo', () => {
    it('should return storage information', async () => {
      localStorageMock.length = 2;
      localStorageMock.key.mockImplementation((index) => {
        return index === 0 ? 'key1' : index === 1 ? 'key2' : null;
      });
      localStorageMock.getItem.mockImplementation((key) => {
        return key === 'key1' ? 'value1' : key === 'key2' ? 'value2' : null;
      });

      const info: StorageInfo = await storageService.getStorageInfo();

      expect(info).toHaveProperty('used');
      expect(info).toHaveProperty('available');
      expect(info).toHaveProperty('total');
      expect(typeof info.used).toBe('number');
      expect(typeof info.available).toBe('number');
      expect(typeof info.total).toBe('number');
      expect(info.used).toBeGreaterThanOrEqual(0);
      expect(info.available).toBeGreaterThanOrEqual(0);
      expect(info.total).toBeGreaterThan(0);
    });

    it('should calculate storage usage correctly', async () => {
      const testData = { message: 'a'.repeat(1000) }; // ~1KB of data
      const serializedData = JSON.stringify(testData);
      
      localStorageMock.length = 1;
      localStorageMock.key.mockReturnValue('large-test');
      localStorageMock.getItem.mockReturnValue(serializedData);

      const info = await storageService.getStorageInfo();

      expect(info.used).toBeGreaterThan(1000); // Should be at least 1KB
    });

    it('should return zero usage when localStorage is not available', async () => {
      Object.defineProperty(global, 'localStorage', {
        value: undefined,
        writable: true,
      });

      const newStorageService = new StorageService();
      const info = await newStorageService.getStorageInfo();

      expect(info).toEqual({
        used: 0,
        available: 0,
        total: 0,
      });
    });
  });

  describe('error handling', () => {
    it('should handle storage quota exceeded gracefully', async () => {
      localStorageMock.setItem.mockImplementation(() => {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      });

      await expect(
        storageService.save('test', { largeData: 'x'.repeat(10000000) })
      ).rejects.toThrow('QuotaExceededError');
    });

    it('should handle generic storage errors', async () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Generic storage error');
      });

      await expect(
        storageService.save('test', { data: 'test' })
      ).rejects.toThrow('Generic storage error');
    });

    it('should handle errors in remove gracefully', async () => {
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('Remove error');
      });

      // Should not throw - errors are handled gracefully
      await expect(
        storageService.remove('test')
      ).resolves.not.toThrow();
    });

    it('should handle errors in clear gracefully', async () => {
      localStorageMock.clear.mockImplementation(() => {
        throw new Error('Clear error');
      });

      // Should not throw - errors are handled gracefully
      await expect(
        storageService.clear()
      ).resolves.not.toThrow();
    });
  });
});