import {
  BooleanColumn,
  CustomColumn,
  DateTimeColumn,
  DecimalNumberColumn,
  NumberColumn,
  SimpleJsonColumn,
  StringColumn,
  TaonBaseAbstractEntity,
  TaonBaseEntity,
  TaonEntity,
} from 'taon/src';
import {
  CreateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
  BeforeInsert,
  AfterLoad,
  BeforeUpdate,
  AfterUpdate,
  Relation,
  Column,
} from 'taon-typeorm/src';

@TaonEntity({ className: 'TestBenchProfile', createTable: true })
export class TestBenchProfile extends TaonBaseAbstractEntity<TestBenchProfile> {
  //#region @websql
  @StringColumn('', 200)
  //#endregion
  bio = '';

  //#region @websql
  @StringColumn('', 200)
  //#endregion
  testId = '';

  //#region @websql
  @OneToOne(() => TestBenchUser, user => user.profile)
  //#endregion
  user?: Relation<TestBenchUser>;
}

@TaonEntity({ className: 'TestBenchCategory', createTable: true })
export class TestBenchCategory extends TaonBaseAbstractEntity<TestBenchCategory> {
  //#region @websql
  @StringColumn('', 100)
  //#endregion
  name = '';

  //#region @websql
  @StringColumn('', 200)
  //#endregion
  testId = '';

  //#region @websql
  @ManyToMany(() => TestBenchPost, post => post.categories)
  //#endregion
  posts?: Relation<TestBenchPost[]>;
}

@TaonEntity({ className: 'TestBenchPost', createTable: true })
export class TestBenchPost extends TaonBaseAbstractEntity<TestBenchPost> {
  //#region @websql
  @StringColumn('', 300)
  //#endregion
  title = '';

  //#region @websql
  @StringColumn('', 200)
  //#endregion
  testId = '';

  //#region @websql
  @ManyToOne(() => TestBenchUser, user => user.posts, { nullable: true })
  //#endregion
  author?: Relation<TestBenchUser>;

  //#region @websql
  @ManyToMany(() => TestBenchCategory, category => category.posts)
  @JoinTable()
  //#endregion
  categories?: Relation<TestBenchCategory[]>;

  //#region @websql
  @OneToMany(() => TestBenchComment, comment => comment.post)
  //#endregion
  comments?: Relation<TestBenchComment[]>;
}

@TaonEntity({ className: 'TestBenchComment', createTable: true })
export class TestBenchComment extends TaonBaseAbstractEntity<TestBenchComment> {
  //#region @websql
  @StringColumn('', 500)
  //#endregion
  text = '';

  //#region @websql
  @StringColumn('', 200)
  //#endregion
  testId = '';

  //#region @websql
  @ManyToOne(() => TestBenchPost, post => post.comments, { nullable: true })
  //#endregion
  post?: Relation<TestBenchPost>;

  //#region @websql
  @ManyToOne(() => TestBenchUser, user => user.comments, { nullable: true })
  //#endregion
  author?: Relation<TestBenchUser>;
}

@TaonEntity({ className: 'TestBenchUser', createTable: true })
export class TestBenchUser extends TaonBaseAbstractEntity<TestBenchUser> {
  //#region @websql
  @StringColumn('', 200)
  //#endregion
  name = '';

  //#region @websql
  @NumberColumn()
  //#endregion
  age: number | null = null;

  //#region @websql
  @BooleanColumn(null)
  //#endregion
  active: boolean | null = null;

  //#region @websql
  @StringColumn('', 200)
  //#endregion
  testId = '';

  //#region @websql
  @StringColumn('', 200)
  //#endregion
  status = 'active';

  //#region @websql
  @CustomColumn({ type: 'varchar', length: 200, nullable: true })
  //#endregion
  hiddenColumn: string | null = null;

  //#region @websql
  @SimpleJsonColumn()
  //#endregion
  jsonValue: unknown = null;

  //#region @websql
  @OneToOne(() => TestBenchProfile, profile => profile.user, {
    cascade: true,
    nullable: true,
  })
  @JoinColumn()
  //#endregion
  profile?: Relation<TestBenchProfile>;

  //#region @websql
  @OneToMany(() => TestBenchPost, post => post.author)
  //#endregion
  posts?: Relation<TestBenchPost[]>;

  //#region @websql
  @OneToMany(() => TestBenchComment, comment => comment.author)
  //#endregion
  comments?: Relation<TestBenchComment[]>;

  // Environment-independent constructor/property behavior.
  transientValue = 'constructor-default';

  get displayName(): string {
    return `${this.name || ''} (#${this.id ?? 'new'})`;
  }

  describe(): string {
    return `TestBenchUser:${this.name}`;
  }

  //#region @websql
  @BeforeInsert()
  //#endregion
  beforeInsert(): void {
    if (this.status === '') this.status = 'active';
  }

  //#region @websql
  @BeforeUpdate()
  //#endregion
  beforeUpdate(): void {
    if (this.status === '') this.status = 'active';
  }

  //#region @websql
  @AfterLoad()
  //#endregion
  afterLoad(): void {
    this.transientValue = 'restored-after-load';
  }
}

@TaonEntity({ className: 'TestBenchCompositeKey', createTable: true })
export class TestBenchCompositeKey extends TaonBaseAbstractEntity<TestBenchCompositeKey> {
  //#region @websql
  @Column({ type: 'varchar', length: 100 })
  //#endregion
  scope = '';

  //#region @websql
  @Column({ type: 'varchar', length: 100 })
  //#endregion
  key = '';

  //#region @websql
  @StringColumn('', 300)
  //#endregion
  value = '';

  //#region @websql
  @CreateDateColumn()
  //#endregion
  createdAt?: Date;

  //#region @websql
  @UpdateDateColumn()
  //#endregion
  updatedAt?: Date;

  //#region @websql
  @DeleteDateColumn()
  //#endregion
  deletedAt?: Date;
}

@TaonEntity({ className: 'TestBenchColumnTypes', createTable: true })
export class TestBenchColumnTypes extends TaonBaseAbstractEntity<TestBenchColumnTypes> {
  //#region @websql
  @StringColumn('', 200)
  //#endregion
  testId = '';

  //#region @websql
  @StringColumn('', 500)
  //#endregion
  stringColumn = '';

  //#region @websql
  @NumberColumn()
  //#endregion
  numberColumn: number | null = null;

  //#region @websql
  @DecimalNumberColumn()
  //#endregion
  floatColumn: number | null = null;

  //#region @websql
  @BooleanColumn(null)
  //#endregion
  booleanColumn: boolean | null = null;

  //#region @websql
  @DateTimeColumn()
  //#endregion
  dateColumn: Date | null = null;

  //#region @websql
  @SimpleJsonColumn()
  //#endregion
  jsonColumn: unknown = null;

  //#region @websql
  @CustomColumn({ type: 'varchar', length: 500, nullable: true })
  //#endregion
  rawValue: string | null = null;
}
