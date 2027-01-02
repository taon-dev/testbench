import { Injectable } from '@angular/core';
import { TaonBaseAngularService } from 'taon/src';

import { TestBenchDatabaseController } from '../database-test/testbench-database.controller';

import { TestBenchCircularController } from './circular-references/testbench-circular.controller';
import { TestBenchEntityController } from './entity-mapping/testbench-entity.controller';
import { TestBenchErrorsController } from './http-errors/testbench-errors.controller';
import { TestBenchRequestController } from './request-parameters/testbench-request.controller';
import { TestBenchResponseController } from './response-primitives/testbench-response.controller';
import { TestBenchTranslationsController } from './translations/testbench-translations.controller';

@Injectable({ providedIn: 'root' })
export class TestBenchApiService extends TaonBaseAngularService {
  readonly responsePrimitives = this.inject(TestBenchResponseController);

  readonly entityMapping = this.inject(TestBenchEntityController);

  readonly requestParameters = this.inject(TestBenchRequestController);

  readonly circularReferences = this.inject(TestBenchCircularController);

  readonly httpErrors = this.inject(TestBenchErrorsController);

  readonly testBenchTranslationsController = this.inject(
    TestBenchTranslationsController,
  );

  readonly database = this.inject(TestBenchDatabaseController);
}
