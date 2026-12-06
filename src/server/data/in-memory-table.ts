export interface IdentifiedRecord {
  readonly id: string;
}

/**
 * Small in-memory table used only by the development data adapter.
 * Values are cloned at the boundary so callers cannot mutate stored records
 * without going through an explicit table operation.
 */
export class InMemoryTable<T extends IdentifiedRecord> {
  private readonly records = new Map<string, T>();

  constructor(seed: readonly T[] = []) {
    for (const record of seed) {
      this.insert(record);
    }
  }

  list(): T[] {
    return Array.from(this.records.values(), cloneRecord);
  }

  findById(id: string): T | undefined {
    const record = this.records.get(id);
    return record ? cloneRecord(record) : undefined;
  }

  insert(record: T): T {
    if (this.records.has(record.id)) {
      throw new Error(`Record "${record.id}" already exists.`);
    }

    const storedRecord = cloneRecord(record);
    this.records.set(storedRecord.id, storedRecord);
    return cloneRecord(storedRecord);
  }

  update(id: string, update: (current: T) => T): T {
    const current = this.records.get(id);

    if (!current) {
      throw new Error(`Record "${id}" was not found.`);
    }

    const updatedRecord = cloneRecord(update(cloneRecord(current)));

    if (updatedRecord.id !== id) {
      throw new Error("A record ID cannot be changed.");
    }

    this.records.set(id, updatedRecord);
    return cloneRecord(updatedRecord);
  }

  delete(id: string): boolean {
    return this.records.delete(id);
  }
}

function cloneRecord<T>(record: T): T {
  return structuredClone(record);
}
