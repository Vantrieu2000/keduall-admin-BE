import { baseSchemaOptions } from './base.schema';

describe('Base Schema Options', () => {
  it('should have timestamps enabled', () => {
    expect(baseSchemaOptions.timestamps).toBe(true);
  });

  it('should have toJSON configuration', () => {
    expect(baseSchemaOptions.toJSON).toBeDefined();
    expect(baseSchemaOptions.toJSON?.virtuals).toBe(true);
    expect(baseSchemaOptions.toJSON?.transform).toBeDefined();
  });

  it('should have toObject configuration', () => {
    expect(baseSchemaOptions.toObject).toBeDefined();
    expect(baseSchemaOptions.toObject?.virtuals).toBe(true);
    expect(baseSchemaOptions.toObject?.transform).toBeDefined();
  });

  it('should transform _id to id in toJSON', () => {
    const transform = baseSchemaOptions.toJSON?.transform;
    if (transform) {
      const mockDoc = {};
      const mockRet = {
        _id: { toString: () => '507f1f77bcf86cd799439011' },
        __v: 0,
        name: 'Test',
      };
      const result = transform(mockDoc, mockRet, {});
      expect(result.id).toBe('507f1f77bcf86cd799439011');
      expect(result._id).toBeUndefined();
      expect(result.__v).toBeUndefined();
      expect(result.name).toBe('Test');
    }
  });

  it('should transform _id to id in toObject', () => {
    const transform = baseSchemaOptions.toObject?.transform;
    if (transform) {
      const mockDoc = {};
      const mockRet = {
        _id: { toString: () => '507f1f77bcf86cd799439011' },
        __v: 0,
        name: 'Test',
      };
      const result = transform(mockDoc, mockRet, {});
      expect(result.id).toBe('507f1f77bcf86cd799439011');
      expect(result._id).toBeUndefined();
      expect(result.__v).toBeUndefined();
      expect(result.name).toBe('Test');
    }
  });
});
