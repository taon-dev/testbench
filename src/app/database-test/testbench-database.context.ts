import { Taon } from 'taon/src';

import { TestBenchDatabaseController } from './testbench-database.controller';
import {
  TestBenchCategory,
  TestBenchColumnTypes,
  TestBenchComment,
  TestBenchCompositeKey,
  TestBenchPost,
  TestBenchProfile,
  TestBenchUser,
} from './testbench-database.entities';
import {
  TestBenchCategoryRepository,
  TestBenchColumnTypesRepository,
  TestBenchCommentRepository,
  TestBenchCompositeKeyRepository,
  TestBenchPostRepository,
  TestBenchProfileRepository,
  TestBenchUserRepository,
} from './testbench-database.repositories';
import { TestBenchDatabaseSubscriber } from './testbench-database.subscriber';

export const TestbenchDatabaseContext = Taon.createContext(() => ({
  contextName: 'TestbenchDatabaseContext',
  abstract: true,
  controllers: { TestBenchDatabaseController },
  entities: {
    TestBenchUser,
    TestBenchProfile,
    TestBenchPost,
    TestBenchCategory,
    TestBenchComment,
    TestBenchCompositeKey,
    TestBenchColumnTypes,
  },
  repositories: {
    TestBenchUserRepository,
    TestBenchProfileRepository,
    TestBenchPostRepository,
    TestBenchCategoryRepository,
    TestBenchCommentRepository,
    TestBenchCompositeKeyRepository,
    TestBenchColumnTypesRepository,
  },
  subscribers: { TestBenchDatabaseSubscriber },
}));
