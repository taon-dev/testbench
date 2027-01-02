import {
  Body,
  GET,
  POST,
  Taon,
  TaonBaseController,
  TaonController,
} from 'taon/src';
import {
  Equal,
  Not,
  In,
  Between,
  LessThan,
  MoreThanOrEqual,
  IsNull,
  Like,
  Raw,
} from 'taon-typeorm/src';

import {
  databaseAssert,
  databaseAssertDeepEqual,
  databaseAssertEqual,
  databaseAssertInstanceOf,
  databaseAssertThrowsAsync,
} from './testbench-database.assertions';
import {
  TestBenchColumnTypes,
  TestBenchComment,
  TestBenchCompositeKey,
  TestBenchPost,
  TestBenchProfile,
  TestBenchUser,
  TestBenchCategory,
} from './testbench-database.entities';

@TaonController<TestBenchDatabaseController>({
  className: 'TestBenchDatabaseController',
})
export class TestBenchDatabaseController extends TaonBaseController {
  @GET()
  runtimeInfo(): Taon.Response<{
    runtime: string;
    database: string;
    taonVersion: string;
    typeormVersion: string;
  }> {
    //#region @backendFunc
    return async () => {
      const process = (
        globalThis as typeof globalThis & {
          process?: { versions?: { node?: string } };
        }
      ).process;
      return {
        runtime: process?.versions?.node
          ? Taon.isElectron
            ? 'Electron'
            : 'Node.js'
          : Taon.isWebSQL
            ? 'WebSQL'
            : 'Cloudflare Worker',
        database: String(
          (this.ctx.connection.options as { type?: string }).type ?? 'Unknown',
        ),
        taonVersion: 'taon-v21',
        typeormVersion: 'forked TypeORM',
      };
    };
    //#endregion
  }

