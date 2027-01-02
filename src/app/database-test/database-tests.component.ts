import { DecimalPipe, JsonPipe } from '@angular/common';
import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { HttpResponseError } from 'ng2-rest/src';

import { TestBenchApiService } from '../automatic-test/testbench.api.service';

import { databaseTestCases } from './database-test.registry';

export type DatabaseTestStatus =
  | 'pending'
  | 'running'
  | 'passed'
  | 'failed'
  | 'skipped';

export interface DatabaseTestResult {
  id: string;
  category: string;
  name: string;
  description: string;
  status: DatabaseTestStatus;
  durationMs?: number;
  error?: string;
  skipReason?: string;
}

@Component({
  selector: 'app-database-tests',
  standalone: true,
  imports: [DecimalPipe, MatButtonModule, JsonPipe],
  templateUrl: './database-tests.component.html',
  styleUrl: './database-tests.component.scss',
})
export class DatabaseTestsComponent implements OnInit {
  private readonly api = inject(TestBenchApiService);

  readonly runtime = signal('Detecting...');

  readonly database = signal('Detecting...');

  readonly runningAll = signal(false);

  readonly tests = signal<DatabaseTestResult[]>(
    databaseTestCases.map(test => ({ ...test, status: 'pending' })),
  );

  readonly groups = computed(() => {
    const grouped = new Map<string, DatabaseTestResult[]>();
    for (const test of this.tests()) {
      grouped.set(test.category, [...(grouped.get(test.category) ?? []), test]);
    }
    return [...grouped.entries()];
  });

  readonly counts = computed(() => ({
    total: this.tests().length,
    passed: this.tests().filter(test => test.status === 'passed').length,
    failed: this.tests().filter(test => test.status === 'failed').length,
    running: this.tests().filter(test => test.status === 'running').length,
    pending: this.tests().filter(test => test.status === 'pending').length,
    skipped: this.tests().filter(test => test.status === 'skipped').length,
  }));

  readonly totalDurationMs = computed(() =>
    this.tests().reduce((sum, test) => sum + (test.durationMs ?? 0), 0),
  );

  async ngOnInit(): Promise<void> {
    try {
      const response = await this.api.database.runtimeInfo().request!();
      const info = response.body.json;
      this.runtime.set(info.runtime);
      this.database.set(info.database);
    } catch {
      this.runtime.set('Unavailable');
      this.database.set('Unavailable');
    }
  }

  async startAll(): Promise<void> {
    if (this.runningAll()) return;
    this.runningAll.set(true);
    this.tests.update(tests =>
      tests.map(test => ({
        ...test,
        status: 'pending',
        durationMs: undefined,
        error: undefined,
        skipReason: undefined,
      })),
    );
    try {
      for (const test of this.tests()) await this.runTest(test.id);
    } finally {
      this.runningAll.set(false);
    }
  }

  async runCategory(category: string): Promise<void> {
    for (const test of this.tests().filter(
      item => item.category === category,
    )) {
      await this.runTest(test.id);
    }
  }

  async runFailed(): Promise<void> {
    for (const test of this.tests().filter(item => item.status === 'failed'))
      await this.runTest(test.id);
  }

  async runTest(id: string): Promise<void> {
    const test = this.tests().find(item => item.id === id);
    if (!test) throw new Error(`Unknown database test: ${id}`);
    this.patch(id, {
      status: 'running',
      error: undefined,
      durationMs: undefined,
      skipReason: undefined,
    });
    const started = performance.now();
    try {
      const response = await this.api.database.runDatabaseTest(id).request!();
      const result = response.body.booleanValue;
      if (result !== true)
        throw new Error(
          `Controller returned ${JSON.stringify(result)} instead of true`,
        );
      this.patch(id, {
        status: 'passed',
        durationMs: performance.now() - started,
      });
    } catch (error) {
      this.patch(id, {
        status: 'failed',
        durationMs: performance.now() - started,
        error:
          error instanceof HttpResponseError
            ? error.body.json
            : error instanceof Error
              ? error.stack || error.message
              : String(error),
      });
    }
  }

  async exportJson(): Promise<void> {
    const report = {
      runtime: this.runtime(),
      database: this.database(),
      taonVersion: 'taon-v21',
      typeormVersion: 'forked TypeORM',
      timestamp: new Date().toISOString(),
      tests: this.tests(),
      totalDurationMs: this.totalDurationMs(),
    };
    await navigator.clipboard?.writeText(JSON.stringify(report, null, 2));
  }

  private patch(id: string, patch: Partial<DatabaseTestResult>): void {
    this.tests.update(tests =>
      tests.map(test => (test.id === id ? { ...test, ...patch } : test)),
    );
  }
}
