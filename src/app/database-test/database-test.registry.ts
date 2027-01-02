export interface DatabaseTestCase {
  id: string;
  category: string;
  name: string;
  description: string;
}

export const databaseTestCases: readonly DatabaseTestCase[] = [
  {
    id: 'entity.create-instance',
    category: 'Entity creation and hydration',
    name: 'create() returns entity instance',
    description: 'Verifies create() returns an actual TestBenchUser instance.',
  },
  {
    id: 'entity.create-array',
    category: 'Entity creation and hydration',
    name: 'create(array) accepts arrays',
    description: 'Verifies create() hydrates every element of an array.',
  },
  {
    id: 'entity.save-hydration',
    category: 'Entity creation and hydration',
    name: 'save() and find() preserve entity behavior',
    description:
      'Verifies prototype, instance methods, getters and lifecycle state after hydration.',
  },
  {
    id: 'entity.find-instance',
    category: 'Entity creation and hydration',
    name: 'find methods return entity instances',
    description:
      'Verifies find(), findOne() and findOneBy() hydrate class instances.',
  },
  {
    id: 'entity.find-methods',
    category: 'Entity creation and hydration',
    name: 'findBy and OrFail methods',
    description:
      'Verifies findBy(), findOneOrFail() and missing OrFail behavior.',
  },
  {
    id: 'entity.raw-json',
    category: 'Entity creation and hydration',
    name: 'raw query remains plain object',
    description:
      'Verifies raw SQL results are not converted into entity instances.',
  },
  {
    id: 'crud.insert-save-update',
    category: 'Basic CRUD',
    name: 'insert, save and update',
    description: 'Verifies inserts, saves and primary-key/condition updates.',
  },
  {
    id: 'crud.delete-remove',
    category: 'Basic CRUD',
    name: 'delete and remove',
    description: 'Verifies primary-key deletion and remove(instance).',
  },
  {
    id: 'find.methods-and-count',
    category: 'Find operations',
    name: 'findAndCount, count and exists',
    description: 'Verifies pagination-aware counts and exists booleans.',
  },
  {
    id: 'find.operators',
    category: 'Find operators',
    name: 'TypeORM find operators',
    description:
      'Verifies Equal, In, Between, LessThan, null and parameterized Raw operators.',
  },
  {
    id: 'find.sort-pagination-selection',
    category: 'Sorting, pagination and selection',
    name: 'sorting, pagination and selection',
    description:
      'Verifies ascending and descending sorting, pagination and partial selection.',
  },
  {
    id: 'columns.round-trip-types',
    category: 'Column types',
    name: 'portable column round trip',
    description:
      'Verifies falsy values, Unicode, Date, booleans, numbers and JSON types.',
  },
  {
    id: 'relations.one-to-many',
    category: 'Relations',
    name: 'one-to-many and many-to-one',
    description: 'Verifies parent-child hydration and collection sizes.',
  },
  {
    id: 'relations.one-to-one',
    category: 'Relations',
    name: 'one-to-one on both sides',
    description: 'Verifies owning and inverse relation hydration.',
  },
  {
    id: 'relations.many-to-many',
    category: 'Relations',
    name: 'many-to-many replacement',
    description: 'Verifies junction loading and collection replacement.',
  },
  {
    id: 'relations.nested',
    category: 'Relations',
    name: 'nested relation hydration',
    description: 'Verifies multiple relation levels and entity prototypes.',
  },
  {
    id: 'querybuilder.basic',
    category: 'QueryBuilder',
    name: 'QueryBuilder entity and raw results',
    description:
      'Verifies getOne(), getMany(), parameter binding and getRawMany().',
  },
  {
    id: 'entity-manager.operations',
    category: 'EntityManager',
    name: 'EntityManager operations',
    description:
      'Verifies create, save, find, update and count share persisted state.',
  },
  {
    id: 'lifecycle.hooks',
    category: 'Lifecycle hooks',
    name: 'insert and update lifecycle hooks',
    description: 'Verifies BeforeInsert, BeforeUpdate and AfterLoad behavior.',
  },
  {
    id: 'special-columns.timestamps',
    category: 'Special columns',
    name: 'composite keys and timestamps',
    description: 'Verifies composite key lookup and update behavior.',
  },
  {
    id: 'constraints.errors',
    category: 'Constraints and errors',
    name: 'database error recovery',
    description:
      'Verifies expected database failures and usability after failure.',
  },
  {
    id: 'transactions.rollback',
    category: 'Transactions',
    name: 'transaction commit and rollback',
    description: 'Verifies committed rows and rolled-back records.',
  },
  {
    id: 'advanced.repository',
    category: 'Advanced repository operations',
    name: 'merge, increment and decrements',
    description:
      'Verifies merge, hasId, getId, increment and decrement persistence.',
  },
  {
    id: 'raw-sql.parameters',
    category: 'Raw SQL',
    name: 'parameterized raw SQL',
    description: 'Verifies quotes, Unicode and parameter binding.',
  },
  {
    id: 'persistence.request-flow',
    category: 'Persistence between requests',
    name: 'create/read/update/delete across requests',
    description:
      'Verifies independent controller invocations share database state.',
  },
  {
    id: 'concurrent.operations',
    category: 'Concurrent operations',
    name: 'concurrent inserts and reads',
    description: 'Verifies concurrent calls and test identifier isolation.',
  },
];