  @POST()
  runDatabaseTest(@Body('testId') testId: string): Taon.Response<boolean> {
    //#region @websqlFunc
    return async () => {
      const runId = `${testId}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      try {
        switch (testId) {
          case 'entity.create-instance':
            return await this.testCreateInstance(runId);
          case 'entity.create-array':
            return await this.testCreateArray(runId);
          case 'entity.save-hydration':
            return await this.testSaveHydration(runId);
          case 'entity.find-instance':
            return await this.testFindInstance(runId);
          case 'entity.find-methods':
            return await this.testFindMethods(runId);
          case 'entity.raw-json':
            return await this.testRawJson(runId);
          case 'crud.insert-save-update':
            return await this.testCrud(runId);
          case 'crud.delete-remove':
            return await this.testDeleteAndRemove(runId);
          case 'find.methods-and-count':
            return await this.testFindAndCount(runId);
          case 'find.operators':
            return await this.testFindOperators(runId);
          case 'find.sort-pagination-selection':
            return await this.testSortingPagination(runId);
          case 'columns.round-trip-types':
            return await this.testColumnTypes(runId);
          case 'relations.one-to-many':
            return await this.testOneToMany(runId);
          case 'relations.one-to-one':
            return await this.testOneToOne(runId);
          case 'relations.many-to-many':
            return await this.testManyToMany(runId);
          case 'relations.nested':
            return await this.testNestedRelations(runId);
          case 'querybuilder.basic':
            return await this.testQueryBuilder(runId);
          case 'entity-manager.operations':
            return await this.testEntityManager(runId);
          case 'lifecycle.hooks':
            return await this.testLifecycleHooks(runId);
          case 'special-columns.timestamps':
            return await this.testSpecialColumns(runId);
          case 'constraints.errors':
            return await this.testConstraints(runId);
          case 'transactions.rollback':
            return await this.testTransactions(runId);
          case 'advanced.repository':
            return await this.testAdvancedRepository(runId);
          case 'raw-sql.parameters':
            return await this.testRawSql(runId);
          case 'persistence.request-flow':
            return await this.testPersistenceRequestFlow(runId);
          case 'concurrent.operations':
            return await this.testConcurrentOperations(runId);
          default:
            throw new Error(`Unknown database test id: ${testId}`);
        }
      } catch (error) {
        await this.cleanup(runId);
        throw error;
      }
    };
    //#endregion
  }

  private get users() {
    return this.injectRepo(TestBenchUser);
  }

  private get posts() {
    return this.injectRepo(TestBenchPost);
  }

  private get profiles() {
    return this.injectRepo(TestBenchProfile);
  }

  private get categories() {
    return this.injectRepo(TestBenchCategory);
  }

  private get comments() {
    return this.injectRepo(TestBenchComment);
  }

  private get composite() {
    return this.injectRepo(TestBenchCompositeKey);
  }

  private get columnTypes() {
    return this.injectRepo(TestBenchColumnTypes);
  }

  private async cleanup(runId: string): Promise<void> {
    const comments = await this.comments.findBy([
      { testId: runId },
      { testId: Like(`${runId}-%`) },
    ]);
    if (comments.length) await this.comments.bulkRemove(comments);
    const posts = await this.posts.findBy([
      { testId: runId },
      { testId: Like(`${runId}-%`) },
    ]);
    if (posts.length) await this.posts.bulkRemove(posts);
    const profiles = await this.profiles.findBy([
      { testId: runId },
      { testId: Like(`${runId}-%`) },
    ]);
    if (profiles.length) await this.profiles.bulkRemove(profiles);
    const categories = await this.categories.findBy([
      { testId: runId },
      { testId: Like(`${runId}-%`) },
    ]);
    if (categories.length) await this.categories.bulkRemove(categories);
    const users = await this.users.findBy([
      { testId: runId },
      { testId: Like(`${runId}-%`) },
    ]);
    if (users.length) await this.users.bulkRemove(users);
    const columnTypes = await this.columnTypes.findBy([
      { testId: runId },
      { testId: Like(`${runId}-%`) },
    ]);
    if (columnTypes.length) await this.columnTypes.bulkRemove(columnTypes);
    const composite = await this.composite.findBy({ scope: runId });
    if (composite.length) await this.composite.bulkRemove(composite);
  }

  private async testCreateInstance(runId: string): Promise<boolean> {
    try {
      const created = this.users.create({ name: 'Create', testId: runId });
      databaseAssertInstanceOf(
        created,
        TestBenchUser,
        'create() should return a TestBenchUser',
      );
      databaseAssertEqual(
        created.describe(),
        'TestBenchUser:Create',
        'instance method should remain available',
      );
      databaseAssertEqual(
        created.displayName,
        'Create (#new)',
        'computed getter should use constructor-initialized name and unsaved id',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testCreateArray(runId: string): Promise<boolean> {
    try {
      const created = this.users.create([
        { name: 'A', testId: runId },
        { name: 'B', testId: runId },
      ]);
      databaseAssertEqual(
        created.length,
        2,
        'create(array) should create two entities',
      );
      created.forEach(value =>
        databaseAssertInstanceOf(
          value,
          TestBenchUser,
          'array entity should be hydrated as TestBenchUser',
        ),
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testSaveHydration(runId: string): Promise<boolean> {
    try {
      const entity = this.users.create({
        name: 'Hydrated',
        testId: runId,
        age: 42,
      });
      const saved = await this.users.save(entity);
      databaseAssertInstanceOf(
        saved,
        TestBenchUser,
        'save(instance) should preserve class instance',
      );
      const loaded = await this.users.findOneByOrFail({ id: saved.id });
      databaseAssertInstanceOf(
        loaded,
        TestBenchUser,
        'findOneByOrFail() should hydrate TestBenchUser',
      );
      databaseAssertEqual(
        loaded.describe(),
        'TestBenchUser:Hydrated',
        'loaded entity should retain instance methods',
      );
      databaseAssertEqual(
        loaded.displayName.includes('Hydrated'),
        true,
        'loaded entity should retain computed getter',
      );
      databaseAssertEqual(
        loaded.transientValue,
        'subscriber-loaded',
        'AfterLoad subscriber should restore non-persisted property',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testFindInstance(runId: string): Promise<boolean> {
    try {
      await this.users.save(this.users.create({ name: 'Find', testId: runId }));
      const found = await this.users.find({ where: { testId: runId } });
      found.forEach(value =>
        databaseAssertInstanceOf(
          value,
          TestBenchUser,
          'find() should return entity instances',
        ),
      );
      const one = await this.users.findOne({ where: { testId: runId } });
      databaseAssertInstanceOf(
        one,
        TestBenchUser,
        'findOne() should return an entity instance',
      );
      const by = await this.users.findOneBy({ testId: runId });
      databaseAssertInstanceOf(
        by,
        TestBenchUser,
        'findOneBy() should return an entity instance',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testFindMethods(runId: string): Promise<boolean> {
    try {
      await this.users.save([
        this.users.create({ name: 'A', testId: runId }),
        this.users.create({ name: 'B', testId: runId }),
      ] as any);
      const all = await this.users.findBy({ testId: runId });
      databaseAssertEqual(
        all.length,
        2,
        'findBy() should return matching records',
      );
      const orFail = await this.users.findOneOrFail({
        where: { testId: runId },
      });
      databaseAssertInstanceOf(
        orFail,
        TestBenchUser,
        'findOneOrFail() should hydrate result',
      );
      const missingError = await databaseAssertThrowsAsync(
        () => this.users.findOneByOrFail({ testId: `${runId}-missing` }),
        'findOneByOrFail() should throw',
      );
      databaseAssert(
        missingError instanceof Error,
        'missing find should throw an Error',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testRawJson(runId: string): Promise<boolean> {
    try {
      await this.users.save(this.users.create({ name: 'Raw', testId: runId }));
      const tableName = this.users.metadata.tableName;
      const raw = await this.users.query(
        `SELECT name, testId FROM ${tableName} LIMIT 1`,
      );
      databaseAssert(Array.isArray(raw), 'raw query should return an array');
      if (raw.length)
        databaseAssert(
          !(raw[0] instanceof TestBenchUser),
          'raw query result should remain a plain object',
        );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testCrud(runId: string): Promise<boolean> {
    try {
      const a = await this.users.save(
        this.users.create({ name: 'A', testId: runId, age: 1 }),
      );
      const b = await this.users.save(
        this.users.create({ name: 'B', testId: runId, age: 2 }),
      );
      await this.users.update(a.id, { name: 'A-updated', age: 10 });
      await this.users.update({ testId: runId, name: 'B' }, { age: 20 });
      const loadedA = await this.users.findOneByOrFail({ id: a.id });
      const loadedB = await this.users.findOneByOrFail({ id: b.id });
      databaseAssertEqual(
        loadedA.name,
        'A-updated',
        'primary key update should persist',
      );
      databaseAssertEqual(loadedB.age, 20, 'condition update should persist');
      databaseAssertEqual(
        (await this.users.findBy({ testId: runId })).length,
        2,
        'unrelated rows should remain',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testDeleteAndRemove(runId: string): Promise<boolean> {
    try {
      const a = await this.users.save(
        this.users.create({ name: 'Delete', testId: runId }),
      );
      await this.users.delete(a.id);
      databaseAssertEqual(
        await this.users.findOneBy({ id: a.id }),
        null,
        'delete by primary key should remove entity',
      );
      const b = await this.users.save(
        this.users.create({ name: 'Remove', testId: runId }),
      );
      await this.users.remove(b);
      databaseAssertEqual(
        await this.users.findOneBy({ id: b.id }),
        null,
        'remove(instance) should remove entity',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testFindAndCount(runId: string): Promise<boolean> {
    try {
      await this.users.save([
        this.users.create({ name: 'One', testId: runId, age: 10 }),
        this.users.create({ name: 'Two', testId: runId, age: 20 }),
        this.users.create({ name: 'Three', testId: runId, age: 30 }),
      ] as any);
      const [rows, count] = await this.users.findAndCount({
        where: { testId: runId },
        take: 2,
        skip: 1,
      });
      databaseAssertEqual(
        rows.length,
        2,
        'findAndCount() should return paginated rows',
      );
      databaseAssertEqual(
        count,
        3,
        'findAndCount() count should ignore pagination',
      );
      databaseAssertEqual(
        await this.users.countBy({ testId: runId }),
        3,
        'countBy() should return number',
      );
      databaseAssertEqual(
        await this.users.exists({ where: { testId: runId } }),
        true,
        'existsBy() should return true',
      );
      databaseAssertEqual(
        await this.users.exists({ where: { testId: `${runId}-missing` } }),
        false,
        'existsBy() should return false',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testFindOperators(runId: string): Promise<boolean> {
    try {
      await this.users.save([
        this.users.create({
          name: 'Alpha',
          testId: runId,
          age: 10,
          active: true,
        }),
        this.users.create({
          name: 'Beta',
          testId: runId,
          age: 20,
          active: false,
        }),
        this.users.create({
          name: 'Gamma',
          testId: runId,
          age: 30,
          active: null,
        }),
      ] as any);
      const where = { testId: runId };
      databaseAssertEqual(
        (await this.users.findBy({ ...where, testId: Equal(runId) })).length,
        3,
        'Equal should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, name: Not('Missing') })).length,
        3,
        'Not should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, age: In([10, 30]) })).length,
        2,
        'In should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, age: Between(15, 30) })).length,
        2,
        'Between should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, age: LessThan(20) })).length,
        1,
        'LessThan should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, age: MoreThanOrEqual(20) }))
          .length,
        2,
        'MoreThanOrEqual should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, active: IsNull() })).length,
        1,
        'IsNull should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, name: Like('Al%') })).length,
        1,
        'Like should match',
      );
      databaseAssertEqual(
        (
          await this.users.findBy({
            ...where,
            age: Raw(alias => `${alias} >= :value`, { value: 30 }),
          })
        ).length,
        1,
        'Raw should match parameterized condition',
      );
      const combined = await this.users
        .createQueryBuilder('user')
        .where('user.testId = :testId', { testId: runId })
        .andWhere('user.age >= :minimum', { minimum: 10 })
        .andWhere('user.age < :maximum', { maximum: 30 })
        .getMany();
      databaseAssertEqual(
        combined.length,
        2,
        'combined conditions should match',
      );
      databaseAssertEqual(
        (
          await this.users.findBy([
            { ...where, age: 10 },
            { ...where, age: 30 },
          ])
        ).length,
        2,
        'OR array conditions should match',
      );
      databaseAssertEqual(
        (await this.users.findBy({ ...where, age: In([]) })).length,
        0,
        'In([]) should return no rows',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testSortingPagination(runId: string): Promise<boolean> {
    try {
      await this.users.save([
        this.users.create({ name: 'B', testId: runId, age: 2 }),
        this.users.create({ name: 'A', testId: runId, age: 1 }),
        this.users.create({ name: 'C', testId: runId, age: 3 }),
      ] as any);
      const asc = await this.users.find({
        where: { testId: runId },
        order: { age: 'ASC' },
      });
      databaseAssertDeepEqual(
        asc.map(v => v.name),
        ['A', 'B', 'C'],
        'ascending sort should be correct',
      );
      const desc = await this.users.find({
        where: { testId: runId },
        order: { age: 'DESC' },
        skip: 1,
        take: 1,
      });
      databaseAssertEqual(
        desc[0]?.name,
        'B',
        'descending sort with pagination should return B',
      );
      const beyond = await this.users.find({
        where: { testId: runId },
        skip: 100,
        take: 10,
      });
      databaseAssertEqual(
        beyond.length,
        0,
        'pagination beyond records should return empty array',
      );
      const selected = await this.users.find({
        where: { testId: runId },
        select: ['id', 'name'],
      });
      databaseAssertEqual(
        selected.length,
        3,
        'partial selection should return records',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testColumnTypes(runId: string): Promise<boolean> {
    try {
      const date = new Date('2024-01-02T03:04:05.000Z');
      const entity = await this.columnTypes.save(
        this.columnTypes.create({
          testId: runId,
          stringColumn: 'Unicode — 你好',
          numberColumn: 0,
          floatColumn: -12.25,
          booleanColumn: false,
          dateColumn: date,
          jsonColumn: { nested: [true, 0, ''], empty: {} },
        }),
      );
      const loaded = await this.columnTypes.findOneByOrFail({ id: entity.id });
      databaseAssertEqual(
        typeof loaded.numberColumn,
        'number',
        'integer column should be number',
      );
      databaseAssertEqual(
        typeof loaded.booleanColumn,
        'boolean',
        'boolean column should be boolean',
      );
      databaseAssertInstanceOf(
        loaded.dateColumn,
        Date,
        'date column should hydrate to Date',
      );
      databaseAssertEqual(
        Array.isArray(loaded.jsonColumn && (loaded.jsonColumn as any).nested),
        true,
        'JSON arrays should remain arrays',
      );
      databaseAssertEqual(
        loaded.numberColumn,
        0,
        'zero should not be replaced by default',
      );
      databaseAssertEqual(
        loaded.booleanColumn,
        false,
        'false should not be replaced by default',
      );
      databaseAssertEqual(
        loaded.stringColumn,
        'Unicode — 你好',
        'Unicode string should round-trip',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testOneToMany(runId: string): Promise<boolean> {
    try {
      const user = await this.users.save(
        this.users.create({ name: 'Parent', testId: runId }),
      );
      await this.posts.save([
        this.posts.create({ title: 'Post 1', testId: runId, author: user }),
        this.posts.create({ title: 'Post 2', testId: runId, author: user }),
      ] as any);
      const loaded = await this.users.findOne({
        where: { id: user.id },
        relations: { posts: true },
      });
      databaseAssertInstanceOf(
        loaded,
        TestBenchUser,
        'user relation should hydrate',
      );
      databaseAssertEqual(
        loaded?.posts?.length,
        2,
        'one-to-many should load two posts',
      );
      loaded?.posts?.forEach(post =>
        databaseAssertInstanceOf(
          post,
          TestBenchPost,
          'related posts should retain prototypes',
        ),
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testOneToOne(runId: string): Promise<boolean> {
    try {
      const profile = this.profiles.create({ bio: 'Bio', testId: runId });
      const user = await this.users.save(
        this.users.create({ name: 'OneToOne', testId: runId, profile }),
      );
      const loaded = await this.users.findOne({
        where: { id: user.id },
        relations: { profile: true },
      });
      databaseAssertInstanceOf(
        loaded?.profile,
        TestBenchProfile,
        'owning side should hydrate profile',
      );
      const inverse = await this.profiles.findOne({
        where: { testId: runId },
        relations: { user: true },
      });
      databaseAssertInstanceOf(
        inverse?.user,
        TestBenchUser,
        'inverse side should hydrate user',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testManyToMany(runId: string): Promise<boolean> {
    try {
      const categories = await this.categories.bulkSave([
        this.categories.create({ name: 'X', testId: runId }),
        this.categories.create({ name: 'Y', testId: runId }),
      ]);
      const post = await this.posts.save(
        this.posts.create({
          title: 'Many',
          testId: runId,
        } as any) as any,
      );
      post.categories = categories as any;
      await this.posts.save(post);
      const loaded = await this.posts.findOne({
        where: { id: post.id },
        relations: { categories: true },
      });
      databaseAssertEqual(
        loaded?.categories?.length,
        2,
        'many-to-many should load two categories',
      );
      loaded?.categories?.forEach(category =>
        databaseAssertInstanceOf(
          category,
          TestBenchCategory,
          'category classes should hydrate',
        ),
      );
      loaded!.categories = [categories[0]];
      await this.posts.save(loaded!);
      const replaced = await this.posts.findOne({
        where: { id: post.id },
        relations: { categories: true },
      });
      databaseAssertEqual(
        replaced?.categories?.length,
        1,
        'many-to-many collection should be replaceable',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testNestedRelations(runId: string): Promise<boolean> {
    try {
      const category = await this.categories.save(
        this.categories.create({ name: 'Nested', testId: runId }),
      );
      const user = await this.users.save(
        this.users.create({ name: 'NestedUser', testId: runId }),
      );
      const post = await this.posts.save(
        this.posts.create({
          title: 'NestedPost',
          testId: runId,
          author: user,
          categories: [category],
        }),
      );
      await this.comments.save(
        this.comments.create({
          text: 'NestedComment',
          testId: runId,
          post,
          author: user,
        }),
      );
      const loaded = await this.users.findOne({
        where: { id: user.id },
        relations: {
          profile: true,
          posts: { categories: true, comments: { author: true } },
        },
      });
      databaseAssertInstanceOf(
        loaded,
        TestBenchUser,
        'nested root should be a User instance',
      );
      databaseAssertEqual(
        loaded?.posts?.length,
        1,
        'nested post count should be correct',
      );
      databaseAssertInstanceOf(
        loaded?.posts?.[0],
        TestBenchPost,
        'nested post should be a Post instance',
      );
      databaseAssertInstanceOf(
        loaded?.posts?.[0]?.categories?.[0],
        TestBenchCategory,
        'nested category should hydrate',
      );
      databaseAssertInstanceOf(
        loaded?.posts?.[0]?.comments?.[0]?.author,
        TestBenchUser,
        'nested comment author should hydrate',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testQueryBuilder(runId: string): Promise<boolean> {
    try {
      await this.users.save([
        this.users.create({ name: `QB-'special'`, testId: runId, age: 10 }),
        this.users.create({ name: 'QB Other', testId: runId, age: 20 }),
      ] as any);
      const qb = this.users
        .createQueryBuilder('u')
        .where('u.testId = :testId', { testId: runId })
        .andWhere('u.age >= :age', { age: 10 })
        .orderBy('u.age', 'ASC');
      const many = await qb.getMany();
      many.forEach(value =>
        databaseAssertInstanceOf(
          value,
          TestBenchUser,
          'getMany() should hydrate entities',
        ),
      );
      const one = await this.users
        .createQueryBuilder('u')
        .where('u.name = :name', { name: `QB-'special'` })
        .getOne();
      databaseAssertInstanceOf(
        one,
        TestBenchUser,
        'getOne() should hydrate an entity',
      );
      const raw = await this.users
        .createQueryBuilder('u')
        .select('u.name', 'name')
        .where('u.testId = :testId', { testId: runId })
        .getRawMany();
      databaseAssert(raw.length === 2, 'getRawMany() should return raw rows');
      databaseAssert(
        !(raw[0] instanceof TestBenchUser),
        'getRawMany() should not hydrate entities',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testEntityManager(runId: string): Promise<boolean> {
    try {
      const manager = this.users.connection.manager;
      const created = manager.create(TestBenchUser, {
        name: 'Manager',
        testId: runId,
      });
      const saved = await manager.save(created);
      databaseAssertInstanceOf(
        saved,
        TestBenchUser,
        'EntityManager.save() should hydrate entity',
      );
      databaseAssertInstanceOf(
        await manager.findOne(TestBenchUser, { where: { id: saved.id } }),
        TestBenchUser,
        'EntityManager.findOne() should hydrate',
      );
      databaseAssertEqual(
        await manager.count(TestBenchUser, { where: { testId: runId } }),
        1,
        'EntityManager.count() should observe same state',
      );
      await manager.update(TestBenchUser, saved.id, {
        name: 'Manager-updated',
      });
      const updated = await manager.findOneByOrFail(TestBenchUser, {
        id: saved.id,
      });
      databaseAssertEqual(
        updated.name,
        'Manager-updated',
        'EntityManager.update() should persist',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testLifecycleHooks(runId: string): Promise<boolean> {
    try {
      const entity = await this.users.save(
        this.users.create({ name: 'Lifecycle', testId: runId, status: '' }),
      );
      databaseAssertEqual(
        entity.status,
        'active',
        'BeforeInsert should modify persisted value',
      );
      const loaded = await this.users.findOneByOrFail({ id: entity.id });
      databaseAssertEqual(
        loaded.transientValue,
        'subscriber-loaded',
        'AfterLoad subscriber should execute',
      );
      loaded.status = '';
      await this.users.save(loaded);
      const updated = await this.users.findOneByOrFail({ id: entity.id });
      databaseAssertEqual(
        updated.status,
        'active',
        'BeforeUpdate should modify persisted value',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testSpecialColumns(runId: string): Promise<boolean> {
    try {
      const key = await this.composite.save(
        this.composite.create({ scope: runId, key: 'key-a', value: 'value-a' }),
      );
      const loaded = await this.composite.findOneByOrFail({
        scope: key.scope,
        key: key.key,
      });
      databaseAssertInstanceOf(
        loaded,
        TestBenchCompositeKey,
        'composite key entity should hydrate',
      );
      await this.composite.update(
        { scope: runId, key: 'key-a' },
        { value: 'value-b' },
      );
      databaseAssertEqual(
        (await this.composite.findOneByOrFail({ scope: runId, key: 'key-a' }))
          .value,
        'value-b',
        'composite key update should persist',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testConstraints(runId: string): Promise<boolean> {
    try {
      await this.users.save(
        this.users.create({ name: 'Unique?', testId: runId }),
      );
      const missing = await this.users.findOneBy({
        testId: `${runId}-missing`,
      });
      databaseAssertEqual(missing, null, 'missing entity should return null');
      const error = await databaseAssertThrowsAsync(
        () =>
          this.users.save(
            this.users.create({ name: null as any, testId: null as any }),
          ),
        'database operation against invalid data should expose an error',
      );
      databaseAssert(
        error instanceof Error,
        'constraint failure should be an Error',
      );
      databaseAssertEqual(
        (await this.users.countBy({ testId: runId })).valueOf(),
        1,
        'database should remain usable after failed operation',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testTransactions(runId: string): Promise<boolean> {
    try {
      const manager = this.users.connection.manager;
      await manager
        .transaction(async transactionManager => {
          await transactionManager.save(
            TestBenchUser,
            transactionManager.create(TestBenchUser, {
              name: 'Rolled-back-candidate',
              testId: runId,
            }),
          );
          throw new Error('intentional rollback');
        })
        .catch(() => undefined);
      databaseAssertEqual(
        await this.users.countBy({ testId: runId }),
        0,
        'rollback should prevent persistence',
      );
      await manager.transaction(async transactionManager => {
        await transactionManager.save(
          TestBenchUser,
          transactionManager.create(TestBenchUser, {
            name: 'Committed',
            testId: runId,
          }),
        );
      });
      databaseAssertEqual(
        await this.users.countBy({ testId: runId }),
        1,
        'successful transaction should commit',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testAdvancedRepository(runId: string): Promise<boolean> {
    try {
      const created = await this.users.save(
        this.users.create({ name: 'Advanced', testId: runId, age: 1 }),
      );
      databaseAssertEqual(
        this.users.hasId(created),
        true,
        'hasId() should return true',
      );
      databaseAssertEqual(
        this.users.getId(created),
        created.id,
        'getId() should return generated id',
      );
      const merged = this.users.merge(created, {
        name: 'Advanced-updated',
      } as any);
      await this.users.save(merged);
      await this.users.increment({ id: created.id }, 'age', 4);
      await this.users.decrement({ id: created.id }, 'age', 1);
      const loaded = await this.users.findOneByOrFail({ id: created.id });
      databaseAssertEqual(
        loaded.age,
        4,
        'increment/decrement should persist resulting value',
      );
      databaseAssertEqual(
        loaded.name,
        'Advanced-updated',
        'merge/save should persist updated value',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testRawSql(runId: string): Promise<boolean> {
    try {
      const special = `O'Reilly — "quote" — ${runId}`;
      await this.users.save(
        this.users.create({ name: special, testId: runId }),
      );
      const tableName = this.users.metadata.tableName;
      const rows = await this.users.query(
        `SELECT name FROM ${tableName} WHERE testId = ? LIMIT 1`,
        [runId],
      );
      databaseAssertEqual(
        rows.length,
        1,
        'parameterized SELECT should find row',
      );
      databaseAssertEqual(
        rows[0].name,
        special,
        'parameter binding should preserve special characters',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testPersistenceRequestFlow(runId: string): Promise<boolean> {
    try {
      const created = await this.users.save(
        this.users.create({ name: 'Request1', testId: runId }),
      );
      const read = await this.users.findOneByOrFail({ id: created.id });
      await this.users.update(created.id, { name: 'Request3' });
      const updated = await this.users.findOneByOrFail({ id: created.id });
      databaseAssertEqual(
        read.name,
        'Request1',
        'first independent read should see created entity',
      );
      databaseAssertEqual(
        updated.name,
        'Request3',
        'later independent read should see update',
      );
      await this.users.delete(created.id);
      databaseAssertEqual(
        await this.users.findOneBy({ id: created.id }),
        null,
        'delete in later request flow should persist',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }

  private async testConcurrentOperations(runId: string): Promise<boolean> {
    try {
      const inserted = await Promise.all([
        this.users.save(
          this.users.create({ name: 'Concurrent-A', testId: `${runId}-A` }),
        ),
        this.users.save(
          this.users.create({ name: 'Concurrent-B', testId: `${runId}-B` }),
        ),
        this.users.save(
          this.users.create({ name: 'Concurrent-C', testId: `${runId}-C` }),
        ),
      ]);
      databaseAssertEqual(
        inserted.length,
        3,
        'concurrent inserts should complete',
      );
      const reads = await Promise.all([
        this.users.countBy({ testId: `${runId}-A` }),
        this.users.countBy({ testId: `${runId}-B` }),
        this.users.countBy({ testId: `${runId}-C` }),
      ]);
      databaseAssertDeepEqual(
        reads,
        [1, 1, 1],
        'concurrent reads should observe isolated records',
      );
      return true;
    } finally {
      await this.cleanup(runId);
    }
  }
}
