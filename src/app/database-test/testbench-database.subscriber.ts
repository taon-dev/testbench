import { TaonBaseSubscriberForEntity, TaonSubscriber } from 'taon/src';

import { TestBenchUser } from './testbench-database.entities';

@TaonSubscriber({ className: 'TestBenchDatabaseSubscriber' })
export class TestBenchDatabaseSubscriber extends TaonBaseSubscriberForEntity<TestBenchUser> {
  listenTo(): new (...args: any[]) => TestBenchUser {
    return TestBenchUser;
  }

  afterLoad(entity: TestBenchUser): void {
    if (entity) entity.transientValue = 'subscriber-loaded';
  }

  beforeInsert(event: any): void {
    if (event.entity?.testId)
      event.entity.status = event.entity.status || 'active';
  }
}
