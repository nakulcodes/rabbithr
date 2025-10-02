# API

## Installation

The dependencies should be installed by the global `pnpm` install.
Nothing else is needed.

## Setup

### Environment Variables

There are 3 places where environment variables are set.

#### `.env`

The `.env` file is used to set the environment variables for the main API process.

Use the provided [`.env.template`](.env.template) file as a template to create your own `.env` file.

##### Available Variables

- `PORT`: The port on which the API will run. Default is `3000`.
- `HOST`: The host on which the API will run. Default is `localhost`.
- `CORS_HOSTS`: The hosts that are allowed to access the API. Default is the default host. Comma separated list. Also supports local domains like `test.com`, when those are set up on the OS.
- `DB_HOST`: The host of the database. Default is `localhost`.
- `DB_PORT`: The port of the database. Default is `5432`.
- `DB_USER`: The user of the database. Default is `postgres`.
- `DB_PASSWORD`: The password of the database. Default is `postgres`.
- `DB_NAME`: The name of the database. Default is `template_db`.
- `SESSION_INVALIDATION_TIME`: The time in minutes after which the session will be invalidated. Default is `30`.
- `SESSION_EXPIRATION_TIME`: The time in seconds after which an expired session can no longer be used to authenticate to the server. Default is `15`.

#### `.env.test`

The `.env.test` file is used to set the environment variables for the `drizzle-kit` test-db configuration.

Use the provided [`.env.test.template`](.env.test.template) file as a template to create your own `.env.test` file.

#### `test/config.ts`

The `test/config.ts` file is used
to set the environment variables for the test config module that is used for integration tests.

Use the provided [`test/template-config.ts`](test/template-config.ts) file as a template
to create your own `test/config.ts` file.

It exports the same variables as the `.env` file, but wrapped in a JavaScript function that returns a JS object.

### Database

The root folder contains a [`docker-compose.yml`](../docker-compose.yaml) file
that can be used to start two PostgresSQL databases.

One is used for the main API, the other one is used for testing.
The [`drizzle.config.ts`](drizzle.config.ts) file is used for the main database.
The [`drizzle-testing.config.ts`](drizzle-testing.config.ts) file is used for the test database.

Once you started the databases, you can run drizzle-kit commands.
Three frequently used commands have been configured as pnpm scripts:

- `pnpm drizzle:generate`: This command will generate database migrations based on the models and main DB. See the drizzle docs for more information.
- `pnpm drizzle:migrate`: This command will run the migrations on the main DB. See the drizzle docs for more information.
- `pnpm drizzle:migrate:test`: This command will run the migrations on the test DB. See the drizzle docs for more information.

## Usage

### Authentication

The default [`AuthGuard`](src/auth/auth.guard.ts) protects all API routes and only permits authenticated users.

#### Public

The [`@Public()`](src/auth/public.decorator.ts) decorator permits non-authenticated users as well in the `AuthGuard` for this route.
The decorator is used in the controller method.

#### Roles

The [`@Roles()`](src/auth/roles.decorator.ts) decorator specifies the allowed roles that can access the route.
The decorator is used in the controller method.

#### Impersonation

The Authentication system supports impersonation of organisation users by admins.

#### Session

The `@Session()` decorator provided by NestJS injects the session object into the controller method.
Use the type [`SessionUser`](src/auth/auth.guard.ts) exported by the file `@src/auth/auth.guard`.
The [`SessionUser`](src/auth/auth.guard.ts) contains the session object with the to the session related user and impersonated user objects.
This might be useful, if you want to know the user that is currently impersonating the organisation user.
Otherwise, it is mainly used in authorization contexts.

#### Request User

The [`@RequestUser()`](src/auth/request-user.decorator.ts) decorator injects the authenticated user object into the controller method.
Use the type [`AuthUser`](src/auth/request-user.decorator.ts) imported from the file `@src/auth/user.decorator`.
The [`AuthUser`](src/auth/request-user.decorator.ts) contains the authenticated user object and the role of the user.

### [`repl`](src/repl.ts)

