import { TaonBaseRepository, TaonRepository } from 'taon/src';

import {
  TestBenchCategory,
  TestBenchColumnTypes,
  TestBenchComment,
  TestBenchCompositeKey,
  TestBenchPost,
  TestBenchProfile,
  TestBenchUser,
} from './testbench-database.entities';

@TaonRepository({ className: 'TestBenchUserRepository' })
export class TestBenchUserRepository extends TaonBaseRepository<TestBenchUser> {
  entityClassResolveFn = () => TestBenchUser;
}

@TaonRepository({ className: 'TestBenchProfileRepository' })
export class TestBenchProfileRepository extends TaonBaseRepository<TestBenchProfile> {
  entityClassResolveFn = () => TestBenchProfile;
}

@TaonRepository({ className: 'TestBenchPostRepository' })
export class TestBenchPostRepository extends TaonBaseRepository<TestBenchPost> {
  entityClassResolveFn = () => TestBenchPost;
}

@TaonRepository({ className: 'TestBenchCategoryRepository' })
export class TestBenchCategoryRepository extends TaonBaseRepository<TestBenchCategory> {
  entityClassResolveFn = () => TestBenchCategory;
}

@TaonRepository({ className: 'TestBenchCommentRepository' })
export class TestBenchCommentRepository extends TaonBaseRepository<TestBenchComment> {
  entityClassResolveFn = () => TestBenchComment;
}

@TaonRepository({ className: 'TestBenchCompositeKeyRepository' })
export class TestBenchCompositeKeyRepository extends TaonBaseRepository<TestBenchCompositeKey> {
  entityClassResolveFn = () => TestBenchCompositeKey;
}

@TaonRepository({ className: 'TestBenchColumnTypesRepository' })
export class TestBenchColumnTypesRepository extends TaonBaseRepository<TestBenchColumnTypes> {
  entityClassResolveFn = () => TestBenchColumnTypes;
}