See the [NestJS docs](https://docs.nestjs.com/recipes/repl) for more information on the "Read-Eval-Print Loop" (REPL) command.

## Conventions

### Drizzle

The following function should be implemented in each service for all related models:

- `findAllX`: Returns all models of the type.
- `findXById`: Returns a model by its ID.
- `findXByIdOrFail`: Returns a model by its ID or throws an error if not found.
- `countX`: Returns the number of models of the type.
- `listX`: Returns all models of the type and the total count, that ignores limit and offset parameters.
- `createX`: Creates a new model of the type.
- `updateX`: Updates a model of the type.
- `updateXById`: Updates a model of the type by its ID.
- `updateXByIdOrFail`: Updates a model of the type by its ID or throws an error if not found.
- `deleteX`: Deletes a model of the type.
- `deleteXById`: Deletes a model by its ID.
- `deleteXById`: Deletes a model by its ID or throws an error if not found.
- `softDeleteX`: Soft deletes a model of the type.
- `softDeleteXById`: Soft deletes a model by its ID.
- `softDeleteXByIdOrFail`: Soft deletes a model by its ID or throws an error if not found.
- `restoreX`: Restores a soft deleted model of the type.
- `restoreXById`: Restores a soft deleted model by its ID.
- `restoreXByIdOrFail`: Restores a soft deleted model by its ID or throws an error if not found.

Find an example implementation below:

```typescript
import { eq, InferInsertModel, SQL } from 'drizzle-orm';
import { PgUpdateSetSource } from 'drizzle-orm/pg-core';
import { SelectedFieldsFlat } from 'drizzle-orm/pg-core/query-builders/select.types';

import { exampleDefaultColumns, exampleDefaultRelations } from '@src/examples/examples.model';
import {
  Drizzle,
  FindManyOptions,
  FindOneByIdOptions,
  IncludeColumns,
  IncludeRelations,
  ListOptions,
} from '@drizzle/drizzle.provider';
import { destroy } from '@drizzle/helpers/destroy';
import { findOne } from '@drizzle/helpers/findOne';
import { findOneOrFail } from '@drizzle/helpers/findOneOrFail';
import { insert } from '@drizzle/helpers/insert';
import { list } from '@drizzle/helpers/list';
import { update } from '@drizzle/helpers/update';
import { examples } from '@drizzle/schema';

class ExampleService {
  constructor(private readonly db: Drizzle) {}

  public findExampleById<
    Columns extends IncludeColumns<'examples'> = typeof exampleDefaultColumns,
    With extends IncludeRelations<'examples'> = exampleDefaultRelations,
  >(id: string, options?: FindOneByIdOptions<'examples', Columns, With>) {
    return findOne(
      this.db,
      'examples',
      {
        ...options,
        where: eq(examples.id, id),
        columns: options?.columns ?? (exampleDefaultColumns as Columns),
        with: options?.with ?? (exampleDefaultRelations as With),
      },
      'Cannot find unique example.',
    );
  }

  public findExampleByIdOrFail<
    Columns extends IncludeColumns<'examples'> = typeof exampleDefaultColumns,
    With extends IncludeRelations<'examples'> = exampleDefaultRelations,
  >(id: string, options?: FindOneByIdOptions<'examples', Columns, With>) {
    return findOneOrFail(
      this.db,
      'examples',
      {
        ...options,
        where: eq(examples.id, id),
        columns: options?.columns ?? (exampleDefaultColumns as Columns),
        with: options?.with ?? (exampleDefaultRelations as With),
      },
      'Cannot find unique example.',
      'Cannot find example for this id.',
    );
  }

  public findAllExamples<
    Columns extends IncludeColumns<'examples'> = typeof exampleDefaultColumns,
    With extends IncludeRelations<'examples'> = exampleDefaultRelations,
  >(options?: FindManyOptions<'examples', Columns, With>) {
    return this.db.query.examples.findMany({
      ...options,
      columns: options?.columns ?? (exampleDefaultColumns as Columns),
      with: options?.with ?? (exampleDefaultRelations as With),
    });
  }

  public countExamples(filters?: SQL) {
    return this.db.$count(examples, filters);
  }

  public listExamples<
    Columns extends IncludeColumns<'examples'> = typeof exampleDefaultColumns,
    With extends IncludeRelations<'examples'> = exampleDefaultRelations,
  >(options?: ListOptions<'examples', Columns, With>) {
    const count = this.countExamples(options?.where);

    return list(this.db, 'examples', options, count);
  }

  public createExample(values: InferInsertModel<typeof examples>, fields?: SelectedFieldsFlat) {
    return insert(this.db.insert(examples).values(values), fields);
  }

  public updateExample(
    values: PgUpdateSetSource<typeof examples>,
    filter: SQL,
    fields?: SelectedFieldsFlat,
  ) {
    return update(this.db.update(examples).set(values).where(filter), fields);
  }

  public updateExampleById(
    id: string,
    values: PgUpdateSetSource<typeof examples>,
    fields?: SelectedFieldsFlat,
  ) {
    return update(this.db.update(examples).set(values).where(eq(examples.id, id)), fields);
  }

  public updateExampleByIdOrFail(
    id: string,
    values: PgUpdateSetSource<typeof examples>,
    fields?: SelectedFieldsFlat,
  ) {
    return update(this.db.update(examples).set(values).where(eq(examples.id, id)), fields, true);
  }

  public deleteExample(filter: SQL, fields?: SelectedFieldsFlat) {
    return destroy(this.db.delete(examples).where(filter), fields);
  }

  public deleteExampleById(id: string, fields?: SelectedFieldsFlat) {
    return destroy(this.db.delete(examples).where(eq(examples.id, id)), fields);
  }

  public deleteExampleByIdOrFail(id: string, fields?: SelectedFieldsFlat) {
    return destroy(this.db.delete(examples).where(eq(examples.id, id)), fields, true);
  }

  public softDeleteX(filter: SQL, fields?: SelectedFieldsFlat) {
    return this.updateExample({ deletedAt: new Date() }, filter, fields);
  }

  public softDeleteXById(id: string, fields?: SelectedFieldsFlat) {
    return this.updateExampleById(id, { deletedAt: new Date() }, fields);
  }

  public softDeleteXByIdOrFail(id: string, fields?: SelectedFieldsFlat) {
    return this.updateExampleByIdOrFail(id, { deletedAt: new Date() }, fields);
  }

  public restoreX(filter: SQL, fields?: SelectedFieldsFlat) {
    return this.updateExample({ deletedAt: null }, filter, fields);
  }

  public restoreXById(id: string, fields?: SelectedFieldsFlat) {
    return this.updateExampleById(id, { deletedAt: null }, fields);
  }

  public restoreXByIdOrFail(id: string, fields?: SelectedFieldsFlat) {
    return this.updateExampleByIdOrFail(id, { deletedAt: null }, fields);
  }
}
```

#### Services vs. direct DB manipulation

Most database/CRUD operations are repetitive. Those should always be done in a service.

In other cases, there must be a valid reason to not use a service.

#### Models

The model files names should be plural and end with `.model.ts`.

The model files should export the table and relations.
If required, they also export default columns and default relations.

Additionally, the model files export commonly used model types.

#### Schemas

The schema definitions are placed inside the model files.

The exports are rexported from the file [`src/drizzle/schema.ts`](src/drizzle/schema.ts).
This schema file is the drizzle schema file and can be imported with `@drizzle/schema` like this:

```ts
import * as schema from '@drizzle/schema';
```

### Request and Response Types

The request and response types are defined in the [`@template/shared`](../shared) package in this monorepo.
They are TypeScript classes annotated with `class-validator` and `class-transformer` decorators,
that NestJS supports natively.

> The types/classes must be imported from the [`@template/shared`](../shared) package, **without any subfixes like `@template/shared/{src,dist}**.

## Testing

### Unit Tests

The unit tests are located in the [`src`](src) folder, next to their respective files,
and are named with the suffix `.spec.ts`.

Unit tests can use mocks from the [`test/__mocks__`](test/__mocks__) folder.

A typical mock looks like this:

```typescript
import { mock } from 'jest-mock-extended';

import { OrganisationAuthProfile, UserRole } from '@template/shared';

import { AuthService } from '@src/auth/auth.service';

const authUserProfile = {
  theme: 'system',
  email: 'test@org.com',
  role: UserRole.ORGANISATION,
  organisationName: 'Test Organisation',
} satisfies OrganisationAuthProfile;

const newToken = 'new-token';

export const AuthServiceMock = mock<
  AuthService & {
    constants: { authUserProfile: OrganisationAuthProfile; newToken: string };
  }
>({
  getAuthUserProfile: jest.fn().mockReturnValue(authUserProfile),
  refresh: jest.fn().mockResolvedValue({ token: newToken }),
  login: jest.fn().mockResolvedValue({ token: newToken }),
  impersonate: jest.fn().mockResolvedValue({ token: newToken }),
  logout: jest.fn(),
  constants: {
    authUserProfile,
    newToken,
  },
});
```

#### Drizzle Mock

Drizzle mocks are complex. Use the provided [`drizzle-mock`](test/__mocks__/drizzle.mock.ts) like this:

```typescript
import { Test, TestingModule } from '@nestjs/testing';

import { eq } from 'drizzle-orm';

import { Example, exampleDefaultColumns } from '@src/examples/examples.model';
import { ExamplesService } from '@src/examples/examples.service';
import { Drizzle } from '@drizzle/drizzle.provider';
import { examples } from '@drizzle/schema';
import { createMockDrizzleDb, DrizzleMockProperties } from '@test/__mocks__/drizzle.mock';

describe('ExampleService', () => {
  let service: ExamplesService;
  let drizzleMock: Drizzle;
  let drizzleMockProperties: DrizzleMockProperties;

  beforeEach(async () => {
    const { mock, ...mockProperties } = createMockDrizzleDb();

    drizzleMock = mock;
    drizzleMockProperties = mockProperties;

    const module: TestingModule = await Test.createTestingModule({
      providers: [ExamplesService],
    })
      .useMocker((token) => {
        if (token === Drizzle) {
          return drizzleMock;
        }
      })
      .compile();

    jest.clearAllMocks();

    service = module.get<ExamplesService>(ExamplesService);
  });

  describe('query', () => {
    it('should return the example', async () => {
      // given an example on the database
      drizzleMockProperties.setters.setQueryResult({
        examples: { findMany: [{} as Example] },
      });

      // when finding the example by id
      // findExampleById calls db.query.examples.findMany and gets what we have defined for the mock above
      const example = await service.findExampleById('test-id');

      // then the example should be returned without sensitive data columns selected
      expect(example).toBeDefined();

      expect(drizzleMockProperties.mocks.query.queryMocks.examples!.findMany).toHaveBeenCalledTimes(
        1,
      );
      // we can also test which parameters have been passed to findMany
      expect(drizzleMockProperties.mocks.query.queryMocks.examples!.findMany).toHaveBeenCalledWith({
        where: eq(examples.id, 'test-id'),
        columns: exampleDefaultColumns,
        with: undefined,
        limit: 2,
      });
    });
  });

  describe('insert', () => {
    it('should allow to insert the example', async () => {
      drizzleMockProperties.mocks.insert.insertValuesMock.mockImplementationOnce(
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-expect-error
        () => ({
          // this allows following syntax: `db.insert(examples).values({}).onConflictDoNothing().returning()`
          onConflictDoNothing: () => ({
            returning: drizzleMockProperties.mocks.insert.insertReturningMock,
          }),
        }),
      );

      // when trying to insert
      await service.insert({ test: 'test' });

      // then the example is inserted
      expect(drizzleMockProperties.mocks.insert.insertValuesMock).toHaveBeenCalledTimes(1);
      expect(drizzleMockProperties.mocks.insert.insertValuesMock).toHaveBeenCalledWith({
        test: 'test',
      });
      expect(drizzleMockProperties.mocks.insert.insertReturningMock).toHaveBeenCalledTimes(1);
    });
    it('should allow to insert the example without returning', async () => {
      drizzleMockProperties.setInsertReturning(false);

      // when trying to insert
      // this allows following syntax: `db.insert(examples).values({})`
      await service.insert({ test: 'test' });

      // then the example is inserted
      expect(drizzleMockProperties.mocks.insert.insertValuesMock).toHaveBeenCalledTimes(1);
      expect(drizzleMockProperties.mocks.insert.insertValuesMock).toHaveBeenCalledWith({
        test: 'test',
      });
      expect(drizzleMockProperties.mocks.insert.insertReturningMock).toHaveBeenCalledTimes(0);
    });
  });
});
```

### Integration Tests

The integration tests are located in the [`test`](test) folder and are named with the suffix `.e2e-spec.ts`.

Integration tests do not use any mocks.
Instead, they use their own testing database.
With that, they create an instance of the app and use `supertest` to test the API.

This database needs to be migrated before running the tests. Use the [Database command](#database).
